import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer, get } from "node:http";
import { once } from "node:events";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function freePort() {
  return new Promise((resolvePort, reject) => {
    const probe = createServer();
    probe.on("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => resolvePort(port));
    });
  });
}

function request(port, path, method = "GET") {
  return new Promise((resolveResponse, reject) => {
    const req = get({ host: "127.0.0.1", port, path, method, timeout: 5000 }, (response) => {
      const chunks = [];
      response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => {
        resolveResponse({
          status: response.statusCode,
          headers: response.headers,
          body: Buffer.concat(chunks).toString("utf8")
        });
      });
    });
    req.on("error", reject);
    req.on("timeout", () => req.destroy(new Error("request timed out")));
  });
}

test("local server serves the site, rejects traversal, and survives malformed paths", async () => {
  const port = await freePort();
  const child = spawn(process.execPath, ["serve.js"], {
    cwd: root,
    env: { ...process.env, PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"]
  });
  let stderr = "";
  child.stderr.on("data", (chunk) => {
    stderr += chunk;
  });

  try {
    let startTimer;
    await Promise.race([
      new Promise((resolveStart, reject) => {
        child.stdout.on("data", (chunk) => {
          if (String(chunk).includes("http://localhost:")) resolveStart();
        });
        child.once("exit", (code) => reject(new Error(`server exited before start (${code}): ${stderr}`)));
      }),
      new Promise((_, reject) => {
        startTimer = setTimeout(() => reject(new Error(`server did not start: ${stderr}`)), 5000);
      })
    ]);
    clearTimeout(startTimer);

    const home = await request(port, "/");
    assert.equal(home.status, 200);
    assert.match(home.headers["content-type"], /text\/html/);
    assert.equal(home.headers["referrer-policy"], "no-referrer");
    assert.match(home.headers["content-security-policy"], /frame-ancestors 'none'/);
    assert.ok(home.body.includes("Free Essentials Indy"));
    assert.ok(home.body.includes("resource-central-general-store"));

    const favicon = await request(port, "/assets/favicon.svg");
    assert.equal(favicon.status, 200);
    assert.match(favicon.headers["content-type"], /image\/svg\+xml/);

    const markdown = await request(port, "/resources.md");
    assert.equal(markdown.status, 200);
    assert.match(markdown.headers["content-type"], /text\/markdown/);

    const head = await request(port, "/", "HEAD");
    assert.equal(head.status, 200);
    assert.equal(head.body, "");

    const traversal = await request(port, "/%2e%2e/%2e%2e/etc/passwd");
    assert.equal(traversal.status, 403);
    assert.ok(!traversal.body.includes("root:"));

    const malformed = await request(port, "/%");
    assert.equal(malformed.status, 400);

    const afterMalformed = await request(port, "/");
    assert.equal(afterMalformed.status, 200);

    const post = await request(port, "/", "POST");
    assert.equal(post.status, 405);
    assert.equal(post.headers.allow, "GET, HEAD");
  } finally {
    child.kill();
    if (child.exitCode === null) {
      let exitTimer;
      await Promise.race([
        once(child, "exit"),
        new Promise((resolve) => {
          exitTimer = setTimeout(resolve, 2000);
        })
      ]);
      clearTimeout(exitTimer);
    }
  }
});
