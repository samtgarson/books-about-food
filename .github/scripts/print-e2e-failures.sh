#!/usr/bin/env bash
# Usage: print-e2e-failures.sh <test-results-dir>
# Prints what was on the page when each test failed, plus its page and API
# requests. Only methods, statuses, timings and URL paths are printed, as
# headers and query strings can hold session tokens.
set -euo pipefail

for dir in "$1"/*/; do
  echo "::group::$(basename "$dir")"
  sed -n '/# Page snapshot/,/^# Test source/p' "$dir/error-context.md" 2>/dev/null | head -150 || true

  echo
  if [ -f "$dir/trace.zip" ]; then
    echo "# Requests"
    unzip -p "$dir/trace.zip" '*.network' | jq -r '
      .snapshot
      | select(.request.url | test("^https?://"))
      | select(.request.url | test("/_next/|\\.(png|jpe?g|svg|webp|ico|woff2?)(\\?|$)") | not)
      | [.request.method, .response.status, "\(.time | round)ms",
         (.request.url | sub("\\?.*_rsc=.*"; " (rsc)") | sub("\\?.*"; ""))]
      | @tsv' | tail -60 || true
    echo "# Page errors"
    unzip -p "$dir/trace.zip" '*.trace' | jq -r '
      select(.type == "event" and .method == "pageError")
      | .params.error.error.message // empty' | cut -c1-300 | head -20 || true
  fi
  echo "::endgroup::"
done
