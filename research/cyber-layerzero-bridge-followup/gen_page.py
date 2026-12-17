"""Regenerate the CYBER/LayerZero investigation page from cached chain reads (verify.json).

Base narrative is the merged defensive page at commit d8697e5 (PR #48); its section text is
kept verbatim and extended with evidence-labelled, chain-verified material. Every hash and
amount below is read from verify.json and asserted; nothing is hand-typed.
Run from the repo root: python3 research/cyber-layerzero-bridge-followup/gen_page.py
"""
import csv, html, json, struct, subprocess
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SLUG = "cyber-layerzero-bridge-investigation"
PAGE = f"public/investigations/{SLUG}.html"
BASE_COMMIT = "d8697e5d7187854e999b224dad51db929759d6df"
V = json.loads((HERE / "verify.json").read_text())
INC = next(i for i in json.loads((ROOT / "src/data/incidents.json").read_text()) if i["id"] == "cyber-layerzero-bridge-nov-2026")
base = subprocess.run(["git", "-C", str(ROOT), "show", f"{BASE_COMMIT}:{PAGE}"], check=True, capture_output=True, text=True).stdout

esc = html.escape
B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"
def b58d(s):
    n = 0
    for c in s: n = n * 58 + B58.index(c)
    b = n.to_bytes((n.bit_length() + 7) // 8, "big")
    return b"\0" * (len(s) - len(s.lstrip("1"))) + b
def b58e(b):
    n, s = int.from_bytes(b, "big"), ""
    while n: n, r = divmod(n, 58); s = B58[r] + s
    return "1" * (len(b) - len(b.lstrip(b"\0"))) + s
def utc(t): return datetime.fromtimestamp(t, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
def amt(v, dec):
    w, f = divmod(v, 10 ** dec)
    return f"{w:,}" + (("." + f"{f:0{dec}d}".rstrip("0")) if f else "")
H = lambda x: int(x, 16)

S_MINT = "TzMKUZhibQNADjETHhe1QiNp4NPpgAkyHivrJu2CJuToK7gFZMB3nFe3UR9UjpMHGLdTKE8wig5C9M9BRBpsF1F"
S_SEND = "4nM8H6qwiEsPEGx2GE53Rd7qK7PovFhJTg4HgEZ8GmKeoVix8Uibd8VdKgss5extMvDT2B1K65ZYDMSrVMBkv6U2"
H_LOCK = "0x92a1b430c066cbfb636f67f5354b1720c47e6075523551d9f47bb03bcdc20737"
H_PARK = "0xfba2151e4018b46ecc51f85645c5fa18820dc412d16f87119431067a87fa7f65"
H_MOVE = "0x24fc3eb3fab81c61c32d3102e9dc5349a73c69f41e2aa4f4ae0469b7ed30697e"
OFT_PROG = "8SeNKqJ5gsfToqHsQ5qLXZhQH3iTvpUAax8oGquKwe66"
LZ_EP_SOL = "76y77prsiCMvXMjuoZ5VRrhG5qYBrUMYTE5WgHqgjEn6"
TOKEN_PROG = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
MINT = "5gzCDgVf5Nk6gosa5dpYZV6P6RiAytvCyQUaMwAVyf8z"
WALLET = "58ZgoAHMgfFPuzLkA6avW5nCh8vHibt1qDfCSvpPZvSo"
TOKEN = "0x14778860e937f509e651192a90589de711fb88a9"
LOCKBOX = "0xcb07992de144bdee56fdb66fff2454b43243b052"
ETH_EP = "0x1a44076050125825900e736c501f859c50fe728c"
PARK, NEXT = "0xe0a6bd0f2d391a3ee99a5a8550baa1b3347fe8b9", "0x16b639090c8b4ad56e88c56d2b737ba57ca0eb7b"
CYBER_OFT = V["cyber"]["oft"]
EID_SOL, EID_ETH = 30168, 30101

def keys(tx):
    la = tx["meta"].get("loadedAddresses") or {}
    return tx["transaction"]["message"]["accountKeys"] + la.get("writable", []) + la.get("readonly", [])
def inner(tx):
    k = keys(tx)
    for g in tx["meta"]["innerInstructions"]:
        for ix in g["instructions"]:
            yield k[ix["programIdIndex"]], b58d(ix["data"]), [k[a] for a in ix["accounts"]]

# ---- Solana inbound mint (LzReceive) ----
tm = V["sol"][S_MINT]["tx"]; ts_ = V["sol"][S_SEND]["tx"]
assert tm["meta"]["err"] is None and ts_["meta"]["err"] is None
km = keys(tm)
top = [b58d(ix["data"]) for ix in tm["transaction"]["message"]["instructions"] if km[ix["programIdIndex"]] == OFT_PROG]
assert len(top) == 1 and "Program log: Instruction: LzReceive" in tm["meta"]["logMessages"]
d = top[0][8:]
in_src_eid = struct.unpack_from("<I", d, 0)[0]
in_sender = "0x" + d[4:36].hex()[-40:]; assert d[4:16] == b"\0" * 12
in_nonce = struct.unpack_from("<Q", d, 36)[0]
in_guid = d[44:76].hex()
mlen = struct.unpack_from("<I", d, 76)[0]; msg = d[80:80 + mlen]
in_to = b58e(msg[:32]); in_amount_sd = int.from_bytes(msg[32:40], "big")
assert in_src_eid == H(V["cyber"]["eid"]) == 30283, in_src_eid
assert in_sender == CYBER_OFT and in_to == WALLET
mint_ix = [x for p, x, a in inner(tm) if p == TOKEN_PROG and x[0] == 7]
assert len(mint_ix) == 1
minted = struct.unpack_from("<Q", mint_ix[0], 1)[0]
spl_dec = next(b["uiTokenAmount"]["decimals"] for b in tm["meta"]["postTokenBalances"] if b["mint"] == MINT and b["owner"] == WALLET)
assert minted == in_amount_sd * 10 ** (spl_dec - 6), (minted, in_amount_sd)
mint_authority = next(b["owner"] for b in tm["meta"]["preTokenBalances"] if b["mint"] == MINT)
fee_payer = km[0]
outbound_cyber = H(V["cyber"]["outboundNonce_to_30168_latest"])
assert outbound_cyber < in_nonce, (outbound_cyber, in_nonce)
assert H(V["cyber"]["peer_30168_latest"]) == 0

# ---- Solana outbound send (burn + PacketSent) ----
burn = [(x, a) for p, x, a in inner(ts_) if p == TOKEN_PROG and x[0] == 8]
assert len(burn) == 1 and struct.unpack_from("<Q", burn[0][0], 1)[0] == minted and burn[0][1][2] == WALLET
post_bal = next(int(b["uiTokenAmount"]["amount"]) for b in ts_["meta"]["postTokenBalances"] if b["mint"] == MINT and b["owner"] == WALLET)
assert post_bal == 0
r_lock = V["eth"][H_LOCK]
oft_recv = next(l for l in r_lock["logs"] if l["address"] == LOCKBOX and len(l["topics"]) == 3 and l["topics"][0].startswith("0xefed6d35"))
guid = oft_recv["topics"][1][2:]
pkt = None
for p, x, a in inner(ts_):
    hx = x.hex()
    if p == LZ_EP_SOL and guid in hx:
        g = hx.index(guid) // 2
        h0 = g - (1 + 8 + 4 + 32 + 4 + 32)
        if x[h0] == 1: pkt = (x, h0, g)
assert pkt, "PacketSent with matching GUID not found"
x, h0, g = pkt
out_nonce = int.from_bytes(x[h0 + 1:h0 + 9], "big")
out_src = int.from_bytes(x[h0 + 9:h0 + 13], "big")
out_sender = x[h0 + 13:h0 + 45]
out_dst = int.from_bytes(x[h0 + 45:h0 + 49], "big")
out_recv = "0x" + x[h0 + 49:h0 + 81].hex()[-40:]
out_to = "0x" + x[g + 32:g + 64].hex()[-40:]
out_amount_sd = int.from_bytes(x[g + 64:g + 72], "big")
oft_store = b58e(out_sender)
assert (out_src, out_dst, out_recv) == (EID_SOL, EID_ETH, LOCKBOX)
assert oft_store == mint_authority, (oft_store, mint_authority)
# ---- Ethereum delivery ----
assert r_lock["status"] == "0x1"
pd = next(l for l in r_lock["logs"] if l["address"] == ETH_EP)
pdd = bytes.fromhex(pd["data"][2:])
assert int.from_bytes(pdd[0:32], "big") == EID_SOL and pdd[32:64] == out_sender
assert int.from_bytes(pdd[64:96], "big") == out_nonce and "0x" + pdd[96:128].hex()[-40:] == LOCKBOX
od = bytes.fromhex(oft_recv["data"][2:])
assert int.from_bytes(od[:32], "big") == EID_SOL and "0x" + oft_recv["topics"][2][-40:] == out_to
dec = H(V["token"]["decimals"]); assert dec == 18
released = int.from_bytes(od[32:64], "big")
tr = next(l for l in r_lock["logs"] if l["address"] == TOKEN and l["topics"][0].startswith("0xddf252ad"))
assert "0x" + tr["topics"][1][-40:] == LOCKBOX and "0x" + tr["topics"][2][-40:] == out_to and H(tr["data"]) == released
assert released == out_amount_sd * 10 ** (dec - 6) and released // 10 ** dec == minted // 10 ** spl_dec == 5_213_000
N = released // 10 ** dec
lb_before, lb_after, lb_latest = (H(V["token"][k]) for k in ("lockbox_balance_before", "lockbox_balance_after", "lockbox_balance_latest"))
assert lb_before - lb_after == released
t_mint, t_send, t_lock = tm["blockTime"], ts_["blockTime"], r_lock["timestamp"]
assert t_mint < t_send < t_lock

# ---- 24 Nov lockbox inflows (treasury offset / "burn" dispute) ----
big = [l for l in V["nov24_window"]["inflows"] if H(l["value"]) >= 10 ** 5 * 10 ** dec]
assert len(big) == 2 and sum(H(l["value"]) for l in big) == released
for l in big:
    s = V["nov24_senders"][l["from"]]
    assert H(s["getThreshold"]) == 3 and H(s["getOwners"][2 + 64:2 + 128]) == 5 and s["code_bytes"] > 0
    assert V["eth"][l["tx"]]["status"] == "0x1"
big.sort(key=lambda l: l["block"])

# ---- downstream ETH ----
park, move = V["eth"][H_PARK], V["eth"][H_MOVE]
assert park["status"] == move["status"] == "0x1" and park["to"] == PARK and move["from"] == PARK and move["to"] == NEXT
park_v, move_v = H(park["value"]), H(move["value"])
ds = V["downstream"]
assert all(v["status"] == "0x1" and v["from"] == NEXT for v in ds.values())
assert sorted(v["nonce"] for v in ds.values()) == list(range(V["eth_nonces_latest"][NEXT]))
fees = sum(H(v["gasUsed"]) * H(v["effectiveGasPrice"]) for v in ds.values())
out_total = sum(H(v["value"]) for v in ds.values())
next_bal = H(V["eth_balances_latest"][NEXT])
assert move_v == out_total + fees + next_bal, "0x16b6 does not reconcile"
assert V["eth_nonces_latest"][PARK] == 1 and move["nonce"] == 0
pools = {}
for v in ds.values():
    den = V["pool_denomination"].get(v["to"])
    key = (v["to"], H(den) if den and den != "0x" else None, v["input4"])
    pools.setdefault(key, []).append(v)
dep = {k: vs for k, vs in pools.items() if k[1] and k[2] == "0xb214faa5"}
for (to, den, _), vs in dep.items():
    assert all(H(v["value"]) == den for v in vs)
dep_total = sum(H(v["value"]) for vs in dep.values() for v in vs)
other = [v for k, vs in pools.items() if k not in dep for v in vs]
assert len(other) == 1 and V["dest_code_bytes"][other[0]["to"]] == 0
other_hash = next(h for h, v in ds.items() if v is other[0])
pool_code = {V["dest_code_bytes"][k[0]] for k in dep}
assert len(pool_code) == 1 and len(dep) == 3
ds_times = sorted(v["timestamp"] for vs in dep.values() for v in vs)
read = V["read_time"]

# ---------------- HTML ----------------
sol = lambda s: f'<a href="https://solscan.io/tx/{s}"><code>{s}</code></a>'
eth = lambda h: f'<a href="https://etherscan.io/tx/{h}"><code>{h}</code></a>'
acct = lambda a: f'<a href="https://etherscan.io/address/{a}"><code>{a}</code></a>'
sacct = lambda a: f'<a href="https://solscan.io/account/{a}"><code>{a}</code></a>'
CF, RP, INF = "<strong>Chain fact.</strong>", "<strong>Reported.</strong>", "<strong>Inference</strong>"
CFb = "<strong>Chain fact</strong>"
SRC = {
    "pm": ("https://x.com/BuildOnCyber/status/2125135147460935723", "Cyber postmortem, 24 Nov"),
    "x21": ("https://x.com/BuildOnCyber/status/2124207519581327394", "Cyber, 21 Nov"),
    "x23": ("https://x.com/BuildOnCyber/status/2124792641472892981", "Cyber, 23 Nov"),
    "x27": ("https://x.com/BuildOnCyber/status/2126181205423042718", "Cyber, 27 Nov"),
    "bq": ("https://bitquery.io/investigations/cyber-bridge-hack", "Bitquery"),
    "tb": ("https://www.theblock.co/news/defi/2026-11-21-cyber-investigating-suspected-1-million-bridge-exploit-as-upbit-bithumb-freeze-transfers-444810", "The Block"),
    "ocb": ("https://onchainbeat.com/news/2026/11/cyber-pledges-to-cover-5-2m-cyber-minted-in-bridge-attack/", "OnchainBeat"),
}
src_urls = {s["url"] for s in INC["sources"]}
assert all(u in src_urls for u, _ in SRC.values())
cite = lambda k: f'<a href="{SRC[k][0]}">{SRC[k][1]}</a>'

def section_body(sid):
    a = base.index(f'id="{sid}"'); a = base.index("</summary>", a) + len("</summary>")
    return base[a:base.index("</details></section>", a)]
M = {sid: section_body(sid) for sid in ("summary", "timeline", "impact", "cause-and-response", "defensive-lessons", "coverage-gaps")}

def table(head, rows):
    return ('<div class="table-scroll"><table><thead><tr>' + "".join(f"<th>{h}</th>" for h in head) + "</tr></thead><tbody>"
            + "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows) + "</tbody></table></div>")

summary = M["summary"] + (
    f'<p><strong>Follow-up review ({esc(read)} chain read).</strong> {CF} The Solana mint was delivered as LayerZero inbound nonce {in_nonce} '
    f'from endpoint ID {in_src_eid} (Cyber L2), while the Cyber L2 endpoint records {outbound_cyber} outbound messages on that path at read time. '
    f'{CF} The Solana send and the Ethereum lockbox release share one LayerZero GUID (nonce {out_nonce}), so those two legs are now paired on chain. '
    f'{CF} The 575.286 ETH wallet Bitquery reported as unmoved on 22 November moved on 23 November, and the next wallet sent '
    f'{amt(dep_total, 18)} ETH in fixed-denomination pool deposits on 25 November. See <a href="#message-pairing">Message pairing</a> and '
    f'<a href="#downstream-eth">Downstream ETH</a>.</p>')

tl_rows = [
    ("2026-11-21 ~16:00", "Thief-funded helper added as admin of the route's verifier", RP + " " + cite("bq"), ""),
    ("2026-11-21 16:00–16:15", "Incident window", RP + " " + cite("pm"), ""),
    (utc(t_mint), f"LzReceive mints {N:,} CYBER on Solana (inbound nonce {in_nonce}, source EID {in_src_eid})", CFb, sol(S_MINT)),
    (utc(t_send), f"Same wallet burns {N:,} CYBER and sends to Ethereum (outbound nonce {out_nonce})", CFb, sol(S_SEND)),
    (utc(t_lock), f"Ethereum lockbox releases {N:,} CYBER (matching GUID)", CFb, eth(H_LOCK)),
    ("2026-11-21 16:17–17:26", "Sales through MetaMask Swaps and KyberSwap", RP + " " + cite("bq"), ""),
    ("2026-11-21 17:15", "Verifier admin removes helper and rotates signer key", RP + " " + cite("bq"), ""),
    ("2026-11-21 17:33", "Second attempt fails after suspension", RP + " " + cite("pm"), ""),
    (utc(park["timestamp"]), f"{amt(park_v, 18)} ETH from <code>{park['from']}</code> to <code>{PARK}</code>", CFb + "; link to sales reported by " + cite("bq"), eth(H_PARK)),
    ("2026-11-21 18:25", "Cyber warns users not to use the bridge", RP + " " + cite("x21"), ""),
    ("2026-11-22 04:29", "New signer key used; forged message 332 approved", RP + " " + cite("bq"), ""),
    ("2026-11-23 09:10", "Cyber says exploit stopped; treasury to cover the mint", RP + " " + cite("x23"), ""),
    (utc(move["timestamp"]), f"{amt(move_v, 18)} ETH from <code>{PARK}</code> to <code>{NEXT}</code>", CFb, eth(H_MOVE)),
] + [(utc(V["eth"][l["tx"]]["timestamp"]), f"{amt(H(l['value']), 18)} CYBER from 3-of-5 multisig <code>{l['from']}</code> into the lockbox", CFb + "; Cyber calls these burns (" + cite("pm") + ")", eth(l["tx"])) for l in big] + [
    ("2026-11-24", "Postmortem published", RP + " " + cite("pm"), ""),
    (f"{utc(ds_times[0])} – {utc(ds_times[-1])[11:]}", f"{sum(len(v) for v in dep.values())} fixed-denomination pool deposits totalling {amt(dep_total, 18)} ETH from <code>{NEXT}</code>", CFb + "; pool identity: " + INF + ", high confidence", "Appendix CSV"),
    (utc(other[0]["timestamp"]), f"{amt(H(other[0]['value']), 18)} ETH to externally owned account <code>{other[0]['to']}</code>", CFb, eth(other_hash)),
    ("2026-11-27", "14 routes restored; Cyber L2 routes disabled", RP + " " + cite("x27"), ""),
    (read, f"Cyber L2 endpoint outbound nonce to Solana is {outbound_cyber}; the Cyber OFT's Solana peer reads as zero", CFb + " (read-time state)", ""),
]
timeline = M["timeline"] + "<p>Evidence-qualified timeline (UTC). Chain facts link to the transaction; reported items link to their source.</p>" + table(["Time (UTC)", "Event", "Basis", "Evidence"], tl_rows)

impact = M["impact"] + (
    f'<p>{CF} The lockbox <code>{LOCKBOX}</code> held {amt(lb_before, dec)} CYBER in the block before the release and {amt(lb_after, dec)} CYBER after it '
    f'(block {r_lock["block"]}). The {N:,} CYBER minted on Solana and the {N:,} CYBER released on Ethereum are two legs of one transfer, not additive losses: '
    f'the Solana tokens were burned on send. At read time the lockbox held {amt(lb_latest, dec)} CYBER after later flows; that figure is not reconciled here.</p>'
    f'<p>{RP} {cite("bq")} values the payout at about $1.10M and {cite("tb")} reports sales of about $968,000 in ETH. {cite("pm")} says the attacker sold most of the tokens for about 575 ETH. '
    f'These valuations are not repriced or netted against the treasury offset here, so no single net-loss figure is given.</p>')

cause = M["cause-and-response"] + (
    f'<p>{CF} The mint instruction carried a LayerZero packet from source endpoint ID {in_src_eid}, sender <code>{in_sender}</code> (a contract on Cyber L2 whose <code>endpoint()</code> is the Cyber L2 LayerZero endpoint), nonce {in_nonce}, '
    f'GUID <code>{in_guid}</code>, paying {N:,} CYBER to <code>{WALLET}</code>. The fee payer was <code>{fee_payer}</code>. '
    f'At read time the Cyber L2 endpoint <code>{V["cyber"]["endpoint"]}</code> returns <code>outboundNonce</code> = {outbound_cyber} for that sender, destination {EID_SOL} and the Solana OFT store. '
    f'LayerZero EndpointV2 outbound nonces only increase, so nonce {in_nonce} was not sent from Cyber L2 on this path. That matches Bitquery\'s "329 sent vs 331 accepted" finding and Cyber\'s statement that a fraudulent verifier signature authorized a Cyber L2 → Solana transfer.</p>'
    f'<p>{INF}, high confidence: Solana accepted a packet the source chain never emitted, so the failure was in message verification (the verifier set), not in the token or endpoint accounting. '
    f'Which key signed, and the route\'s DVN configuration at the time, were not decoded here (see Coverage gaps).</p>')

evidence = table(["Step", "Chain fact", "Transaction"], [
    ("Inbound delivery + mint", f"LzReceive on <code>{OFT_PROG}</code>; SPL MintTo {amt(minted, spl_dec)} of mint <code>{MINT}</code> to token account owned by {sacct(WALLET)}; mint authority <code>{mint_authority}</code>; slot {tm['slot']}", sol(S_MINT)),
    ("Burn + send", f"SPL Burn {amt(minted, spl_dec)} from {WALLET}; post-transaction balance {post_bal}; LayerZero Send to EID {out_dst}; slot {ts_['slot']}", sol(S_SEND)),
    ("Lockbox release", f"PacketDelivered (src EID {EID_SOL}, nonce {out_nonce}); OFTReceived GUID <code>{guid}</code>; Transfer {amt(released, dec)} CYBER from {acct(LOCKBOX)} to {acct(out_to)}; block {r_lock['block']}", eth(H_LOCK)),
]) + f'<p>{CF} <code>decimals()</code> on <code>{TOKEN}</code> returned {dec}; the Solana mint uses {spl_dec} decimals and the packet uses 6 shared decimals ({in_amount_sd:,} units). All three transactions succeeded.</p>'

pairing = (
    f'<p>{CF} The Solana send emitted a LayerZero packet with version 1, nonce {out_nonce}, source EID {out_src}, sender <code>{oft_store}</code> (the account that is the mint authority in the mint transaction), '
    f'destination EID {out_dst}, receiver {acct(LOCKBOX)}, GUID <code>{guid}</code>, recipient <code>{out_to}</code> and {out_amount_sd:,} shared-decimal units. '
    f'The Ethereum receipt has the same GUID in OFTReceived and the same source EID, sender and nonce in the endpoint\'s PacketDelivered event. '
    f'So the Solana send and the Ethereum release are one message, and the pairing is no longer inferred from matching amounts alone.</p>'
    f'<p>{CF} The inbound leg (Cyber L2 → Solana, nonce {in_nonce}) has no matching outbound record on Cyber L2 (outbound nonce {outbound_cyber}). '
    f'{RP} Bitquery reports that nonce 330 was also accepted and that message 332 was approved on 22 November. Neither was decoded here.</p>')

treasury = (
    f'<p>{CF} On 24 November two transfers moved CYBER into the lockbox: ' + "; ".join(f'{amt(H(l["value"]), dec)} CYBER from {acct(l["from"])} in {eth(l["tx"])}' for l in big)
    + f'. Together they equal {N:,} CYBER. Both senders are contracts that answer <code>getThreshold()</code> = 3 and <code>getOwners()</code> with five owners (a Safe-style 3-of-5 multisig). '
    f'The amounts match the {" and ".join(amt(H(l["value"]), dec) for l in big)} CYBER transfers that OnchainBeat says Cyber linked as burns; the link targets in the postmortem were not opened here. The transfers were found by scanning all CYBER Transfer logs to the lockbox in blocks {V["nov24_window"]["from_block"]}–{V["nov24_window"]["to_block_exclusive"] - 1}.</p>'
    f'<p>{RP} Cyber calls these transfers burns from treasury and team allocations that restore the intended 100 million supply ({cite("pm")}). OnchainBeat reports they went into the lockbox, not to a burn address ({cite("ocb")}). '
    f'{CF} The recipient is the lockbox, not a zero or burn address; <code>totalSupply()</code> on Ethereum read {amt(H(V["token"]["totalSupply_latest"]), dec)} at read time.</p>'
    f'<p>{INF}, medium confidence: depositing treasury tokens into the lockbox restores backing for CYBER circulating on other chains, so it offsets the deficit even though no tokens were destroyed on Ethereum. '
    f'Calling it a burn or a backing top-up is an accounting choice. This page records both readings and does not treat it as recovered user funds.</p>')

den_rows = [(acct(to), f"{amt(den, 18)} ETH", str(len(vs)), f"{amt(sum(H(v['value']) for v in vs), 18)} ETH") for (to, den, _), vs in sorted(dep.items(), key=lambda kv: -kv[0][1])]
downstream = (
    f'<p>{CF} {eth(H_PARK)} sent {amt(park_v, 18)} ETH from <code>{park["from"]}</code> to {acct(PARK)}. {RP} Bitquery links <code>{park["from"]}</code> to the CYBER sales; '
    f'the sales path itself was not rebuilt here. Bitquery\'s observation that this ETH was unmoved was correct at its 22 November 10:00 check only.</p>'
    f'<p>{CF} {eth(H_MOVE)} moved {amt(move_v, 18)} ETH from {acct(PARK)} (its only outgoing transaction; nonce {V["eth_nonces_latest"][PARK]}) to {acct(NEXT)}. '
    f'<code>{PARK}</code> held {amt(H(V["eth_balances_latest"][PARK]), 18)} ETH at read time. Its other small inflows are not traced.</p>'
    f'<p>{CF} <code>{NEXT}</code> sent {len(ds)} transactions (nonces 0–{len(ds) - 1}; account nonce {V["eth_nonces_latest"][NEXT]} at read). '
    f'{sum(len(v) for v in dep.values())} are <code>deposit(bytes32)</code> calls into contracts whose <code>denomination()</code> matches the value sent:</p>'
    + table(["Contract", "denomination()", "Deposits", "Total"], den_rows)
    + f'<p>{CF} The remaining transaction sent {amt(H(other[0]["value"]), 18)} ETH to externally owned account <code>{other[0]["to"]}</code>. '
    f'Received {amt(move_v, 18)} ETH = sent {amt(out_total, 18)} ETH + gas {amt(fees, 18)} ETH + read-time balance {amt(next_bal, 18)} ETH, exactly. '
    f'Because an externally owned account can only spend through its own nonce-ordered transactions, this reconciles the wallet completely.</p>'
    f'<p>{INF}, high confidence: these three contracts are the publicly labelled Tornado Cash 100, 10 and 1 ETH pools; identical bytecode size ({next(iter(pool_code))} bytes) and denominations agree. '
    f'Funds past the pools cannot be followed with this method. The CYBER sales, the exchange-bound remainder Cyber mentions, and Solana-side holdings remain untraced.</p>')

lessons = M["defensive-lessons"] + (
    '<p>Lessons tied to the chain evidence above:</p><ul>'
    f'<li><strong>Reconcile nonces across chains.</strong> Solana accepted nonce {in_nonce} while the source had sent {outbound_cyber}. A monitor comparing destination inbound nonces with source outbound nonces per path would have flagged the forged packets.</li>'
    f'<li><strong>Bound releases per message.</strong> One packet emptied the lockbox from {amt(lb_before, dec)} to {amt(lb_after, dec)} CYBER less than two minutes after the mint. Per-route rate limits and per-message caps bound that.</li>'
    '<li><strong>Treat low-volume routes as first-class.</strong> The forged path was Cyber L2 → Solana, not the main Ethereum routes. Every inbound route needs the same verifier threshold.</li>'
    '<li><strong>Describe remediation transfers precisely.</strong> Calling a lockbox top-up a burn created a public dispute. State the destination and accounting effect when publishing offset transactions.</li>'
    '<li><strong>Expect fast laundering.</strong> The parked ETH moved within two days and entered fixed-denomination pools within about four. Freeze and exchange alerts must go out before that window closes.</li></ul>')

gaps = (
    '<p>Unchanged from the merged summary: the initial cloud intrusion method is not disclosed, and this page does not establish the final recovered amount or the current bridge configuration. '
    "Bitquery's 22 November balance observations are historical snapshots, not current balances.</p><ul>"
    f'<li><strong>Now resolved on chain:</strong> pairing of the Solana send with the Ethereum release (shared GUID), and the fact that inbound nonce {in_nonce} had no source-side send.</li>'
    '<li><strong>Treasury transfers:</strong> where the 24 November transfers went is a chain fact (the lockbox). Whether they count as a burn is still disputed between Cyber and OnchainBeat and is not resolved here.</li>'
    '<li><strong>Not decoded:</strong> the DVN configuration and signer key on the Cyber L2 → Solana route at the time, the verifier admin changes, nonce 330 and message 332, and the second attempt at 17:33.</li>'
    '<li><strong>Proceeds not traced:</strong> the CYBER sales from <code>0xaf32…</code> and <code>0x7305…</code>, the exchange-bound remainder, the small inflows to <code>0xe0a6…</code>, and anything after the pool deposits. No full holdings flowmap is published because those legs are unverified.</li>'
    '<li><strong>Not verified:</strong> the 27 November reopening and the four-DVN / 3-of-5 multisig setup are project statements. Only the zeroed Cyber L2 → Solana peer was read.</li>'
    '<li><strong>Downstream discovery:</strong> the 18 transactions from <code>0x16b6…</code> came from an indexed transfer query in an earlier pass. Every receipt was re-checked, and the nonce sequence plus exact balance reconciliation show the set is complete.</li></ul>')

method = (
    f'<p>Chain read {esc(read)} through public, keyless JSON-RPC endpoints: Solana <code>getTransaction</code> (finalized, raw instruction data); Ethereum receipts, transactions, block timestamps, '
    f'<code>eth_getLogs</code> and view calls (<code>decimals</code>, <code>balanceOf</code> at blocks {r_lock["block"] - 1} and {r_lock["block"]}, <code>totalSupply</code>, <code>denomination</code>, Safe <code>getThreshold</code>/<code>getOwners</code>); '
    f'Cyber L2 view calls (<code>endpoint</code>, <code>eid</code>, <code>outboundNonce</code>, <code>peers</code>). Ethereum latest block {V["eth_latest_block"]}; Cyber L2 latest block {V["cyber"]["latest_block"]}.</p>'
    '<p>LayerZero packets were decoded by locating the Ethereum GUID inside the Solana endpoint\'s CPI event data and checking every header field against the Ethereum endpoint event. '
    'The page is generated by <code>research/cyber-layerzero-bridge-followup/gen_page.py</code> from the cached <code>verify.json</code> (collector <code>verify.py</code>), and every number is asserted. '
    'All work is read-only: nothing is signed or sent, and no attack is reproduced.</p>'
    f'<p>Labels: <strong>Chain fact</strong> is read directly from chain data; <strong>Reported</strong> is attributed to a named source and not independently verified; <strong>Inference</strong> is our interpretation, with a confidence level. '
    'X posts are pointers to project statements. ETH and CYBER are not converted to USD here.</p>'
    f'<p>Provenance: the merged defensive summary (PR #48, commit <code>{BASE_COMMIT[:7]}</code>) is kept verbatim in each section, with follow-up material added after it. Downstream transaction leads came from an earlier draft investigation and were independently re-verified.</p>')

refs = "<ul>" + "".join(f'<li><a href="{esc(s["url"], quote=True)}">{esc(s["label"])}</a></li>' for s in INC["sources"]) + "</ul>"
rows = [("mint", "Solana LzReceive mint (inbound nonce %d)" % in_nonce, "Solana", S_MINT, "https://solscan.io/tx/" + S_MINT),
        ("send", "Solana burn and send (outbound nonce %d)" % out_nonce, "Solana", S_SEND, "https://solscan.io/tx/" + S_SEND),
        ("release", "Ethereum lockbox release", "Ethereum", H_LOCK, "https://etherscan.io/tx/" + H_LOCK),
        ("eth-flow", "ETH to 0xe0a6 (reported proceeds)", "Ethereum", H_PARK, "https://etherscan.io/tx/" + H_PARK),
        ("eth-flow", "ETH 0xe0a6 to 0x16b6", "Ethereum", H_MOVE, "https://etherscan.io/tx/" + H_MOVE)]
rows += [("treasury-offset", f"{amt(H(l['value']), dec)} CYBER into lockbox", "Ethereum", l["tx"], "https://etherscan.io/tx/" + l["tx"]) for l in big]
for h, v in sorted(ds.items(), key=lambda kv: kv[1]["nonce"]):
    den = V["pool_denomination"].get(v["to"])
    item = f"{amt(H(v['value']), 18)} ETH deposit to {amt(H(den), 18)} ETH pool" if den and den != "0x" else f"{amt(H(v['value']), 18)} ETH to EOA"
    rows.append(("downstream", item, "Ethereum", h, "https://etherscan.io/tx/" + h))
appendix = refs + f'<p>{len(rows)} hashes: <a class="download-link" download href="/investigations/{SLUG}-hashes.csv">Download CSV</a>.</p>'

sections = [("summary", "Summary", summary), ("timeline", "Timeline", timeline), ("impact", "Impact", impact),
            ("cause-and-response", "Cause and response", cause), ("onchain-evidence", "On-chain evidence", evidence),
            ("message-pairing", "Message pairing", pairing), ("treasury-offset", "Treasury offset transfers", treasury),
            ("downstream-eth", "Downstream ETH", downstream), ("defensive-lessons", "Defensive lessons", lessons),
            ("coverage-gaps", "Coverage gaps", gaps), ("method", "Method and provenance", method),
            ("references", "References and appendix", appendix)]
assert len(sections) == 12 and len({s[0] for s in sections}) == 12

head, rest = base.split('<article class="article">', 1)
tail = rest.split("</article>", 1)[1]
head = head.replace("      .fold-toolbar button:hover", "      .table-scroll { overflow-x: auto; max-width: 100%; }\n      .table-scroll table { min-width: 34rem; font-size: 0.88rem; }\n      .table-scroll td:first-child { white-space: nowrap; }\n      .article code { overflow-wrap: anywhere; }\n      .fold-toolbar button:hover", 1)
head = head.replace("defensive incident summary.", "investigation with chain-verified message pairing, timeline and downstream flows.", 1)
intro = base.split('<article class="article">', 1)[1].split('<div class="fold-toolbar">', 1)[0]
assert "This investigation was AI generated." in intro
art = '<article class="article">' + intro + f'<p>Chain read: {esc(read)}. Claims are labelled chain fact, reported or inference.</p>' + '<div class="fold-toolbar"><button type="button" data-fold="open">Expand all</button><button type="button" data-fold="collapse">Collapse all</button></div>'
for i, (sid, title, body) in enumerate(sections):
    art += f'<section class="article-section" id="{sid}"><details class="section-fold"{" open" if i == 0 else ""}><summary><h2>{title}</h2></summary>{body}</details></section>'
art += "</article>"
page = head + art + tail
for k in ("?", "undefined", "None", "nan"):
    assert f">{k}<" not in page
(ROOT / PAGE).write_text(page)
with (ROOT / f"public/investigations/{SLUG}-hashes.csv").open("w", newline="") as f:
    w = csv.writer(f, lineterminator="\n"); w.writerow(["category", "item", "chain", "signature_or_hash", "explorer_url"]); w.writerows(rows)
print("ok", len(sections), "sections,", len(rows), "csv rows; inbound nonce", in_nonce, "vs source", outbound_cyber, "; guid", guid)
