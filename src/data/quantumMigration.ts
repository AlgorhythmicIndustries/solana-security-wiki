export interface QuantumMilestone {
  date: string;
  title: string;
  phase: "completed" | "active" | "target";
  summary: string;
}

export interface WorkingGroupCohort {
  label: string;
  members: string[];
  focus: string;
}

export interface QuantumSimd {
  id: string;
  number: string;
  title: string;
  track: "transactions" | "consensus" | "runtime";
  status: "activated" | "accepted" | "review" | "draft" | "discussion";
  statusLabel: string;
  authors?: string;
  summary: string;
  developerImpact: string;
  url: string;
  internalLink?: string;
}

export interface QuantumAlgorithm {
  id: string;
  name: string;
  standard: string;
  family: "elliptic-curve" | "lattice" | "hash-stateless" | "hash-stateful";
  familyLabel: string;
  securityLevel: string;
  publicKeyBytes: string;
  signatureBytes: string;
  combinedBytes: string;
  stateful: string;
  solanaRole: string;
  tradeoffs: string;
}

export interface ImplementationLayer {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  mechanics: string[];
  codeNote?: string;
  caveat?: string;
}

export interface QuantumReference {
  label: string;
  url: string;
  category: "simd" | "engineering" | "standard";
}

export const quantumTimeline: QuantumMilestone[] = [
  {
    date: "Jan 2025",
    title: "Winternitz Vault proves app-layer hash-based custody",
    phase: "completed",
    summary:
      "Blueshift releases solana-winternitz-vault, demonstrating that Keccak-256 Winternitz One-Time Signatures (WOTS) can protect SOL inside PDAs without protocol changes—later hardened in v0.2/v0.3 with target-sum checksum fixes.",
  },
  {
    date: "Jul – Oct 2026",
    title: "Quantumglow blueprint, TxV1 expansion, and 18.4k TPS Agave PQ cluster",
    phase: "completed",
    summary:
      "Anza publishes the Quantumglow consensus architecture and runs a private Agave prototype cluster replacing every protocol signature with post-quantum schemes (Falcon-512 for transactions/gossip, hash-based Ax for consensus), sustaining ~18,400 TPS. SIMD-0742 advances 8 KB transaction capacity.",
  },
  {
    date: "Dec 2026",
    title: "Post-Quantum Working Group, public PQ testnet, Squads PQ multisig, SIMD-0772",
    phase: "active",
    summary:
      "Solana Foundation announces the 70+ member Solana Post-Quantum Working Group and launches the Agave PQ public testnet cluster. Squads deploys mainnet post-quantum multisig (ML-DSA-44 and Falcon-512), and core developers draft SIMD-0772 for Alpenglow PQ finality.",
  },
  {
    date: "Q1 2027 (Target: Feb – Mar 2027)",
    title: "Native PQ asset security & Alpenglow PQ finality on mainnet",
    phase: "target",
    summary:
      "Accelerated mainnet target combining expanded transaction limits (8 KB via SIMD-0742, scaling toward 12 KB), v2 typed transaction signers (SIMD-0759, starting with ML-DSA-44), native PQ Key Registry backup linking, and parallel ML-DSA-44 consensus finality proofs (SIMD-0772).",
  },
  {
    date: "Late 2027",
    title: "Full Quantumglow consensus transition",
    phase: "target",
    summary:
      "Validator consensus and block-production cryptography migrate off elliptic-curve BLS12-381 aggregation onto Quantumglow's hash-based Ax (Alpenglow XMSS) scheme and local certificate event pools, securing both finality and liveness.",
  },
];

