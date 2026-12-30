import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

const script = resolve('ci/release.sh');

// a throwaway repository: 'tag v1.2.3' tags, anything else is a commit message
function release(t, steps) {
    const cwd = mkdtempSync(join(tmpdir(), 'release-'));
    t.after(() => rmSync(cwd, { recursive: true }));
    const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd, stdio: 'pipe' });
    git('init', '-q');
    for (const step of steps) {
        if (step.startsWith('tag ')) git('tag', step.slice(4));
        else git('commit', '-q', '--allow-empty', '-m', step);
    }
    return execFileSync(script, ['--dry-run'], { cwd, encoding: 'utf8' });
}
const version = (t, steps) => release(t, steps).split('\n')[0];

test('starts at v1.0.0', (t) => {
    assert.equal(version(t, ['feat: a', 'fix: b']), 'v1.0.0');
});

test('the biggest change since the last release decides the version', (t) => {
    const from = ['chore: old', 'tag v1.4.2'];
    assert.equal(version(t, [...from, 'fix(form): a']), 'v1.4.3');
    assert.equal(version(t, [...from, 'fix: a', 'docs: b']), 'v1.4.3');
    assert.equal(version(t, [...from, 'feat: a', 'fix: b', 'ci: c']), 'v1.5.0');
    assert.equal(version(t, [...from, 'refactor!: a']), 'v2.0.0');
    assert.equal(version(t, [...from, 'feat(form): a', 'fix: b']), 'v1.5.0');
    assert.equal(version(t, [...from, 'feat!: a', 'feat: b']), 'v2.0.0');
    assert.equal(version(t, [...from, 'fix(api)!: a']), 'v2.0.0');
    assert.equal(version(t, [...from, 'fix: a\n\nBREAKING CHANGE: b']), 'v2.0.0');
    assert.equal(version(t, [...from, 'fix: explain what a BREAKING CHANGE: is']), 'v1.4.3');
});

test('other types do not release, and the next release lists them', (t) => {
    const from = ['feat: a', 'tag v1.0.0'];
    for (const type of ['docs(cv)', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert']) {
        assert.match(release(t, [...from, `${type}: b`]), /^Nothing to release/, type);
    }
    assert.match(release(t, [...from, 'docs: guide', 'fix: b']), /^v1\.0\.1\n.*## Other changes\n\n- guide/s);
});

test('compares versions as numbers', (t) => {
    assert.equal(version(t, ['fix: a', 'tag v1.9.0', 'fix: b', 'tag v1.10.0', 'fix: c']), 'v1.10.1');
});

test('does not release the same commit twice', (t) => {
    assert.match(release(t, ['feat: a', 'tag v1.0.0']), /^Nothing to release/);
});

test('the notes list only what is new, by kind', (t) => {
    const notes = release(t, ['feat: old', 'tag v1.0.0', 'feat: budget field (#7)', 'fix: typo']);
    assert.match(notes, /## New\n\n- budget field \(#7\) \([0-9a-f]{7}\)\n\n## Fixed\n\n- typo/);
    assert.doesNotMatch(notes, /old/);
});
