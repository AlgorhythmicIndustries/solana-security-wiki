import { origin } from "../data/navigation";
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
    "Tools, audits and references",
    "Solana security tools, audit reports, incident databases and surveys.",
  ],
  "/videos": [
    "Video resources",
    "Talks, courses and guides about Solana security and auditing.",
  ],
};

export function markdownPath(path: string) {
  return path === "/" ? "/index.md" : path + ".md";
}

export function metadata(path: string) {
  const incident = path.startsWith("/incident/")
    ? getIncidentById(path.slice(10))
    : undefined;
  const [title, description] = incident
    ? [incident.title, incident.summary]
    : (descriptions[path] ?? descriptions["/"]);
  return {
    "@context": "https://schema.org",
    "@type": incident ? "Article" : "WebPage",
    name: title,
    description,
    url: origin + path,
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
