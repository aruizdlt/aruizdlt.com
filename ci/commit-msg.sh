#!/usr/bin/env bash
# Conventional Commits check, shared by the git hook and CI.
#   ci/commit-msg.sh FILE            check one message (git's commit-msg hook)
#   ci/commit-msg.sh --range A..B    check every commit in a range
#   ci/commit-msg.sh --title TEXT    check a pull request title
set -euo pipefail

types='feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert'
pattern="^($types)(\([a-z0-9][a-z0-9._/-]*\))?!?: [^ ].*$"
bad=0

check() { # label, subject
    # GitHub adds the number when it squashes, and writes reverts itself
    set -- "$1" "$(sed -E 's/ \(#[0-9]+\)$//' <<<"$2")"
    if [[ $1 != 'PR title' && $2 =~ ^Revert\ \" ]]; then
        printf '✓ %s: %s\n' "$1" "$2"
        return
    fi
    if [[ ! $2 =~ $pattern ]]; then
        printf '✗ %s: %s\n' "$1" "$2"
        bad=1
    elif ((${#2} > 100)); then
        printf '✗ %s: %s characters, the limit is 100: %s\n' "$1" "${#2}" "$2"
        bad=1
    else
        printf '✓ %s: %s\n' "$1" "$2"
    fi
}

case "${1:-}" in
    --range)
        commits=$(git log --no-merges --reverse --format='%h %s' "$2")
        while read -r hash subject; do
            [[ -z $hash ]] || check "$hash" "$subject"
        done <<<"$commits"
        ;;
    --title) check 'PR title' "$2" ;;
    '') echo "usage: $0 FILE | --range A..B | --title TEXT" >&2; exit 2 ;;
    *)
        subject=$(grep -vm1 '^#' "$1" || true)
        # git writes these itself; fixups are squashed before merging
        [[ $subject =~ ^(Merge\ |fixup!\ |squash!\ |amend!\ ) ]] || check 'commit' "$subject"
        ;;
esac

if ((bad)); then
    printf '\nUse Conventional Commits: type(scope): description\nTypes: %s\nExample: feat(form): ask for the project budget\n' "${types//|/, }"
fi
exit "$bad"
