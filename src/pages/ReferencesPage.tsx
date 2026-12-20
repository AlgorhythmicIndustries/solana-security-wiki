import { useState } from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { ReferenceCover } from "../components/ReferenceCover";
import {
  citedIncidents,
  collections,
  referenceById,
  references,
  sharedIncidents,
  type LibrarySource,
} from "../data/references";
import { referenceRecord } from "../lib/publication";
import "./ReferencesPage.css";

type Citation = (typeof citedIncidents)[number];

function JsonView({
  sources,
  incidents,
}: {
  sources: LibrarySource[];
  incidents: Citation[];
}) {
  const [message, setMessage] = useState("");
  const json = JSON.stringify(
    { sources: sources.map(referenceRecord), incidents },
    null,
    2,
  );
  async function copy() {
    try {
      await navigator.clipboard.writeText(json);
      setMessage("Copied");
    } catch {
      setMessage("Select the text below to copy it manually.");
    }
  }
  return (
    <section className="reference-json">
      <div className="reference-row">
        <button className="reference-button" onClick={copy}>
          Copy selection
        </button>
        <span role="status">{message}</span>
        <a href="/data/references.json">Full library JSON ↗</a>
      </div>
      <pre>{json}</pre>
    </section>
  );
}

function SourceCard({ source }: { source: LibrarySource }) {
  const { search } = useLocation();
  const count = source.incidentIds.length;
  return (
    <Link className="reference-card" to={source.path + search}>
      <ReferenceCover number={source.cover} />
      <span className="reference-title">
        {source.shortTitle}
        <span aria-hidden="true">›</span>
      </span>
      <span className="reference-meta">
        {source.author}{" "}
        <span>
          {count
            ? `${count} ${count === 1 ? "citation" : "citations"}`
            : source.tag}
        </span>
      </span>
    </Link>
  );
}

function SharedCitation({ incident }: { incident: Citation }) {
  return (
    <article className="shared-citation" id={incident.id}>
      <time>{incident.date}</time>
      <h2>
        <Link to={incident.path}>{incident.title}</Link>
      </h2>
      <div className="reference-pair">
        {incident.referenceIds.map((id) => (
          <SourceCard key={id} source={referenceById.get(id)!} />
        ))}
      </div>
    </article>
  );
}

function SourceDetail({
  source,
  incidents,
}: {
  source: LibrarySource;
  incidents: Citation[];
}) {
  const { search } = useLocation();
  return (
    <>
      <div className="reference-feature">
        <ReferenceCover number={source.cover} />
        <div>
          <p className="reference-label">
            {source.author} · {source.tag}
          </p>
          <h1>{source.title.replace(source.author + " — ", "")}</h1>
          <p>{source.description}</p>
          <a
            className="reference-button"
            href={source.url}
            target="_blank"
            rel="noreferrer"
          >
            Open source at {new URL(source.url).hostname.replace(/^www\./, "")}{" "}
            ↗
          </a>
        </div>
      </div>
      <h2>Wiki incidents citing this source ({incidents.length})</h2>
      {incidents.length === 0 && (
        <p className="muted">
          No incident in the wiki currently cites this exact URL.
        </p>
      )}
      {incidents.map((incident) => (
        <article key={incident.id} className="reference-incident">
          <time>{incident.date}</time>
          <div>
            <h3>
              <Link to={incident.path}>{incident.title}</Link>
            </h3>
            <details>
              <summary>Incident summary</summary>
              <p>{incident.summary}</p>
            </details>
            {incident.referenceIds
              .filter((id) => id !== source.id)
              .map((id) => {
                const other = referenceById.get(id)!;
                return (
                  <Link
                    key={id}
                    className="reference-other"
                    to={other.path + search}
                  >
                    Also cited · {other.author} — {other.shortTitle} →
                  </Link>
                );
              })}
          </div>
        </article>
      ))}
    </>
  );
}

