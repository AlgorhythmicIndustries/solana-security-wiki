export interface MiscResourceLink {
  url: string;
  title: string;
  description: string;
  /** Optional short badge (e.g. publication date, "Live DB", or resource type) */
  tag?: string;
}

/** Curated lists, builder tooling, and skills adjacent to Solana auditing */
export const toolsAndTechniques: MiscResourceLink[] = [
  {
    url: "https://github.com/0xMacro/awesome-solana-security",
    title: "awesome-solana-security (0xMacro)",
    description:
      "Curated index of Solana security references—repos, posts, tools, and learning material.",
  },
  {
    url: "https://github.com/J4X-Security/K.I.T",
    title: "K.I.T (J4X Security)",
    description:
      "Knowledge and instrumentation toolkit—scripts, prompts, and workflows useful in review work.",
  },
  {
    url: "https://github.com/Frankcastleauditor/safe-solana-builder",
    title: "safe-solana-builder",
    description:
      "Templates and patterns oriented toward safer Anchor/Solana project scaffolding.",
  },
];

/** Public audit write-ups and report archives */
export const publicAuditReports: MiscResourceLink[] = [
  {
    url: "https://github.com/Frankcastleauditor/public-audits",
    title: "Frankcastleauditor — public audits",
    description:
      "GitHub-hosted audit reports and findings from Frankcastleauditor engagements.",
  },
  {
    url: "https://github.com/AdevarLabs/audit-reports",
    title: "Adevar Labs — audit reports",
    description:
      "Published reports from Adevar Labs Solana and related reviews.",
  },
  {
    url: "https://github.com/zenith-security/reports/tree/main/reports",
    title: "Zenith Security — reports",
    description:
      "Report PDFs and summaries in Zenith Security’s public reports tree.",
  },
  {
    url: "https://www.certora.com/reports",
    title: "Certora — reports",
    description:
      "Formal-verification and audit report listings from Certora (includes Solana-related work where published).",
  },
];

export interface Reference extends MiscResourceLink {
  id: string;
  author: string;
  shortTitle: string;
  /** Stable print number on the library shelf. */
  cover: number;
}

/** Continuously updated exploit trackers and vulnerability databases */
export const incidentTrackers: Reference[] = [
  {
    id: "slowmist",
    cover: 2,
    author: "SlowMist",
    shortTitle: "Incident database",
    url: "https://hacked.slowmist.io/?c=Solana",
    title: "SlowMist Hacked DB (Solana)",
    tag: "Live DB",
    description:
      "Publicly searchable Web3 incident database pre-filtered to the Solana ecosystem, tracking dates, attack vectors, losses, and primary links.",
  },
  {
    id: "defillama",
    cover: 10,
    author: "DefiLlama",
    shortTitle: "Hacks database",
    url: "https://defillama.com/hacks",
    title: "DefiLlama Hacks",
    tag: "Live DB",
    description:
      "Continuously updated cross-chain exploit database filterable by Solana, with USD loss estimates, technique tags, and post-mortem sources.",
  },
  {
    id: "rekt",
    cover: 11,
    author: "Rekt News",
    shortTitle: "Exploit leaderboard",
    url: "https://rekt.news/leaderboard",
    title: "Rekt News Leaderboard",
    tag: "Live DB",
    description:
      "Ranked leaderboard of the largest DeFi and crypto exploits with investigative technical post-mortems and root-cause breakdowns.",
  },
  {
    id: "solodit",
    cover: 12,
    author: "Cyfrin",
    shortTitle: "Solodit audit findings",
    url: "https://solodit.cyfrin.io",
    title: "Cyfrin Solodit",
    tag: "Live DB",
    description:
      "Searchable aggregator indexing tens of thousands of audit findings from leading security firms and contests, filterable to Solana and Rust bug classes.",
  },
];

