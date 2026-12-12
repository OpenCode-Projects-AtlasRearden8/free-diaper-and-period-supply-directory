import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(root, "..", "data", "resources.json"), "utf8"));
const urls = [...new Set(data.resources.map((resource) => resource.url))];
const acceptedBlocked = new Set([403, 429]);
let failures = 0;

console.log(`Checking ${urls.length} source links. This uses the network.`);

for (const url of urls) {
  try {
    const response = await fetch(url, {
      redirect: "follow",
      headers: {
        "User-Agent": "FreeEssentialsIndyLinkCheck/1.0 (+local community directory)"
      },
      signal: AbortSignal.timeout(20000)
    });
    const blocked = acceptedBlocked.has(response.status);
    const ok = response.ok || response.status === 202 || response.status === 304 || blocked;
    if (!ok) failures += 1;
    console.log(`${String(response.status).padEnd(4)} ${blocked ? "BLOCKED " : ok ? "OK      " : "FAIL    "} ${url}`);
    if (response.url !== url) console.log(`     -> ${response.url}`);
  } catch (error) {
    failures += 1;
    console.log(`ERR  FAIL    ${url}`);
    console.log(`     ${error.name}: ${error.message}`);
  }
}

if (failures > 0) {
  console.log(`\n${failures} link(s) failed. Open them in a browser before changing the directory.`);
  process.exitCode = 1;
} else {
  console.log("\nAll source links responded. Open 403/429 results by hand if any were listed.");
}
