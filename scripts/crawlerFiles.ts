import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import type { Connect, Plugin } from "vite";
import { apiFiles, apiOrigin } from "./apiCatalog";
import {
  catalogLink,
  catalogPath,
  catalogType,
  homepageLinks,
} from "./discovery";
import { incidents } from "../src/data/incidents";
import { investigationDrafts } from "../src/data/investigationDrafts";
import { origin, pages } from "../src/data/navigation";

const skillsRoot = "/.well-known/agent-skills/";
const skillPaths = readdirSync("public" + skillsRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map(({ name }) => skillsRoot + name + "/SKILL.md")
  .sort();

function skillsIndex() {
  const skills = skillPaths.map((path) => {
    const bytes = readFileSync("public" + path);
    // Published skills use two plain, single-line frontmatter fields.
    const meta = /^---\r?\nname: (.+)\r?\ndescription: (.+)\r?\n---\r?\n/.exec(
      bytes.toString("utf8"),
    );
    if (!meta) throw new Error("Invalid skill frontmatter in " + path);
    const [, name, description] = meta;
    return {
      name,
      type: "skill-md",
      description,
      url: apiOrigin + path,
      digest: "sha256:" + createHash("sha256").update(bytes).digest("hex"),
    };
  });
  const $schema = "https://schemas.agentskills.io/discovery/0.2.0/schema.json";
  return JSON.stringify({ $schema, skills }, null, 2) + "\n";
}

function sitemap() {
  const paths = new Set([
    ...pages,
    ...incidents.map(({ id }) => `/incident/${encodeURIComponent(id)}`),
    // Pages redirects the public report links to extensionless URLs.
    ...investigationDrafts.map(({ href }) => href.replace(/\.html$/, "")),
  ]);

  const urls = [...paths].map((path) => {
    const loc = new URL(path, origin).href.replaceAll("&", "&amp;");
    return `  <url><loc>${loc}</loc></url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
}

const discoveryHeaders: Connect.NextHandleFunction = (req, res, next) => {
  const path = req.url?.split("?")[0];
  if (
    path?.startsWith(skillsRoot) &&
    path !== skillsRoot + "index.json" &&
    !skillPaths.includes(path)
  ) {
    res.writeHead(404).end();
    return;
  }
  if (path === "/") res.setHeader("Link", homepageLinks);
  if (path === catalogPath) {
    res.setHeader("Link", catalogLink);
    res.setHeader("Content-Type", catalogType);
  }
  next();
};

export function crawlerFiles(): Plugin {
  const files = [
    ...apiFiles,
    {
      fileName: skillsRoot.slice(1) + "index.json",
      type: "application/json",
      get source() {
        return skillsIndex();
      },
    },
    {
      fileName: "robots.txt",
      type: "text/plain",
      source: `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
    },
    { fileName: "sitemap.xml", type: "application/xml", source: sitemap() },
  ];

  return {
    name: "wiki-crawler-files",
    generateBundle() {
      for (const { fileName, source } of files) {
        this.emitFile({ type: "asset", fileName, source });
      }
    },
    configurePreviewServer(server) {
      server.middlewares.use(discoveryHeaders);
    },
    configureServer(server) {
      server.middlewares.use(discoveryHeaders);
      let generated: Map<string, string> | undefined;
      server.watcher.on("change", () => {
        generated = undefined;
      });
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split("?")[0];
        if (
          !path ||
          path.startsWith(skillsRoot) ||
          !/^\/(?:llms(?:-full)?\.txt|data\/[^/]+\.json|investigations\/[^/]+\.html|.+\.md)$/.test(
            path,
          )
        )
          return next();
        try {
          const { publications } = await server.ssrLoadModule(
            "/scripts/publish.mjs",
          );
          generated ??= publications();
          const text = generated?.get(path);
          if (!text) return next();
          const mime = path.endsWith(".html")
            ? "text/html"
            : path.endsWith(".json")
              ? "application/json"
              : path.endsWith(".md")
                ? "text/markdown"
                : "text/plain";
          res.setHeader("Content-Type", mime + "; charset=utf-8");
          res.end(text);
        } catch (error) {
          next(error);
        }
      });
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split("?")[0];
        const file = files.find(({ fileName }) => path === "/" + fileName);
        if (!file) return next();
        if (!res.hasHeader("Content-Type"))
          res.setHeader("Content-Type", file.type + "; charset=utf-8");
        res.end(file.source);
      });
    },
  };
}
