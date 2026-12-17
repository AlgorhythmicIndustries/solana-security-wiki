#!/usr/bin/env bash
#
# check_unaccessed_files.sh
#
# Recursively scan a directory tree and print every regular file whose
# last-modification timestamp (mtime, in seconds since epoch) is older than
# 6 months from "now".
#
# Usage:
#   ./check_unaccessed_files.sh [path]
#     path  optional starting directory; defaults to the current directory.

set -euo pipefail

# How many months back to look?
MONTHS=6

# Epoch seconds for "N months ago" from today.  GNU date supports -d "Y-m-d -m".
SIX_MONTHS_AGO=$(date -d "-${MONTHS} months" +%s 2>/dev/null) || true
# Fallback for environments where -d doesn't parse months (e.g. minimal GNU date)
if [ -z "$SIX_MONTHS_AGO" ]; then
  SIX_MONTHS_AGO=$(date -v-6m +%s)
fi

TARGET_DIR="${1:-.}"

# find -print0 splits fields on NUL.  We iterate each line, split on the
# single space that separates epoch seconds from the path, and use `stat`
# to read the integer epoch seconds for that file.
find "$TARGET_DIR" -type f -print0 | while IFS= read -r -d '' line; do
  # line is "epoch_seconds  absolute/path/to/file"
  ts_field=$(echo "$line" | cut -d' ' -f1)
  path=$(echo "$line" | cut -d' ' -f2-)

  # `stat -c '%Y'` returns integer seconds (no decimal).  On failure treat as -1.
  stat_ts=$(stat -c '%Y' "$path" 2>/dev/null) || stat_ts=-1

  if [ "$stat_ts" -lt "$SIX_MONTHS_AGO" ]; then
    printf '  %s  (mtime epoch: %d)\n' "$path" "$stat_ts"
  fi
done | sort