export const workingGroupCohorts: WorkingGroupCohort[] = [
  {
    label: "Core clients & infrastructure",
    members: [
      "Anza",
      "Firedancer",
      "Helius",
      "Alchemy",
      "QuickNode",
      "Triton One",
      "Blockdaemon",
    ],
    focus:
      "Validator client parity (Agave & Firedancer), RPC/indexer schema updates for v2 transactions and BLAKE3 txids, and public PQ testnet operations.",
  },
  {
    label: "Wallets, multisigs & custody",
    members: [
      "Phantom",
      "Solflare",
      "Backpack",
      "Ledger",
      "Trezor",
      "Squads",
      "Fireblocks",
      "BitGo",
      "Anchorage Digital",
    ],
    focus:
      "One-click PQ Key Registry registration UX, hardware-wallet signing constraints (memory/constant-time arithmetic), and institutional vault migration.",
  },
  {
    label: "Exchanges, stablecoin issuers & payments",
    members: [
      "Coinbase",
      "Kraken",
      "OKX",
      "Bullish",
      "Circle",
      "Tether",
      "Paxos",
      "Mastercard",
      "Stripe",
    ],
    focus:
      "Deposit finality guarantees via SIMD-0772, automated custodial key rotation without user intervention, and compliance alignment with NIST FIPS 204/205.",
  },
];

