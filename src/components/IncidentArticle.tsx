import { Link, useLocation } from "react-router-dom";
import { getIncidentById, incidents } from "../data/incidents";
import { referenceByUrl } from "../data/references";
import { getInvestigationDraft } from "../data/investigationDrafts";
import { categoryLabel, formatDate, formatUsd } from "../lib/format";
import type { Incident } from "../types";
import { Compare } from "./Compare";
import { useWideScreen } from "../lib/useWideScreen";

function Loss({ inc }: { inc: Incident }) {
  return (
    <>
      <strong>
        {inc.estimatedLossUsd == null
          ? "No estimate"
          : formatUsd(inc.estimatedLossUsd)}
      </strong>
      {inc.lossDescription && (
        <details className="loss-notes" key={inc.id}>
          <summary>Loss details</summary>
          <p>{inc.lossDescription}</p>
        </details>
      )}
    </>
  );
}

function Sources({ inc }: { inc: Incident }) {
  return (
    <ol className="sources-list">
      {inc.sources.map((s) => {
        const reference = referenceByUrl.get(s.url);
        return (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer">
              {s.label}
            </a>
            {reference && (
              <div className="source-library-link">
                <Link to={reference.path}>
                  {reference.author} in the library ·{" "}
                  {reference.incidentIds.length}{" "}
                  {reference.incidentIds.length === 1
                    ? "citation"
                    : "citations"}{" "}
                  →
                </Link>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function CompareIncidents({
  inc,
  suggested,
  timeline,
}: {
  inc: Incident;
  suggested?: Incident;
  timeline?: boolean;
}) {
  return (
    <Compare
      label="Compare incidents"
      current={inc}
      pin={timeline ? "incident" : undefined}
      entries={incidents}
      suggested={suggested}
      fields={[
        [
          "Date",
          (i) =>
            formatDate(i.date) +
            (i.endDate ? " – " + formatDate(i.endDate) : ""),
        ],
        ["Category", (i) => categoryLabel(i.category)],
        [
          "Severity",
          (i) => (
            <span className={`severity severity-${i.severity}`}>
              {i.severity}
            </span>
          ),
        ],
        ["Est. loss", (i) => <Loss inc={i} />],
        ["Summary", (i) => i.summary],
        ["Root cause", (i) => i.rootCause],
        ["Response", (i) => i.response],
        ["Lessons learned", (i) => i.lesson],
        ["Mitigations", (i) => i.mitigations?.map((m) => <p key={m}>{m}</p>)],
        ["References", (i) => <Sources inc={i} />],
      ]}
    />
  );
}

export function IncidentArticle({
  inc,
  preview = false,
}: {
  inc: Incident;
  preview?: boolean;
}) {
  const wide = useWideScreen();
  const { search } = useLocation();
  const related = (inc.relatedIds ?? [])
    .map(getIncidentById)
    .filter((r) => r !== undefined);
  const investigation = getInvestigationDraft(inc.id);
  const sections = [
    { id: "summary", label: "Summary", text: inc.summary },
    { id: "details", label: "Details", text: inc.details },
    { id: "root-cause", label: "Root cause", text: inc.rootCause },
    { id: "response", label: "Response", text: inc.response },
    { id: "lessons", label: "Lessons learned", text: inc.lesson },
    {
      id: "mitigations",
      label: "Mitigations that would have helped",
      text: inc.mitigations?.length && inc.mitigations,
    },
  ].filter((s) => s.text);
  const Title = preview ? "h2" : "h1";
  return (
    <div className={preview ? "incident-preview" : "incident-layout"}>
      {!preview && (
        <nav className="incident-nav" aria-label="Incident sections">
          <Link to="/">← Timeline</Link>
          {!wide && new URLSearchParams(search).has("compare") && (
            <CompareIncidents inc={inc} />
          )}
          {wide && (
            <div>
              <h2 className="reader-label">On this page</h2>
              {sections.map(({ id, label }) => (
                <a href={`#${id}`} key={id}>
                  {id === "mitigations" ? "Mitigations" : label}
                </a>
              ))}
              <CompareIncidents inc={inc} suggested={related[0]} />
            </div>
          )}
        </nav>
      )}
      <article className="article">
        <Title className="incident-heading">{inc.title}</Title>
        <p className="muted">
          <time dateTime={inc.date}>{formatDate(inc.date)}</time>
          {inc.endDate && (
            <>
              {" "}
              – <time dateTime={inc.endDate}>{formatDate(inc.endDate)}</time>
            </>
          )}{" "}
          · {categoryLabel(inc.category)} · Severity: {inc.severity}
        </p>
        {(inc.estimatedLossUsd !== null || inc.lossDescription) &&
          (preview ? (
            <div className="preview-loss">
              Estimated loss · <Loss inc={inc} />
            </div>
          ) : (
            <p>
              {inc.estimatedLossUsd == null ? (
                <strong>Loss details: </strong>
              ) : (
                <>
                  <strong>Estimated loss:</strong>{" "}
                  {formatUsd(inc.estimatedLossUsd)}
                  {inc.lossDescription && " — "}
                </>
              )}
              {inc.lossDescription}
            </p>
          ))}
        {inc.mitigated && (
          <p style={{ color: "var(--ok)" }}>
            Recovery / reimbursement or preemptive patch noted in sources.
          </p>
        )}
        {sections.map(({ id, label, text }) => (
          <section className="article-section" id={id} key={id}>
            <h2>{label}</h2>
            {Array.isArray(text) ? (
              <ul className="checklist">
                {text.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            ) : (
              <p>{text}</p>
            )}
          </section>
        ))}
      </article>
      <aside className="article incident-context">
        {inc.tags.length > 0 && (
          <section className="article-section" id="tags">
            <h2>Tags</h2>
            <div className="incident-meta">
              {inc.tags.map((t) => (
                <span key={t} className="pill">
                  <code>{t}</code>
                </span>
              ))}
            </div>
          </section>
        )}
        {related.length > 0 && (
          <section className="article-section" id="related">
            <h2>Related incidents</h2>
            <ul className="related-list">
              {related.map((r) => (
                <li key={r.id}>
                  <Link to={`/incident/${r.id}`}>{r.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="article-section" id="references">
          <h2>References</h2>
          <Sources inc={inc} />
        </section>
        {investigation && (
          <p className="footer-note">
            <a href={investigation.href}>On-chain investigation notes</a> — AI
            generated
          </p>
        )}
      </aside>
    </div>
  );
}
