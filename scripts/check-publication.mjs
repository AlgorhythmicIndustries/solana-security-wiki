import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
  "Verified HTML, metadata, Markdown and data exports for",
  urls.length,
  "pages",
);
