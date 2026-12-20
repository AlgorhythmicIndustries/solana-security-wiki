import { origin } from "../data/navigation";
import { referenceById, type LibrarySource } from "../data/references";
import { getIncidentById } from "../data/incidents";

const descriptions: Record<string, [string, string]> = {
  "/": [
    "Incident timeline",
    "Search the Solana security archive by date, category and incident. Loss estimates are approximate.",
  ],
  "/investigations": [
    "Investigations",
    "AI-generated on-chain investigation drafts, evidence and links to the corresponding incident articles.",
  ],
  "/trends": [
    "Security trends",
    "Solana incident counts, estimated losses and changing attack patterns by year and category.",
  ],
  "/checklist": [
    "Defender checklist",
    "Prioritized security checks for teams building and operating on Solana.",
  ],
  "/simds": [
    "Security SIMDs",
    "Security-related Solana Improvement Documents, lifecycle phases, dependencies and sources.",
  ],
  "/quantum-migration": [
    "Post-quantum migration",
    "Solana migration milestones, implementation guides and references.",
  ],
  "/resources": [
    "Tools & audit reports",
    "Solana security tools, curated lists and public audit reports.",
  ],
  "/references": [
    "References & surveys",
    "Explore security research, incident trackers, surveys and their citations in the Solana Security Wiki.",
  ],
  "/videos": [
    "Video resources",
    "Talks, courses and guides about Solana security and auditing.",
  ],
};

export function markdownPath(path: string) {
  return path === "/" ? "/index.md" : path + ".md";
}

export function referenceRecord(ref: LibrarySource) {
  const {
    url,
    title,
    shortTitle,
    id,
    description,
    author,
    collection,
    tag,
    path,
    incidentIds,
  } = ref;
  return {
    id,
    title,
    shortTitle,
    description,
    author,
    collection,
    tag,
    url: origin + path,
    sourceUrl: url,
    markdownUrl: origin + markdownPath(path),
    incidentIds,
    incidentUrls: incidentIds.map(
      (id) => origin + "/incident/" + encodeURIComponent(id),
    ),
  };
}

export function metadata(path: string) {
  const reference = path.startsWith("/references/")
    ? referenceById.get(path.slice("/references/".length))
    : undefined;
  const incident = path.startsWith("/incident/")
    ? getIncidentById(path.slice(10))
    : undefined;
  const [title, description] = incident
    ? [incident.title, incident.summary]
    : reference
      ? [reference.title, reference.description]
      : (descriptions[path] ?? descriptions["/"]);
  return {
    "@context": "https://schema.org",
    "@type": incident ? "Article" : "WebPage",
    name: title,
    description,
    url: origin + path,
    ...(reference && {
      citation: {
        "@type": "CreativeWork",
        name: reference.title,
        url: reference.url,
      },
    }),
    ...(incident && {
      headline: title,
      identifier: incident.id,
      temporalCoverage: [incident.date, incident.endDate]
        .filter(Boolean)
        .join("/"),
      keywords: incident.tags,
      citation: incident.sources.map(({ label, url }) => ({
        "@type": "CreativeWork",
        name: label,
        url,
      })),
      datePublished: incident.publishedAt,
      dateModified: incident.updatedAt,
    }),
  };
}
