import { useEffect, useRef } from "react";
import { useViewParams } from "../lib/useViewParams";
import { Link } from "react-router-dom";
import { ActivityChart } from "../components/ActivityChart";
import { SignalWave } from "../components/SignalWave";
import { incidents } from "../data/incidents";
import { filterIncidents } from "../lib/search";
import {
  categoryLabel,
  categoryLabels,
  formatDate,
  formatUsd,
} from "../lib/format";
import type { IncidentCategory } from "../types";
import { useWideScreen } from "../lib/useWideScreen";
import { SplitReader } from "../components/SplitReader";
import {
  IncidentArticle,
  CompareIncidents,
} from "../components/IncidentArticle";
import "./HomePage.css";

const sorted = [...incidents].sort((a, b) => b.date.localeCompare(a.date));
const years = [...new Set(sorted.map((i) => i.date.slice(0, 4)))];
// Align the first handle with the beginning of the first calendar year.
const dataMin = years[years.length - 1] + "-01-01";
const dataMax = sorted[0].date;
const gross = incidents.reduce((sum, i) => sum + (i.estimatedLossUsd ?? 0), 0);
const mitigated = incidents.filter((i) => i.mitigated).length;

function dateParam(value: string | null, fallback: string) {
  if (
    !value ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value < dataMin ||
    value > dataMax
  )
    return fallback;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
    ? value
    : fallback;
}

