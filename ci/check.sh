# shellcheck shell=bash
# Sourced by the other scripts. `check NAME COMMAND...` runs a check and keeps
# going if it fails, so one run shows every problem. `finish TITLE` prints the
# result, adds it to the report on the GitHub Actions run page, and exits.
rows=''
details=''
failed=0

# like check, but a failure is only a warning
advise() {
    fail_icon='⚠️' check "$@"
}

check() {
    local name=$1 log status=0 start=$SECONDS
    shift
    log=$(mktemp)
    printf '\n── %s\n' "$name"
    "$@" >"$log" 2>&1 || status=$?
    cat "$log"
    if ((status == 0)); then
        rows+="| ✅ | $name | $((SECONDS - start)) s |"$'\n'
    else
        [[ -n ${fail_icon:-} ]] || failed=1
        rows+="| ${fail_icon:-❌} | $name | $((SECONDS - start)) s |"$'\n'
        details+=$'\n'"<details open><summary><b>$name</b></summary>"$'\n\n``````text\n'
        details+=$(sed 's/\x1b\[[0-9;]*[A-Za-z]//g' "$log" | tail -n 80 | cut -c1-400)
        details+=$'\n``````\n\n</details>\n'
    fi
    rm -f "$log"
}

finish() {
    local report
    report="## $1"$'\n\n| | Check | Time |\n|---|---|---|\n'"$rows$details"
    if [[ -n ${GITHUB_STEP_SUMMARY:-} ]]; then
        printf '%s\n' "$report" >>"$GITHUB_STEP_SUMMARY"
    fi
    printf '\n%s' "$rows"
    exit "$failed"
}
