import {useViewParams} from "../lib/useViewParams";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  developerChecklist,
  implementationLayers,
  quantumAlgorithms,
  quantumReferences,
  quantumSimds,
  quantumTimeline,
  workingGroupCohorts,
  type QuantumAlgorithm,
  type QuantumSimd,
} from "../data/quantumMigration";
import "./QuantumMigrationPage.css";

type SimdTrackFilter = "all" | QuantumSimd["track"];
type AlgoFamilyFilter = "all" | "lattice" | "hash" | "elliptic-curve";

function simdStatusPillClass(status: QuantumSimd["status"]): string {
  if (status === "activated" || status === "accepted") {
    return "pill simd-phase-scheduled";
  }
  if (status === "review") {
    return "pill simd-phase-review";
  }
  return "pill simd-phase-draft";
}

function simdTrackLabel(track: QuantumSimd["track"]): string {
  if (track === "transactions") return "Transactions & signers";
  if (track === "consensus") return "Consensus";
  return "Runtime & syscalls";
}

function milestonePillClass(phase: "completed" | "active" | "target"): string {
  if (phase === "completed") return "pill simd-phase-scheduled";
  if (phase === "active") return "pill simd-phase-review";
  return "pill simd-phase-draft";
}

function milestonePhaseLabel(phase: "completed" | "active" | "target"): string {
  if (phase === "completed") return "Shipped";
  if (phase === "active") return "In progress";
  return "Target milestone";
}

function matchesAlgoFilter(
  algo: QuantumAlgorithm,
  filter: AlgoFamilyFilter,
): boolean {
  if (filter === "all") return true;
  if (filter === "hash") {
    return (
      algo.family === "hash-stateless" || algo.family === "hash-stateful"
    );
  }
  return algo.family === filter;
}

