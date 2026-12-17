#!/usr/bin/env bash
# Run the incident watcher from a repo-local venv. Used by cron/systemd or by hand.
#
# INCIDENT_WATCHER_PUBLISH=0 (default): updates src/data/incidents.json in this
#   checkout for manual review. Nothing is committed or pushed.
# INCIDENT_WATCHER_PUBLISH=1: runs against a dedicated git worktree reset to
#   origin/master (never your working checkout), then publish-if-changed.sh
#   commits any additions to a new dated branch and opens a PR.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

VENV="$ROOT/scripts/.venv"
if [[ ! -d "$VENV" ]]; then
  python3 -m venv "$VENV"
  "$VENV/bin/pip" install --upgrade pip
  "$VENV/bin/pip" install -r "$ROOT/scripts/requirements.txt"
fi

if [[ -f "$ROOT/scripts/.env" ]]; then
  set -a
  # shellcheck source=/dev/null
  source "$ROOT/scripts/.env"
  set +a
else
  echo "Missing $ROOT/scripts/.env — copy scripts/.env.example and add API keys." >&2
  exit 1
fi

if [[ "${INCIDENT_WATCHER_PUBLISH:-0}" != "1" ]]; then
  "$VENV/bin/python" "$ROOT/scripts/watch.py"
  exit 0
fi

# Publish mode: work in a throwaway worktree based on the latest origin/master so
# new entries are compared against what is actually live, and the user's own
# checkout (branch, uncommitted work) is never touched.
BASE="${INCIDENT_WATCHER_BASE:-origin/master}"
WT="${INCIDENT_WATCHER_WORKTREE:-${XDG_CACHE_HOME:-$HOME/.cache}/incident-watcher/worktree}"

git fetch --quiet origin
git worktree prune
if [[ -e "$WT/.git" ]]; then
  git -C "$WT" checkout --quiet --force --detach "$BASE"
  git -C "$WT" clean --quiet -fd
else
  mkdir -p "$(dirname "$WT")"
  git worktree add --quiet --force --detach "$WT" "$BASE"
fi
echo "Watcher worktree: $WT at $(git -C "$WT" rev-parse --short HEAD) ($BASE)"

INCIDENT_WATCHER_REPO_ROOT="$WT" "$VENV/bin/python" "$ROOT/scripts/watch.py"
INCIDENT_WATCHER_REPO_ROOT="$WT" "$ROOT/scripts/publish-if-changed.sh"
