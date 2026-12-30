#!/usr/bin/env bash
set -uo pipefail
base=$1
site=$(realpath "$2")
cd "$(dirname "$0")/.." || exit
source ci/check.sh

# shellcheck disable=SC2329
same() {
    local try
    for try in {1..12}; do
        curl -fsS -m 10 "$base$1" | cmp - "$site/$2" && return
        echo "try $try: not the new version yet"
        sleep 5
    done
    return 1
}
# shellcheck disable=SC2329
status() {
    local got
    got=$(curl -sS -m 10 -o /dev/null -w '%{http_code}' "${@:2}")
    echo "expected $1, got $got"
    [[ $got == "$1" ]]
}

check 'Home, English' same / index.html
check 'Home, Spanish' same /es/ es/index.html
check 'Form, English' same /project/ project/index.html
check 'Form, Spanish' same /es/proyecto/ es/proyecto/index.html
check 'Styles' same /css/style.css css/style.css
check 'Script, menu and motion' same /js/main.js js/main.js
check 'Script, form' same /js/project.js js/project.js
check 'CV, English' same /cv/en.pdf cv/en.pdf
check 'CV, Spanish' same /cv/es.pdf cv/es.pdf
check 'Missing pages answer 404' status 404 "$base/this-page-does-not-exist"
check 'The form refuses an empty message' status 400 -H 'Accept: application/json' -d 'name=' "$base/api/project"
finish "Live site: $base"