export const quantumSimds: QuantumSimd[] = [
  {
    id: "simd-0759",
    number: "SIMD-0759",
    title: "Typed Transaction Signers (v2 Transaction Format)",
    track: "transactions",
    status: "review",
    statusLabel: "In Review / PR #759",
    authors: "Dean Little (Blueshift), Andrew Fitzgerald (Anza)",
    summary:
      "Introduces an opt-in v2 transaction format (version byte 130 / 0x82) that replaces the legacy Signatures array with a TypedSignatures vector. Each entry carries a 1-byte scheme identifier (0x00 for Ed25519, 0x01 for ML-DSA-44) plus inline public-key metadata for stateless runtime verification.",
    developerImpact:
      "Cuts Solana's last hard dependency on Ed25519 fee payers: post-quantum accounts can directly authorize transactions and pay SOL fees. Existing on-chain programs that check AccountInfo.is_signer require no ABI changes, while legacy/v0/v1 transactions continue working unchanged.",
    url: "https://github.com/solana-foundation/solana-improvement-documents/pull/759",
  },
  {
    id: "simd-0742",
    number: "SIMD-0742",
    title: "Increase TxV1 Size Limit to 8,192 Bytes",
    track: "transactions",
    status: "accepted",
    statusLabel: "Accepted / PR #742",
    summary:
      "Doubles the maximum serialized size of version 1 transactions from 4,096 bytes to 8,192 bytes (8 KB), while keeping legacy and v0 transactions capped at 1,232 bytes. Roadmap follow-ons target up to 12 KB headroom.",
    developerImpact:
      "A single ML-DSA-44 signer requires 3,732 bytes (1,312 B public key + 2,420 B signature). Raising the serialized ceiling is mandatory so multi-signer, multisig, or DeFi transactions carrying PQ signatures fit inside a single atomic transaction.",
    url: "https://github.com/solana-foundation/solana-improvement-documents/pull/742",
  },
  {
    id: "simd-0743",
    number: "SIMD-0743",
    title: "Increase TxV1 Account Lock Limit to 128",
    track: "transactions",
    status: "review",
    statusLabel: "Companion / PR #743",
    summary:
      "Pairs with SIMD-0742 to raise the maximum lockable accounts per v1 transaction from 64 to 128, preventing account-table ceilings from bottlenecking larger transaction envelopes.",
    developerImpact:
      "Ensures expanded transaction envelopes can carry both multi-kilobyte PQ signer payloads and complex composability (routers, multisig bundles, PQ Key Registry lookups) without forcing split-transaction workarounds.",
    url: "https://github.com/solana-foundation/solana-improvement-documents/pull/743",
  },
  {
    id: "simd-0772",
    number: "SIMD-0772",
    title: "Post-Quantum Consensus Safety for Alpenglow",
    track: "consensus",
    status: "draft",
    statusLabel: "Draft / PR #772",
    authors: "Charlie Li, Ashwin Sekar",
    summary:
      "Adds an opt-in, parallel ML-DSA-44 validator voting track alongside Alpenglow's classical BLS votes. Participating validators register ML-DSA-44 keys; a block earns a quantum-resistant finality proof once the same signer set reaches at least 60% of registered stake across both the current and subsequent epoch.",
    developerImpact:
      "Protects finalized history from rollback even if elliptic-curve consensus keys (BLS12-381 / Ed25519) are broken—giving exchanges, bridges, and custodians quantum-safe deposit finality roughly nine months ahead of full Quantumglow.",
    url: "https://github.com/solana-foundation/solana-improvement-documents/pull/772",
  },
  {
    id: "discussion-763",
    number: "Discussion #763",
    title: "Message-Hash Transaction IDs (BLAKE3)",
    track: "transactions",
    status: "discussion",
    statusLabel: "Consensus / Discussion #763",
    authors: "Dean Little, Andrew Fitzgerald",
    summary:
      "Replaces Solana's legacy practice of using the first 64-byte Ed25519 signature as the transaction ID with a deterministic 32-byte message hash: BLAKE3(ASCII(\"solana-tx-message-v1\") || message_bytes).",
    developerImpact:
      "Critical for dApps, wallets, RPCs, and indexers: PQ schemes like ML-DSA and Falcon are randomized (the same signer can produce distinct valid signatures for the same message) and multi-kilobyte in size. Message-hash txids restore canonical deduplication and compact 32-byte lookup keys.",
    url: "https://github.com/solana-foundation/solana-improvement-documents/discussions/763",
  },
  {
    id: "simd-0579",
    number: "SIMD-0579",
    title: "Keccak-p[1600] Program Syscall (sol_keccak_p1600)",
    track: "runtime",
    status: "accepted",
    statusLabel: "Accepted / PR #579",
    summary:
      "Exposes the raw 1,600-bit (200-byte) Keccak-p[1600] permutation directly to SVM programs (supporting both 12 and 24 rounds) as a low-CU native syscall.",
    developerImpact:
      "Drastically lowers compute costs for on-chain SHA-3 / SHAKE256 primitives, hash-based PQ verifiers (Winternitz, XMSS, SLH-DSA), and STARK proof verification (including Ed25519-PoKoS) inside user programs.",
    url: "https://github.com/solana-foundation/solana-improvement-documents/pull/579",
  },
  {
    id: "simd-0385",
    number: "SIMD-0385",
    title: "Transaction V1 Format",
    track: "transactions",
    status: "activated",
    statusLabel: "Activated / Prerequisite",
    summary:
      "Modernized Solana's transaction wire format beyond the legacy 1,232-byte UDP-MTU limit up to 4,096 bytes while streamlining compute-budget and account metadata handling.",
    developerImpact:
      "Structural foundation for SIMD-0742 (8 KB) and SIMD-0759 (v2 typed signers). Tooling still hardcoded to legacy/v0 1,232-byte buffers must upgrade to v1/v2 transaction builders.",
    url: "https://github.com/solana-foundation/solana-improvement-documents/pull/385",
  },
  {
    id: "simd-0326",
    number: "SIMD-0326",
    title: "Alpenglow Consensus Protocol (Votor)",
    track: "consensus",
    status: "accepted",
    statusLabel: "Scheduled / Consensus Base",
    summary:
      "Replaces TowerBFT with Votor's off-chain BLS12-381 vote aggregation to deliver ~150 ms deterministic finality—serving as the consensus layer that SIMD-0772 hardens and Quantumglow later converts to hash-based Ax signatures.",
    developerImpact:
      "Developers tracking consensus security should view Alpenglow -> SIMD-0772 -> Quantumglow as one staged migration: fast finality first, parallel PQ safety second, full PQ liveness third.",
    url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0326-alpenglow.md",
    internalLink: "/simds#simd-0326-alpenglow",
  },
];

