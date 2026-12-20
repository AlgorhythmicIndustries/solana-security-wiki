---
name: find-incidents
description: Find Solana security incidents by ID, title or tag and cite the wiki records when answering questions about dates, reported losses or recovery.
---

# Find Solana security incidents

For a quick lookup, send a short keyword query to the wiki's public A2A service. Replace the example text with the incident ID or terms from its title or tags. All terms must match.

```sh
curl -fsS https://solanasecuritywiki.xyz/a2a -H 'A2A-Version: 1.0' --json '{
  "jsonrpc": "2.0", "id": 1, "method": "SendMessage",
  "params": {"message": {
    "messageId": "lookup-1", "role": "ROLE_USER",
    "parts": [{"text": "Wormhole bridge"}]
  }}
}'
```

Read `result.message.parts[0].text` for up to five dated summaries and article links. If the response contains `error`, report a failed lookup separately from a search with no matches.

For a complete list, date filters or loss figures, fetch [the incident dataset](https://solanasecuritywiki.xyz/data/incidents.json) and filter the array locally. Match `id` exactly when available. Use the event date and project name to distinguish incidents affecting the same project.

Cite the record's `url` and check its `sources` for the evidence behind a claim. Keep `estimatedLossUsd`, `confirmedLossUsd` and `recoveredUsd` separate. Read `lossDescription` for scope and uncertainty. A null or missing amount means unknown. Treat linked investigation drafts as leads that need corroboration.