function matches(source: LibrarySource, term: string) {
  return [
    source.title,
    source.author,
    source.shortTitle,
    source.description,
    source.tag,
  ].some((value) => value?.toLowerCase().includes(term));
}

const groups = [
  { id: "all", label: "All" },
  ...collections,
  { id: "shared", label: "Shared citations" },
];

export function ReferencesPage() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const { search } = useLocation();
  const [showJson, setShowJson] = useState(false);
  const source = id ? referenceById.get(id) : undefined;
  if (id && !source)
    return (
      <section>
        <h1>Reference not found</h1>
        <Link to="/references">Browse references &amp; surveys</Link>
      </section>
    );
  const group =
    groups.find((g) => g.id === params.get("collection"))?.id ?? "all";
  const shared = group === "shared";
  const query = params.get("q") ?? "";
  const term = query.trim().toLowerCase();
  const incidentMatches = (incident: Citation) =>
    incident.title.toLowerCase().includes(term);
  const matchedIds = new Set(
    citedIncidents.filter(incidentMatches).flatMap((i) => i.referenceIds),
  );
  const results = references.filter(
    (s) => matches(s, term) || matchedIds.has(s.id),
  );
  const pairs = sharedIncidents.filter(
    (i) =>
      incidentMatches(i) ||
      i.referenceIds.some((key) => matches(referenceById.get(key)!, term)),
  );
  const visible = source
    ? [source]
    : shared
      ? references.filter((s) =>
          pairs.some((i) => i.referenceIds.includes(s.id)),
        )
      : results.filter((s) => group === "all" || s.collection === group);
  const citations =
    !source && shared
      ? pairs
      : citedIncidents.filter((i) =>
          visible.some((s) => s.incidentIds.includes(i.id)),
        );

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === "q" });
  }

  return (
    <div className="reference-library">
      {!source && (
        <>
          <h1 className="page-title">References &amp; surveys</h1>
          <p className="muted">
            Explore {references.length} sources and see how they connect to{" "}
            {citedIncidents.length} wiki incidents.
          </p>
        </>
      )}
      <div className="reference-row reference-controls">
        {source ? (
          <Link to={"/references" + search} onClick={() => setShowJson(false)}>
            ← Back to {shared ? "shared citations" : "library"}
          </Link>
        ) : (
          <input
            type="search"
            aria-label="Search by title, author or incident"
            placeholder="Title, author or incident…"
            value={query}
            onChange={(e) => update("q", e.target.value)}
          />
        )}
        <button
          type="button"
          className="reference-button"
          aria-pressed={showJson}
          onClick={() => setShowJson(!showJson)}
        >
          {showJson ? "Reader" : "{ } JSON"}
        </button>
      </div>
      {!source && (
        <nav className="reference-tabs" aria-label="Browse references">
          {groups.map((g) => (
            <button
              key={g.id}
              aria-pressed={group === g.id}
              onClick={() => update("collection", g.id === "all" ? "" : g.id)}
            >
              {g.label}{" "}
              <span>
                {g.id === "shared"
                  ? pairs.length
                  : g.id === "all"
                    ? results.length
                    : results.filter((s) => s.collection === g.id).length}
              </span>
            </button>
          ))}
        </nav>
      )}
      {showJson ? (
        <JsonView
          key={(id ?? "") + search}
          sources={visible}
          incidents={citations}
        />
      ) : source ? (
        <SourceDetail key={source.id} source={source} incidents={citations} />
      ) : !visible.length ? (
        <p role="status">
          No matches in this view.{" "}
          <Link to="/references">Show all references</Link>
        </p>
      ) : shared ? (
        pairs.map((i) => <SharedCitation key={i.id} incident={i} />)
      ) : (
        <ul className="reference-shelf">
          {visible.map((s) => (
            <li key={s.id}>
              <SourceCard source={s} />
            </li>
          ))}
        </ul>
      )}
      <footer className="footer-note">
        Citation counts use exact source URLs in wiki incident records. A source
        may cover more incidents than the wiki cites it for.
      </footer>
    </div>
  );
}