export const quantumAlgorithms: QuantumAlgorithm[] = [
  {
    id: "ed25519",
    name: "Ed25519 (Baseline)",
    standard: "RFC 8032",
    family: "elliptic-curve",
    familyLabel: "Elliptic Curve",
    securityLevel: "Classical ~128-bit (Broken by Shor's)",
    publicKeyBytes: "32 B",
    signatureBytes: "64 B",
    combinedBytes: "96 B",
    stateful: "Stateless",
    solanaRole: "Legacy default for accounts, signers, and fee payers (being phased out via opt-in migration).",
    tradeoffs:
      "Compact and deterministic, but Solana accounts directly expose raw 32-byte public keys on-chain—making any funded Ed25519 account an immediate target once a cryptographically relevant quantum computer exists.",
  },
  {
    id: "ml-dsa-44",
    name: "ML-DSA-44",
    standard: "NIST FIPS 204 (Dilithium2)",
    family: "lattice",
    familyLabel: "Module Lattice",
    securityLevel: "NIST Level 2 (~128-bit PQ)",
    publicKeyBytes: "1,312 B",
    signatureBytes: "2,420 B",
    combinedBytes: "3,732 B",
    stateful: "Stateless",
    solanaRole: "Primary mainnet PQ signer for SIMD-0759 (scheme 0x01), Squads PQ multisig, and SIMD-0772 validator finality votes.",
    tradeoffs:
      "Fast integer-only verification and strong NIST standardization make it the safest all-around default for wallets and hardware signers. Larger than Falcon (~39x Ed25519 combined), requiring SIMD-0742 8 KB+ transactions and message-hash txids.",
  },
  {
    id: "falcon-512",
    name: "Falcon-512 (FN-DSA)",
    standard: "NIST FIPS 206 (draft)",
    family: "lattice",
    familyLabel: "NTRU Lattice",
    securityLevel: "NIST Level 1 (~128-bit PQ)",
    publicKeyBytes: "897 B",
    signatureBytes: "~666 B (max 752 B)",
    combinedBytes: "~1,563 B",
    stateful: "Stateless",
    solanaRole: "Compact lattice option benchmarked on Anza's 18.4k TPS Agave PQ cluster, supported in Squads PQ multisig and PQ Key Registry.",
    tradeoffs:
      "Less than half the wire footprint of ML-DSA-44 with very fast verification, but signing relies on complex floating-point FFT Gaussian sampling—harder to implement in constant time on constrained hardware wallets.",
  },
  {
    id: "slh-dsa-128s",
    name: "SLH-DSA-128s",
    standard: "NIST FIPS 205 (SPHINCS+)",
    family: "hash-stateless",
    familyLabel: "Stateless Hash-Based",
    securityLevel: "NIST Level 1 (~128-bit PQ)",
    publicKeyBytes: "32 B",
    signatureBytes: "7,856 B",
    combinedBytes: "7,888 B",
    stateful: "Stateless",
    solanaRole: "Conservative backup option in the PQ Key Registry and long-term hedge against algebraic or AI-driven lattice attacks.",
    tradeoffs:
      "Zero reliance on lattice hardness—security reduces strictly to hash function assumptions (SHA-256 / SHAKE256) with a 32-byte public key. Heavy 7.8 KB signatures and slower signing make it a fallback/cold-storage option fitting inside 8–12 KB txns.",
  },
  {
    id: "wots",
    name: "Winternitz OTS (WOTS)",
    standard: "Keccak-256 (Blueshift Vault)",
    family: "hash-stateful",
    familyLabel: "Stateful Hash-Based",
    securityLevel: "224-bit preimage (truncated Keccak)",
    publicKeyBytes: "32 B (PDA hash)",
    signatureBytes: "896 B",
    combinedBytes: "928 B",
    stateful: "Single-use (rotate per spend)",
    solanaRole: "Live application-layer cold-storage vaults (Winternitz Vault) and supported scheme inside Blueshift Vector.",
    tradeoffs:
      "Pure hash security that works on mainnet today without protocol changes. Strict single-use discipline is mandatory—reusing a WOTS key leaks private hash preimages, and implementations must use target-sum / hardened checksums (v0.2+).",
  },
  {
    id: "ax-xmss",
    name: "Ax (Alpenglow XMSS)",
    standard: "Anza Quantumglow Spec",
    family: "hash-stateful",
    familyLabel: "Stateful Hash-Based",
    securityLevel: "Epoch-scoped hash security",
    publicKeyBytes: "Pre-exchanged Merkle root",
    signatureBytes: "Compact OTS + cached path",
    combinedBytes: "Bandwidth-optimized",
    stateful: "Epoch-bounded stateful",
    solanaRole: "Validator consensus voting and block authentication in Quantumglow (late 2027).",
    tradeoffs:
      "Purpose-built for high-frequency validator consensus where keys are known per epoch: validators pre-exchange and cache key material to avoid transmitting full Merkle paths on every vote or shred.",
  },
];

