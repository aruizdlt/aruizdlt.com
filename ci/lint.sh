#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")/.." || exit
source ci/check.sh

mapfile -t pages < <(git ls-files '*.html')

# shellcheck disable=SC2329
history_current() {
    python3 cv/build.py --no-pdf && git diff --exit-code -- index.html es/index.html
}

check 'JavaScript, CSS and JSON (Biome)' npx biome lint --error-on-warnings
check 'HTML (html-validate)' npx html-validate "${pages[@]:?no pages found}"
check 'Python (Ruff)' ruff check --output-format=concise .
check 'No comments in the code' python3 ci/comments.py
check 'Shell (ShellCheck)' shellcheck -x ci/*.sh .githooks/*
check 'Workflows (actionlint)' actionlint
advise 'History in the pages matches cv/cv.yaml' history_current
finish 'Linters'
