import assert from "node:assert/strict";
import { createHash } from "node:crypto";

const home = new URL("/", process.argv[2] ?? "http://127.0.0.1:8788");
const resources = [
  ["/.well-known/api-catalog", "api-catalog", "application/linkset+json"],
  ["/openapi.json", "service-desc", "application/json"],
  ["/api.md", "service-doc", "text/markdown"],
  ["/llms.txt", "describedby", "text/plain"],
];

for (const method of ["GET", "HEAD"]) {
  const response = await fetch(home, { method, redirect: "error" });
  assert.equal(response.status, 200, method);
  const links = response.headers.get("link") ?? "";
  for (const [path, rel, type] of resources) {
    const link = `<${path}>; rel="${rel}"; type="${type}"`;
    assert.ok(links.includes(link), `${method} / missing ${link}`);
  }
  await response.body?.cancel();
}

for (const [path, , type] of resources) {
  const response = await fetch(new URL(path, home), { redirect: "error" });
  assert.equal(response.status, 200, path);
  assert.equal(response.headers.get("content-type")?.split(";")[0], type, path);
  assert.ok((await response.text()).trim(), path);
}
console.log(
  "Verified homepage discovery headers and all four resources on",
  home.origin,
);

const indexUrl = new URL("/.well-known/agent-skills/index.json", home);
async function getSkillFile(url, type) {
  for (const method of ["HEAD", "GET"]) {
    const response = await fetch(url, { method, redirect: "error" });
    assert.equal(response.status, 200, method + " " + url);
    assert.equal(response.headers.get("content-type")?.split(";")[0], type);
    if (method === "GET") return response;
  }
}
const index = await (await getSkillFile(indexUrl, "application/json")).json();
assert.ok(index.skills.length);
for (const skill of index.skills) {
  // Check the same deployment even when testing a local build.
  const url = new URL(new URL(skill.url, indexUrl).pathname, home);
  const file = await getSkillFile(url, "text/markdown");
  const bytes = new Uint8Array(await file.arrayBuffer());
  assert.equal(
    skill.digest,
    "sha256:" + createHash("sha256").update(bytes).digest("hex"),
  );
}
const missing = await fetch(new URL("missing-skill/SKILL.md", indexUrl), {
  method: "HEAD",
});
assert.equal(missing.status, 404);
console.log("Verified skill discovery and artifact digests on", home.origin);