export const implementationLayers: ImplementationLayer[] = [
  {
    id: "wire-format",
    title: "1. Transaction wire format & native fee payers (SIMD-0759 + SIMD-0742)",
    subtitle: "Moving from implicit Ed25519 signatures to explicit typed signers",
    summary:
      "Legacy and v0/v1 Solana transactions assume every signer is a 64-byte Ed25519 signature corresponding to a 32-byte account pubkey. SIMD-0759 introduces v2 transactions so post-quantum keys can natively sign and pay SOL fees without an Ed25519 relayer.",
    mechanics: [
      "Version byte updates to 130 (0x82) while keeping the message structure familiar to existing tooling.",
      "The Signatures array becomes TypedSignatures: each element begins with a 1-byte scheme tag (0x00 = Ed25519, 0x01 = ML-DSA-44) followed by scheme-specific signature bytes and inline public-key metadata.",
      "Because non-Ed25519 public keys exceed 32 bytes, the account address is derived deterministically from the scheme tag and public key—keeping runtime signature verification stateless and leaving AccountInfo.is_signer unchanged for downstream programs.",
      "SIMD-0742 expands the serialized ceiling from 4,096 B to 8,192 B (with roadmap headroom to 12 KB), absorbing ML-DSA-44's 3,732-byte per-signer footprint (and even SLH-DSA-128s's 7,888-byte fallback).",
    ],
    codeNote:
      "v2 Wire Envelope: [version: 0x82] | TypedSignatures[{ scheme_id: u8, sig_and_key_bytes }] | Message",
  },
  {
    id: "txid-rpc",
    title: "2. Transaction IDs, deduplication & RPCs (Discussion #763)",
    subtitle: "Decoupling transaction identity from non-deterministic PQ signatures",
    summary:
      "Solana historically used signatures[0] as the canonical transaction ID across RPC methods, explorers, and validator status caches. Post-quantum signatures break that assumption on two fronts: they are kilobytes long, and schemes like ML-DSA and Falcon are randomized (hedged) by default—meaning one signer can generate multiple valid signatures for the exact same message.",
    mechanics: [
      "Core developers converged in Discussion #763 on a canonical 32-byte BLAKE3 message hash independent of signature bytes.",
      "Aligns external RPC/indexer IDs with the message-hash deduplication and status-caching keys validators already compute internally.",
      "Eliminates signature-malleability / duplicate-txid confusion when a randomized PQ signer retries or re-signs an identical transaction message.",
    ],
    codeNote:
      'txid = BLAKE3(ASCII("solana-tx-message-v1") || serialized_message_bytes)',
    caveat:
      "Any SDK, backend webhook, explorer parser, or database column that assumes txids equal the first 64-byte base58 signature must be audited for 32-byte BLAKE3 message-hash compatibility.",
  },
  {
    id: "address-continuity",
    title: "3. Address continuity: PQ Key Registry & Ed25519-PoKoS",
    subtitle: "Upgrading account security without breaking addresses, ATAs, or PDAs",
    summary:
      "Forcing millions of users and protocols to abandon existing 32-byte Solana addresses would break associated token accounts (ATAs), PDA seeds, allowlists, and off-chain custody records. Solana's migration preserves existing addresses through two complementary native mechanisms.",
    mechanics: [
      "PQ Key Registry (proactive path): A native on-chain registry linking an existing Ed25519 address to one or more post-quantum backup public keys (ML-DSA-44, Falcon-512, SLH-DSA-128s, XMSS). Wallets derive backup keys from the user's seed and register them in a single transaction.",
      "Cryptographic agility: Binding multiple schemes (e.g., lattice + hash-based) lets users or the protocol fail over to a backup scheme if a lattice cryptanalytic break emerges without moving funds.",
      "Ed25519-PoKoS (emergency fallback): Proof of Knowledge of Original Seed uses a hash-based STARK zero-knowledge proof so a user who never registered a PQ key can still prove possession of the original mnemonic seed phrase and reclaim assets after legacy Ed25519 signing is disabled.",
    ],
    caveat:
      "Ed25519-PoKoS only covers standard mnemonic-derived keys. Institutional MPC wallets, HSM-generated raw keys, and non-standard hardware derivation paths CANNOT rely on PoKoS—they must proactively register keys in the PQ Key Registry or migrate to a PQ multisig.",
  },
  {
    id: "app-layer",
    title: "4. Application-layer PQ primitives live before native activation",
    subtitle: "PDA-backed verification via Winternitz Vault, Vector, and Squads PQ",
    summary:
      "Teams managing high-value treasuries do not have to wait for Q1 2027 protocol feature gates to deploy quantum-resistant authorization. Solana's PDA model already supports custom on-chain signature verification.",
    mechanics: [
      "Winternitz Vault (Blueshift): Locks SOL/assets in a PDA derived from a truncated Keccak-256 WOTS public key hash. Spending verifies the 896-byte hash-chain signature on-chain and sweeps remaining funds into a freshly derived PDA.",
      "Vector (Blueshift): Generalized PDA account-abstraction wrapper verifying off-chain pre-hashed transaction intents against an on-chain hashchain—supporting ML-DSA-44, Falcon-512, Winternitz, and XMSS alongside classical curves.",
      "Squads PQ Multisig (Mainnet, Dec 2026): Production treasury multisig integrating ML-DSA-44 and Falcon-512 signers for DAO treasuries and program upgrade authorities.",
      "SIMD-0579 (sol_keccak_p1600) and ongoing SVM vector-intrinsic research sharply cut on-chain CU overhead for verifying hash-based and lattice proofs inside BPF/SBF programs.",
    ],
    caveat:
      "Early Winternitz Vault v0.1.x had a checksum vulnerability later fixed via target-sum variants in v0.2/v0.3. Always audit custom on-chain verifiers and enforce strict single-use key rotation for stateful hash schemes.",
  },
  {
    id: "consensus-stack",
    title: "5. Consensus & validator implementation (SIMD-0772 → Quantumglow)",
    subtitle: "Securing finality first, then replacing elliptic-curve consensus liveness",
    summary:
      "Unlike user wallets, validator consensus runs under extreme bandwidth and latency budgets (~150 ms finality under Alpenglow). Naively dropping kilobyte-sized PQ signatures into aggregated BLS vote certificates would saturate shred propagation.",
    mechanics: [
      "Stage 1 — Parallel Finality Safety (SIMD-0772, targeted Feb 2027): Validators register ML-DSA-44 keys alongside Alpenglow BLS keys and cast secondary PQ finality votes. Once >=60% of registered stake signs across both the current and next epoch, finalized blocks gain a quantum-resistant proof against historical rewrites.",
      "Stage 2 — Full PQ Consensus (Quantumglow, late 2027): Eliminates classical signature aggregation entirely, moving to local certificate event pools and lightweight approval messages authenticated by Ax (Alpenglow XMSS).",
      "How Ax stays fast: Validators pre-exchange and cache epoch-scoped one-time key material rather than attaching full Merkle authentication paths to every consensus packet.",
      "Operational security lesson from SIMD-0153 (ZK ElGamal): Native validator cryptographic primitives cannot be hot-patched like regular programs—they require coordinated supermajority upgrades or feature-gate disables. Independent formal audits and multi-client differential testing (Agave + Firedancer) are mandatory before activation.",
    ],
  },
];