/** 2025–2026 Solana and Web3 threat intelligence reports and ecosystem security reviews */
export const securityReportsAndSurveys: Reference[] = [
  {
    id: "chainalysis-2027",
    cover: 13,
    author: "Chainalysis",
    shortTitle: "Crypto crime report 2027",
    url: "https://www.chainalysis.com/blog/2027-crypto-crime-report-stolen-funds",
    title: "Chainalysis — 2027 Crypto Crime Report: Stolen Funds",
    tag: "Dec 2026",
    description:
      "Year-end breakdown of 2026 crypto theft (surpassing $10B across 350+ service hacks), detailing DPRK’s ~86% value share, rapid stablecoin laundering, and AI-accelerated exploits.",
  },
  {
    id: "trm-2026",
    cover: 14,
    author: "TRM Labs",
    shortTitle: "Crypto hacks in 2026",
    url: "https://www.trmlabs.com/resources/blog/crypto-hacks-near-usd-9-billion-in-2026",
    title: "TRM Labs — Crypto Hacks Near $9 Billion in 2026",
    tag: "Dec 2026",
    description:
      "Annual 2026 threat review tracking a ~180% jump in incident counts, a 4× rise in code exploits, and nation-state dominance across major L1 ecosystems.",
  },
  {
    id: "halborn-advisory",
    cover: 15,
    author: "Halborn",
    shortTitle: "Elliptic curve exposure",
    url: "https://cdn.mainframe.halborn.com/Elliptic_Curve_Exposure_Technical_Advisory_Halborn_4661cc0faf.pdf",
    title: "Halborn — Elliptic Curve Exposure Technical Advisory",
    tag: "Dec 2026",
    description:
      "Cross-chain cryptographic exposure review examining Solana’s Curve25519 accounts and Alpenglow BLS12-381 vote aggregation alongside Bitcoin, EVM, and Canton.",
  },
  {
    id: "niolabs-security",
    cover: 16,
    author: "NioLabs",
    shortTitle: "Solana security report",
    url: "https://niolabs.io/report/solana-security-report.pdf",
    title: "NioLabs — Solana Security Report",
    tag: "Late 2026",
    description:
      "Protocol-level security and cryptography assessment analyzing Solana’s runtime value-conservation invariants, Proof of History, Tower BFT, and post-quantum readiness.",
  },
  {
    id: "immunefi-2026",
    cover: 17,
    author: "Immunefi",
    shortTitle: "Solana DeFi losses",
    url: "https://immunefi.com/blog/crosshairs-on-solana-its-protocols-account-for-29-of-2026-defi-hack-losses/",
    title: "Immunefi — Crosshairs on Solana (29% of 2026 DeFi Hack Losses)",
    tag: "Nov 2026",
    description:
      "Solana-focused loss report analyzing $347M+ across 13+ single-chain DeFi exploits, showing over half hit protocols live for 1+ year (median 685 days to critical bounty discovery).",
  },
  {
    id: "blockaid-2026",
    cover: 18,
    author: "Blockaid",
    shortTitle: "Onchain security, H1 2026",
    url: "https://blockaid.io/resources/h1-2026-report",
    title: "Blockaid — H1 2026 Onchain Security Report",
    tag: "Mid 2026",
    description:
      "Half-year analysis of 212 verified exploits ($1.1B+ stolen), noting ~$326M in Solana losses where over 98% stemmed from compromised keys and signing infrastructure.",
  },
  {
    id: "stride-sirn",
    cover: 19,
    author: "Solana Foundation",
    shortTitle: "STRIDE & SIRN",
    url: "https://solana.com/news/raising-the-bar-on-solana-ecosystem-security",
    title: "Solana Foundation — Raising the Bar on Solana Ecosystem Security (STRIDE & SIRN)",
    tag: "Apr 2026",
    description:
      "Official launch overview of STRIDE (proactive 8-pillar operational security reviews with Asymmetric Research) and SIRN (Solana Incident Response Network).",
  },
  {
    id: "sec3-2025",
    cover: 20,
    author: "Sec3",
    shortTitle: "Solana audit review 2025",
    url: "https://solanasec25.sec3.dev/",
    title: "Sec3 — Solana Security Ecosystem Review 2025",
    tag: "2025",
    description:
      "Empirical dataset pooling 163 Solana audits and 1,669 findings across top firms; 99.4% of audits uncovered issues, with business logic, input validation, and access control comprising 82.5%.",
  },
];

