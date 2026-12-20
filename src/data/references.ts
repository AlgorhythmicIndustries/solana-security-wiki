import { incidents } from "./incidents";
import {
  academicSurveys,
  handbooksAndStandards,
  historicalSurveys,
  incidentTrackers,
  securityReportsAndSurveys,
} from "./miscResources";

export const collections = [
  { id: "historical-surveys", label: "Surveys", items: historicalSurveys },
  { id: "trackers", label: "Trackers", items: incidentTrackers },
  { id: "reports", label: "Reports", items: securityReportsAndSurveys },
  { id: "guides", label: "Guides", items: handbooksAndStandards },
  { id: "academic", label: "Papers", items: academicSurveys },
];

export const references = collections
  .flatMap(({ id, items }) =>
    items.map((item) => ({
      ...item,
      collection: id,
      path: `/references/${item.id}`,
      incidentIds: [] as string[],
    })),
  )
  .sort((a, b) => a.cover - b.cover);

export type LibrarySource = (typeof references)[number];
export const referenceByUrl = new Map(references.map((ref) => [ref.url, ref]));
export const referenceById = new Map(references.map((ref) => [ref.id, ref]));

// Treat only exact URLs as citations. A publisher may have many unrelated articles.
export const citedIncidents = incidents.flatMap(
  ({ id, title, date, summary, sources }) => {
    const referenceIds: string[] = [];
    for (const url of new Set(sources.map((source) => source.url))) {
      const ref = referenceByUrl.get(url);
      if (ref) {
        ref.incidentIds.push(id);
        referenceIds.push(ref.id);
      }
    }
    return referenceIds.length
      ? [{ id, path: `/incident/${id}`, title, date, summary, referenceIds }]
      : [];
  },
);

export const sharedIncidents = citedIncidents.filter(
  (i) => i.referenceIds.length > 1,
);