export const developerChecklist: string[] = [
  "Remove hardcoded 1,232-byte transaction size caps and 64-byte signature buffer assumptions from SDKs, serializers, relayers, and wallet adapters; prepare for 8 KB – 12 KB v1/v2 envelopes (SIMD-0742 / SIMD-0759).",
  "Prepare RPC clients, indexers, explorers, and webhook databases for 32-byte BLAKE3 message-hash transaction IDs (Discussion #763) rather than assuming txid === base58(signatures[0]).",
  "Keep on-chain program authorization tied to standard AccountInfo.is_signer checks rather than custom Ed25519 instruction introspection so SIMD-0759 typed signers work with zero program rewrites.",
  "Inventory every privileged key (program upgrade authorities, treasury multisigs, MPC/HSM hot wallets, validator identities): remember Ed25519-PoKoS does NOT cover MPC or non-mnemonic HSM keys.",
  "Plan proactive PQ Key Registry backup registration for user wallets (one-click opt-in) and evaluate Squads PQ multisig (ML-DSA-44 / Falcon-512) for protocol treasuries and upgrade authorities today.",
  "If building hardware-wallet or embedded signers, account for ML-DSA-44's integer-only signing vs. Falcon-512's floating-point FFT requirements and larger key/signature RAM buffers.",
  "If using stateful hash-based schemes (Winternitz / XMSS) at the application layer, enforce atomic key rotation on every spend and verify target-sum / checksum hardening (avoiding v0.1.x WOTS bugs).",
  "Join the Agave PQ public testnet cluster early to test v2 transaction construction, compute-unit budgets, and multi-scheme signature verification before the Q1 2027 mainnet rollout.",
];

