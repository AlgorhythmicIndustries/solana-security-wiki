import { useViewParams } from "../lib/useViewParams";
import { useMemo } from "react";
import { useWideScreen } from "../lib/useWideScreen";
import { SplitReader } from "../components/SplitReader";
import { Compare } from "../components/Compare";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { PhaseRangeSlider } from "../components/PhaseRangeSlider";
import { simds, type Simd } from "../data/simds";
import { incidents } from "../data/incidents";
import {
  SIMD_PIPELINE_PHASES,
  formatSimdCategory,
  simdPhaseIndex,
  simdPhaseLabel,
  simdPhaseListOrder,
} from "../lib/simdPhases";

const incidentIdSet = new Set(incidents.map((i) => i.id));
const simdById = new Map(simds.map((s) => [s.id, s]));

function simdHeading(simd: Simd): string {
  if (simd.number != null) return `SIMD-${simd.number}`;
  return "SIMD (TBD)";
}

function phasePillClass(phase: string): string {
  const p = simdPhaseIndex(phase);
  if (p === 0) return "pill simd-phase-draft";
  if (p === 1) return "pill simd-phase-review";
  if (p === 2) return "pill simd-phase-scheduled";
  if (p === 3) return "pill simd-phase-activated";
  return "pill";
}

function simdSearchText(s: Simd): string {
  const numStr =
    s.number != null
      ? `${s.number} simd-${s.number} simd-${String(s.number).padStart(4, "0")}`
      : "";
  return `${s.id} ${numStr} ${s.title} ${s.shortDescription} ${s.securityImplications} ${s.phaseDetail}`.toLowerCase();
}

function filterSimds(
  list: Simd[],
  query: string,
  category: string,
  startPhase: number,
  endPhase: number,
): Simd[] {
  const q = query.trim().toLowerCase();
  return list.filter((s) => {
    const p = simdPhaseIndex(s.phase);
    if (p < startPhase || p > endPhase) return false;
    if (category !== "all" && s.category !== category) return false;
    if (!q) return true;
    return simdSearchText(s).includes(q);
  });
}

function filterSimdsPrePhase(
  list: Simd[],
  query: string,
  category: string,
): Simd[] {
  const q = query.trim().toLowerCase();
  return list.filter((s) => {
    if (category !== "all" && s.category !== category) return false;
    if (!q) return true;
    return simdSearchText(s).includes(q);
  });
}