export function HomePage() {
  const wide = useWideScreen();
  const { params, update } = useViewParams();
  const selected = params.get("incident");
  const rawCategory = params.get("category") ?? "";
  const category = Object.hasOwn(categoryLabels, rawCategory)
    ? (rawCategory as IncidentCategory)
    : "all";
  const query = params.get("q") ?? "";
  const year = years.find((y) => y === params.get("year")) ?? "all";
  const rangeStart = dateParam(params.get("from"), dataMin);
  const rangeEnd = dateParam(params.get("to"), dataMax);
  const start = rangeStart <= rangeEnd ? rangeStart : dataMin;
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (
        event.key !== "/" ||
        document.querySelector("dialog[open]") ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLSelectElement
      )
        return;
      event.preventDefault();
      search.current?.focus();
    };
    document.addEventListener("keydown", focusSearch);
    return () => document.removeEventListener("keydown", focusSearch);
  }, []);

  const onRangeChange = (from: string, to: string) =>
    update({
      from: from === dataMin ? undefined : from,
      to: to === dataMax ? undefined : to,
      incident: undefined,
    });

  const matches = filterIncidents(sorted, { query, category, year });
  const filtered = matches.filter((i) => i.date >= start && i.date <= rangeEnd);
  const current = filtered.find((inc) => inc.id === selected) ?? filtered[0];
  return (
    <>
      <div className="archive-intro">
        <section className="archive-hero">
          <SignalWave />
          <div className="eyebrow">Solana / Security archive</div>
          <h1>Incident timeline</h1>
          <div className="archive-stats">
            <span>
              <strong>{incidents.length}</strong> Incidents
            </span>
            <span>
              <strong>{formatUsd(gross)}</strong> Est. losses
            </span>
            <span title="Recovery, reimbursement or patch documented">
              <strong>{mitigated}</strong> Mitigated
            </span>
          </div>
        </section>

        <ActivityChart
          incidents={matches}
          dataMin={dataMin}
          dataMax={dataMax}
          rangeStart={start}
          rangeEnd={rangeEnd}
          onRangeChange={onRangeChange}
        />
      </div>
      <div
        className="archive-filters"
        role="search"
        aria-label="Filter incidents"
      >
        <div className="archive-search">
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6" />
          </svg>
          <input
            ref={search}
            id="q"
            aria-label="Search incidents"
            type="search"
            placeholder="Search incidents"
            value={query}
            onChange={(e) => update({ q: e.target.value, incident: undefined })}
            autoComplete="off"
          />
          {!query && <kbd>/</kbd>}
        </div>
        <select
          id="cat"
          aria-label="Category"
          value={category}
          onChange={(e) =>
            update({
              category: e.target.value === "all" ? undefined : e.target.value,
              incident: undefined,
            })
          }
        >
          <option value="all">All categories</option>
          {Object.entries(categoryLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <select
          id="yr"
          aria-label="Year"
          value={year}
          onChange={(e) =>
            update({
              year: e.target.value === "all" ? undefined : e.target.value,
              incident: undefined,
            })
          }
        >
          <option value="all">All years</option>
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
      </div>

      <div role="status">
        {(query ||
          category !== "all" ||
          year !== "all" ||
          start !== dataMin ||
          rangeEnd !== dataMax) && (
          <div className="filter-status">
            {filtered.length
              ? `Showing ${filtered.length} of ${sorted.length} incidents`
              : "No incidents match these filters."}
            <button
              className="text-button"
              onClick={() => {
                update({
                  q: undefined,
                  category: undefined,
                  year: undefined,
                  from: undefined,
                  to: undefined,
                  incident: undefined,
                });
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
      {!wide && current && params.has("compare") && (
        <CompareIncidents timeline inc={current} />
      )}
      {wide && current ? (
        <SplitReader
          entries={filtered}
          current={current}
          label={filtered.length === 1 ? "incident" : "incidents"}
          href={(inc) => `/incident/${inc.id}`}
          select={(inc) => update({ incident: inc.id })}
          row={(inc) => (
            <>
              <span className="reader-meta">
                <time dateTime={inc.date}>{formatDate(inc.date)}</time>
                <span className={`severity severity-${inc.severity}`}>
                  {inc.severity}
                </span>
              </span>
              <span className="incident-title">{inc.title}</span>
              <span
                className="loss"
                aria-label={
                  inc.estimatedLossUsd == null ? "No loss estimate" : undefined
                }
              >
                {formatUsd(inc.estimatedLossUsd)}
              </span>
            </>
          )}
          actions={
            <>
              <Link to={`/incident/${current.id}`}>Full incident ↗</Link>
              <CompareIncidents
                timeline
                inc={current}
                suggested={filtered.find((i) => i.id !== current.id)}
              />
            </>
          }
        >
          <IncidentArticle inc={current} preview />
        </SplitReader>
      ) : (
        filtered.length > 0 && (
          <div className="archive-list">
            <div className="archive-row archive-heading" aria-hidden="true">
              <span>Date</span>
              <span>Incident</span>
              <span className="severity-label">Severity</span>
              <span className="loss">Est. loss</span>
            </div>
            <ul>
              {filtered.map((inc) => (
                <li key={inc.id}>
                  <Link
                    className="archive-row"
                    aria-current={selected === inc.id ? "true" : undefined}
                    to={`/incident/${inc.id}`}
                    title={categoryLabel(inc.category)}
                  >
                    <time dateTime={inc.date}>{formatDate(inc.date)}</time>
                    <span className="incident-title">{inc.title}</span>
                    <span className={`severity severity-${inc.severity}`}>
                      {inc.severity}
                    </span>
                    <span
                      className="loss"
                      aria-label={
                        inc.estimatedLossUsd == null
                          ? "No loss estimate"
                          : undefined
                      }
                    >
                      {formatUsd(inc.estimatedLossUsd)}
                    </span>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path d="M4 12h16m-7-7 7 7-7 7" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )
      )}
      <footer className="footer-note">
        <p>
          This archive draws on public audits, postmortems and{" "}
          <Link to="/resources#references">community research</Link>. Estimates
          are approximate. Check the primary sources for each incident. Social
          engineering scams are included when they illustrate a technical
          vulnerability.
        </p>
        <p>
          Report errors or missing incidents with an issue or pull request on
          the project repository. This is not legal or investment advice.
        </p>
      </footer>
    </>
  );
}
