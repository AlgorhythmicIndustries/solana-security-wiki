"""Read-only re-verification of CYBER bridge chain facts via public, keyless RPC endpoints.

Defensive documentation only: reads finalized transactions, receipts, logs and view
functions. It signs nothing and sends no transactions. Output: verify.json (raw cache).
Usage: python3 verify.py [hashes.txt]   (optional file of downstream ETH tx hashes to re-check)
"""
import json, sys, time, calendar, datetime, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
SOL = ["https://api.mainnet-beta.solana.com", "https://solana-rpc.publicnode.com"]
ETH = ["https://cloudflare-eth.com", "https://1rpc.io/eth"]
CYB = ["https://rpc.cyber.co", "https://cyber.alt.technology"]
UA = {"Content-Type": "application/json", "User-Agent": "Mozilla/5.0 ssw-verify"}

def rpc(urls, method, params):
    last = None
    for u in urls:
        for attempt in range(3):
            try:
                req = urllib.request.Request(u, data=json.dumps({"jsonrpc": "2.0", "id": 1, "method": method, "params": params}).encode(), headers=UA)
                r = json.loads(urllib.request.urlopen(req, timeout=40).read())
                if "error" in r or r.get("result") is None:
                    last = r.get("error", "null result"); break
                return {"endpoint": u, "result": r["result"]}
            except Exception as e:
                last = str(e); time.sleep(1 + attempt)
    raise RuntimeError(f"{method} failed: {last}")

def word(x): return x[2:].lower().rjust(64, "0") if x.startswith("0x") else x.rjust(64, "0")

S_MINT = "TzMKUZhibQNADjETHhe1QiNp4NPpgAkyHivrJu2CJuToK7gFZMB3nFe3UR9UjpMHGLdTKE8wig5C9M9BRBpsF1F"
S_SEND = "4nM8H6qwiEsPEGx2GE53Rd7qK7PovFhJTg4HgEZ8GmKeoVix8Uibd8VdKgss5extMvDT2B1K65ZYDMSrVMBkv6U2"
H_LOCK = "0x92a1b430c066cbfb636f67f5354b1720c47e6075523551d9f47bb03bcdc20737"
H_PARK = "0xfba2151e4018b46ecc51f85645c5fa18820dc412d16f87119431067a87fa7f65"
H_MOVE = "0x24fc3eb3fab81c61c32d3102e9dc5349a73c69f41e2aa4f4ae0469b7ed30697e"
TOKEN = "0x14778860e937f509e651192a90589de711fb88a9"
LOCKBOX = "0xcb07992de144bdee56fdb66fff2454b43243b052"
PARK = "0xe0a6bd0f2d391a3ee99a5a8550baa1b3347fe8b9"
NEXT = "0x16b639090c8b4ad56e88c56d2b737ba57ca0eb7b"
CYBER_OFT = "0x9a9d5a29206dde4f70825032df32333de5f63921"
SOL_OFT_STORE_HEX = "ecac0612397dda486f9ddd727e0daf7e8cc3343e0f26c3e2525719147fe369ae"
TRANSFER = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef"

out = {"read_time": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "sol": {}, "eth": {}}

# Solana: raw (json) and parsed transactions
for s in (S_MINT, S_SEND):
    raw = rpc(SOL, "getTransaction", [s, {"encoding": "json", "maxSupportedTransactionVersion": 0, "commitment": "finalized"}])
    out["sol"][s] = {"endpoint": raw["endpoint"], "tx": raw["result"]}
    time.sleep(1)

def eth_tx(h):
    rc = rpc(ETH, "eth_getTransactionReceipt", [h]); tx = rpc(ETH, "eth_getTransactionByHash", [h])
    blk = rpc(ETH, "eth_getBlockByNumber", [rc["result"]["blockNumber"], False])
    return {"endpoint": rc["endpoint"], "status": rc["result"]["status"], "block": int(rc["result"]["blockNumber"], 16),
            "timestamp": int(blk["result"]["timestamp"], 16), "from": tx["result"]["from"], "to": tx["result"]["to"],
            "value": tx["result"]["value"], "input4": tx["result"]["input"][:10], "nonce": int(tx["result"]["nonce"], 16),
            "gasUsed": rc["result"]["gasUsed"], "effectiveGasPrice": rc["result"].get("effectiveGasPrice"),
            "logs": [{"address": l["address"], "topics": l["topics"], "data": l["data"]} for l in rc["result"]["logs"]]}

for h in (H_LOCK, H_PARK, H_MOVE):
    out["eth"][h] = eth_tx(h)

