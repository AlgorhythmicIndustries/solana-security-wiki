import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { createDocument } from "@mixmark-io/domino";

const read = (path) => readFileSync("dist" + path, "utf8");
const records = (name) => JSON.parse(read("/data/" + name + ".json"));
const guide = read("/llms.txt");
const full = read("/llms-full.txt");
const urls = Array.from(
  read("/sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g),
  (m) => m[1],
);
const archive = JSON.parse(readFileSync("src/data/incidents.json", "utf8"));
const incidents = records("incidents");
const library = records("references");
const proposals = records("simds");
const reports = records("investigations");

const apiOrigin = "https://solanasecuritywiki.xyz";
const skillsRoot = "/.well-known/agent-skills/";
const index = JSON.parse(read(skillsRoot + "index.json"));
assert.equal(
  index.$schema,
  "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
);
assert.ok(guide.includes(apiOrigin + skillsRoot + "index.json"));
assert.ok(index.skills.length > 0);
assert.equal(
  new Set(index.skills.map((skill) => skill.name)).size,
  index.skills.length,
);
for (const skill of index.skills) {
  assert.match(skill.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(skill.name.length <= 64);
  assert.ok(skill.description.trim() && skill.description.length <= 1024);
  assert.equal(skill.type, "skill-md");
  const path = skillsRoot + skill.name + "/SKILL.md";
  assert.equal(skill.url, apiOrigin + path);
  const bytes = readFileSync("dist" + path);
  assert.equal(
    skill.digest,
    "sha256:" + createHash("sha256").update(bytes).digest("hex"),
  );
}

const catalogPath = "/.well-known/api-catalog";
const { linkset } = JSON.parse(read(catalogPath));
const spec = JSON.parse(read("/openapi.json"));
const docs = read("/api.md");
const cardPath = "/.well-known/agent-card.json";
const card = JSON.parse(read(cardPath));
assert.ok(card.name && card.description && card.version);
assert.ok(card.capabilities && card.skills.length > 0);
for (const skill of card.skills)
  assert.ok(skill.id && skill.name && skill.description && skill.tags.length);
assert.deepEqual(card.supportedInterfaces[0], {
  url: apiOrigin + "/a2a",
  protocolBinding: "JSONRPC",
  protocolVersion: "1.0",
});
assert.ok(JSON.parse(read("/_routes.json")).include.includes("/a2a"));
assert.ok(
  docs.includes(apiOrigin + cardPath) && guide.includes(apiOrigin + cardPath),
);
const endpoints = [
  "/a2a",
  "/.well-known/search",
  ...readdirSync("dist/data")
    .filter((file) => file.endsWith(".json"))
    .map((file) => "/data/" + file),
];
assert.ok(guide.includes(apiOrigin + catalogPath));
assert.ok(
  read("/_headers").includes(
    catalogPath + "\n  Content-Type: application/linkset+json",
  ),
);
assert.equal(spec.openapi, "3.1.0");
assert.equal(spec.servers[0].url, apiOrigin);
assert.deepEqual(
  linkset.map(({ anchor }) => anchor).sort(),
  endpoints.map((path) => apiOrigin + path).sort(),
);
for (const entry of linkset) {
  const path = new URL(entry.anchor).pathname;
  assert.equal(entry["service-desc"][0].href, apiOrigin + "/openapi.json");
  assert.equal(entry["service-doc"][0].href, apiOrigin + "/api.md");
  assert.ok(docs.includes(entry.anchor), path);
  if (path === "/a2a") {
    assert.equal(spec.paths[path].post.externalDocs.url, apiOrigin + cardPath);
    continue;
  }
  const content = spec.paths[path].get.responses[200].content;
  if (path === "/.well-known/search") {
    assert.ok(content["text/markdown"]);
    continue;
  }
  const { items } = content["application/json"].schema;
  for (const record of JSON.parse(read(path))) {
    for (const key of items.required)
      assert.ok(key in record, path + " " + key);
    for (const key of Object.keys(record))
      assert.ok(key in items.properties, path + " " + key);
  }
}

assert.equal(incidents.length, archive.length);
assert.equal(
  proposals.length,
  JSON.parse(readFileSync("src/data/simds.json", "utf8")).simds.length,
);
assert.equal(new Set(urls).size, urls.length);
assert.ok(urls.length > incidents.length + reports.length);
assert.ok(read("/robots.txt").includes(new URL("/sitemap.xml", urls[0]).href));

for (const url of urls) {
  const { pathname, origin } = new URL(url);
  const path = pathname === "/" ? "/index" : pathname;
  const doc = createDocument(read(path + ".html"));
  assert.equal(doc.querySelectorAll("h1").length, 1, url);
  assert.ok(doc.querySelector("main h1")?.textContent, url);
  assert.equal(
    doc.querySelector('link[rel="canonical"]').getAttribute("href"),
    url,
  );
  assert.equal(
    JSON.parse(
      doc.querySelector('script[type="application/ld+json"]').textContent,
    ).url,
    url,
  );
  assert.equal(
    doc.querySelector('link[type="text/markdown"]').getAttribute("href"),
    origin + path + ".md",
  );
  assert.ok(doc.querySelector("[data-copy-markdown]"), url);
  const md = read(path + ".md");
  assert.ok(md.includes("[Source page](" + url + ")"), url);
  assert.ok(guide.includes(origin + path + ".md"), url);
  assert.ok(full.includes(md), url);
}
const libraryMarkdown = read("/references.md");
assert.ok(guide.includes("/data/references.json"));
assert.ok(library.length > 0);
for (const key of ["id", "url", "sourceUrl"]) {
  assert.equal(
    new Set(library.map((ref) => ref[key])).size,
    library.length,
    key,
  );
}
for (const ref of library) {
  const matches = incidents.filter((i) =>
    i.sources.some((s) => s.url === ref.sourceUrl),
  );
  assert.ok(
    urls.includes(ref.url) && libraryMarkdown.includes(ref.url),
    ref.id,
  );
  assert.deepEqual(
    ref.incidentIds,
    matches.map((i) => i.id),
    ref.id,
  );
  assert.deepEqual(
    ref.incidentUrls,
    matches.map((i) => i.url),
    ref.id,
  );
  const md = read(new URL(ref.markdownUrl).pathname);
  assert.ok(md.includes(ref.sourceUrl), ref.id);
  for (const incident of matches) {
    assert.ok(md.includes(incident.url), incident.id);
    assert.ok(
      read(new URL(incident.markdownUrl).pathname).includes(ref.url),
      ref.id,
    );
  }
}
for (const entry of archive) {
  const record = incidents.find((i) => i.id === entry.id);
  assert.ok(urls.includes(record.url), entry.id);
  const expected = library.filter((ref) => ref.incidentIds.includes(entry.id));
  assert.deepEqual(
    record.referenceUrls.toSorted(),
    expected.map((ref) => ref.url).sort(),
    entry.id,
  );
  assert.equal(record.estimatedLossUsd, entry.estimatedLossUsd);
  assert.deepEqual(
    record.sources.map((s) => s.url),
    entry.sources.map((s) => s.url),
  );
  assert.ok(read(new URL(record.markdownUrl).pathname).includes("## Summary"));
}
for (const report of reports) {
  assert.ok(
    report.aiGenerated &&
      urls.includes(report.url) &&
      urls.includes(report.incidentUrl),
    report.href,
  );
  for (const csv of report.evidenceFiles)
    assert.ok(read(new URL(csv).pathname).length);
}
const tracker = createDocument(read("/simds.html"));
for (const proposal of proposals)
  assert.ok(tracker.getElementById(proposal.id), proposal.id);
console.log(
  "Verified API catalog, HTML, metadata, Markdown and data exports for",
  urls.length,
  "pages",
);
