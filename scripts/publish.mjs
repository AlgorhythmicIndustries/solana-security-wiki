import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createDocument } from "@mixmark-io/domino";
import { render, renderTools } from "../src/entry-server";
import { origin, pages } from "../src/data/navigation";
import { incidents } from "../src/data/incidents";
import { references, referenceByUrl } from "../src/data/references";
import { simds } from "../src/data/simds";
import { investigationDrafts } from "../src/data/investigationDrafts";
import {
  markdownPath,
  metadata,
  referenceRecord,
} from "../src/lib/publication";
import { asMarkdown } from "./markdown.mjs";
import { apiOrigin } from "./apiCatalog";
import { catalogPath } from "./discovery";

const incidentPath = (id) => "/incident/" + encodeURIComponent(id);
const reportPath = (d) => d.href.replace(/\.html$/, "");
const absolute = (path) => new URL(path, origin).href;

const newsHosts = new Set([
  "www.coindesk.com",
  "www.theblock.co",
  "decrypt.co",
  "cointelegraph.com",
  "blockworks.co",
  "thehackernews.com",
  "crypto.news",
  "thedefiant.io",
]);

function sourceInfo(source) {
  const url = new URL(source.url);
  const chainRecord =
    [
      "solscan.io",
      "explorer.solana.com",
      "etherscan.io",
      "mempool.space",
    ].includes(url.hostname) && /^\/(tx|account|address)\//.test(url.pathname);
  return {
    ...source,
    kind:
      source.kind ??
      (chainRecord
        ? "primary"
        : newsHosts.has(url.hostname)
          ? "secondary"
          : "unclassified"),
  };
}

function incidentRecord(i) {
  const report = investigationDrafts.find((d) => d.incidentId === i.id);
  const path = incidentPath(i.id);
  return {
    ...i,
    url: absolute(path),
    markdownUrl: absolute(markdownPath(path)),
    contentType: "wiki-incident",
    publishedAt: i.publishedAt ?? null,
    updatedAt: i.updatedAt ?? null,
    verifiedAt: i.verifiedAt ?? null,
    confirmedLossUsd: i.confirmedLossUsd ?? null,
    recoveredUsd: i.recoveredUsd ?? null,
    confidence: i.confidence ?? null,
    rootCauseStatus: i.rootCauseStatus ?? null,
    sources: i.sources.map(sourceInfo),
    referenceUrls: [
      ...new Set(
        i.sources
          .map((s) => referenceByUrl.get(s.url))
          .filter(Boolean)
          .map((ref) => absolute(ref.path)),
      ),
    ],
    investigationUrl: report ? absolute(reportPath(report)) : null,
    relatedUrls: (i.relatedIds ?? []).map((id) => absolute(incidentPath(id))),
    relatedSimds: simds
      .filter((s) => s.relatedIncidents.includes(i.id))
      .map((s) => s.id),
  };
}

function head(info) {
  const escaped = (s) =>
    s
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
  const md = absolute(markdownPath(new URL(info.url).pathname));
  return `<title>${escaped(info.name)} · Solana Security Wiki</title>
<meta name="description" content="${escaped(info.description)}">
<link rel="canonical" href="${escaped(info.url)}">
<link rel="alternate" type="text/markdown" href="${escaped(md)}">
<script type="application/ld+json">${JSON.stringify(info).replaceAll("<", "\\u003c")}</script>`;
}

function withHead(html, info) {
  return html
    .replace(/<title>[^<]*<\/title>/i, "")
    .replace(/<meta\s+name="description"[^>]*>/i, "")
    .replace("</head>", () => head(info) + "\n</head>");
}

function reportPage(draft) {
  const path = reportPath(draft);
  const url = absolute(path);
  const doc = createDocument(readFileSync("public" + draft.href, "utf8"));
  const article = doc.querySelector("main article");
  // The old sidebar is replaced by the shared navigation script in browsers.
  const brand = doc.querySelector(".sidebar h1");
  if (brand) brand.outerHTML = '<div class="brand">Solana Security Wiki</div>';
  let n = 0;
  for (const section of article.querySelectorAll("section.article-section")) {
    n++;
    if (!section.id) section.id = "report-section-" + n;
  }
  for (const figure of article.querySelectorAll("figure.flowmap")) {
    const captions = JSON.parse(figure.querySelector(".fm-caps").textContent);
    const details = doc.createElement("details");
    details.innerHTML = "<summary>Flow of funds in text</summary><ol></ol>";
    for (const [stage, text] of Object.entries(captions)) {
      if (stage === "0") continue;
      const li = doc.createElement("li");
      li.textContent = text;
      details.lastChild.appendChild(li);
    }
    figure.appendChild(details);
  }
  for (const chart of article.querySelectorAll("figure.ir-chart")) {
    const details = doc.createElement("details");
    const summary = doc.createElement("summary");
    summary.textContent = chart.querySelector("title").textContent + " in text";
    const desc = doc.createElement("p");
    desc.textContent = chart.querySelector("desc").textContent;
    const labels = doc.createElement("p");
    labels.textContent = Array.from(
      chart.querySelectorAll("text"),
      (label) => label.textContent,
    ).join(" · ");
    details.appendChild(summary);
    details.appendChild(desc);
    details.appendChild(labels);
    chart.appendChild(details);
  }
  const links = [
    ...new Set(
      Array.from(
        article.querySelectorAll("a[href]"),
        (a) => new URL(a.getAttribute("href"), url).href,
      ),
    ),
  ];
  const record = {
    ...draft,
    url,
    markdownUrl: absolute(markdownPath(path)),
    aiGenerated: true,
    incidentUrl: absolute(incidentPath(draft.incidentId)),
    evidenceFiles: links.filter((link) => link.endsWith(".csv")),
    linkedUrls: links.filter((link) => !link.startsWith(origin + "/")),
  };
  const info = {
    "@context": "https://schema.org",
    "@type": "Report",
    name: draft.title,
    url,
    description: "AI-generated investigation draft for " + draft.title,
    about: record.incidentUrl,
    creativeWorkStatus: "Draft",
  };
  article.insertAdjacentHTML("beforeend", renderTools(path));
  doc.head.insertAdjacentHTML(
    "beforeend",
    '<script defer src="/exports.js"></script>',
  );
  const html = withHead(
    "<!doctype html>\n" + doc.documentElement.outerHTML,
    info,
  );
  return { record, html, article };
}

