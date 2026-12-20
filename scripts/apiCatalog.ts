// Use the custom domain where Cloudflare serves Search for Agents.
export const apiOrigin = "https://solanasecuritywiki.xyz";
export const catalogPath = "/.well-known/api-catalog";
export const catalogType = "application/linkset+json";
export const catalogLink = `<${catalogPath}>; rel="api-catalog"; type="${catalogType}"`;

const string = { type: "string" };
const uri = { type: "string", format: "uri" };
const strings = { type: "array", items: string };
const urls = { type: "array", items: uri };
const amount = { type: ["number", "null"] };
const nullableText = { type: ["string", "null"] };
const source = { label: string, url: uri };

function collection(
  name: string,
  summary: string,
  description: string,
  properties: Record<string, object>,
  optional: Record<string, object> = {},
) {
  const item = {
    type: "object",
    required: Object.keys(properties),
    properties: { ...properties, ...optional },
  };
  return {
    path: `/data/${name}.json`,
    get: {
      operationId: name,
      summary,
      description,
      responses: {
        200: {
          description: "Complete collection",
          content: {
            "application/json": { schema: { type: "array", items: item } },
          },
        },
      },
    },
  };
}

const endpoints = [
  {
    path: "/.well-known/search",
    get: {
      operationId: "search",
      summary: "Search the wiki",
      description:
        "Pass keywords or a question in the URL-encoded q parameter. Cloudflare returns Markdown passages with source URLs and relevance scores. Omit q for usage instructions.",
      parameters: [
        {
          name: "q",
          in: "query",
          schema: { type: "string", maxLength: 8000 },
          example: "wallet security",
        },
      ],
      responses: {
        200: {
          description: "Search results or usage instructions",
          content: { "text/markdown": { schema: string } },
        },
        503: { description: "Search unavailable. Honor Retry-After." },
      },
    },
  },
  collection(
    "incidents",
    "Security incidents",
    "Use id to join records and url to cite the article. Keep estimates, confirmed losses and recoveries separate. Read lossDescription for scope and uncertainty.",
    {
      id: string,
      title: string,
      date: string,
      category: string,
      severity: string,
      summary: string,
      url: uri,
      markdownUrl: uri,
      contentType: string,
      estimatedLossUsd: amount,
      confirmedLossUsd: amount,
      recoveredUsd: amount,
      publishedAt: nullableText,
      updatedAt: nullableText,
      verifiedAt: nullableText,
      confidence: nullableText,
      rootCauseStatus: nullableText,
      tags: strings,
      sources: {
        type: "array",
        items: {
          type: "object",
          properties: { ...source, kind: string },
          required: ["label", "url", "kind"],
        },
      },
      investigationUrl: { type: ["string", "null"], format: "uri" },
      referenceUrls: urls,
      relatedUrls: urls,
      relatedSimds: strings,
    },
    {
      endDate: string,
      lossDescription: string,
      mitigated: { type: "boolean" },
      details: string,
      rootCause: string,
      response: string,
      lesson: string,
      mitigations: strings,
      relatedIds: strings,
    },
  ),
  collection(
    "references",
    "References and surveys",
    "Follow sourceUrl to the original publication. incidentIds and incidentUrls identify wiki articles citing that exact source.",
    {
      id: string,
      title: string,
      shortTitle: string,
      description: string,
      author: string,
      collection: string,
      tag: string,
      url: uri,
      sourceUrl: uri,
      markdownUrl: uri,
      incidentIds: strings,
      incidentUrls: urls,
    },
  ),
  collection(
    "simds",
    "Security proposals",
    "Look up Solana Improvement Documents by id. Check phase and phaseDetail for progress, dependencies for prerequisite proposals and incidentUrls for related incidents.",
    {
      id: string,
      number: { type: ["integer", "null"] },
      title: string,
      phase: string,
      phaseDetail: string,
      category: string,
      shortDescription: string,
      securityImplications: string,
      relatedIncidents: strings,
      supersedes: strings,
      dependencies: strings,
      sources: {
        type: "array",
        items: {
          type: "object",
          properties: source,
          required: ["label", "url"],
        },
      },
      url: uri,
      incidentUrls: urls,
    },
  ),
  collection(
    "investigations",
    "Investigation drafts",
    "Join incidentId to the incident's id. These reports are AI-generated drafts. Check the evidenceFiles CSVs, linked sources and corresponding incident article before citing findings.",
    {
      incidentId: string,
      title: string,
      date: string,
      href: string,
      status: string,
      published: { type: "boolean" },
      aiGenerated: { type: "boolean" },
      url: uri,
      markdownUrl: uri,
      incidentUrl: uri,
      evidenceFiles: urls,
      linkedUrls: urls,
    },
  ),
];

const spec = {
  openapi: "3.1.0",
  info: { title: "Solana Security Wiki", version: "1.0.0" },
  servers: [{ url: apiOrigin }],
  paths: Object.fromEntries(endpoints.map(({ path, get }) => [path, { get }])),
};

const catalog = {
  linkset: endpoints.map(({ path }) => ({
    anchor: apiOrigin + path,
    "service-desc": [
      { href: apiOrigin + "/openapi.json", type: "application/json" },
    ],
    "service-doc": [{ href: apiOrigin + "/api.md", type: "text/markdown" }],
  })),
};

const guide = `# Solana Security Wiki API

Use HTTP GET without authentication. The four JSON endpoints each return a complete array. Filter locally. A missing or null value means unknown. A zero is a recorded zero.

[API catalog](${apiOrigin}${catalogPath}) · [OpenAPI 3.1](${apiOrigin}/openapi.json)

${endpoints
  .map(({ path, get }) => {
    const query = "parameters" in get
      ? "?q=" + encodeURIComponent(get.parameters[0].example)
      : "";
    return `## ${get.summary}

${get.description}

    curl -fsS '${apiOrigin}${path}${query}'
`;
  })
  .join("\n")}`;

export const apiFiles = [
  {
    fileName: catalogPath.slice(1),
    type: catalogType,
    source: JSON.stringify(catalog, null, 2) + "\n",
  },
  {
    fileName: "openapi.json",
    type: "application/json",
    source: JSON.stringify(spec, null, 2) + "\n",
  },
  { fileName: "api.md", type: "text/markdown", source: guide },
];
