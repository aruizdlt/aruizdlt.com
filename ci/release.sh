#!/usr/bin/env bash
# Tag the current commit and publish a GitHub release, with the version worked
# out from the Conventional Commits since the last one:
#   any type with ! or BREAKING CHANGE  major    feat  minor    fix  patch
# Other types do not release; the next release lists them.
#
#   ci/release.sh            publish (needs GH_TOKEN with contents: write)
#   ci/release.sh --dry-run  only print the version and the notes
set -euo pipefail

last=$(git for-each-ref --count=1 --sort=-v:refname --format='%(refname:short)' 'refs/tags/v[0-9]*.[0-9]*.[0-9]*')
range=HEAD
if [[ -n $last ]]; then
    range=$last..HEAD
    if ! git merge-base --is-ancestor "$last" HEAD || [[ -z $(git rev-list "$range") ]]; then
        echo "Nothing to release: this commit is already in $last"
        exit 0
    fi
fi

bump=''
breaking='' features='' fixes='' others=''
while read -r hash; do
    subject=$(git show -s --format=%s "$hash")
    line="- ${subject#*: } (${hash:0:7})"$'\n'
    if [[ $subject =~ ^[a-z]+(\([^\)]*\))?!: ]] || git show -s --format=%b "$hash" | grep -E '^BREAKING[ -]CHANGE: ' >/dev/null; then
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
done < <(git rev-list --no-merges "$range")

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