export function publications(template) {
  const output = new Map();
  const index = [];
  const texts = [];
  const reports = [];
  function addPage(path, title, content) {
    const md = markdownPath(path);
    const text = asMarkdown(content, absolute(path));
    output.set(md, text);
    index.push(`- [${title}](${absolute(md)})`);
    texts.push(text);
  }

  for (const path of [...pages, ...incidents.map((i) => incidentPath(i.id))]) {
    const info = metadata(path);
    const body = render(path);
    const main = createDocument(body).querySelector("main");
    if (!main?.querySelector("h1"))
      throw new Error("Missing page heading " + path);
    addPage(path, info.name, main);
    if (template) {
      const html = withHead(template, info).replace(
        '<div id="root"></div>',
        () => `<div id="root" data-page="${path}">${body}</div>`,
      );
      output.set(path === "/" ? "/index.html" : path + ".html", html);
    }
  }
  index.push("\n## AI-generated investigation drafts\n");
  for (const draft of investigationDrafts) {
    const { record, html, article } = reportPage(draft);
    reports.push(record);
    addPage(reportPath(draft), draft.title, article);
    output.set(draft.href, html);
  }

  const json = (name, records) =>
    output.set(
      "/data/" + name + ".json",
      JSON.stringify(records, null, 2) + "\n",
    );
  json("incidents", incidents.map(incidentRecord));
  json("references", references.map(referenceRecord));
  json(
    "simds",
    simds.map((s) => ({
      ...s,
      url: absolute("/simds#" + s.id),
      incidentUrls: s.relatedIncidents
        .filter((id) => incidents.some((i) => i.id === id))
        .map((id) => absolute(incidentPath(id))),
    })),
  );
  json("investigations", reports);
  const guide = `# Solana Security Wiki

> Public incident records, security proposals, defender guides and on-chain investigation drafts.

## Data

- [Agent skills](${apiOrigin}/.well-known/agent-skills/index.json) — downloadable instructions for looking up and citing incidents
- [API catalog](${apiOrigin}${catalogPath}) — [OpenAPI](${apiOrigin}/openapi.json) and [usage examples](${apiOrigin}/api.md) for search, public datasets and [A2A lookup](${apiOrigin}/.well-known/agent-card.json)
- [Incidents](${origin}/data/incidents.json) — dates, loss estimates, sources, mitigations and related proposals
- [References and surveys](${origin}/data/references.json) — sourceUrl links to the original publication. incidentUrls and referenceUrls connect exact URL citations in both directions.
- [Security proposals](${origin}/data/simds.json) — phase, analysis, dependencies and references
- [Investigation drafts](${origin}/data/investigations.json) — AI-generated notes, evidence links and transaction CSVs
- [Sitemap](${origin}/sitemap.xml) — canonical HTML pages
- [All pages in Markdown](${origin}/llms-full.txt)

## Reading the records

Each JSON file is an array. Use the url field for citations. The date field describes the event or report record. Publication and verification dates are separate. Null or absent fields mean unknown. Zero means a recorded zero. Estimated, confirmed and recovered USD amounts are separate. Do not add them together. Check lossDescription for scope and uncertainty. Mitigated can indicate a patch or reimbursement and does not imply full recovery.

Source kind identifies primary evidence, secondary coverage or unclassified links. A transaction supports observations on chain and cannot by itself establish the cause. Confidence and rootCauseStatus are unset unless recorded. Investigation drafts are AI generated. Check their evidence against primary sources and the corresponding wiki article.

## Wiki pages and incidents

`;
  output.set("/llms.txt", guide + index.join("\n") + "\n");
  output.set("/llms-full.txt", guide + texts.join("\n---\n\n"));
  return output;
}

if (import.meta.env.PROD) {
  const template = readFileSync("dist/index.html", "utf8");
  if (!template.includes('<div id="root"></div>'))
    throw new Error("Missing empty React mount in index.html");
  for (const [path, contents] of publications(template)) {
    mkdirSync(dirname("dist" + path), { recursive: true });
    writeFileSync("dist" + path, contents);
  }
}
