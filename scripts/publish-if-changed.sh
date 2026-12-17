#!/usr/bin/env bash
# If incidents.json changed, commit to a new dated branch, push, and open a PR
# (requires gh auth + git push). Run by run-local.sh in publish mode, inside the
# dedicated watcher worktree given by INCIDENT_WATCHER_REPO_ROOT.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORK="${INCIDENT_WATCHER_REPO_ROOT:-$ROOT}"
cd "$WORK"

# Refuse to commit in a main checkout: that is someone's working copy.
if [[ "$(git rev-parse --absolute-git-dir)" == "$(git rev-parse --path-format=absolute --git-common-dir)" ]]; then
  echo "Refusing to publish from the main checkout ($WORK). Use run-local.sh with INCIDENT_WATCHER_PUBLISH=1." >&2
  exit 1
fi

INCIDENTS="src/data/incidents.json"
# One branch per run: never force-pushes and never diverges from a PR branch
# someone else edited. Unmerged earlier PRs stay open for review on their own.
BRANCH="incident-watcher/$(date -u +%Y%m%d-%H%M)"

if git diff --quiet HEAD -- "$INCIDENTS"; then
  echo "No changes to $INCIDENTS — skipping publish."
  exit 0
fi

git switch --quiet -c "$BRANCH"
git add -- "$INCIDENTS"
git commit --quiet -m "chore: add new Solana security incident(s)"
git push --quiet -u origin "$BRANCH"

PR_BODY="$(cat <<'EOF'
Automated incident detection found new entries.

**Please review carefully before merging:**
- Verify the loss amount and date against primary sources
- Confirm the incident is actually Solana-related (not just mentioned alongside Solana)
- Check that sources are reachable and authoritative
- Ensure no duplicates with existing entries or other open incident-watcher PRs

See `scripts/output/run_report.txt` on the runner for triage decisions and source URLs.
EOF
)"

BASE_BRANCH="$(gh repo view --json defaultBranchRef -q .defaultBranchRef.name)"
gh pr create \
  --base "$BASE_BRANCH" \
  --head "$BRANCH" \
  --title "🚨 New Solana security incident(s) detected" \
  --body "$PR_BODY" \
  --label "automated" \
  --label "security-incident" \
  --label "needs-review" 2>/dev/null || \
gh pr create \
  --base "$BASE_BRANCH" \
  --head "$BRANCH" \
  --title "🚨 New Solana security incident(s) detected" \
  --body "$PR_BODY"