call = lambda urls, to, data, blk="latest": rpc(urls, "eth_call", [{"to": to, "data": data}, blk])["result"]
lock_block = out["eth"][H_LOCK]["block"]
out["token"] = {"decimals": call(ETH, TOKEN, "0x313ce567"), "totalSupply_latest": call(ETH, TOKEN, "0x18160ddd"),
                "lockbox_balance_before": call(ETH, TOKEN, "0x70a08231" + word(LOCKBOX), hex(lock_block - 1)),
                "lockbox_balance_after": call(ETH, TOKEN, "0x70a08231" + word(LOCKBOX), hex(lock_block)),
                "lockbox_balance_latest": call(ETH, TOKEN, "0x70a08231" + word(LOCKBOX))}
out["eth_balances_latest"] = {a: rpc(ETH, "eth_getBalance", [a, "latest"])["result"] for a in (PARK, NEXT)}
out["eth_nonces_latest"] = {a: int(rpc(ETH, "eth_getTransactionCount", [a, "latest"])["result"], 16) for a in (PARK, NEXT)}
out["eth_latest_block"] = int(rpc(ETH, "eth_blockNumber", [])["result"], 16)

# Cyber L2: endpoint, eid and outbound nonce on the Cyber OFT -> Solana OFT path
ep = "0x" + call(CYB, CYBER_OFT, "0x5e280f11")[-40:]
out["cyber"] = {"oft": CYBER_OFT, "endpoint": ep, "eid": call(CYB, ep, "0x416ecebf"),
                "outboundNonce_to_30168_latest": call(CYB, ep, "0x9c6d7340" + word(CYBER_OFT) + word(hex(30168)) + SOL_OFT_STORE_HEX),
                "peer_30168_latest": call(CYB, CYBER_OFT, "0xbb0b6a53" + word(hex(30168))),
                "latest_block": int(rpc(CYB, "eth_blockNumber", [])["result"], 16)}

# 24 Nov 2026 UTC: CYBER Transfer logs into the lockbox (treasury "burn" dispute)
def ts(b): return int(rpc(ETH, "eth_getBlockByNumber", [hex(b), False])["result"]["timestamp"], 16)
def first_block_at(t, lo, hi):
    while lo < hi:
        m = (lo + hi) // 2
        lo, hi = (m + 1, hi) if ts(m) < t else (lo, m)
    return lo
b0 = first_block_at(calendar.timegm((2026, 11, 24, 0, 0, 0)), lock_block, out["eth_latest_block"])
b1 = first_block_at(calendar.timegm((2026, 11, 25, 0, 0, 0)), b0, out["eth_latest_block"])
logs = []
for s in range(b0, b1, 800):
    r = rpc(ETH, "eth_getLogs", [{"address": TOKEN, "fromBlock": hex(s), "toBlock": hex(min(s + 799, b1 - 1)), "topics": [TRANSFER, None, "0x" + word(LOCKBOX)]}])["result"]
    logs += [{"block": int(l["blockNumber"], 16), "tx": l["transactionHash"], "from": "0x" + l["topics"][1][-40:], "value": l["data"]} for l in r]
out["nov24_window"] = {"from_block": b0, "to_block_exclusive": b1, "inflows": logs}
senders = {l["from"] for l in logs if int(l["value"], 16) >= 10**5 * 10**18}
out["nov24_senders"] = {a: {"code_bytes": len(rpc(ETH, "eth_getCode", [a, "latest"])["result"]) // 2 - 1,
                            "getThreshold": call(ETH, a, "0xe75235b8"), "getOwners": call(ETH, a, "0xa0e67e2b")} for a in sorted(senders)}
for l in logs:
    if l["from"] in senders: out["eth"][l["tx"]] = eth_tx(l["tx"])

# Optional: downstream ETH transactions (discovery leads from an earlier indexed pass)
if len(sys.argv) > 1:
    out["downstream"] = {}
    for h in [x.strip() for x in Path(sys.argv[1]).read_text().split() if x.strip()]:
        out["downstream"][h] = eth_tx(h)
    pools = {d["to"] for d in out["downstream"].values() if d["to"]}
    out["pool_denomination"] = {}
    for p in sorted(pools):
        try: out["pool_denomination"][p] = call(ETH, p, "0x8bca6d16")
        except RuntimeError: out["pool_denomination"][p] = None
    out["dest_code_bytes"] = {p: len(rpc(ETH, "eth_getCode", [p, "latest"])["result"]) // 2 - 1 for p in sorted(pools)}

(HERE / "verify.json").write_text(json.dumps(out, indent=1))
print("ok", out["read_time"], "eth txs", len(out["eth"]), "downstream", len(out.get("downstream", {})))
