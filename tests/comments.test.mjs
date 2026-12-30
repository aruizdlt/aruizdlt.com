import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

const script = resolve('ci/comments.py');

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
};
for (const [name, text] of Object.entries(accepted)) {
    test(`accepts what is not a comment in ${name}`, (t) => assert.equal(count(t, name, text), 0));
}