export function QuantumMigrationPage() {
  const {params,update} = useViewParams();
  const simdTrack: SimdTrackFilter = quantumSimds.find(s => s.track === params.get("track"))?.track ?? "all";
  const algoFilter = (["lattice", "hash", "elliptic-curve"] as const).find(f => f === params.get("family")) ?? "all";

  const filteredSimds = useMemo(
    () =>
      simdTrack === "all"
        ? quantumSimds
        : quantumSimds.filter((s) => s.track === simdTrack),
    [simdTrack],
  );

  const filteredAlgorithms = useMemo(
    () => quantumAlgorithms.filter((a) => matchesAlgoFilter(a, algoFilter)),
    [algoFilter],
  );

  const simdRefs = useMemo(
    () => quantumReferences.filter((r) => r.category === "simd"),
    [],
  );
  const engRefs = useMemo(
    () => quantumReferences.filter((r) => r.category === "engineering"),
    [],
  );
  const stdRefs = useMemo(
    () => quantumReferences.filter((r) => r.category === "standard"),
    [],
  );

  return (
    <article className="article guide">
      <div>
        <p className="muted">
          <Link to="/">← Timeline</Link>
        </p>
        <h1>Post-quantum algorithm migration</h1>
        <p className="muted">
          A developer guide to Solana&apos;s transition away from elliptic-curve
          cryptography (<code>Ed25519</code> and <code>BLS12-381</code>) toward
          quantum-resistant signatures across user accounts, transaction formats,
          and validator consensus.
        </p>

        <div className="kpi-row">
          <div className="stat-card">
            <p className="stat-value">Feb 2027</p>
            <p className="stat-label">Target mainnet PQ asset &amp; finality</p>
          </div>
          <div className="stat-card">
            <p className="stat-value">~18,400 TPS</p>
            <p className="stat-label">Agave full-PQ prototype cluster</p>
          </div>
          <div className="stat-card">
            <p className="stat-value">70+ orgs</p>
            <p className="stat-label">Solana PQ Working Group</p>
          </div>
          <div className="stat-card">
            <p className="stat-value">8–12 KB</p>
            <p className="stat-label">Target tx size ceiling (SIMD-0742)</p>
          </div>
        </div>

        <div className="callout">
          <p>
            <strong>Why Solana&apos;s threat model is distinct:</strong> unlike
            chains that hide public keys behind address hashes until first spend,
            every Solana account address <em>is</em> its raw 32-byte{" "}
            <code>Ed25519</code> public key. Once a cryptographically relevant
            quantum computer (CRQC) can run Shor&apos;s algorithm against
            Curve25519, any funded classical account—and any classical{" "}
            <code>BLS12-381</code> consensus certificate—is directly exposed.
          </p>
        </div>
      </div>
      <aside className="toc">
        <h3>On this page</h3>
        <ol>
          <li>
            <a href="#threat-timeline">
              Two security tracks &amp; accelerated timeline
            </a>
          </li>
          <li>
            <a href="#foundation">
              What the Solana Foundation is doing
            </a>
          </li>
          <li>
            <a href="#anza">
              What Anza is planning &amp; prototyping
            </a>
          </li>
          <li>
            <a href="#simds">
              Relevant SIMDs &amp; protocol specifications
            </a>
          </li>
          <li>
            <a href="#algorithms">
              Future algorithms &amp; technical comparison
            </a>
          </li>
          <li>
            <a href="#implementation">
              How post-quantum schemes are implemented on Solana
            </a>
          </li>
          <li>
            <a href="#readiness">Developer readiness checklist</a>
          </li>
          <li>
            <a href="#references">Primary references &amp; standards</a>
          </li>
        </ol>
      </aside>
      <div>
        {/* SECTION 1: THREAT MODEL & TIMELINE */}
        <section id="threat-timeline" className="article-section">
          <h2>1. Two security tracks &amp; accelerated timeline</h2>
          <p>
            Solana&apos;s post-quantum roadmap splits cryptographic hardening into
            two orthogonal tracks that can ship independently without halting
            network evolution:
          </p>
          <div className="qr-two-col">
            <div className="qr-panel">
              <h3>Track A — Asset security</h3>
              <p className="muted">Target: Q1 2027 (Feb – Mar 2027)</p>
              <p>
                Replaces mandatory <code>Ed25519</code> transaction signing and
                fee payment with opt-in typed signers (<code>SIMD-0759</code>,
                starting with <code>ML-DSA-44</code>), paired with an
                address-preserving <strong>PQ Key Registry</strong> and{" "}
                <code>Ed25519-PoKoS</code> zero-knowledge seed recovery.
              </p>
            </div>
            <div className="qr-panel">
              <h3>Track B — Consensus safety &amp; liveness</h3>
              <p className="muted">Target: Feb 2027 (safety) → Late 2027 (full)</p>
              <p>
                Hardens Alpenglow&apos;s <code>BLS12-381</code> finality first via
                parallel <code>ML-DSA-44</code> validator finality proofs (
                <code>SIMD-0772</code>), then replaces elliptic-curve consensus
                entirely with <strong>Quantumglow</strong> and hash-based{" "}
                <code>Ax</code> (Alpenglow XMSS) signatures.
              </p>
            </div>
          </div>

          <h3 className="qr-subheading">Migration milestones</h3>
          <ul className="timeline qr-timeline">
            {quantumTimeline.map((m) => (
              <li key={m.date}>
                <div className="incident-card">
                  <div className="incident-meta">
                    <span className="pill simd-num-pill">{m.date}</span>
                    <span className={milestonePillClass(m.phase)}>
                      {milestonePhaseLabel(m.phase)}
                    </span>
                  </div>
                  <h3>{m.title}</h3>
                  <p className="incident-summary">{m.summary}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* SECTION 2: SOLANA FOUNDATION */}
        <section id="foundation" className="article-section">
          <h2>2. What the Solana Foundation is doing</h2>
          <p>
            A cryptographic transition fails if core validator clients ship
            post-quantum support while exchanges, hardware wallets, stablecoin
            issuers, or RPC providers remain stuck on 64-byte Ed25519 assumptions.
            The Solana Foundation&apos;s effort centers on ecosystem-wide
            coordination, testing infrastructure, and migration ergonomics.
          </p>

          <div className="qr-two-col">
            <div className="qr-panel">
              <h3>Ecosystem coordination (PQ Working Group)</h3>
              <p>
                Announced in December 2026, the{" "}
                <strong>Solana Post-Quantum Working Group</strong> coordinates
                over 70 organizations across clients, wallets, custodians,
                exchanges, and payment networks to review SIMDs, align RPC/wallet
                standards, and synchronize migration cutovers.
              </p>
            </div>
            <div className="qr-panel">
              <h3>Public PQ testnet &amp; rollout acceleration</h3>
              <p>
                Following successful private benchmark clusters, the Foundation
                accelerated mainnet targets from late 2027 to{" "}
                <strong>February 2027</strong> for both asset security and
                consensus finality safety, launching the public Agave PQ testnet
                cluster in December 2026 for live developer integration testing.
              </p>
            </div>
            <div className="qr-panel">
              <h3>Zero-friction, address-preserving UX</h3>
              <p>
                Funding and coordinating the native{" "}
                <strong>PQ Key Registry</strong> workflow so self-custody users
                can opt into quantum-safe backup keys with a single wallet action
                without moving funds or changing Solana addresses, while
                exchanges handle custodial migration transparently.
              </p>
            </div>
            <div className="qr-panel">
              <h3>Institutional deposit finality</h3>
              <p>
                Advancing <code>SIMD-0772</code> alongside Alpenglow so exchanges,
                bridges, and stablecoin issuers receive quantum-resistant finality
                proofs early—preventing historical block-reversal risk long before
                full consensus migration finishes in late 2027.
              </p>
            </div>
          </div>

          <h3 className="qr-subheading">
            Solana Post-Quantum Working Group cohorts
          </h3>
          <div className="qr-cohort-grid">
            {workingGroupCohorts.map((cohort) => (
              <div key={cohort.label} className="qr-panel">
                <h4>{cohort.label}</h4>
                <p className="qr-cohort-focus">{cohort.focus}</p>
                <div className="qr-chip-list">
                  {cohort.members.map((member) => (
                    <span key={member} className="pill">
                      {member}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 3: ANZA */}
        <section id="anza" className="article-section">
          <h2>3. What Anza is planning &amp; prototyping</h2>
          <p>
            Anza (the core engineering organization maintaining the Agave
            validator client) anchors Solana&apos;s post-quantum cryptography
            research and client implementation. In its December 2026 engineering
            roadmap (<em>&ldquo;Solana&apos;s Post-Quantum Path in the AI Era&rdquo;</em>),
            Anza frames the problem around a <strong>dual threat</strong>: not
            only quantum computers running Shor&apos;s algorithm against elliptic
            curves, but also AI-accelerated cryptanalysis potentially weakening
            younger lattice constructions.
          </p>

          <ul className="qr-bullet-cards">
            <li>
              <strong>Cryptographic agility over single-scheme lock-in:</strong>{" "}
              Rather than betting the network on one algorithm, Anza is building
              native multi-scheme support into the runtime and PQ Key Registry—pairing
              fast NIST-standardized lattices (<code>ML-DSA-44</code>,{" "}
              <code>Falcon-512</code>) with conservative hash-based fallbacks (
              <code>SLH-DSA-128s</code>, <code>XMSS</code>) so keys and parameters
              can be swapped rapidly if any single mathematical assumption weakens.
            </li>
            <li>
              <strong>Agave full-PQ prototype cluster (~18,400 TPS):</strong> In
              October 2026, Anza ran a private Agave cluster with every protocol
              signature replaced by post-quantum schemes (using{" "}
              <code>Falcon-512</code> for transactions/gossip and hash-based{" "}
              <code>Ax</code> for consensus). The cluster sustained roughly{" "}
              <strong>18,400 TPS</strong> for simple transfers—confirming that
              Solana pays for post-quantum security primarily in{" "}
              <em>bandwidth/space</em> (expanded transaction caps) rather than
              collapsing execution throughput.
            </li>
            <li>
              <strong>
                Phase 1 — Asset Security (PQ Key Registry +{" "}
                <code>Ed25519-PoKoS</code> + <code>SIMD-0759</code>):
              </strong>{" "}
              Targeted for Q1 2027 (originally March 31, 2027, pulled forward with
              Foundation alignment). Co-authored <code>SIMD-0759</code> with
              Blueshift for native PQ fee payers, designed the native{" "}
              <strong>PQ Key Registry</strong>, and developed{" "}
              <code>Ed25519-PoKoS</code> (Proof of Knowledge of Original Seed)—a
              hash-based STARK proof allowing mnemonic-wallet owners who never
              pre-registered a PQ key to reclaim funds even if{" "}
              <code>Ed25519</code> is eventually disabled.
            </li>
            <li>
              <strong>
                Phase 2 — Consensus Liveness &amp; Finality (
                <code>Quantumglow</code> + <code>Ax</code>):
              </strong>{" "}
              Standard post-quantum schemes produce kilobyte-scale signatures and
              cannot be aggregated like <code>BLS12-381</code> pairings in
              Alpenglow. Anza&apos;s <strong>Quantumglow</strong> architecture
              redesigns Alpenglow to avoid digital signature aggregation
              altogether—replacing aggregated vote certificates with local
              certificate event pools, lightweight approval messages, and{" "}
              <strong>Ax (Alpenglow XMSS)</strong>, an epoch-scoped stateful
              hash-based scheme where validators pre-exchange key material to keep
              shred and vote overhead small.
            </li>
          </ul>
        </section>

        {/* SECTION 4: RELEVANT SIMDS */}
        <section id="simds" className="article-section">
          <h2>4. Relevant SIMDs &amp; protocol specifications</h2>
          <p>
            Solana&apos;s post-quantum transition spans transaction wire formats,
            size/account limits, VM syscalls, RPC identifier semantics, and
            consensus voting. Filter by protocol track below, or see the{" "}
            <Link to="/simds">Security SIMDs tracker</Link> for broader consensus
            and cryptography proposals.
          </p>

          <div
            className="qr-filter-bar"
            role="group"
            aria-label="Filter SIMDs by protocol track"
          >
            {(
              [
                ["all", `All (${quantumSimds.length})`],
                ["transactions", "Transactions & signers"],
                ["consensus", "Consensus"],
                ["runtime", "Runtime & syscalls"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={
                  simdTrack === value ? "qr-filter-btn is-active" : "qr-filter-btn"
                }
                aria-pressed={simdTrack === value}
                onClick={() => update({track: value === "all" ? undefined : value})}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="sr-only" role="status">{filteredSimds.length} proposals shown</span>

          <ul className="timeline simd-timeline">
            {filteredSimds.map((simd) => (
              <li key={simd.id}>
                <article className="incident-card simd-card" id={simd.id}>
                  <div className="incident-meta simd-card-meta">
                    <span className={simdStatusPillClass(simd.status)}>
                      {simd.statusLabel}
                    </span>
                    <span className="pill">{simdTrackLabel(simd.track)}</span>
                    <span className="pill simd-num-pill">{simd.number}</span>
                  </div>
                  <h3 className="simd-card-title">{simd.title}</h3>
                  {simd.authors && (
                    <p className="simd-phase-detail muted">
                      Authors / contributors: {simd.authors}
                    </p>
                  )}
                  <section className="simd-section">
                    <h4 className="simd-section-title">What it changes</h4>
                    <p className="simd-section-body">{simd.summary}</p>
                  </section>
                  <section className="simd-section">
                    <h4 className="simd-section-title">
                      Developer &amp; security impact
                    </h4>
                    <p className="simd-section-body">{simd.developerImpact}</p>
                  </section>
                  <p className="qr-simd-links">
                    <a href={simd.url} target="_blank" rel="noreferrer">
                      View on GitHub ↗
                    </a>
                    {simd.internalLink && (
                      <>
                        {" · "}
                        <Link to={simd.internalLink}>
                          Read full security analysis in Security SIMDs →
                        </Link>
                      </>
                    )}
                  </p>
                </article>
              </li>
            ))}
          </ul>

          <div className="callout">
            <p>
              <strong>Runtime optimization watch:</strong> alongside{" "}
              <code>SIMD-0579</code> (<code>sol_keccak_p1600</code>), core
              contributors are evaluating SVM vector intrinsics (16 &times; 512-bit
              vector registers lowering to AVX-512 on validators) to further slash
              compute-unit costs for on-chain polynomial/NTT lattice verification
              and zero-knowledge proofs.
            </p>
          </div>
        </section>

        {/* SECTION 5: ALGORITHMS */}
        <section id="algorithms" className="article-section">
          <h2>5. Future algorithms &amp; technical comparison</h2>
          <p>
            Post-quantum digital signatures trade compact 64-byte elliptic-curve
            signatures for larger public keys, larger signatures, or stateful key
            tracking. Solana&apos;s multi-scheme design pairs{" "}
            <strong>lattice-based schemes</strong> (compact enough for high-TPS
            everyday transactions) with <strong>hash-based schemes</strong> (pure
            hash-function security assumptions for consensus, cold storage, and
            lattice-break contingencies).
          </p>

          <div
            className="qr-filter-bar"
            role="group"
            aria-label="Filter cryptographic algorithms by family"
          >
            {(
              [
                ["all", `All schemes (${quantumAlgorithms.length})`],
                ["lattice", "Lattice-based"],
                ["hash", "Hash-based"],
                ["elliptic-curve", "Classical baseline"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={
                  algoFilter === value
                    ? "qr-filter-btn is-active"
                    : "qr-filter-btn"
                }
                aria-pressed={algoFilter === value}
                onClick={() => update({family: value === "all" ? undefined : value})}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="sr-only" role="status">{filteredAlgorithms.length} algorithms shown</span>

          <div className="qr-table-wrap">
            <table className="qr-table">
              <thead>
                <tr>
                  <th>Algorithm</th>
                  <th>Family &amp; standard</th>
                  <th>Public key</th>
                  <th>Signature</th>
                  <th>Combined</th>
                  <th>Statefulness</th>
                </tr>
              </thead>
              <tbody>
                {filteredAlgorithms.map((algo) => (
                  <tr
                    key={algo.id}
                    className={
                      algo.family === "elliptic-curve" ? "qr-row-baseline" : ""
                    }
                  >
                    <td>
                      <strong>{algo.name}</strong>
                      <div className="qr-cell-sub">{algo.securityLevel}</div>
                    </td>
                    <td>
                      {algo.familyLabel}
                      <div className="qr-cell-sub">{algo.standard}</div>
                    </td>
                    <td className="qr-num">{algo.publicKeyBytes}</td>
                    <td className="qr-num">{algo.signatureBytes}</td>
                    <td className="qr-num">
                      <strong>{algo.combinedBytes}</strong>
                    </td>
                    <td>{algo.stateful}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="qr-algo-cards">
            {filteredAlgorithms.map((algo) => (
              <div key={algo.id} className="qr-panel">
                <div className="incident-meta">
                  <span className="pill simd-num-pill">{algo.name}</span>
                  <span className="pill">{algo.familyLabel}</span>
                  <span className="pill">{algo.standard}</span>
                </div>
                <p className="qr-algo-role">
                  <strong>Solana role:</strong> {algo.solanaRole}
                </p>
                <p className="qr-algo-tradeoff">{algo.tradeoffs}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 6: HOW IT WILL BE IMPLEMENTED */}
        <section id="implementation" className="article-section">
          <h2>6. How post-quantum schemes are implemented on Solana</h2>
          <p>
            Implementing post-quantum cryptography on a high-throughput chain
            touches five distinct architectural layers—from transaction wire
            serialization up to PDA programs and validator vote handling.
          </p>

          <div className="qr-impl-stack">
            {implementationLayers.map((layer) => (
              <section key={layer.id} id={layer.id} className="qr-impl-card">
                <h3>{layer.title}</h3>
                <p className="muted qr-impl-subtitle">{layer.subtitle}</p>
                <p>{layer.summary}</p>
                <ul className="qr-impl-list">
                  {layer.mechanics.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
                {layer.codeNote && (
                  <pre className="qr-code-block">
                    <code>{layer.codeNote}</code>
                  </pre>
                )}
                {layer.caveat && (
                  <div className="callout qr-inline-callout">
                    <p>
                      <strong>Security note:</strong> {layer.caveat}
                    </p>
                  </div>
                )}
              </section>
            ))}
          </div>
        </section>

        {/* SECTION 7: DEVELOPER READINESS CHECKLIST */}
        <section id="readiness" className="article-section">
          <h2>7. Developer readiness checklist</h2>
          <p className="muted">
            Concrete engineering steps for dApp teams, wallet/SDK authors,
            custodians, and program maintainers preparing for the 2026–2027
            rollout. Pair with the broader{" "}
            <Link to="/checklist">Solana defender checklist</Link>.
          </p>
          <ul className="checklist">
            {developerChecklist.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </section>

        {/* SECTION 8: PRIMARY REFERENCES */}
        <section id="references" className="article-section">
          <h2>8. Primary references &amp; standards</h2>
          <p className="muted">
            Always verify live SIMD status and parameter drafts directly against
            the official repository and NIST publications.
          </p>

          <h3 className="qr-subheading">SIMDs &amp; protocol specifications</h3>
          <ul className="sources-list">
            {simdRefs.map((ref) => (
              <li key={ref.url}>
                <a href={ref.url} target="_blank" rel="noreferrer">
                  {ref.label}
                </a>
              </li>
            ))}
          </ul>

          <h3 className="qr-subheading">Engineering &amp; ecosystem sources</h3>
          <ul className="sources-list">
            {engRefs.map((ref) => (
              <li key={ref.url}>
                <a href={ref.url} target="_blank" rel="noreferrer">
                  {ref.label}
                </a>
              </li>
            ))}
          </ul>

          <h3 className="qr-subheading">Cryptographic standards</h3>
          <ul className="sources-list">
            {stdRefs.map((ref) => (
              <li key={ref.url}>
                <a href={ref.url} target="_blank" rel="noreferrer">
                  {ref.label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <footer className="footer-note">
          Post-quantum SIMDs and activation dates evolve rapidly as public testnet
          results land. Confirm active feature gates and specification revisions in{" "}
          <a
            href="https://github.com/solana-foundation/solana-improvement-documents"
            target="_blank"
            rel="noreferrer"
          >
            solana-improvement-documents
          </a>{" "}
          and cross-reference the{" "}
          <Link to="/simds">Security SIMDs tracker</Link> for related consensus
          and native-cryptography proposals (including{" "}
          <Link to="/simds#simd-0153-zk-elgamal-proof-program">SIMD-0153</Link>{" "}
          and <Link to="/simds#simd-0326-alpenglow">SIMD-0326</Link>).
        </footer>
      </div>
    </article>
  );
}
