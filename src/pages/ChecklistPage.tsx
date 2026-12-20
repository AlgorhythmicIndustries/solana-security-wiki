import { useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { getIncidentById, incidents } from "../data/incidents";
import { formatDate } from "../lib/format";
import "./ChecklistPage.css";

type PriorityTier = "rising" | "sustained" | "baseline" | "receded";

interface Section {
  id: string;
  title: string;
  priority: PriorityTier;
  priorityLabel: string;
  intro?: ReactNode;
  items: string[];
}

const TOP_RECENT_OPS_IDS = [
  "drift-protocol-apr-2026",
  "binance-hot-wallet-drain-oct-2026",
  "swissborg-kiln-sol-staking-sep-2025",
  "upbit-sol-hot-wallet-nov-2025",
  "step-finance-treasury-jan-2026",
] as const;

const sections: Section[] = [
  {
    id: "authorities",
    title: "1. Authority and multisig configuration",
    priority: "rising",
    priorityLabel: "Rising priority",
    intro: (
      <>
        Controls targeting administrative key and council compromises across{" "}
        <Link to="/incident/drift-protocol-apr-2026">Drift</Link>,{" "}
        <Link to="/incident/step-finance-treasury-jan-2026">Step Finance</Link>,{" "}
        <Link to="/incident/gala-bridge-exploit-dec-2026">Gala Bridge</Link>,{" "}
        <Link to="/incident/avici-rain-card-contract-aug-2026">
          Avici / Rain
        </Link>
        , <Link to="/incident/credix-rug-aug-2025">Credix</Link>,{" "}
        <Link to="/incident/pumpfun-insider-may-2024">Pump.fun</Link>,{" "}
        <Link to="/incident/saga-dao-multisig-jan-2024">Saga DAO</Link>, and{" "}
        <Link to="/incident/raydium-pool-owner-key-dec-2022">Raydium</Link>.
      </>
    ),
    items: [
      "Move every program upgrade authority, treasury, and bridge admin role to a multisig (Squads or equivalent) from launch — never leave 1-of-N authorities live.",
      "Use a meaningful threshold (suggested minimum 3-of-5 for security council, higher for treasury) with signers on independent, hardware-backed devices in separate trust domains.",
      "Enforce a mandatory minimum timelock on changes to the multisig itself, upgrade authorities, and trusted bridge/admin keys.",
      "Enforce a mandatory timelock on changes to the collateral whitelist, oracle configuration, fee parameters, and risk parameters.",
      "Eliminate or strictly bound admin instructions: no 'mint arbitrary supply', 'withdraw arbitrary fee', or single-signature admin-addition paths (e.g. AddCollateralAdmin).",
      "Document signer identities (or hashed pseudonyms) so stakeholders can audit signer-set independence.",
      "Rotate signers and trusted keys immediately on any departure; revoke prior device access and inventory any legacy key copies.",
      "Keep deploy keypairs offline; do not store mainnet program keypairs on developer workstations.",
      "Track all outstanding durable-nonce accounts and treat every pre-signed durable-nonce transaction as a long-lived standing authorization.",
    ],
  },
  {
    id: "signing-ceremony",
    title: "2. Signing ceremony and social-engineering controls",
    priority: "rising",
    priorityLabel: "Rising priority",
    intro: (
      <>
        Direct response to{" "}
        <Link to="/incident/drift-protocol-apr-2026">Drift</Link>,{" "}
        <Link to="/incident/binance-hot-wallet-drain-oct-2026">
          Binance's Solana hot wallet
        </Link>
        ,{" "}
        <Link to="/incident/swissborg-kiln-sol-staking-sep-2025">
          SwissBorg / Kiln
        </Link>
        , and multi-month DPRK-linked (UNC4736 / TraderTraitor) social
        engineering campaigns.
      </>
    ),
    items: [
      "Decode every multisig and durable-nonce payload to a human-readable instruction list and account diff before any approval — never sign an opaque blob.",
      "Require out-of-band confirmation between at least two independent signers on a separate channel before approving any non-trivial action.",
      "Designate at least one signer per ceremony as a 'devil's advocate' whose explicit job is to check for unexpected instructions, collateral entries, or authority changes.",
      "Sign on a dedicated, hardened device — never on a general-purpose developer or BD laptop.",
      "Use an air-gapped or transaction-only signing environment with no general-purpose browsing, email, or messaging apps.",
      "Reject any unstake, authority-change, or withdrawal transaction whose instruction count or shape deviates from the documented baseline.",
      "Treat external 'quant fund', BD, or infrastructure-partner repos, TestFlight builds, and test transactions as untrusted; inspect them only in disposable sandboxes.",
      "Maintain a written signing-ceremony runbook and run quarterly tabletop exercises simulating contributor compromise and counterparty social engineering.",
    ],
  },
  {
    id: "backend",
    title: "3. Backend custody, hot wallets, and signer-enforced policy",
    priority: "rising",
    priorityLabel: "Rising priority",
    intro: (
      <>
        Coverage for{" "}
        <Link to="/incident/binance-hot-wallet-drain-oct-2026">Binance</Link>,{" "}
        <Link to="/incident/upbit-sol-hot-wallet-nov-2025">Upbit</Link>,{" "}
        <Link to="/incident/bloom-trading-bot-drain-oct-2026">
          Bloom Trading
        </Link>
        ,{" "}
        <Link to="/incident/proxima-wallet-log-exposure-nov-2026">Proxima</Link>
        ,{" "}
        <Link to="/incident/tradewiz-key-export-sep-2026">TradeWiz</Link>,{" "}
        <Link to="/incident/candy-digital-custodial-oct-2026">
          Candy Digital
        </Link>
        ,{" "}
        <Link to="/incident/bullpen-beta-account-drain-nov-2026">Bullpen</Link>
        ,{" "}
        <Link to="/incident/timefun-backend-signing-mar-2025">Time.fun</Link>,{" "}
        <Link to="/incident/dexx-key-leak-nov-2024">DEXX</Link>,{" "}
        <Link to="/incident/banana-gun-sep-2024">Banana Gun</Link>,{" "}
        <Link to="/incident/solareum-telegram-mar-2024">Solareum</Link>, and{" "}
        <Link to="/incident/thunder-terminal-dec-2023">Thunder Terminal</Link>.
      </>
    ),
    items: [
      "Avoid server-side custody of full user private keys wherever possible; use non-custodial signing, scoped session keys, or MPC so an app-server compromise cannot sweep user wallets.",
      "Enforce transaction policy at the signing service itself — independent of the withdrawal builder: require the expected transaction shape (e.g. durable nonce + compute budget + expected transfer), reject bare System transfers, and enforce destination allowlists, per-tx caps, per-window aggregate caps, and delays.",
      "Store operational keys and credentials in HSM/KMS or MPC with per-user envelopes; never in env files, source code, diagnostic logs, or operator-accessible export paths.",
      "Network-isolate the signing service from user-facing APIs, withdrawal-builder containers, and web dependencies; require mTLS and scoped, short-lived credentials.",
      "Separate gas-payer wallets from asset-owning wallets, and separate wallet authorization/key-export from ordinary account login.",
      "Treat private-key export as a high-risk operation: require step-up auth, strict rate limits, transit encryption, and immutable audit logging.",
      "Keep private keys strictly out of application logs and observability stacks (Sentry, SigNoz, log aggregators); test logging paths for secret leakage in CI and configure allow-list scrubbing.",
      "Maintain a hot/cold custody split with strict refill discipline, human approval above thresholds, continuous outbound velocity circuit-breakers, and a one-click withdrawal kill switch for on-call engineers.",
      "Treat any leaked or unauthorized-signing hot wallet as permanently burned (locking a website or bot does not revoke leaked keys); rotate in a clean environment and refund only to fresh user-controlled addresses — never ask victims for compromised keys as verification.",
      "Commission annual third-party application pentests covering data egress, third-party modules, and signing boundaries, plus reserve attestation / SOC 2-equivalent controls for custodians.",
    ],
  },
  {
    id: "endpoint",
    title: "4. Endpoint, DevOps, and off-boarding security",
    priority: "rising",
    priorityLabel: "Rising priority",
    intro: (
      <>
        Direct response to{" "}
        <Link to="/incident/step-finance-treasury-jan-2026">Step Finance</Link>,{" "}
        <Link to="/incident/drift-protocol-apr-2026">Drift</Link>,{" "}
        <Link to="/incident/binance-hot-wallet-drain-oct-2026">Binance</Link>{" "}
        (compromised DevOps laptop), and{" "}
        <Link to="/incident/solana-validator-key-compromise-oct-2026">
          Blockdaemon's validator compromise
        </Link>{" "}
        (legacy keys copied during off-boarding).
      </>
    ),
    items: [
      "Hardware wallets for every privileged signer; never hold signing keys or vote-account withdraw authorities on corporate laptops.",
      "Deploy EDR / managed detection on every privileged contributor and DevOps endpoint.",
      "Restrict admin software installation rights via centralized device management (MDM); enable full-disk encryption, screen lock, and remote wipe.",
      "Isolate DevOps laptops from direct submission to signing or withdrawal containers; require CI/CD approval gates and bastion separation.",
      "Enforce a mandatory off-boarding key inventory and rotation checklist: assume any key that ever touched a departing contributor's device must be rotated.",
      "Use separate OS accounts and browser profiles per role; never reuse personal wallets for project signing.",
      "Conduct background and reference checks for new contributors granted privileged infrastructure, treasury, or signing access.",
      "Run mandatory phishing and social-engineering training annually, covering fake recruiter/BD lures, laced IDE extensions, and malicious repos.",
      "Treat any device that held a hot key or ran untrusted external code as compromised on suspicion; rotate all reachable credentials from a clean machine.",
    ],
  },
  {
    id: "bridges",
    title: "5. Cross-chain bridges, verifiers, and relayers",
    priority: "rising",
    priorityLabel: "New · Rising",
    intro: (
      <>
        Added after the late-2026 bridge wave across{" "}
        <Link to="/incident/gala-bridge-exploit-dec-2026">Gala Bridge</Link>,{" "}
        <Link to="/incident/cyber-layerzero-bridge-nov-2026">
          Cyber (LayerZero)
        </Link>
        ,{" "}
        <Link to="/incident/wax-multi-chain-bridge-oct-2026">
          WAX Multi-Chain Bridge
        </Link>
        ,{" "}
        <Link to="/incident/across-protocol-solana-relayer-jul-2026">
          Across Protocol
        </Link>
        ,{" "}
        <Link to="/incident/allbridge-core-flash-loan-jul-2026">
          Allbridge Core
        </Link>
        , <Link to="/incident/noones-bridge-jan-2025">NoOnes</Link>, and{" "}
        <Link to="/incident/wormhole-bridge-feb-2022">Wormhole</Link>.
      </>
    ),
    items: [
      "Require multiple independent verifiers / DVNs with a threshold above one on every inbound and outbound route — including low-volume appchain-to-Solana routes; never trust a single bridge signing key.",
      "Enforce per-route and per-time-window mint, unlock, and withdrawal rate/value caps so a single forged message or compromised key cannot drain a lockbox.",
      "Verify deposit events and source-side fee settlement (e.g. enforcing max_fee >= 0) against authoritative, finalized on-chain state — explicitly ignore data or logs emitted by failed Solana transactions.",
      "Alert and auto-pause when inbound message nonces exceed the source chain's outbound count, when destination releases are unmatched to paid source deposits, or when mints spike above historical volume.",
      "Maintain an independent emergency pause for both the Solana OFT/release program and remote lockboxes that does not depend on the verifier admin key.",
      "For intent-based bridges, require relayers to independently confirm finalized source deposits before fronting destination capital, cap per-relayer exposure, and circuit-break on fill/settlement mismatches.",
      "Treat a verifier-key compromise as full infrastructure compromise: pause the route, generate replacement keys on clean hardware (never on the same host), and remove all exposed keys before resuming.",
    ],
  },
  {
    id: "infrastructure-lifecycle",
    title: "6. Validator ops, infrastructure, and legacy sunsetting",
    priority: "rising",
    priorityLabel: "New · Rising",
    intro: (
      <>
        Added for the late-2026 wave of infrastructure and retired-system
        compromises:{" "}
        <Link to="/incident/solana-validator-key-compromise-oct-2026">
          Blockdaemon validators
        </Link>
        ,{" "}
        <Link to="/incident/latitude-sol-prime-validator-drain-dec-2026">
          Latitude.sh / SOL Prime
        </Link>
        ,{" "}
        <Link to="/incident/proxima-wallet-log-exposure-nov-2026">
          Proxima (SigNoz)
        </Link>
        ,{" "}
        <Link to="/incident/diversifi-vault-price-manipulation-nov-2026">
          DiversiFi
        </Link>
        ,{" "}
        <Link to="/incident/bullpen-beta-account-drain-nov-2026">Bullpen</Link>{" "}
        legacy beta accounts,{" "}
        <Link to="/incident/drift-v1-refund-vault-dec-2026">
          Drift V1 refund vault
        </Link>
        , and{" "}
        <Link to="/incident/avici-rain-card-contract-aug-2026">
          Avici / Rain
        </Link>{" "}
        outdated contract versions.
      </>
    ),
    items: [
      "Keep validator vote-account withdraw authorities offline (hardware or multisig) and never on validator hosts, cloud backups, or employee laptops.",
      "Minimize balances held in validator identity accounts and operational hot wallets; sweep JitoSOL, MEV tips, and commissions to cold storage on an automated schedule.",
      "Maintain a pre-built playbook for spinning up a new vote account and migrating stake — a stolen vote-account withdraw authority cannot be revoked.",
      "Audit bare-metal and cloud hosts regularly: review authorized SSH keys, alert on unexpected privileged logins, preserve forensic evidence, and rotate host credentials and validator identities from a clean environment after any hosting incident.",
      "Inventory and actively monitor — or formally wind down — retired V1 programs, unclaimed refund vaults, legacy beta services, and deprecated third-party deployments that still hold user assets or keys.",
      "Isolate untrusted input-processing services (image uploads, file parsers, webhooks) from hosts, VPCs, and service identities that hold signing keys or submit prices.",
      "Patch observability and admin infrastructure promptly (SigNoz, Grafana, Sentry) and restrict access behind authentication and private networks — never expose diagnostic stacks to the public internet.",
    ],
  },
  {
    id: "program",
    title: "7. Program hygiene and composable invariants",
    priority: "sustained",
    priorityLabel: "Sustained",
    intro: (
      <>
        Smart-contract bugs surged back in frequency during H2 2026 — moving
        from early-era missing-signer flaws into entry-point, early-return,
        precompile-binding, and cross-module seams:{" "}
        <Link to="/incident/aquifer-amm-aug-2026">Aquifer AMM</Link>,{" "}
        <Link to="/incident/loopscale-genesis-vault-nov-2026">
          Loopscale Genesis Vaults
        </Link>
        ,{" "}
        <Link to="/incident/hylo-earn-pool-exploit-dec-2026">
          Hylo Earn Pool
        </Link>
        ,{" "}
        <Link to="/incident/defituna-lending-jul-2026">DeFiTuna</Link>,{" "}
        <Link to="/incident/omnipair-v1-pool-exploit-dec-2026">
          Omnipair V1
        </Link>
        ,{" "}
        <Link to="/incident/gmx-solana-order-timing-dec-2026">GMX Solana</Link>,{" "}
        <Link to="/incident/drift-v1-refund-vault-dec-2026">Drift V1</Link>,{" "}
        <Link to="/incident/avici-rain-card-contract-aug-2026">
          Avici / Rain
        </Link>
        ,{" "}
        <Link to="/incident/stake-nova-flash-loan-feb-2026">Stake Nova</Link>,{" "}
        <Link to="/incident/texture-lending-jul-2025">Texture</Link>,{" "}
        <Link to="/incident/wormhole-bridge-feb-2022">Wormhole</Link>,{" "}
        <Link to="/incident/cashio-infinite-mint-mar-2022">Cashio</Link>, and{" "}
        <Link to="/incident/crema-flash-loan-jul-2022">Crema</Link>.
      </>
    ),
    items: [
      "Pin every CPI target program ID (SPL Token, Token-2022, System Program, etc.) and canonical account/PDA address on every entry point; route all entry points through shared validation helpers so checks cannot exist in code yet go uncalled.",
      "Assert program ownership, expected mint, token decimals, and asset type on every read — never let special-case early returns (e.g. custom oracle account types) skip core validation.",
      "Bind Ed25519 / Secp256k1 precompile signature-verification instructions strictly to the specific instruction and accounts they authorize; test against signature replay and instruction re-routing.",
      "Reconcile actual vault token balances before and after swaps and transfers rather than trusting caller-supplied accounts or unverified CPI side effects.",
      "Extinguish paid entitlements atomically on claims and refunds (zero or debit trading balances before payout) and test whether balances can be transferred or reused via order fees or secondary paths.",
      "Make order execution and cancellation mutually exclusive state transitions; test concurrent ordering and delayed keeper execution across market and limit orders.",
      "Use floor (not round) for outflows, cap strategy/interest-rate fields (reject near-u64::MAX values), and bound vault share redemptions so tiny LP-share burns cannot drain disproportionate cash.",
      "Write property-based and differential fuzz tests across composable module seams — AMM ↔ lending ↔ leverage, self-liquidation ↔ swap reserve pricing, and deposit/redeem round-trips — not only components in isolation.",
      "Use framework constraints (Anchor #[account(...)] or equivalent) over ad-hoc checks, track framework CVEs, ban deprecated APIs (e.g. load_instruction_at) in CI, and test against current Solana feature-flag sets.",
      "Commission third-party audits before TVL scales and on every upgrade touching privileged, pricing, or collateral paths; after any vault exploit, inventory sibling share-pricing and accounting paths before declaring a patch complete.",
    ],
  },
  {
    id: "oracle-risk",
    title: "8. Oracle integration, exchange rates, and risk parameters",
    priority: "sustained",
    priorityLabel: "Sustained",
    intro: (
      <>
        Coverage for{" "}
        <Link to="/incident/hylo-earn-pool-exploit-dec-2026">
          Hylo Earn Pool
        </Link>
        ,{" "}
        <Link to="/incident/loopscale-genesis-vault-nov-2026">
          Loopscale Genesis Vaults
        </Link>
        ,{" "}
        <Link to="/incident/loopscale-oracle-apr-2025">
          Loopscale (RateX PT)
        </Link>
        ,{" "}
        <Link to="/incident/diversifi-vault-price-manipulation-nov-2026">
          DiversiFi
        </Link>
        ,{" "}
        <Link to="/incident/allbridge-core-flash-loan-jul-2026">
          Allbridge Core
        </Link>
        ,{" "}
        <Link to="/incident/omnipair-v1-pool-exploit-dec-2026">
          Omnipair V1
        </Link>
        ,{" "}
        <Link to="/incident/flash-trade-pull-oracle-latency-may-2024">
          Flash.Trade
        </Link>
        ,{" "}
        <Link to="/incident/mango-markets-oracle-oct-2022">Mango Markets</Link>,{" "}
        <Link to="/incident/solend-oracle-nov-2022">Solend</Link>,{" "}
        <Link to="/incident/marginfi-oracle-mar-2023">MarginFi</Link>, and{" "}
        <Link to="/incident/nirvana-flash-loan-jul-2022">Nirvana</Link>.
      </>
    ),
    items: [
      "Use multi-source, independently validated oracles (Pyth, Switchboard) with strict staleness (getPriceNoOlderThan) and confidence-interval bounds; never let an authorized off-chain price-submission service move prices unboundedly.",
      "Enforce consistent exchange rates across collateral valuation, mint/redeem, and settlement paths; bound per-update rate deltas and auto-halt when live and stored exchange rates diverge materially.",
      "Never price pool withdrawals or borrows directly from instantaneous spot reserves that a single flash loan can skew; use TWAP/VWAP, oracle-anchored references, imbalance fees, and same-block skew-then-withdraw guards.",
      "Verify collateral mint, price-feed identity, and token decimals agree end-to-end — and have any backend co-signer validate that mapping independently of on-chain acceptance.",
      "Enforce per-asset borrow caps, utilization limits, and deposit caps scaled to spot DEX depth; isolate thinly-traded or novel collateral (PTs, LSTs, RWAs) into separate markets with dedicated audits and risk reviews.",
      "Add intra-block solvency circuit breakers (assets >= liabilities), per-block liquidation rate limits, and auto-pause on rapid mark moves.",
      "Stress-test against flash-loan + liquidity-shock + abrupt exchange-rate divergence + self-liquidation scenarios pre-launch and before every pricing-math upgrade.",
    ],
  },
  {
    id: "supply-chain",
    title: "9. Supply chain, dependencies, and shared contracts",
    priority: "sustained",
    priorityLabel: "Sustained",
    intro: (
      <>
        Expanded beyond npm packages to cover third-party backend modules,
        shared on-chain contracts, and external APIs:{" "}
        <Link to="/incident/solana-web3js-supply-chain-dec-2024">
          @solana/web3.js
        </Link>
        ,{" "}
        <Link to="/incident/kodane-patch-manager-npm-jul-2025">
          @kodane/patch-manager
        </Link>
        ,{" "}
        <Link to="/incident/npm-malware-jan-2025">2025 npm malware wave</Link>,{" "}
        <Link to="/incident/avici-rain-card-contract-aug-2026">
          Avici / Rain
        </Link>{" "}
        shared card contract,{" "}
        <Link to="/incident/bloom-trading-bot-drain-oct-2026">Bloom</Link>{" "}
        third-party module RCE,{" "}
        <Link to="/incident/diversifi-vault-price-manipulation-nov-2026">
          DiversiFi
        </Link>{" "}
        upload dependency, and{" "}
        <Link to="/incident/swissborg-kiln-sol-staking-sep-2025">
          SwissBorg / Kiln
        </Link>
        .
      </>
    ),
    items: [
      "Pin every dependency version with committed lockfiles; forbid wildcard ranges across JS/TS, Rust/Cargo, and container base images.",
      "Run a blocking SCA tool (Socket.dev, Snyk, Dependabot) on every PR, verify upstream package signatures (npm audit signatures) in CI, and enable npm 2FA + sigstore provenance for published packages.",
      "Version-pin and inventory every shared third-party on-chain contract or custodial API you embed; track upstream security patches and coordinate simultaneous upgrades so outdated contract versions aren't left live.",
      "Sandbox untrusted third-party backend modules (file/image upload handlers, webhook parsers, bot plugins) in separate processes with zero access to signing keys or price feeds.",
      "Maintain an internal mirror of critical dependencies and review upstream diffs before pulling.",
      "Sandbox dev environments and restrict IDE extensions to signed/verified publishers; never sign mainnet transactions from a workstation that pulls arbitrary packages or clones counterparty repos.",
      "Subscribe to security advisories for every framework and dependency in your stack (Anchor, Agave, Firedancer, Pyth, LayerZero, Squads) and avoid handling raw private keys in any process that loads npm packages.",
    ],
  },
  {
    id: "monitoring",
    title: "10. Monitoring and incident response",
    priority: "sustained",
    priorityLabel: "Sustained",
    intro: (
      <>
        Cuts time-to-contain when stolen SOL now exits Solana via Jupiter,
        Circle CCTP, Chainflip, THORChain, and privacy pools within minutes to
        hours (as seen in{" "}
        <Link to="/incident/binance-hot-wallet-drain-oct-2026">Binance</Link>,{" "}
        <Link to="/incident/drift-protocol-apr-2026">Drift</Link>,{" "}
        <Link to="/incident/across-protocol-solana-relayer-jul-2026">
          Across
        </Link>
        , and{" "}
        <Link to="/incident/cyber-layerzero-bridge-nov-2026">Cyber</Link>).
      </>
    ),
    items: [
      "Monitor on-chain for authority changes, admin registrations, trusted bridge-key rotations, Vote Withdraw / Authorize instructions, and risk-parameter changes (Hypernative, Range, Sec3, Forta).",
      "Monitor on-chain for non-standard withdrawal shapes (e.g. missing durable nonce), mass simultaneous System transfers from managed wallets, one-sided vault outflows, live-vs-stored exchange-rate divergence, and bridge nonce/release mismatches.",
      "Monitor off-chain for certificate-transparency events, DNS changes, unusual observability/log access, and impersonation/phishing domains spun up during active incidents.",
      "Maintain a pager rotation with out-of-band escalation and a fast circuit-breaker / pause mechanism callable within minutes (designed to allow safe position reduction where possible).",
      "Subscribe to upstream counterparty, hosting, and bridge incident channels with automated or one-click pause triggers.",
      "Maintain a tested incident-response runbook covering identify, contain, clean-room key rotation, canonical recovery communications, reimbursement, and post-mortem; rehearse quarterly.",
      "Pre-establish contacts with SEAL 911, stablecoin issuers, exchanges, bridge teams, and chain-analytics partners (TRM, Chainalysis, Elliptic) before an incident occurs.",
      "Publish independently verifiable make-whole transaction hashes against the drained accounts, and treat lookalike dust transfers as address-poisoning noise until verified from known attacker keys.",
    ],
  },
  {
    id: "frontend-web2",
    title: "11. Frontend, DNS, and social account hygiene",
    priority: "baseline",
    priorityLabel: "Baseline",
    intro: (
      <>
        Essential web2 hygiene for{" "}
        <Link to="/incident/bonkfun-dns-mar-2026">BONKfun</Link>,{" "}
        <Link to="/incident/parcl-dns-aug-2024">Parcl</Link>,{" "}
        <Link to="/incident/raydium-dns-dec-2022">Raydium DNS</Link>,{" "}
        <Link to="/incident/solar-solana-zh-x-jan-2026">Solar</Link>,{" "}
        <Link to="/incident/watt-protocol-x-oct-2025">Watt Protocol</Link>,{" "}
        <Link to="/incident/swarms-discord-jul-2025">Swarms</Link>, and
        incident-piggybacking impersonation sites (such as the ~$600k campaign
        run alongside{" "}
        <Link to="/incident/avici-rain-card-contract-aug-2026">
          Avici / Rain
        </Link>
        ).
      </>
    ),
    items: [
      "Registrar-lock production domains at a registrar with hardware-2FA and human-confirmed transfer policies; enable DNSSEC and CAA DNS records.",
      "Subscribe to certificate-transparency monitoring and alert on any unexpected certificate issuance.",
      "Enforce hardware-2FA on all DNS, hosting, registrar, CDN, X, Discord, Telegram, GitHub, npm, and email accounts; restrict access to a small trained group and revoke immediately on departure.",
      "Pin frontend assets via IPFS / Arweave and publish canonical hashes on-chain or via verified channels.",
      "Operate a status page and a verified backup channel users can cross-reference — especially during active incidents when impersonation drainers spin up within minutes.",
      "Configure audit-log alerting in Discord (e.g. Wick) for destructive admin actions.",
      "Keep Cloudflare or equivalent DDoS protection active for high-traffic claim/airdrop endpoints (standalone DDoS incidents have receded since 2021–2024, but protection remains low-cost baseline hygiene).",
    ],
  },
  {
    id: "user-protection",
    title: "12. User protection, custody disclosure, and recovery",
    priority: "baseline",
    priorityLabel: "Baseline",
    intro: (
      <>
        Reduces user blast radius across{" "}
        <Link to="/incident/solana-owner-field-phishing-late-2025">
          owner-field reassignment phishing
        </Link>
        ,{" "}
        <Link to="/incident/dmt-dexmaxai-airdrop-phishing-nov-2025">
          hostile airdrop approvals
        </Link>
        ,{" "}
        <Link to="/incident/avici-rain-card-contract-aug-2026">
          shared custodial card contracts
        </Link>
        , and{" "}
        <Link to="/incident/defituna-lending-jul-2026">
          socialized bad-debt events
        </Link>
        .
      </>
    ),
    items: [
      "Publish clear, accurate custody disclosures distinguishing truly self-custodial wallets from balances held in administratively controlled contracts or operator-managed keys.",
      "Publish exact transaction shapes users will be asked to sign for claims, swaps, and recovery flows — and highlight account-ownership (Assign) changes explicitly in wallet/dApp previews.",
      "Default token approvals to bounded amounts (not unlimited) and provide an in-product way to revoke prior approvals.",
      "Surface canonical bookmarkable URLs and hardware-wallet recommendations in onboarding for users above an asset threshold.",
      "Maintain a pre-funded insurance or backstop reserve and publish a written bad-debt absorption policy before an incident occurs.",
      "Maintain a public bug bounty (Immunefi or equivalent) whose scope and payout floor scale with TVL to incentivize disclosure over exploitation.",
      "During an incident, publish exact in-scope product and address cohorts quickly, warn users not to deposit into burned managed addresses, and publish full technical post-mortems — including for narrowly averted incidents.",
    ],
  },
  {
    id: "governance",
    title: "13. Governance and DAO operations",
    priority: "receded",
    priorityLabel: "Receded · baseline",
    intro: (
      <>
        Coverage for{" "}
        <Link to="/incident/audius-governance-jul-2022">Audius</Link>,{" "}
        <Link to="/incident/synthetify-dao-oct-2023">Synthetify</Link>, and{" "}
        <Link to="/incident/solend-whale-governance-jun-2022">
          Solend SLND1–SLND3
        </Link>
        . Token-voting DAO exploits dropped to zero in 2025–2026 as teams moved
        execution to security-council multisigs (shifting attacker focus to
        sections 1–2), but these controls remain mandatory for any protocol that
        executes treasury or upgrade actions via token governance.
      </>
    ),
    items: [
      "Set high quorum thresholds that scale upward automatically with treasury size.",
      "Enforce a mandatory timelock between proposal pass and execution, backed by a security council veto over treasury and upgrade-authority proposals.",
      "Enforce a strict allow-list of instructions a passed proposal can execute.",
      "Cap voting power per wallet or use vote-weight curves to prevent single-wallet capture.",
      "Trigger off-chain notifications (email, Telegram, Discord) for every new proposal and render proposal payloads human-readably before voting.",
      "Pre-publish a stressed-market playbook so emergency governance votes are not the only response option.",
    ],
  },
];

export function ChecklistPage() {
  const stats = useMemo(() => {
    const real = incidents.filter((i) => i.severity !== "informational");
    const sortedDates = real.map((i) => i.date).sort();
    const firstYear = sortedDates[0]?.slice(0, 4) ?? "2020";
    const latestDate = sortedDates[sortedDates.length - 1] ?? "";
    const latestYear =
      latestDate.slice(0, 4) || String(new Date().getUTCFullYear());

    const early = real.filter((i) => i.date < "2025-01-01");
    const recent = real.filter((i) => i.date >= "2025-01-01");
    const h2LatestCount = recent.filter(
      (i) => i.date >= `${latestYear}-07-01`,
    ).length;

    const recentLosses = recent.reduce(
      (acc, i) => acc + (i.estimatedLossUsd ?? 0),
      0,
    );
    const topOpsLosses = TOP_RECENT_OPS_IDS.reduce(
      (acc, id) => acc + (getIncidentById(id)?.estimatedLossUsd ?? 0),
      0,
    );
    const topOpsSharePct =
      recentLosses > 0 ? Math.round((topOpsLosses / recentLosses) * 100) : 0;

    const coreNetEarlyCount = early.filter(
      (i) => i.category === "core-protocol" || i.category === "network",
    ).length;
    const coreNetRecentCount = recent.filter(
      (i) => i.category === "core-protocol" || i.category === "network",
    ).length;

    const infraRecentCount = recent.filter(
      (i) => i.category === "infrastructure",
    ).length;

    const govEarlyCount = early.filter((i) =>
      i.tags.some((t) => t === "governance" || t === "dao"),
    ).length;
    const govRecentCount = recent.filter((i) =>
      i.tags.some((t) => t === "governance" || t === "dao"),
    ).length;

    return {
      total: real.length,
      firstYear,
      latestDate,
      latestYear,
      recentCount: recent.length,
      h2LatestCount,
      topOpsSharePct,
      coreNetEarlyCount,
      coreNetRecentCount,
      infraRecentCount,
      govEarlyCount,
      govRecentCount,
    };
  }, []);

  return (
    <article className="article guide">
      <div>
        <p className="muted">
          <Link to="/">← Timeline</Link>
        </p>
        <h1>Solana defender checklist</h1>
        <p className="muted">
          A priority-ordered list of configuration, engineering, and operational
          controls for teams building or operating on Solana — calibrated against{" "}
          {stats.total} non-informational incidents ({stats.firstYear} through{" "}
          {stats.latestDate ? formatDate(stats.latestDate) : stats.latestYear},
          including {stats.h2LatestCount} in H2 {stats.latestYear}). Sections are
          ordered by current loss impact and active exploitation frequency.
        </p>

        <div className="callout">
          <p>
            <strong>How to use this:</strong> walk each section with your team and
            produce a short written justification for any item you do not adopt.
            Start with the <strong>Rising priority</strong> sections (1–6) if your
            team is small — deprioritization should be deliberate, not accidental.
          </p>
        </div>

        <section id="what-changed" className="article-section">
          <h2>How defender priorities have shifted</h2>
          <div className="checklist-shifts-grid">
            <div className="checklist-shifts-panel">
              <h3>Risen in priority (2025–{stats.latestYear})</h3>
              <ul className="checklist-shifts-list">
                <li>
                  <strong>Multisig ceremonies &amp; endpoint isolation:</strong>{" "}
                  five operational compromises drove ~{stats.topOpsSharePct}% of
                  stated 2025–{stats.latestYear} USD losses (led by{" "}
                  <Link to="/incident/drift-protocol-apr-2026">Drift</Link> and{" "}
                  <Link to="/incident/binance-hot-wallet-drain-oct-2026">
                    Binance
                  </Link>
                  ).
                </li>
                <li>
                  <strong>
                    Signer-enforced policy &amp; custodial containment:
                  </strong>{" "}
                  hot-wallet pipeline bypasses and a late-{stats.latestYear} wave
                  of trading-bot and managed-wallet drains (
                  <Link to="/incident/bloom-trading-bot-drain-oct-2026">
                    Bloom
                  </Link>
                  ,{" "}
                  <Link to="/incident/proxima-wallet-log-exposure-nov-2026">
                    Proxima
                  </Link>
                  ,{" "}
                  <Link to="/incident/tradewiz-key-export-sep-2026">
                    TradeWiz
                  </Link>
                  ,{" "}
                  <Link to="/incident/candy-digital-custodial-oct-2026">
                    Candy Digital
                  </Link>
                  ).
                </li>
                <li>
                  <strong>Bridge verifiers &amp; relayers:</strong> single-DVN,
                  single-key, and failed-tx event-spoofing drains (
                  <Link to="/incident/gala-bridge-exploit-dec-2026">Gala</Link>,{" "}
                  <Link to="/incident/cyber-layerzero-bridge-nov-2026">Cyber</Link>
                  ,{" "}
                  <Link to="/incident/wax-multi-chain-bridge-oct-2026">WAX</Link>,{" "}
                  <Link to="/incident/across-protocol-solana-relayer-jul-2026">
                    Across
                  </Link>
                  ).
                </li>
                <li>
                  <strong>
                    Validator ops, observability &amp; legacy sunsetting:
                  </strong>{" "}
                  {stats.infraRecentCount} off-chain infrastructure compromises
                  emerged in Q4 {stats.latestYear} alongside retired-vault drains
                  (
                  <Link to="/incident/solana-validator-key-compromise-oct-2026">
                    Blockdaemon
                  </Link>
                  ,{" "}
                  <Link to="/incident/latitude-sol-prime-validator-drain-dec-2026">
                    SOL Prime
                  </Link>
                  ,{" "}
                  <Link to="/incident/drift-v1-refund-vault-dec-2026">
                    Drift V1
                  </Link>
                  ,{" "}
                  <Link to="/incident/bullpen-beta-account-drain-nov-2026">
                    Bullpen
                  </Link>
                  ).
                </li>
                <li>
                  <strong>Up-stack DeFi invariants:</strong> CPI program pinning,
                  decimal/mint early-return bugs, live-vs-stored exchange-rate
                  divergence, and order-timing races surged in H2{" "}
                  {stats.latestYear} (
                  <Link to="/incident/aquifer-amm-aug-2026">Aquifer</Link>,{" "}
                  <Link to="/incident/loopscale-genesis-vault-nov-2026">
                    Loopscale
                  </Link>
                  ,{" "}
                  <Link to="/incident/hylo-earn-pool-exploit-dec-2026">Hylo</Link>
                  ,{" "}
                  <Link to="/incident/omnipair-v1-pool-exploit-dec-2026">
                    Omnipair
                  </Link>
                  ,{" "}
                  <Link to="/incident/gmx-solana-order-timing-dec-2026">GMX</Link>
                  ).
                </li>
              </ul>
            </div>

            <div className="checklist-shifts-panel">
              <h3>Receded in relative priority (baseline hygiene)</h3>
              <ul className="checklist-shifts-list">
                <li>
                  <strong>L1 outage &amp; spam-mitigation firefighting:</strong>{" "}
                  {stats.coreNetRecentCount} logged non-informational
                  core-protocol or network incidents in 2025–{stats.latestYear}{" "}
                  versus {stats.coreNetEarlyCount} in 2020–2024. Keep feature-flag
                  testing as quiet baseline hygiene.
                </li>
                <li>
                  <strong>DAO &amp; token-voting governance exploits:</strong>{" "}
                  {stats.govRecentCount} governance/DAO-tagged incidents in 2025–
                  {stats.latestYear} versus {stats.govEarlyCount} in 2022–2024
                  (such as{" "}
                  <Link to="/incident/audius-governance-jul-2022">Audius</Link>,{" "}
                  <Link to="/incident/synthetify-dao-oct-2023">Synthetify</Link>,
                  and{" "}
                  <Link to="/incident/solend-whale-governance-jun-2022">
                    Solend
                  </Link>
                  ) as protocols moved execution to security-council multisigs —
                  shifting attacker effort to signing ceremonies instead.
                </li>
                <li>
                  <strong>Naive single-instruction program bugs:</strong>{" "}
                  deprecated sysvar loaders and raw missing-signer checks have
                  largely given way to subtler entry-point gaps, precompile
                  binding errors, and cross-module pricing flaws.
                </li>
                <li>
                  <strong>Standalone website DDoS &amp; pure DNS hijacks:</strong>{" "}
                  still require registrar-lock, DNSSEC, and hardware-2FA, but
                  attacker ROI has moved toward key/custody compromise and
                  impersonation drainers spun up during active exploits.
                </li>
              </ul>
              <p className="muted checklist-shifts-note">
                Receded does not mean obsolete — keep these as baseline checks
                while weighting engineering time toward sections 1–10. See{" "}
                <Link to="/trends">Trends</Link> for the full breakdown.
              </p>
            </div>
          </div>
        </section>
      </div>
      <aside className="toc">
        <h3>Sections (ordered by current priority)</h3>
        <ol>
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>{s.title.replace(/^\d+\.\s*/, "")}</a>{" "}
              <span className="toc-tag muted">· {s.priorityLabel}</span>
            </li>
          ))}
        </ol>
      </aside>
      <div>
        {sections.map((s) => (
          <section key={s.id} id={s.id} className="article-section">
            <div className="checklist-section-head">
              <h2>{s.title}</h2>
              <span className={`pill priority-${s.priority}`}>
                {s.priorityLabel}
              </span>
            </div>
            {s.intro && <p>{s.intro}</p>}
            <ul className="checklist">
              {s.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>
        ))}

        <section className="article-section">
          <h2>Further reading inside this wiki</h2>
          <ul>
            <li>
              <Link to="/trends">Trends in Solana exploitation activity</Link> —
              full archive breakdown and what defenders should focus on right now.
            </li>
            <li>
              <Link to="/?category=application">
                All application-layer incidents
              </Link>
            </li>
            <li>
              <Link to="/?category=infrastructure">
                All infrastructure incidents
              </Link>
            </li>
            <li>
              <Link to="/?category=supply-chain">
                All supply-chain incidents
              </Link>
            </li>
            <li>
              <Link to="/?category=core-protocol">
                All core-protocol incidents
              </Link>
            </li>
            <li>
              <Link to="/?category=network">
                All network / infrastructure-outage incidents
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </article>
  );
}
