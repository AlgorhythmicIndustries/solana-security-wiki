import assert from "node:assert/strict";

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
