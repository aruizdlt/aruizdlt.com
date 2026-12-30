import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

const script = resolve('ci/release.sh');

function release(t, steps) {
    const cwd = mkdtempSync(join(tmpdir(), 'release-'));
    t.after(() => rmSync(cwd, { recursive: true }));
    const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd, stdio: 'pipe' });
    git('init', '-q');
    for (const step of steps) {
        if (typeof step === 'function') git('commit', '-q', '--allow-empty', '-m', step((rev) => git('rev-parse', rev).toString().trim()));
        else if (step.startsWith('tag ')) git('tag', step.slice(4));
        else if (step.startsWith('switch ')) git('switch', '-q', ...step.split(' ').slice(1));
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

test('only the title marks a breaking change', (t) => {
    const from = ['chore: old', 'tag v1.4.2'];
    for (const body of ['BREAKING CHANGE: b', 'BREAKING CHANGE:\nb', '**BREAKING CHANGE:** b', '- BREAKING CHANGE: b', 'feat!: b']) {
        assert.equal(version(t, [...from, `fix: a\n\n${body}`]), 'v1.4.3', body);
        assert.match(release(t, [...from, `build: a\n\n${body}`]), /^Nothing to release/, body);
    }
});

test('ignores tags that are not a full version', (t) => {
    assert.equal(version(t, ['feat: a', 'tag v1.4.2', 'fix: b', 'tag v1.5.0-rc1', 'tag v9', 'tag v2.0.0.1', 'fix: c']), 'v1.4.3');
});

test('fails when the highest version is on another branch', (t) => {
    const steps = ['feat: a', 'tag v1.0.0', 'switch -c other', 'feat: b', 'tag v9.0.0', 'switch -', 'fix: c'];
    assert.throws(() => release(t, steps), (error) => error.status === 1 && /v9\.0\.0, is not in the history/.test(error.stderr));
});

test('an older commit than the last release does nothing', (t) => {
    const steps = ['feat: a', 'tag v1.0.0', 'fix: b', 'switch -c old', 'switch -', 'fix: c', 'tag v1.0.1', 'switch old'];
    assert.match(release(t, steps), /^Nothing to release: this commit is already in v1\.0\.1/);
});

const undo = (rev) => (sha) => `Revert "x"\n\nThis reverts commit ${sha(rev)}.`;

test('a change reverted before its release is left out', (t) => {
    const from = ['feat: old (#1)', 'tag v1.0.0'];
    assert.match(release(t, [...from, 'feat!: a', undo('HEAD')]), /^Nothing to release/);
    assert.match(release(t, [...from, 'feat: a (#7)', 'revert: a (#8)\n\nReverts aruizdlt/aruizdlt.com#7\r\n']), /^Nothing to release/);
    const notes = release(t, [...from, 'feat: budget (#7)', 'fix: b', 'revert: budget (#8)\n\nReverts aruizdlt/aruizdlt.com#7']);
    assert.match(notes, /^v1\.0\.1\n/);
    assert.doesNotMatch(notes, /budget/);
});

test('a reverted revert brings the change back', (t) => {
    assert.equal(version(t, ['feat: a', 'tag v1.0.0', 'feat: b', undo('HEAD'), undo('HEAD')]), 'v1.1.0');
});

test('reverting something already released only lists it', (t) => {
    const from = ['feat: old (#1)', 'tag v1.0.0'];
    const revert = 'revert: old (#2)\n\nReverts aruizdlt/aruizdlt.com#1';
    assert.match(release(t, [...from, revert]), /^Nothing to release/);
    assert.match(release(t, [...from, undo('HEAD')]), /^Nothing to release/);
    assert.match(release(t, [...from, revert, 'fix: b']), /^v1\.0\.1\n.*## Other changes\n\n- old \(#2\)/s);
});

test('only a revert can leave a change out', (t) => {
    assert.equal(version(t, ['fix: old', 'tag v1.0.0', 'feat: a (#7)', 'docs: b\n\nReverts aruizdlt/aruizdlt.com#7']), 'v1.1.0');
    assert.equal(version(t, ['fix: old', 'tag v1.0.0', 'feat: a (#7)', 'revert: b\n\nReverts part of #7']), 'v1.1.0');
});