export const quantumReferences: QuantumReference[] = [
  {
    label: "SIMD-0759 — Typed Transaction Signers (PR #759)",
    url: "https://github.com/solana-foundation/solana-improvement-documents/pull/759",
    category: "simd",
  },
  {
    label: "SIMD-0742 — Increase TxV1 Size Limit to 8,192 Bytes (PR #742)",
    url: "https://github.com/solana-foundation/solana-improvement-documents/pull/742",
    category: "simd",
  },
  {
    label: "SIMD-0743 — Increase TxV1 Account Lock Limit to 128 (PR #743)",
    url: "https://github.com/solana-foundation/solana-improvement-documents/pull/743",
    category: "simd",
  },
  {
    label: "SIMD-0772 — Post-Quantum Consensus Safety for Alpenglow (PR #772)",
    url: "https://github.com/solana-foundation/solana-improvement-documents/pull/772",
    category: "simd",
  },
  {
    label: "SIMD Discussion #763 — BLAKE3 Message-Hash Transaction IDs",
    url: "https://github.com/solana-foundation/solana-improvement-documents/discussions/763",
    category: "simd",
  },
  {
    label: "SIMD-0579 — Keccak-p[1600] Program Syscall (PR #579)",
    url: "https://github.com/solana-foundation/solana-improvement-documents/pull/579",
    category: "simd",
  },
  {
    label: "SIMD-0385 — Transaction V1 Format (PR #385)",
    url: "https://github.com/solana-foundation/solana-improvement-documents/pull/385",
    category: "simd",
  },
  {
    label: "Solana Improvement Documents repository (solana-foundation)",
    url: "https://github.com/solana-foundation/solana-improvement-documents",
    category: "simd",
  },
  {
    label: "SIMD Mirror — live SIMD status tracker",
    url: "https://simd.mixy.one/",
    category: "simd",
  },
  {
    label: "Anza Blog — Quantumglow, Ed25519-PoKoS & Post-Quantum Path research",
    url: "https://www.anza.xyz/blog",
    category: "engineering",
  },
  {
    label: "Solana Foundation — Post-Quantum Roadmap & Working Group updates",
    url: "https://solana.com/news",
    category: "engineering",
  },
  {
    label: "Helius Blog — Solana protocol & post-quantum deep dives",
    url: "https://www.helius.dev/blog",
    category: "engineering",
  },
  {
    label: "NIST FIPS 204 — Module-Lattice-Based Digital Signature Standard (ML-DSA)",
    url: "https://csrc.nist.gov/pubs/fips/204",
    category: "standard",
  },
  {
    label: "NIST FIPS 205 — Stateless Hash-Based Digital Signature Standard (SLH-DSA)",
    url: "https://csrc.nist.gov/pubs/fips/205",
    category: "standard",
  },
];
