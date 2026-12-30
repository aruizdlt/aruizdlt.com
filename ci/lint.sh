#!/usr/bin/env bash
# Linters. Needs: npm ci, and pip install -r ci/requirements.txt -r cv/requirements.txt
set -uo pipefail
cd "$(dirname "$0")/.." || exit
source ci/check.sh

mapfile -t pages < <(git ls-files '*.html')

# shellcheck disable=SC2329 # called through check
history_current() {
    python3 cv/build.py --no-pdf && git diff --exit-code -- index.html es/index.html
}

check 'JavaScript, CSS and JSON (Biome)' npx biome lint --error-on-warnings
check 'HTML (html-validate)' npx html-validate "${pages[@]}"
check 'Python (Ruff)' ruff check --output-format=concise .
check 'Shell (ShellCheck)' shellcheck -x ci/*.sh .githooks/*
check 'Workflows (actionlint)' actionlint
# On main the deploy regenerates the pages, so there it cannot be out of date.
if [[ ${GITHUB_EVENT_NAME:-local} != push ]]; then
    check 'History in the pages matches cv/cv.yaml' history_current
fi
finish 'Linters'
