import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL(".", import.meta.url)));
const port = Number(process.env.PORT ?? 4173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};
const securityHeaders = {
  "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "geolocation=(), camera=(), microphone=()"
};

function send(request, response, status, message, extraHeaders = {}) {
  response.writeHead(status, {
    ...securityHeaders,
    "Content-Type": "text/plain; charset=utf-8",
    ...extraHeaders
  });
  response.end(request.method === "HEAD" ? undefined : message);
}

const server = createServer((request, response) => {
  const method = request.method ?? "GET";
  if (method !== "GET" && method !== "HEAD") {
    send(request, response, 405, "Method not allowed", { Allow: "GET, HEAD" });
    return;
  }

  let requestPath;
  try {
    requestPath = decodeURIComponent((request.url ?? "/").split("?")[0]);
  } catch {
    send(request, response, 400, "Bad request");
    return;
  }

  if (requestPath.includes("\0")) {
    send(request, response, 400, "Bad request");
    return;
  }

  let filePath = resolve(root, `.${requestPath}`);
  if (filePath !== root && !filePath.startsWith(`${root}${sep}`)) {
    send(request, response, 403, "Forbidden");
    return;
  }

  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, "index.html");
  }

  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    send(request, response, 404, "Not found");
    return;
  }

  const stream = createReadStream(filePath);
  stream.on("error", () => {
    if (!response.headersSent) {
      send(request, response, 500, "Could not read file");
    } else {
      response.destroy();
    }
  });
  response.writeHead(200, {
    ...securityHeaders,
    "Content-Type": types[extname(filePath)] ?? "application/octet-stream"
  });
  if (method === "HEAD") {
    stream.destroy();
    response.end();
    return;
  }
  stream.pipe(response);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Free Essentials Indy is running at http://localhost:${port}`);
  console.log("Press Ctrl+C to stop.");
});