/** Canonical Solana vulnerability taxonomies, handbooks, and operational security standards */
export const handbooksAndStandards: Reference[] = [
  {
    id: "helius-guide",
    cover: 21,
    author: "Helius",
    shortTitle: "Solana program security",
    url: "https://www.helius.dev/blog/a-hitchhikers-guide-to-solana-program-security",
    title: "Helius — A Hitchhiker’s Guide to Solana Program Security",
    tag: "Guide",
    description:
      "Intermediate-to-advanced handbook walking through the Solana attacker mindset, account-reloading and validation pitfalls, and concrete Rust/Anchor mitigations.",
  },
  {
    id: "sealevel-attacks",
    cover: 22,
    author: "Coral",
    shortTitle: "Sealevel attacks",
    url: "https://github.com/coral-xyz/sealevel-attacks",
    title: "Coral — Sealevel Attacks (coral-xyz/sealevel-attacks)",
    tag: "Taxonomy",
    description:
      "Foundational vulnerability taxonomy with side-by-side insecure and fixed Anchor examples for missing signer/owner checks, type cosplay, PDA bump bugs, and arbitrary CPI.",
  },
  {
    id: "seal",
    cover: 23,
    author: "Security Alliance",
    shortTitle: "SEAL frameworks",
    url: "https://frameworks.securityalliance.org",
    title: "SEAL Security Frameworks",
    tag: "Standards",
    description:
      "Vendor-neutral open-source library from the Security Alliance covering Web3 OpSec, key custody, DPRK threat mitigation, and incident response runbooks.",
  },
  {
    id: "solana-docs",
    cover: 24,
    author: "Solana",
    shortTitle: "Developer security docs",
    url: "https://solana.com/developers/docs/tools/security",
    title: "Solana Developer Security Documentation",
    tag: "Official Docs",
    description:
      "Official Solana Foundation guidelines on application security, upgrade authority custody, signing infrastructure, RPC credential safety, and monitoring.",
  },
  {
    id: "anza-validator",
    cover: 25,
    author: "Anza",
    shortTitle: "Validator security",
    url: "https://docs.anza.xyz/operations/best-practices/security",
    title: "Anza — Validator Security Best Practices",
    tag: "Official Docs",
    description:
      "Agave validator operator security reference covering withdrawer key separation, firewalling, non-root execution, and host hardening.",
  },
  {
    id: "ackee-handbook",
    cover: 26,
    author: "Ackee Blockchain",
    shortTitle: "Solana handbook",
    url: "https://github.com/ackee-blockchain/solana-handbook",
    title: "Ackee Blockchain — Solana Handbook",
    tag: "Handbook",
    description:
      "Open developer and auditing handbook covering the Solana account model, SPL tokens, Token-2022 extensions, and secure program design.",
  },
  {
    id: "slowmist-checklist",
    cover: 27,
    author: "SlowMist",
    shortTitle: "Smart contract checklist",
    url: "https://github.com/slowmist/solana-smart-contract-security-best-practices",
    title: "SlowMist — Solana Smart Contract Security Best Practices",
    tag: "Checklist",
    description:
      "Curated GitHub reference detailing Solana program vulnerability classes, audit checklists, and defensive coding patterns.",
  },
  {
    id: "neodyme-workshop",
    cover: 28,
    author: "Neodyme",
    shortTitle: "Security workshop",
    url: "https://github.com/neodyme-labs/neodyme-breakpoint-workshop",
    title: "Neodyme — Solana Security Workshop",
    tag: "Workshop",
    description:
      "Hands-on, attacker-oriented workshop and CTF exercises demonstrating how to discover, exploit, and patch real-world Solana program vulnerabilities.",
  },
];

/** Peer-reviewed and arXiv security surveys and empirical Solana studies */
export const academicSurveys: Reference[] = [
  {
    id: "bridge-validators",
    cover: 29,
    author: "Rahman et al.",
    shortTitle: "LLMs as bridge validators",
    url: "https://arxiv.org/abs/2611.21777",
    title:
      "Rahman et al. — LLMs as Validators for Cross-Chain Bridges on Solana (arXiv:2611.21777)",
    tag: "Nov 2026",
    description:
      "Evaluates open-weight LLMs on source-level and transaction-level exploit detection for Solana cross-chain bridges (accepted to ACM TRUST 2027).",
  },
  {
    id: "sserex",
    cover: 30,
    author: "Cloosters et al.",
    shortTitle: "SseRex symbolic execution",
    url: "https://arxiv.org/abs/2603.16349",
    title:
      "Cloosters et al. — SseRex: Practical Symbolic Execution of Solana Smart Contracts (arXiv:2603.16349)",
    tag: "DIMVA '26",
    description:
      "Introduces a bytecode symbolic execution engine built for Solana’s account model, systematically evaluating missing owner/signer/key checks and arbitrary CPIs.",
  },
  {
    id: "contract-concerns",
    cover: 31,
    author: "Wu et al.",
    shortTitle: "Smart contract vulnerabilities",
    url: "https://arxiv.org/abs/2504.07419",
    title:
      "Wu et al. — Exploring Vulnerabilities and Concerns in Solana Smart Contracts (arXiv:2504.07419)",
    tag: "2025–2026",
    description:
      "Systematic study categorizing Solana-specific smart contract vulnerabilities and benchmarking existing automated security analysis tools against EVM counterparts.",
  },
  {
    id: "defying-the-odds",
    cover: 32,
    author: "Andreina et al.",
    shortTitle: "Solana’s resilience",
    url: "https://arxiv.org/abs/2406.13599",
    title:
      "Andreina et al. — Defying the Odds: Solana’s Unexpected Resilience (arXiv:2406.13599)",
    tag: "ACM CCS '24",
    description:
      "Empirical developer study (35 Solana devs) contrasting high manual code-review error rates (83% shipping flaws) with <0.3% production prevalence thanks to Anchor guardrails.",
  },
];

