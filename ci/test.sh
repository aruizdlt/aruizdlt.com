#!/usr/bin/env bash
# Worker tests, links between pages, and a deploy rehearsal. Needs _site.
set -uo pipefail
cd "$(dirname "$0")/.." || exit
source ci/check.sh

tests=(tests/*.test.mjs)
[[ -e ${tests[0]} ]] || { echo 'no tests found' >&2; exit 1; }

check 'Project form (node --test)' node --test "${tests[@]}"
check 'Internal links' python3 ci/links.py _site
check 'Deploy rehearsal (wrangler --dry-run)' npx wrangler deploy --dry-run
finish 'Tests'
