import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

const script = resolve('ci/comments.py');
const hook = resolve('.githooks/pre-commit');

function count(t, name, text) {
    const cwd = mkdtempSync(join(tmpdir(), 'comments-'));
    t.after(() => rmSync(cwd, { recursive: true }));
    writeFileSync(join(cwd, name), text);
    const { status, stdout, stderr } = spawnSync('python3', [script, name], { cwd, encoding: 'utf8' });
    const total = Number(stdout.match(/(\d+) comments in 1 files/)?.[1]);
    assert.equal(status, total ? 1 : 0, stdout + stderr);
    return total;
}

const refused = {
    'a.js': 'const a = 1; // one\n/* two\n   lines */\n',
    'a.mjs': '/** one */\nexport const a = 1;\n// two\n',
    'a.css': 'a { color: red; /* one */ }\n/* two */\n',
    'a.html': '<!-- one -->\n<script>\n// two\n</script>\n',
    'a.py': '"""one"""\na = 1  # two\n',
    'a.sh': '#!/usr/bin/env bash\n# one\necho a # two\n',
    'a.yml': 'a: 1 # one\nrun: |\n  echo a\n  # two\n',
    'a.jsonc': '{\n    // one\n    "a": 1 /* two */\n}\n',
    hook: '#!/usr/bin/env bash\n# one\necho a # two\n',
    'b.sh': '#!/usr/bin/env bash\n#! one\necho a `# two` b\n',
    'b.py': 'def f():\n    a = 1\n    "one"\n    return a\nf"two"\n',
    'b.html': '<p style="color: red /* one */" onclick="go() // two">a</p>\n',
    'b.yml': 'run: ""\n---\na: !tag\n  run: |\n    # one\n    echo a # two\n',
    'a.ts': 'const a: number = 1; // one\n/* two */\n',
    'a.cjs': '// one\n/* two */\n',
    'a.toml': '# one\na = "# no" # two\n',
    'a.in': '# one\na==1 # two\n',
    '.gitignore': '# one\na/\n# two\n',
    tool: '#!/usr/bin/env python3\n# one\na = 1  # two\n',
};
for (const [name, text] of Object.entries(refused)) {
    test(`refuses comments in ${name}`, (t) => assert.equal(count(t, name, text), 2));
}

const accepted = {
    'a.js': 'const a = "https://a.b"; const b = /\\/\\/x/; const c = `// a /* */`;\n',
    'a.css': 'a::before { content: "/* no */"; background: url(https://a.b/c); }\n',
    'a.html': '<!DOCTYPE html>\n<!-- cv:history -->\n<p>a # b // c</p>\n<!-- /cv:history -->\n',
    'a.py': '#!/usr/bin/env python3\na = "# no"\nb = a  # noqa: B023\n',
    'a.sh': '#!/usr/bin/env bash\n# shellcheck disable=SC2016\na="# no"; echo "$' + '{#a}" $# "$' + '{a#x}" a#b\n',
    'a.yml': 'a: "# no"\nb: x#y\nuses: a/b@c # v1.2.3\n',
    'b.yml': 'run: ""\n---\na: !tag\n  run: echo a#b\n',
    'b.html': '<p style="--i:1; background: url(https://a.b/c)" onclick="go(\'https://a.b\')">a</p>\n',
    'b.py': 'def f():\n    ...\nprint("a")\n',
    '.gitignore': 'a#b\n*.[oa]\n',
    tool: '#!/usr/bin/env -S python3 -I\na = 1\n',
};
for (const [name, text] of Object.entries(accepted)) {
    test(`accepts what is not a comment in ${name}`, (t) => assert.equal(count(t, name, text), 0));
}

test('refuses kinds of file it does not know', (t) => assert.equal(count(t, 'Dockerfile', 'FROM a\n'), 1));

test('the hook reads what is staged, not the working copy', (t) => {
    const cwd = mkdtempSync(join(tmpdir(), 'hook-'));
    t.after(() => rmSync(cwd, { recursive: true }));
    const run = (command, ...args) => spawnSync(command, args, { cwd, encoding: 'utf8' });
    run('git', 'init', '-q');
    mkdirSync(join(cwd, 'ci'));
    copyFileSync(script, join(cwd, 'ci/comments.py'));
    const stagedThenWorking = (staged, working) => {
        writeFileSync(join(cwd, 'a file.js'), staged);
        run('git', 'add', 'a file.js');
        writeFileSync(join(cwd, 'a file.js'), working);
        return run(hook);
    };
    const refusal = stagedThenWorking('a(); // one\n', 'a();\n');
    assert.equal(refusal.status, 1, refusal.stderr);
    assert.match(refusal.stdout, /a file\.js:1: \/\/ one/);
    const pass = stagedThenWorking('a();\n', 'a(); // one\n');
    assert.equal(pass.status, 0, pass.stdout + pass.stderr);
});
