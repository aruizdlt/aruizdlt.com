#!/usr/bin/env bash
# Security review of the code. Needs: npm ci, and pip install -r ci/requirements.txt
set -uo pipefail
cd "$(dirname "$0")/.." || exit
source ci/check.sh

GITLEAKS_VERSION=8.30.1
GITLEAKS_SHA256=551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb

# shellcheck disable=SC2329 # called through check
gitleaks() {
    local dir=node_modules/.cache/gitleaks-$GITLEAKS_VERSION
    if [[ ! -x $dir/gitleaks ]]; then
        mkdir -p "$dir" || return
        curl -fsSL --retry 3 -o "$dir/gitleaks.tar.gz" \
            "https://github.com/gitleaks/gitleaks/releases/download/v$GITLEAKS_VERSION/gitleaks_${GITLEAKS_VERSION}_linux_x64.tar.gz" || return
        echo "$GITLEAKS_SHA256  $dir/gitleaks.tar.gz" | sha256sum --check --quiet || return
        tar -xzf "$dir/gitleaks.tar.gz" -C "$dir" gitleaks || return
    fi
    "$dir/gitleaks" "$@"
}

check 'Code (Semgrep)' semgrep scan --error --metrics=off --disable-version-check --quiet \
    --config p/security-audit --config p/javascript --config p/python --config p/github-actions
check 'Secrets in the whole history (Gitleaks)' gitleaks git --redact --no-banner .
check 'Workflows (zizmor)' zizmor --offline --no-progress .github
check 'npm packages (npm audit)' npm audit --audit-level=moderate
check 'Python packages of the CV (pip-audit)' pip-audit --progress-spinner=off -r cv/requirements.txt
# Only a warning: Semgrep pins its own dependencies, and none of this reaches the site.
advise 'Python packages of CI (pip-audit)' pip-audit --progress-spinner=off --require-hashes --disable-pip -r ci/requirements.txt
finish 'Security'