/** Retrospective incident catalogs and 2025 community/hackathon security surveys */
export const historicalSurveys: Reference[] = [
  {
    id: "helius",
    cover: 1,
    author: "Helius",
    shortTitle: "Solana hacks",
    url: "https://www.helius.dev/blog/solana-hacks",
    title: "Helius — Solana Hacks, Bugs, and Exploits: A Complete History",
    tag: "2025",
    description:
      "Comprehensive multi-year catalog covering Solana application exploits, supply-chain attacks, and network incidents from 2020 through early 2025.",
  },
  {
    id: "collins",
    cover: 4,
    author: "CollinsDeFiPen",
    shortTitle: "Security deep dive",
    url: "https://collinsdefipen.medium.com/history-of-solana-security-incidents-a-deep-dive-2332d17e6375",
    title: "CollinsDeFiPen — History of Solana Security Incidents: A Deep Dive",
    tag: "2025",
    description:
      "Long-form historical survey covering major Solana protocol exploits, developer supply-chain and typosquatting incidents, and post-mortem lessons.",
  },
  {
    id: "pena",
    cover: 5,
    author: "Manuel Pena",
    shortTitle: "Historical review",
    url: "https://medium.com/@manuelpz.dev/a-not-so-brief-historical-review-of-solanas-major-security-incidents-ef09867cb6bf",
    title:
      "Manuel Pena — A Not-So-Brief Historical Review of Solana’s Major Security Incidents",
    tag: "2025",
    description:
      "Chronological review of Solana’s major hacks, outages, and architectural lessons across DeFi applications and core infrastructure.",
  },
  {
    id: "pine",
    cover: 3,
    author: "Pine Analytics",
    shortTitle: "A history of incidents",
    url: "https://pineanalytics.substack.com/p/the-history-of-solana-security-incidents",
    title: "Pine Analytics — The History of Solana Security Incidents",
    tag: "Hackathon",
    description:
      "Data-backed Substack survey categorizing historical Solana exploits, loss distributions, and ecosystem response trends.",
  },
  {
    id: "nitin",
    cover: 9,
    author: "Nitin132",
    shortTitle: "Incident survey",
    url: "https://medium.com/@nitin132/the-history-of-solana-security-incidents-a-comprehensive-analysis-8f217c6971e6",
    title:
      "Nitin132 — The History of Solana Security Incidents: A Comprehensive Analysis",
    tag: "Hackathon",
    description:
      "Wide-source-list historical compilation linking primary post-mortems, advisories, and patch commits across Solana security incidents.",
  },
  {
    id: "zackmendel",
    cover: 7,
    author: "Zackmendel",
    shortTitle: "Incident data, 2020–25",
    url: "https://medium.com/@samuelisaac1995/solana-security-incidents-mar-2020-apr-2025-2741069145f4",
    title: "Zackmendel — Solana Security Incidents (Mar 2020 – Apr 2025)",
    tag: "Hackathon",
    description:
      "Quantitative incident survey pairing a five-year historical timeline with Flipside on-chain analytics.",
  },
  {
    id: "abdulrashid",
    cover: 8,
    author: "Abdulmalik Abdulrashid",
    shortTitle: "Hacks, halts & lessons",
    url: "https://medium.com/@i2032084/history-of-solana-security-incidents-hacks-halts-and-hard-lessons-13d3052297c9",
    title:
      "Abdulmalik Abdulrashid — History of Solana Security Incidents: Hacks, Halts, and Hard Lessons",
    tag: "Hackathon",
    description:
      "Retrospective survey spanning both application-layer exploits and network-liveness halts with defensive takeaways.",
  },
  {
    id: "obe",
    cover: 6,
    author: "Martin Obe",
    shortTitle: "Raydium exploit",
    url: "https://medium.com/@obemarton2004/raydium-exploit-1ecbf22cd682",
    title: "Martin Obe — Raydium Exploit Deep Dive",
    tag: "Hackathon",
    description:
      "Focused technical post-mortem and on-chain analysis of the December 2022 Raydium admin-key pool exploit.",
  },
];
