import { references } from "./references";

export const primary = [
  ["/", "Timeline"],
  ["/investigations", "Investigations"],
  ["/trends", "Trends"],
  ["/checklist", "Checklist"],
];

export const resources = [
  ["/simds", "Security SIMDs"],
  ["/quantum-migration", "Quantum migration"],
  ["/videos", "Video resources"],
  ["/resources", "Tools & audit reports"],
  ["/references", "References & surveys"],
];

export const origin = "https://solana-security-wiki.pages.dev";
export const pages = [
  ...new Set([...primary, ...resources].map(([path]) => path.split("#")[0])),
  ...references.map(({ path }) => path),
];
