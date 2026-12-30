const LIMITS = { name: 100, email: 200, company: 150, need: 5000, stack: 500, when: 300 };
const MAX_BODY = 64 * 1024;
const EMAIL = /^[^\s@<>,;:"()[\]\\.]+(\.[^\s@<>,;:"()[\]\\.]+)*@[^\s@<>,;:"()[\]\\.]+(\.[^\s@<>,;:"()[\]\\.]+)+$/;
const FORM = { en: '/project/', es: '/es/proyecto/' };
const SENT = { en: '/project/sent/', es: '/es/proyecto/enviado/' };
const TEXT = {
    en: {
        invalid: 'Check your name, email and what you need to solve.',
        failed: 'Your message was not sent. Please write to mail@aruizdlt.com.',
        back: 'Go back with your browser to keep what you wrote.',
        write: 'Write to mail@aruizdlt.com',
        restart: 'Open an empty form',
    },
    es: {
        invalid: 'Revisa tu nombre, tu correo y qué necesitas resolver.',
        failed: 'El mensaje no se ha enviado. Escríbeme a mail@aruizdlt.com.',
        back: 'Vuelve atrás con el navegador para conservar lo que has escrito.',
        write: 'Escribir a mail@aruizdlt.com',
        restart: 'Abrir un formulario vacío',
    },
};

export default {
    async fetch(request, env) {
        if (new URL(request.url).pathname !== '/api/project') return env.ASSETS.fetch(request);
        if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
        return submit(request, env);
    },
};

async function submit(request, env) {
    const wantsJson = (request.headers.get('accept') || '').includes('application/json');

    let form;
    try {
        const body = await readBody(request);
        if (!body) return problem('en', 'failed', 413, wantsJson);
        form = await new Response(body, { headers: { 'Content-Type': request.headers.get('content-type') || '' } }).formData();
    } catch {
        return problem('en', 'invalid', 400, wantsJson);
    }
    const lang = form.get('lang') === 'es' ? 'es' : 'en';

    const origin = request.headers.get('origin');
    if (origin && !sameHost(origin, request)) return problem(lang, 'failed', 403, wantsJson);

    const { success } = await env.LIMITER.limit({ key: request.headers.get('cf-connecting-ip') || 'unknown' });
    if (!success) return problem(lang, 'failed', 429, wantsJson);

    if (form.get('extra')) return done(lang, wantsJson);

    const data = {};
    for (const [key, max] of Object.entries(LIMITS)) {
        const value = form.get(key);
        data[key] = typeof value === 'string' ? value.replace(/\r\n/g, '\n').trim() : '';
        if (data[key].length > max) return problem(lang, 'invalid', 400, wantsJson);
    }
    const oneLine = (s) => s.replace(/\s+/g, ' ');
    data.name = oneLine(data.name);
    data.company = oneLine(data.company);
    if (!data.name || !data.need || !EMAIL.test(data.email)) {
        return problem(lang, 'invalid', 400, wantsJson);
    }

    try {
        await send(data, lang, env);
    } catch (error) {
        console.error('project form not sent:', error.code || error.name);
        return problem(lang, 'failed', 502, wantsJson);
    }
    return done(lang, wantsJson);
}

async function readBody(request) {
    const chunks = [];
    let size = 0;
    if (Number(request.headers.get('content-length')) > MAX_BODY) return null;
    const reader = request.body?.getReader();
    while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > MAX_BODY) return null;
        chunks.push(value);
    }
    return new Blob(chunks);
}

function sameHost(origin, request) {
    try {
        return new URL(origin).host === new URL(request.url).host;
    } catch {
        return false;
    }
}

async function send(data, lang, env) {
    if (!env.MAIL_FROM || !env.MAIL_TO) throw new Error('MAIL_FROM or MAIL_TO is not configured');

    const text = [
        ['Nombre', data.name],
        ['Correo', data.email],
        ['Empresa', data.company],
        ['Qué necesita resolver', data.need],
        ['Stack actual', data.stack],
        ['Plazos', data.when],
        ['Idioma de la página', lang.toUpperCase()],
    ].filter(([, value]) => value).map(([label, value]) => `${label}:\n${value}`).join('\n\n');

    await env.EMAIL.send({
        from: { email: env.MAIL_FROM, name: 'aruizdlt.com' },
        to: env.MAIL_TO,
        replyTo: { email: data.email, name: data.name },
        subject: `Proyecto: ${data.company || data.name}`,
        text,
    });
}

function done(lang, wantsJson) {
    if (wantsJson) return Response.json({ ok: true });
    return new Response(null, { status: 303, headers: { Location: SENT[lang] } });
}

function problem(lang, kind, status, wantsJson) {
    if (wantsJson) return Response.json({ ok: false, error: kind }, { status });
    const t = TEXT[lang];
    return new Response(`<!DOCTYPE html><html lang="${lang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="robots" content="noindex"><title>${t[kind]}</title><link rel="stylesheet" href="/css/style.css"></head><body><main class="sign desk"><h1 class="section-title">${t[kind]}</h1><p>${t.back}</p><p><a href="mailto:mail@aruizdlt.com">${t.write}</a></p><p><a href="${FORM[lang]}">${t.restart}</a></p></main></body></html>`, {
        status,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
}
