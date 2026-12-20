import { Link } from "react-router-dom";
import { useMemo } from "react";
import { getIncidentById, incidents } from "../data/incidents";
import { categoryLabel, formatDate, formatUsd } from "../lib/format";
import type { IncidentCategory } from "../types";

const TOP_RECENT_OPS_IDS = [
  "drift-protocol-apr-2026",
  "binance-hot-wallet-drain-oct-2026",
  "swissborg-kiln-sol-staking-sep-2025",
  "upbit-sol-hot-wallet-nov-2025",
  "step-finance-treasury-jan-2026",
] as const;

function formatCompactUsd(n: number | null | undefined): string {
  if (n == null) return "—";
  if (n === 0) return "$0";
  if (n >= 1_000_000_000) {
    return `$${(n / 1_000_000_000).toFixed(2).replace(/\.?0+$/, "")}B`;
  }
  if (n >= 1_000_000) {
    return `$${(n / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`;
  }
  if (n >= 1_000) {
    return `$${(n / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return `$${n.toLocaleString("en-US")}`;
}

function lossFor(id: string): string {
  return formatCompactUsd(getIncidentById(id)?.estimatedLossUsd);
}

export function TrendsPage() {
  const stats = useMemo(() => {
    const real = incidents.filter((i) => i.severity !== "informational");
    const sortedDates = real.map((i) => i.date).sort();
    const firstYear = sortedDates[0]?.slice(0, 4) ?? "2020";
    const latestDate = sortedDates[sortedDates.length - 1] ?? "";
    const latestYear = latestDate.slice(0, 4) || String(new Date().getUTCFullYear());

    const pricedCount = real.filter((i) => i.estimatedLossUsd != null).length;
    const unpricedCount = real.length - pricedCount;
    const losses = real.reduce((acc, i) => acc + (i.estimatedLossUsd ?? 0), 0);

    const recent = real.filter((i) => i.date >= "2025-01-01");
    const recentPricedCount = recent.filter(
      (i) => i.estimatedLossUsd != null,
    ).length;
    const recentUnpricedCount = recent.length - recentPricedCount;
    const recentLosses = recent.reduce(
      (acc, i) => acc + (i.estimatedLossUsd ?? 0),
      0,
    );

    const latestYearItems = real.filter((i) => i.date.startsWith(latestYear));
    const latestYearCount = latestYearItems.length;
    const latestYearH2Count = latestYearItems.filter(
      (i) => i.date >= `${latestYear}-07-01`,
    ).length;
    const latestYearPricedCount = latestYearItems.filter(
      (i) => i.estimatedLossUsd != null,
    ).length;
    const latestYearUnpricedCount = latestYearCount - latestYearPricedCount;
    const latestYearLosses = latestYearItems.reduce(
      (acc, i) => acc + (i.estimatedLossUsd ?? 0),
      0,
    );

    const yearMap = new Map<
      string,
      { year: string; count: number; pricedCount: number; losses: number }
    >();
    for (const i of real) {
      const year = i.date.slice(0, 4);
      const row = yearMap.get(year) ?? {
        year,
        count: 0,
        pricedCount: 0,
        losses: 0,
      };
      row.count += 1;
      if (i.estimatedLossUsd != null) {
        row.pricedCount += 1;
        row.losses += i.estimatedLossUsd;
      }
      yearMap.set(year, row);
    }
    const byYear = [...yearMap.values()].sort((a, b) =>
      a.year.localeCompare(b.year),
    );
    const maxYearCount = Math.max(1, ...byYear.map((r) => r.count));
    const priorPeakYear = byYear
      .filter((r) => r.year < latestYear)
      .sort((a, b) => b.count - a.count)[0];

    const catMap = new Map<
      IncidentCategory,
      {
        category: IncidentCategory;
        label: string;
        count: number;
        recentCount: number;
        losses: number;
        recentLosses: number;
      }
    >();
    for (const i of real) {
      const row = catMap.get(i.category) ?? {
        category: i.category,
        label: categoryLabel(i.category),
        count: 0,
        recentCount: 0,
        losses: 0,
        recentLosses: 0,
      };
      row.count += 1;
      row.losses += i.estimatedLossUsd ?? 0;
      if (i.date >= "2025-01-01") {
        row.recentCount += 1;
        row.recentLosses += i.estimatedLossUsd ?? 0;
      }
      catMap.set(i.category, row);
    }
    const byCategory = [...catMap.values()].sort(
      (a, b) => b.count - a.count || b.losses - a.losses,
    );
    const maxCatCount = Math.max(1, ...byCategory.map((r) => r.count));

    const topOpsLosses = TOP_RECENT_OPS_IDS.reduce(
      (acc, id) => acc + (getIncidentById(id)?.estimatedLossUsd ?? 0),
      0,
    );
    const topOpsSharePct =
      recentLosses > 0 ? Math.round((topOpsLosses / recentLosses) * 100) : 0;

    const infraRecentCount = catMap.get("infrastructure")?.recentCount ?? 0;
    const coreNetRecentCount =
      (catMap.get("core-protocol")?.recentCount ?? 0) +
      (catMap.get("network")?.recentCount ?? 0);

    return {
      total: real.length,
      firstYear,
      latestDate,
      latestYear,
      pricedCount,
      unpricedCount,
      losses,
      recentCount: recent.length,
      recentPricedCount,
      recentUnpricedCount,
      recentLosses,
      latestYearCount,
      latestYearH2Count,
      latestYearPricedCount,
      latestYearUnpricedCount,
      latestYearLosses,
      byYear,
      maxYearCount,
      priorPeakYear,
      byCategory,
      maxCatCount,
      topOpsLosses,
      topOpsSharePct,
      infraRecentCount,
      coreNetRecentCount,
    };
  }, []);

  return (
    <article className="article guide">
      <div>
        <p className="muted">
          <Link to="/">← Timeline</Link>
        </p>
        <h1>Trends in Solana exploitation activity</h1>
        <p className="muted">
          A meta-analysis across the {stats.total} non-informational incidents
          catalogued here ({stats.firstYear} through{" "}
          {stats.latestDate ? formatDate(stats.latestDate) : stats.latestYear}),
          focused on what defenders should be paying attention to right now.
        </p>

        <div className="kpi-row">
          <div className="stat-card">
            <p className="stat-value">{stats.total}</p>
            <p className="stat-label">Tracked incidents</p>
            <p className="stat-sub">
              {stats.pricedCount} with stated USD · {stats.unpricedCount} unpriced
            </p>
          </div>
          <div className="stat-card">
            <p className="stat-value">{formatUsd(stats.losses)}</p>
            <p className="stat-label">Sum of stated USD losses</p>
            <p className="stat-sub">
              Excludes token-only &amp; unreconciled entries
            </p>
          </div>
          <div className="stat-card">
            <p className="stat-value">{stats.recentCount}</p>
            <p className="stat-label">Since 2025-01-01</p>
            <p className="stat-sub">
              {stats.latestYearCount} in {stats.latestYear} ({stats.latestYearH2Count}{" "}
              in H2)
            </p>
          </div>
          <div className="stat-card">
            <p className="stat-value">{formatUsd(stats.recentLosses)}</p>
            <p className="stat-label">2025–{stats.latestYear} USD losses</p>
            <p className="stat-sub">
              {stats.recentPricedCount} priced · {stats.recentUnpricedCount}{" "}
              unpriced
            </p>
          </div>
        </div>
      </div>
      <aside className="toc">
        <h3>On this page</h3>
        <ol>
          <li>
            <a href="#breakdown">Archive breakdown by year and category</a>
          </li>
          <li>
            <a href="#shift">
              Operational compromises dominate dollars, while contract bugs
              surged back in frequency
            </a>
          </li>
          <li>
            <a href="#solana-specific">
              Solana-specific attack vectors maturing
            </a>
          </li>
          <li>
            <a href="#dprk">DPRK and other state-linked actors</a>
          </li>
          <li>
            <a href="#supply-chain">
              Supply chain and shared infrastructure in three layers
            </a>
          </li>
          <li>
            <a href="#user-side">
              Custodial wallets, trading bots, and quasi-industrial phishing
            </a>
          </li>
          <li>
            <a href="#defi-bridges">
              DeFi pricing bugs, cross-chain bridges, and legacy deployments
            </a>
          </li>
          <li>
            <a href="#defender-priorities">
              Defender priorities in {stats.latestYear}
            </a>
          </li>
        </ol>
      </aside>
      <div>
        <section id="breakdown" className="article-section">
          <h2>1. Archive breakdown by year and category</h2>
          <p>
            {stats.latestYear} is the highest-volume year in the archive with{" "}
            <strong>{stats.latestYearCount}</strong> non-informational incidents
            {stats.priorPeakYear
              ? ` (surpassing ${stats.priorPeakYear.year}'s ${stats.priorPeakYear.count})`
              : ""}
            , including <strong>{stats.latestYearH2Count}</strong> in the second
            half of the year alone. Stated USD losses in {stats.latestYear} total{" "}
            <strong>{formatUsd(stats.latestYearLosses)}</strong> across{" "}
            {stats.latestYearPricedCount} priced entries — and that sum omits{" "}
            {stats.latestYearUnpricedCount} additional {stats.latestYear}{" "}
            incidents where the archive intentionally leaves a single USD figure
            blank because losses are token-denominated, multi-chain, or still
            unreconciled (such as Hylo Earn Pool, Gala Bridge, Loopscale Genesis
            Vaults, Bloom, Proxima, Bullpen, Cyber, and Drift V1).
          </p>

          <div className="trends-grid">
            <div className="trends-panel">
              <h3>Incidents by year</h3>
              <table className="trends-table">
                <thead>
                  <tr>
                    <th>Year</th>
                    <th className="num">Incidents</th>
                    <th className="num">Priced</th>
                    <th className="num">Stated USD</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.byYear.map((row) => (
                    <tr key={row.year}>
                      <td className="mono">{row.year}</td>
                      <td className="num">
                        <span className="trends-bar-cell">
                          <span className="trends-bar-track" aria-hidden="true">
                            <span
                              className="trends-bar"
                              style={{
                                width: `${(100 * row.count) / stats.maxYearCount}%`,
                              }}
                            />
                          </span>
                          <span className="mono">{row.count}</span>
                        </span>
                      </td>
                      <td className="num mono muted">{row.pricedCount}</td>
                      <td className="num mono">
                        {row.losses > 0 ? formatUsd(row.losses) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="trends-panel">
              <h3>Incidents by category</h3>
              <table className="trends-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th className="num">All-time</th>
                    <th className="num">2025–{stats.latestYear}</th>
                    <th className="num">Stated USD</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.byCategory.map((row) => (
                    <tr key={row.category}>
                      <td>
                        <Link to={`/?category=${row.category}`}>{row.label}</Link>
                      </td>
                      <td className="num">
                        <span className="trends-bar-cell">
                          <span className="trends-bar-track" aria-hidden="true">
                            <span
                              className="trends-bar"
                              style={{
                                width: `${(100 * row.count) / stats.maxCatCount}%`,
                              }}
                            />
                          </span>
                          <span className="mono">{row.count}</span>
                        </span>
                      </td>
                      <td className="num mono">{row.recentCount}</td>
                      <td className="num mono">
                        {row.losses > 0 ? formatUsd(row.losses) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="muted">
            Two structural shifts stand out in the category split: since
            2025-01-01 there have been <strong>{stats.coreNetRecentCount}</strong>{" "}
            logged core-protocol or network-outage incidents, while off-chain{" "}
            <strong>infrastructure</strong> compromises (
            {stats.infraRecentCount} incidents — validator keys, monitoring logs,
            price-submission services, hosting, and legacy beta accounts) emerged
            as a distinct category entirely in late 2026.
          </p>
        </section>

        <section id="shift" className="article-section">
          <h2>
            2. Operational compromises dominate dollars, while contract bugs
            surged back in frequency
          </h2>
          <p>
            From 2021–2023, the top-loss Solana incidents were dominated by
            smart-contract logic flaws and economic-design mistakes —{" "}
            <Link to="/incident/wormhole-bridge-feb-2022">Wormhole</Link> (sysvar
            spoofing),{" "}
            <Link to="/incident/cashio-infinite-mint-mar-2022">Cashio</Link>{" "}
            (collateral validation),{" "}
            <Link to="/incident/mango-markets-oracle-oct-2022">
              Mango Markets
            </Link>{" "}
            (oracle/perp manipulation),{" "}
            <Link to="/incident/crema-flash-loan-jul-2022">Crema</Link>,{" "}
            <Link to="/incident/nirvana-flash-loan-jul-2022">Nirvana</Link>. They
            could be modeled, audited, fuzzed, and to some extent prevented with
            better engineering hygiene.
          </p>
          <p>
            By dollar volume, 2025–{stats.latestYear} looks very different. The
            five biggest priced events —{" "}
            <Link to="/incident/drift-protocol-apr-2026">
              Drift (~{lossFor("drift-protocol-apr-2026")})
            </Link>
            ,{" "}
            <Link to="/incident/binance-hot-wallet-drain-oct-2026">
              Binance Solana hot wallet (~
              {lossFor("binance-hot-wallet-drain-oct-2026")})
            </Link>
            ,{" "}
            <Link to="/incident/swissborg-kiln-sol-staking-sep-2025">
              SwissBorg / Kiln (~{lossFor("swissborg-kiln-sol-staking-sep-2025")})
            </Link>
            ,{" "}
            <Link to="/incident/upbit-sol-hot-wallet-nov-2025">
              Upbit (~{lossFor("upbit-sol-hot-wallet-nov-2025")})
            </Link>
            , and{" "}
            <Link to="/incident/step-finance-treasury-jan-2026">
              Step Finance (~{lossFor("step-finance-treasury-jan-2026")})
            </Link>{" "}
            — are all <strong>operational compromises</strong>: phished
            contributors, compromised DevOps laptops and withdrawal containers,
            stolen API tokens, executive endpoint malware, and signing-ceremony
            failures. Together those five events total{" "}
            <strong>{formatCompactUsd(stats.topOpsLosses)}</strong> — roughly{" "}
            <strong>{stats.topOpsSharePct}%</strong> of all stated 2025–
            {stats.latestYear} USD losses. In every case, the on-chain artifact
            was validly signed and would pass any contract-level review.
          </p>
          <p>
            By incident count, however, the second half of 2026 broke the
            assumption that smart-contract exploits were fading. Between July and
            December 2026, classic DeFi and bridge flaws drove a dense wave of
            losses —{" "}
            <Link to="/incident/defituna-lending-jul-2026">DeFiTuna</Link>{" "}
            (leading to a December wind-down),{" "}
            <Link to="/incident/allbridge-core-flash-loan-jul-2026">
              Allbridge Core
            </Link>
            , <Link to="/incident/aquifer-amm-aug-2026">Aquifer AMM</Link>,{" "}
            <Link to="/incident/loopscale-genesis-vault-nov-2026">
              Loopscale Genesis Vaults
            </Link>
            ,{" "}
            <Link to="/incident/gmx-solana-order-timing-dec-2026">GMX Solana</Link>
            ,{" "}
            <Link to="/incident/hylo-earn-pool-exploit-dec-2026">
              Hylo Earn Pool
            </Link>
            ,{" "}
            <Link to="/incident/omnipair-v1-pool-exploit-dec-2026">
              Omnipair V1
            </Link>
            ,{" "}
            <Link to="/incident/lavarage-staking-pool-exploit-dec-2026">
              Lavarage
            </Link>
            , and{" "}
            <Link to="/incident/drift-v1-refund-vault-dec-2026">Drift V1</Link> —
            proving defenders still face a two-front problem.
          </p>
          <div className="callout">
            <p>
              <strong>Defender takeaway:</strong> operational compromises drive
              the existential, eight- and nine-figure losses, while accounting,
              oracle, and account-validation bugs remain a steady weekly hazard.
              Authority hygiene, signer isolation, and continuous invariant
              testing are now co-equal controls.
            </p>
          </div>
        </section>

        <section id="solana-specific" className="article-section">
          <h2>3. Solana-specific attack vectors maturing</h2>
          <p>
            Several attack patterns exploit Solana's unique architecture rather
            than translate from EVM playbooks:
          </p>
          <ul>
            <li>
              <strong>Account-passing &amp; CPI program confusion</strong> —
              passing a crafted account where a canonical sysvar should be (
              <Link to="/incident/wormhole-bridge-feb-2022">Wormhole</Link>) or a
              fake token program and forged token accounts into a swap CPI (
              <Link to="/incident/aquifer-amm-aug-2026">
                Aquifer AMM, ~{lossFor("aquifer-amm-aug-2026")}
              </Link>
              , where an allowlist existed in code but was never called). Solana's
              account-passing model means programs must verify both accounts and
              invoked program IDs by canonical address, never by shape.
            </li>
            <li>
              <strong>
                Validator identity &amp; vote-account withdraw-authority theft
              </strong>{" "}
              — Solana separates hot validator identity keys from cold
              vote-account withdraw authorities. In Q4 2026,{" "}
              <Link to="/incident/solana-validator-key-compromise-oct-2026">
                five Blockdaemon-operated validators
              </Link>{" "}
              (~{lossFor("solana-validator-key-compromise-oct-2026")}) lost both
              identity funds and vote-account control after legacy 2020–2022 keys
              were copied off a former employee's corporate laptop, halting voting
              at the epoch boundary; weeks later,{" "}
              <Link to="/incident/latitude-sol-prime-validator-drain-dec-2026">
                SOL Prime's validator identity
              </Link>{" "}
              was drained (~1,155 SOL) amid a Latitude.sh hosting incident.
            </li>
            <li>
              <strong>Owner-field reassignment phishing</strong> — wallet
              simulations show no token movement, but the transaction reassigns
              account ownership (
              <Link to="/incident/solana-owner-field-phishing-late-2025">
                late-2025 wave
              </Link>
              ). EVM wallets do not have to defend against this.
            </li>
            <li>
              <strong>Durable-nonce social engineering</strong> — pre-signed
              transactions with arbitrary instructions, executed days or weeks
              later (<Link to="/incident/drift-protocol-apr-2026">Drift</Link>).
              A durable-nonce signature is a long-lived authorization, not a
              single-use approval.
            </li>
            <li>
              <strong>
                Privileged on-chain admin keys &amp; single-signer bridges
              </strong>{" "}
              — Raydium, Solend, Cashio, Credix, and Pump.fun showed how broad
              admin paths turn key theft into total loss; late-2026 cross-chain
              incidents extended the same failure mode to single-DVN verifiers (
              <Link to="/incident/cyber-layerzero-bridge-nov-2026">Cyber</Link>)
              and single trusted bridge keys (
              <Link to="/incident/gala-bridge-exploit-dec-2026">Gala Bridge</Link>
              ).
            </li>
          </ul>
        </section>

        <section id="dprk" className="article-section">
          <h2>4. DPRK and other state-linked actors</h2>
          <p>
            Attribution has moved from private-sector reporting to formal law
            enforcement action. Alongside Chainalysis, Elliptic, and TRM Labs
            attributing major 2025–2026 intrusions such as{" "}
            <Link to="/incident/drift-protocol-apr-2026">Drift</Link> to North
            Korea–linked groups (UNC4736 / AppleJeus / Citrine Sleet), the{" "}
            <strong>FBI, USSS, and IRS-CI</strong> attributed the October 2026{" "}
            <Link to="/incident/binance-hot-wallet-drain-oct-2026">
              Binance multi-chain theft
            </Link>{" "}
            (&gt;$6B across chains; 970,521.9 SOL / ~
            {lossFor("binance-hot-wallet-drain-oct-2026")} on Solana) to{" "}
            <strong>DPRK (TraderTraitor)</strong>, publishing the Solana drain
            recipient directly.
          </p>
          <p>Across targets, the playbook is consistent:</p>
          <ul>
            <li>
              Multi-month relationship-building with a contributor or BD lead,
              often through a "quant fund" or "infrastructure partner" cover, with
              real capital deployed early to establish credibility.
            </li>
            <li>
              Endpoint compromise of contributor or DevOps laptops via code repos,
              TestFlight builds, or laced IDE extensions — escalating into signing
              devices or internal service containers capable of bypassing normal
              withdrawal pipelines.
            </li>
            <li>
              Use of legitimate Solana features (durable nonces, multisig
              ceremonies, collateral whitelisting, or bare System transfers) to
              execute authorized-looking thefts.
            </li>
            <li>
              High-speed Solana laundering: in the Binance drain, nearly the
              entire 970.5k SOL left Solana within days through Jupiter/RFQ swaps
              into USDC, $57.57M in Circle CCTP burns to Ethereum and L2s,
              Chainflip and THORChain conversions into BTC, Relay solvers, and
              Solana privacy pools (Privacy Cash, Mixoor) — with zero on-chain
              freezes recorded on Solana.
            </li>
          </ul>
          <p>
            Smaller teams should assume they are not too small to be targeted;
            campaigns scout broadly and pursue any contributor with access to a
            multisig signer, hot wallet, or upgrade authority.
          </p>
        </section>

        <section id="supply-chain" className="article-section">
          <h2>5. Supply chain and shared infrastructure in three layers</h2>
          <p>
            "Supply chain" on Solana spans three distinct layers, and H2 2026
            showed that backend modules, shared contracts, and observability
            tooling are just as exposed as npm packages and DNS:
          </p>
          <ol>
            <li>
              <strong>Code &amp; runtime dependencies</strong> — malicious npm
              packages (
              <Link to="/incident/solana-web3js-supply-chain-dec-2024">
                @solana/web3.js
              </Link>
              ,{" "}
              <Link to="/incident/kodane-patch-manager-npm-jul-2025">
                @kodane/patch-manager
              </Link>
              ), Cargo crates, IDE extensions, and vulnerable third-party backend
              modules (
              <Link to="/incident/bloom-trading-bot-drain-oct-2026">
                Bloom Trading
              </Link>{" "}
              reported RCE in a third-party module;{" "}
              <Link to="/incident/diversifi-vault-price-manipulation-nov-2026">
                DiversiFi
              </Link>{" "}
              lost ~{lossFor("diversifi-vault-price-manipulation-nov-2026")} after
              a vulnerable image-upload dependency exposed its off-chain
              price-submission service). Defense: version pinning, signed
              provenance, sandboxed dev/runtime isolation, and strict separation
              between web dependencies and signing services.
            </li>
            <li>
              <strong>Shared contracts, APIs, and infrastructure</strong> —
              staking APIs (
              <Link to="/incident/swissborg-kiln-sol-staking-sep-2025">Kiln</Link>
              ), shared third-party on-chain contracts (
              <Link to="/incident/avici-rain-card-contract-aug-2026">
                Avici / Rain
              </Link>
              , where one outdated Rain card contract cascaded across Avici, Tria,
              and Solayer Pay for ~{lossFor("avici-rain-card-contract-aug-2026")}
              ), backend signers (
              <Link to="/incident/timefun-backend-signing-mar-2025">Time.fun</Link>
              ), observability pipelines (
              <Link to="/incident/slope-wallet-aug-2022">Slope/Sentry</Link> and{" "}
              <Link to="/incident/proxima-wallet-log-exposure-nov-2026">
                Proxima
              </Link>
              , where an internet-exposed SigNoz instance leaked private keys from
              diagnostic logs for 5,324 SOL), and bare-metal hosting (
              <Link to="/incident/latitude-sol-prime-validator-drain-dec-2026">
                Latitude.sh / SOL Prime
              </Link>
              ). Defense: scoped credentials, on-the-wire instruction validation,
              log/telemetry scrubbing, and tracking upstream contract upgrades.
            </li>
            <li>
              <strong>Frontend / web2 dependencies</strong> — DNS and registrars (
              <Link to="/incident/raydium-dns-dec-2022">Raydium</Link>,{" "}
              <Link to="/incident/parcl-dns-aug-2024">Parcl</Link>,{" "}
              <Link to="/incident/bonkfun-dns-mar-2026">BONKfun</Link>) and
              social accounts (
              <Link to="/incident/watt-protocol-x-oct-2025">Watt</Link>,{" "}
              <Link to="/incident/swarms-discord-jul-2025">Swarms</Link>,{" "}
              <Link to="/incident/solar-solana-zh-x-jan-2026">Solar</Link>).
              Defense: registrar lock, DNSSEC, hardware-2FA on every social
              account.
            </li>
          </ol>
        </section>

        <section id="user-side" className="article-section">
          <h2>
            6. Custodial wallets, trading bots, and quasi-industrial phishing
          </h2>
          <p>
            Alongside approval phishing and drainer kits, late 2026 produced a
            concentrated wave of <strong>managed-wallet and trading-bot</strong>{" "}
            drains. In each of these breaches, the on-chain footprint is ordinary{" "}
            <code>System</code> transfers signed directly by victim wallets — no
            malicious program and no token approval — because the product
            generated or held users' keys:
          </p>
          <ul>
            <li>
              <strong>Custodial trading bots &amp; managed-key products</strong> —
              following earlier breaches at{" "}
              <Link to="/incident/solareum-telegram-mar-2024">Solareum</Link>,{" "}
              <Link to="/incident/banana-gun-sep-2024">Banana Gun</Link>, and{" "}
              <Link to="/incident/dexx-key-leak-nov-2024">DEXX</Link>, Q3–Q4 2026
              saw{" "}
              <Link to="/incident/tradewiz-key-export-sep-2026">TradeWiz</Link> (~
              {lossFor("tradewiz-key-export-sep-2026")} across ~20,933 wallets via
              private-key export exposure),{" "}
              <Link to="/incident/candy-digital-custodial-oct-2026">
                Candy Digital
              </Link>{" "}
              (426 SOL across 1,543 custodial Phantom wallets),{" "}
              <Link to="/incident/bloom-trading-bot-drain-oct-2026">
                Bloom Trading
              </Link>{" "}
              (9,408 SOL across 48 wallets, refunded same day),{" "}
              <Link to="/incident/proxima-wallet-log-exposure-nov-2026">
                Proxima
              </Link>{" "}
              (5,324 SOL across 870 managed wallets via exposed logs), and{" "}
              <Link to="/incident/bullpen-beta-account-drain-nov-2026">
                Bullpen
              </Link>{" "}
              (19 legacy beta accounts drained, including $2.57M+ moved from
              high-profile wallets).
            </li>
            <li>
              <strong>Hostile claim flows &amp; incident-piggybacking</strong> —
              airdrop claims bundling token approvals (
              <Link to="/incident/dmt-dexmaxai-airdrop-phishing-nov-2025">
                DMT / dexmaxai
              </Link>
              ) and parallel drainer sites spun up during real incidents (e.g. an
              Avici impersonation campaign reportedly stealing ~$600k alongside
              the Rain contract exploit).
            </li>
            <li>
              <strong>Owner-field reassignment</strong> — transactions that defeat
              simulation-based balance previews by transferring account ownership
              instead of tokens.
            </li>
            <li>
              <strong>Social account takeovers</strong> — hijacked X and Discord
              accounts used to broadcast drainer links to an established user
              base.
            </li>
          </ul>
          <p>
            Wallet vendors, dApp developers, and consumer apps all have a role
            here: avoid server-side custody of raw user keys wherever possible,
            scrub keys from every diagnostic path, make simulations explain
            account-ownership changes, and publish canonical transaction shapes
            and recovery URLs so users aren't phished during active incidents.
          </p>
        </section>

        <section id="defi-bridges" className="article-section">
          <h2>
            7. DeFi pricing bugs, cross-chain bridges, and legacy deployments
          </h2>
          <p>
            Three technical failure patterns recurred across the late-2026
            incident wave:
          </p>
          <ul>
            <li>
              <strong>
                Oracle, decimal, and exchange-rate divergence bugs
              </strong>{" "}
              —{" "}
              <Link to="/incident/loopscale-genesis-vault-nov-2026">
                Loopscale Genesis Vaults
              </Link>{" "}
              suffered two separate bugs in five days (a missing asset-type check
              valuing 9-decimal kySOL as 8-decimal zBTC, then a strategy-rate
              overflow), following its April 2025{" "}
              <Link to="/incident/loopscale-oracle-apr-2025">RateX PT</Link>{" "}
              oracle incident;{" "}
              <Link to="/incident/hylo-earn-pool-exploit-dec-2026">
                Hylo Earn Pool
              </Link>{" "}
              burned ~9.86M hyUSD via divergence between live and stored hyloSOL
              exchange rates;{" "}
              <Link to="/incident/omnipair-v1-pool-exploit-dec-2026">
                Omnipair V1
              </Link>{" "}
              lost ~$155k–$165k to self-liquidation reserve distortion;{" "}
              <Link to="/incident/allbridge-core-flash-loan-jul-2026">
                Allbridge Core
              </Link>{" "}
              lost ~{lossFor("allbridge-core-flash-loan-jul-2026")} to a Kamino
              flash-loan pool skew; and{" "}
              <Link to="/incident/gmx-solana-order-timing-dec-2026">
                GMX Solana
              </Link>{" "}
              took ~{lossFor("gmx-solana-order-timing-dec-2026")} net from an
              order execution/cancellation timing gap.
            </li>
            <li>
              <strong>Cross-chain bridge trust assumptions</strong> — H2 2026
              contrasted bridge architectures sharply. Single-verifier and
              single-signer routes suffered full mint/lockbox drains (
              <Link to="/incident/cyber-layerzero-bridge-nov-2026">Cyber</Link>'s
              single-DVN LayerZero route at ~$1.1M;{" "}
              <Link to="/incident/gala-bridge-exploit-dec-2026">Gala Bridge</Link>{" "}
              at ~$4.5M–$5.8M after its trusted Solana key changed), and{" "}
              <Link to="/incident/wax-multi-chain-bridge-oct-2026">WAX</Link>{" "}
              released destination assets despite a source-side fee check flaw. By
              contrast,{" "}
              <Link to="/incident/across-protocol-solana-relayer-jul-2026">
                Across Protocol
              </Link>
              's intent-based relayer model contained losses to Risk Labs' own
              relayer with zero user funds lost.
            </li>
            <li>
              <strong>Legacy &amp; beta systems left live</strong> — old code and
              old keys repeatedly came back to bite teams that had moved on to
              newer versions:{" "}
              <Link to="/incident/drift-v1-refund-vault-dec-2026">Drift V1</Link>{" "}
              (~540k USDC drained from an unclaimed legacy refund vault),{" "}
              <Link to="/incident/bullpen-beta-account-drain-nov-2026">
                Bullpen
              </Link>{" "}
              (2024 early-beta accounts),{" "}
              <Link to="/incident/solana-validator-key-compromise-oct-2026">
                Blockdaemon
              </Link>{" "}
              (2020–2022 legacy validator keys), and{" "}
              <Link to="/incident/avici-rain-card-contract-aug-2026">
                Avici / Rain
              </Link>{" "}
              (an outdated card contract version).
            </li>
          </ul>
        </section>

        <section id="defender-priorities" className="article-section">
          <h2>8. Defender priorities in {stats.latestYear}</h2>
          <p>
            If you are building or operating a Solana protocol today, the
            highest-leverage controls — based on what is actually causing losses
            in this period — are:
          </p>
          <ol>
            <li>
              <strong>
                Eliminate single-signer authorities, multisigs, and bridges.
              </strong>{" "}
              No 1-of-N program upgrade authorities, treasury keys, bridge
              signers, or single-DVN cross-chain routes. Put signers on
              independent, hardened devices with mandatory time-locks on changes to
              councils, upgrade authorities, and collateral whitelists.
            </li>
            <li>
              <strong>Decode every payload and verify partners out-of-band.</strong>{" "}
              Never approve an opaque multisig blob; require human-readable
              decoding and second-channel confirmation between independent
              signers, including for durable-nonce transactions and BD engagements
              involving new collateral, test transactions, or shared repos.
            </li>
            <li>
              <strong>
                Isolate endpoints, CI/CD, and withdrawal pipelines.
              </strong>{" "}
              Enforce EDR and dedicated signing hardware for contributors; ensure
              a compromised DevOps laptop or container cannot construct bare
              hot-wallet transfers outside rate-limited, policy-checked withdrawal
              pipelines.
            </li>
            <li>
              <strong>
                Cold-isolate validator withdraw authorities and sunset legacy
                systems.
              </strong>{" "}
              Never leave vote-account withdraw keys on corporate laptops or hot
              hosts; rotate legacy keys on off-boarding, and actively audit,
              upgrade, or wind down V1 vaults and beta deployments that still hold
              value.
            </li>
            <li>
              <strong>
                Zero-trust key handling and telemetry scrubbing.
              </strong>{" "}
              Keep raw private keys out of diagnostic logs, observability stacks
              (SigNoz, Sentry), and web-facing containers; isolate signing and key
              export paths from third-party modules.
            </li>
            <li>
              <strong>
                Enforce strict CPI, decimal, and pricing invariants.
              </strong>{" "}
              Verify canonical program IDs and mint/decimal identities on every
              swap and collateral path; test against live-vs-stored exchange-rate
              divergence, flash-loan reserve distortion, and order
              execution/cancellation timing races — especially for novel
              collateral (PTs, LSTs, RWAs).
            </li>
            <li>
              <strong>
                Web2 hygiene and continuous cross-layer monitoring.
              </strong>{" "}
              Registrar-lock, DNSSEC, CAA records, hardware-2FA on social
              accounts, and monitors for authority/key changes, non-standard
              withdrawal transaction shapes, abnormal outflows, oracle deviations,
              and impersonation domains.
            </li>
          </ol>
          <p>
            The companion{" "}
            <Link to="/checklist">security checklist</Link> turns these themes
            into concrete configuration and process items.
          </p>
        </section>
      </div>
    </article>
  );
}
