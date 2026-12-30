import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import worker from '../worker/index.mjs';

const URL_ = 'https://aruizdlt.com/api/project';
const valid = { name: 'Ana Pérez', email: 'ana@example.com', need: 'Despliegues manuales', lang: 'es' };

function setup({ allowed = true, sendError } = {}) {
    const sent = [];
    return {
        sent,
        env: {
            MAIL_FROM: 'web@aruizdlt.com',
            MAIL_TO: 'inbox@example.com',
            LIMITER: { limit: async () => ({ success: allowed }) },
            EMAIL: { send: async (message) => { if (sendError) throw sendError; sent.push(message); } },
            ASSETS: { fetch: async () => new Response('404 page', { status: 404 }) },
        },
    };
}

function post(fields, headers = {}) {
    return new Request(URL_, { method: 'POST', headers: { Accept: 'application/json', ...headers }, body: new URLSearchParams(fields) });
}

test('emails a valid project, and replying answers the client', async () => {
    const { env, sent } = setup();
    const res = await worker.fetch(post({ ...valid, company: 'Acme' }, { Origin: 'https://aruizdlt.com' }), env);
    assert.equal(res.status, 200);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].to, 'inbox@example.com');
    assert.deepEqual(sent[0].replyTo, { email: 'ana@example.com', name: 'Ana Pérez' });
    assert.equal(sent[0].subject, 'Proyecto: Acme');
    assert.match(sent[0].text, /Despliegues manuales/);
});

test('without JavaScript it redirects to the page in the same language', async () => {
    const { env } = setup();
    const res = await worker.fetch(post(valid, { Accept: 'text/html' }), env);
    assert.equal(res.status, 303);
    assert.equal(res.headers.get('location'), '/es/proyecto/enviado/');
});

test('refuses incomplete, mistyped or oversized fields', async () => {
    for (const change of [{ name: ' ' }, { need: '' }, { email: 'foo@bar' }, { email: 'a..b@b.co' }, { name: 'a'.repeat(101) }]) {
        const { env, sent } = setup();
        const res = await worker.fetch(post({ ...valid, ...change }), env);
        assert.equal(res.status, 400, JSON.stringify(change));
        assert.equal(sent.length, 0);
    }
});

test('accepts the longest valid message and refuses a body over 64 KB', async () => {
    const { env, sent } = setup();
    assert.equal((await worker.fetch(post({ ...valid, need: '漢'.repeat(5000) }), env)).status, 200);
    assert.equal((await worker.fetch(post({ ...valid, need: 'a'.repeat(70_000) }), env)).status, 413);
    assert.equal(sent.length, 1);
});

test('refuses other sites, bots and floods without sending', async () => {
    const other = setup();
    assert.equal((await worker.fetch(post(valid, { Origin: 'https://evil.example' }), other.env)).status, 403);
    const bot = setup();
    assert.equal((await worker.fetch(post({ ...valid, extra: 'x' }), bot.env)).status, 200);
    const flood = setup({ allowed: false });
    assert.equal((await worker.fetch(post(valid), flood.env)).status, 429);
    assert.equal(other.sent.length + bot.sent.length + flood.sent.length, 0);
});

test('a line break in the name cannot add email headers', async () => {
    const { env, sent } = setup();
    await worker.fetch(post({ ...valid, name: 'Ana\r\nBcc: x@example.com' }), env);
    assert.doesNotMatch(sent[0].subject + sent[0].replyTo.name, /[\r\n]/);
});

test('says so when the email fails, and never logs the visitor', async (t) => {
    const log = t.mock.method(console, 'error', () => {});
    const { env } = setup({ sendError: Object.assign(new Error('ana@example.com'), { code: 'E_TEST' }) });
    assert.equal((await worker.fetch(post(valid), env)).status, 502);
    assert.deepEqual(log.mock.calls[0].arguments, ['project form not sent:', 'E_TEST']);
});

test('only POST /api/project is handled; the rest gets the 404 page', async () => {
    const { env } = setup();
    assert.equal((await worker.fetch(new Request(URL_), env)).status, 405);
    assert.equal((await worker.fetch(new Request('https://aruizdlt.com/api/nope'), env)).status, 404);
});

test('the page and the Worker use the same email rule', () => {
    const rule = (file) => readFileSync(file, 'utf8').match(/EMAIL = (\/.+\/);/)[1];
    assert.equal(rule('js/project.js'), rule('worker/index.mjs'));
});
