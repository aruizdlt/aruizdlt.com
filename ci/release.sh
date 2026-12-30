#!/usr/bin/env bash
set -euo pipefail

last=$(git tag --list --sort=-v:refname | grep -xE 'v[0-9]+\.[0-9]+\.[0-9]+' || true)
last=${last%%$'\n'*}
range=HEAD
if [[ -n $last ]]; then
    range=$last..HEAD
    if git merge-base --is-ancestor HEAD "$last"; then
        echo "Nothing to release: this commit is already in $last"
        exit 0
    fi
    if ! git merge-base --is-ancestor "$last" HEAD; then
        echo "Cannot release: the highest version, $last, is not in the history of this commit. Delete that tag if it is a mistake." >&2
        exit 1
    fi
fi

declare -A undone=()
undo() {
    local what target
    what=$(git show -s --format=%b "$1" | tr -d '\r' |
        sed -nE 's/^This reverts commit ([0-9a-f]{40})\.?$/\1/p; s/^Reverts ([^ ]*)#([0-9]+)$/#\2/p')
    while read -r target; do
        if [[ $target == '#'* ]]; then
            target=$(git log --format='%H %s' "$range" | sed -nE "s/^([0-9a-f]+) .*\($target\)\$/\1/p")
            target=${target%%$'\n'*}
        elif [[ -n $target ]]; then
            target=$(git rev-list "$range" | grep -xF "$target" || true)
        fi
        [[ -n $target ]] || return 1
        targets+=("$target")
    done <<<"$what"
}

bump=''
breaking='' features='' fixes='' others=''
while read -r hash; do
    [[ -z ${undone[$hash]:-} ]] || continue
    subject=$(git show -s --format=%s "$hash")
    if [[ $subject =~ ^(revert(\(|!?:)|Revert\ \") ]]; then
        targets=()
        if undo "$hash"; then
            for target in "${targets[@]}"; do undone[$target]=1; done
            continue
        fi
    fi
    line="- ${subject#*: } (${hash:0:7})"$'\n'
    if [[ $subject =~ ^[a-z]+(\([^\)]*\))?!: ]]; then
        bump=major
        breaking+=$line
    elif [[ $subject =~ ^feat(\(|:) ]]; then
        [[ $bump == major ]] || bump=minor
        features+=$line
    elif [[ $subject =~ ^fix(\(|:) ]]; then
        [[ -n $bump ]] || bump='patch'
        fixes+=$line
    else
        others+=$line
    fi
done < <(git rev-list --topo-order --no-merges "$range")

if [[ -z $bump ]]; then
    echo "Nothing to release: no feat, fix or breaking change since ${last:-the start}"
    exit 0
fi

if [[ -z $last ]]; then
    version=v1.0.0
else
    IFS=. read -r major minor patch <<<"${last#v}"
    case $bump in
        major) version=v$((major + 1)).0.0 ;;
        minor) version=v$major.$((minor + 1)).0 ;;
        patch) version=v$major.$minor.$((patch + 1)) ;;
    esac
fi

notes=''
section() { [[ -z $2 ]] || notes+="## $1"$'\n\n'"$2"$'\n'; }
section 'Breaking changes' "$breaking"
section 'New' "$features"
section 'Fixed' "$fixes"
section 'Other changes' "$others"
if [[ -n $last && -n ${GITHUB_REPOSITORY:-} ]]; then
    notes+="[All changes](https://github.com/$GITHUB_REPOSITORY/compare/$last...$version)"$'\n'
fi

printf '%s\n\n%s' "$version" "$notes"
[[ ${1:-} != --dry-run ]] || exit 0

gh release create "$version" --target "$(git rev-parse HEAD)" --title "$version" --notes-file - <<<"$notes"
if [[ -n ${GITHUB_STEP_SUMMARY:-} ]]; then
    printf '# Released %s\n\n%s\n' "$version" "$notes" >>"$GITHUB_STEP_SUMMARY"
fi