export function SimdsPage() {
  const wide = useWideScreen();
  const { hash, search } = useLocation();
  const navigate = useNavigate();
  const { params, update } = useViewParams();
  const query = params.get("q") ?? "";
  const first = simdPhaseIndex(params.get("startPhase") ?? "");
  const last = simdPhaseIndex(params.get("endPhase") ?? "");
  const rangeEndPhase = Math.min(last, SIMD_PIPELINE_PHASES.length - 1);
  const rangeStartPhase = first > rangeEndPhase ? 0 : first;

  const categories = useMemo(() => {
    const u = new Set(simds.map((s) => s.category));
    return [...u].sort();
  }, []);

  const category =
    categories.find((c) => c === params.get("category")) ?? "all";
  const onPhaseRangeChange = (start: number, end: number) =>
    update(
      {
        startPhase: start === 0 ? undefined : SIMD_PIPELINE_PHASES[start],
        endPhase:
          end === SIMD_PIPELINE_PHASES.length - 1
            ? undefined
            : SIMD_PIPELINE_PHASES[end],
      },
      "",
    );

  const prePhaseFiltered = useMemo(
    () => filterSimdsPrePhase(simds, query, category),
    [query, category],
  );

  const filtered = useMemo(
    () => filterSimds(simds, query, category, rangeStartPhase, rangeEndPhase),
    [query, category, rangeStartPhase, rangeEndPhase],
  );

  const sortedFiltered = useMemo(
    () =>
      [...filtered].sort((a, b) => {
        const ra = simdPhaseListOrder(a.phase);
        const rb = simdPhaseListOrder(b.phase);
        if (ra !== rb) return ra - rb;
        return a.title.localeCompare(b.title);
      }),
    [filtered],
  );

  const current =
    sortedFiltered.find((s) => s.id === hash.slice(1)) ?? sortedFiltered[0];

  function selectSimd(id: string) {
    const visible = sortedFiltered.some((item) => item.id === id);
    navigate({ search: visible ? search : "", hash: "#" + id });
  }

  function proposalLinks(title: string, ids: string[]) {
    if (!ids.length) return null;
    return (
      <section className="simd-section">
        <h3 className="simd-section-title">{title}</h3>
        <ul className="simd-inline-list">
          {ids.map((id) => {
            const item = simdById.get(id);
            return (
              <li key={id}>
                {item ? (
                  <a
                    href={`#${id}`}
                    onClick={(event) => {
                      if (
                        !wide ||
                        event.metaKey ||
                        event.ctrlKey ||
                        event.shiftKey ||
                        event.altKey
                      )
                        return;
                      event.preventDefault();
                      selectSimd(id);
                    }}
                  >
                    {item.title}
                  </a>
                ) : (
                  <code className="simd-code">{id}</code>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  const card = (simd: Simd) => (
    <article className="incident-card simd-card" id={simd.id}>
      <div className="incident-meta simd-card-meta">
        <span className={phasePillClass(simd.phase)}>
          {simdPhaseLabel(simd.phase)}
        </span>
        <span className="pill">{formatSimdCategory(simd.category)}</span>
        <span className="pill simd-num-pill">{simdHeading(simd)}</span>
      </div>
      <h2 className="simd-card-title">{simd.title}</h2>
      <p className="simd-phase-detail muted">{simd.phaseDetail}</p>
      <section className="simd-section">
        <h3 className="simd-section-title">Summary</h3>
        <p className="simd-section-body">{simd.shortDescription}</p>
      </section>
      <section className="simd-section">
        <h3 className="simd-section-title">Security analysis</h3>
        <div className="simd-analysis">
          {simd.securityImplications.split(/\n\n+/).map((para, i) => (
            <p key={i} className="simd-section-body">
              {para}
            </p>
          ))}
        </div>
      </section>
      {proposalLinks("Supersedes", simd.supersedes)}
      {proposalLinks("Dependencies", simd.dependencies)}
      {simd.relatedIncidents.length > 0 && (
        <section className="simd-section">
          <h3 className="simd-section-title">Related incidents</h3>
          <ul className="simd-inline-list">
            {simd.relatedIncidents.map((rid) =>
              incidentIdSet.has(rid) ? (
                <li key={rid}>
                  <Link to={`/incident/${rid}`}>{rid.replace(/-/g, " ")}</Link>
                </li>
              ) : (
                <li key={rid}>
                  <code className="simd-code">{rid}</code>{" "}
                  <span className="muted">
                    (not in this wiki&apos;s timeline)
                  </span>
                </li>
              ),
            )}
          </ul>
        </section>
      )}
      {simd.sources.length > 0 && (
        <section className="simd-section">
          <h3 className="simd-section-title">Sources</h3>
          <ul className="sources-list simd-sources">
            {simd.sources.map((src) => (
              <li key={src.url}>
                <a href={src.url} target="_blank" rel="noreferrer">
                  {src.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );

  const comparison = current && (
    <Compare
      pin="proposal"
      current={current}
      entries={simds}
      suggested={sortedFiltered.find((s) => s.id !== current.id)}
      label="Compare proposals"
      fields={[
        ["Proposal", simdHeading],
        ["Phase", (s) => simdPhaseLabel(s.phase)],
        ["Category", (s) => formatSimdCategory(s.category)],
        ["Status", (s) => s.phaseDetail],
        ["Summary", (s) => s.shortDescription],
        ["Security analysis", (s) => s.securityImplications],
        [
          "Sources",
          (s) =>
            s.sources.map((src) => (
              <p key={src.url}>
                <a href={src.url} target="_blank" rel="noreferrer">
                  {src.label}
                </a>
              </p>
            )),
        ],
      ]}
    />
  );

  return (
    <article className="article simd-page">
      <div className="simd-intro">
        <div>
          <p className="muted">
            <Link to="/">← Timeline</Link>
          </p>
          <h1>Solana Improvement Documents (security)</h1>
          <p className="muted">
            SIMDs with meaningful security, cryptographic, or
            validator-accountability impact across their lifecycle—from early
            drafts and active reviews through scheduled feature gates and{" "}
            <strong>recently activated mainnet milestones</strong> whose
            follow-on work or security tradeoffs are still unfolding. Each entry
            includes a short summary, lifecycle phase, and our analysis of the
            security tradeoffs. For deep-dive post-quantum coverage (ML-DSA-44,
            Falcon-512, PQ Key Registry, Quantumglow), see the{" "}
            <Link to="/quantum-migration">Post-Quantum Migration Guide</Link>.
            Primary sources are linked; verify live feature-gate status against
            the official SIMD repo.{" "}
            <strong>Last updated: December 2026.</strong>
          </p>
          <ul className="muted simd-inline-list">
            <li>
              <a
                href="https://github.com/solana-foundation/solana-improvement-documents"
                target="_blank"
                rel="noreferrer"
              >
                solana-improvement-documents
              </a>
            </li>
            <li>
              <a href="https://simd.mixy.one" target="_blank" rel="noreferrer">
                SIMD Mirror (status tracker)
              </a>
            </li>
          </ul>
        </div>
        <div>
          <div
            className="filters simd-filters"
            role="search"
            aria-label="Filter security proposals"
          >
            <div className="field">
              <label htmlFor="simd-q">Search</label>
              <input
                id="simd-q"
                type="search"
                placeholder="slashing, post-quantum, Alpenglow, passkeys…"
                value={query}
                onChange={(e) => update({ q: e.target.value }, "")}
                autoComplete="off"
              />
            </div>
            <div className="field">
              <label htmlFor="simd-cat">Category</label>
              <select
                id="simd-cat"
                value={category}
                onChange={(e) =>
                  update(
                    {
                      category:
                        e.target.value === "all" ? undefined : e.target.value,
                    },
                    "",
                  )
                }
              >
                <option value="all">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {formatSimdCategory(c)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <PhaseRangeSlider
            rangeStartPhase={rangeStartPhase}
            rangeEndPhase={rangeEndPhase}
            onRangeChange={onPhaseRangeChange}
            dotSimds={prePhaseFiltered}
            onSelect={wide ? selectSimd : undefined}
          />

          <p className="muted" role="status">
            Showing <strong>{filtered.length}</strong> of{" "}
            {prePhaseFiltered.length} in view (of {simds.length} total), ordered
            by phase then title: activated first, then scheduled, then in
            review, then draft. Use <strong>Upcoming only</strong> above to
            focus strictly on unshipped work.
          </p>
        </div>
      </div>
      {!wide && params.has("compare") && comparison}
      {wide && current ? (
        <SplitReader
          entries={sortedFiltered}
          current={current}
          label={sortedFiltered.length === 1 ? "proposal" : "proposals"}
          href={(s) => `${search}#${s.id}`}
          select={(s) => selectSimd(s.id)}
          row={(s) => (
            <>
              <span className="reader-meta">
                {simdHeading(s)}
                <span className={phasePillClass(s.phase)}>
                  {simdPhaseLabel(s.phase)}
                </span>
              </span>
              <span>{s.title}</span>
            </>
          )}
          actions={
            <>
              <span className="reader-label">Security proposal</span>
              {comparison}
            </>
          }
        >
          {card(current)}
        </SplitReader>
      ) : (
        <ul className="timeline simd-timeline">
          {sortedFiltered.map((simd) => (
            <li key={simd.id}>{card(simd)}</li>
          ))}
        </ul>
      )}
      {filtered.length === 0 && (
        <p className="muted">No SIMDs match these filters.</p>
      )}

      <footer className="footer-note">
        Phase labels reflect editorial tracking as of December 2026:
        &quot;activated&quot; covers major recently shipped security SIMDs
        (including phased upgrades with deferred follow-ons such as
        Alpenglow&apos;s Rotor), while &quot;scheduled&quot; includes accepted
        work waiting on feature gates or coordinated rollout. Always confirm
        live status in{" "}
        <a
          href="https://github.com/solana-foundation/solana-improvement-documents"
          target="_blank"
          rel="noreferrer"
        >
          solana-improvement-documents
        </a>
        .
      </footer>
    </article>
  );
}
