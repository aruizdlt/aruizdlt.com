// Project form. Without JS it posts and the server redirects or explains;
// with JS, errors appear beside each field and nothing typed is ever lost.
(function () {
    'use strict';

    var form = document.querySelector('[data-project]');
    if (!form || !window.fetch) return;

    var button = form.querySelector('[type="submit"]');
    var fail = form.querySelector('[data-fail]');
    var fallback = form.querySelector('[data-fallback]');
    var label = button.textContent;
    var required = Array.prototype.slice.call(form.querySelectorAll('[required]'));
    var sending = false;

    form.noValidate = true;

    // stricter than the browser, which accepts name@company; keep in step with worker/index.mjs
    var EMAIL = /^[^\s@<>,;:"()[\]\\.]+(\.[^\s@<>,;:"()[\]\\.]+)*@[^\s@<>,;:"()[\]\\.]+(\.[^\s@<>,;:"()[\]\\.]+)+$/;

    function check(input) {
        var message = '';
        if (!input.value.trim()) message = input.dataset.missing;
        else if (!input.validity.valid || (input.type === 'email' && !EMAIL.test(input.value.trim()))) message = input.dataset.invalid || input.validationMessage;
        return show(input, message);
    }

    function show(input, message) {
        var slot = document.getElementById(input.id + '-error');
        slot.textContent = message;
        slot.hidden = !message;
        if (message) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
        return !message;
    }

    // once a field is marked, clear it as soon as it is right
    required.forEach(function (input) {
        input.addEventListener('input', function () {
            if (input.hasAttribute('aria-invalid')) check(input);
        });
    });

    function setSending(on) {
        sending = on;
        button.setAttribute('aria-disabled', String(on));
        button.textContent = on ? form.dataset.sending : label;
    }

    // switching language carries the draft to the other page (this tab only)
    var DRAFT = 'aruizdlt:project';
    var typed = Array.prototype.slice.call(form.querySelectorAll('.field__input'));
    document.querySelectorAll('[data-switch]').forEach(function (link) {
        link.addEventListener('click', function () {
            var draft = {};
            typed.forEach(function (input) { draft[input.name] = input.value; });
            try { sessionStorage.setItem(DRAFT, JSON.stringify(draft)); } catch (_e) { /* ignore */ }
        });
    });
    try {
        var saved = JSON.parse(sessionStorage.getItem(DRAFT) || '{}');
        sessionStorage.removeItem(DRAFT);
        typed.forEach(function (input) { if (saved[input.name] && !input.value) input.value = saved[input.name]; });
    } catch (_e) { /* storage blocked: the form just starts empty */ }

    // coming back with the browser's back button must not leave it stuck
    window.addEventListener('pageshow', function () { setSending(false); });

    // the way out if the server fails: the same message, in their own mail app
    function mailto() {
        var lines = [];
        ['company', 'need', 'stack', 'when'].forEach(function (id) {
            var input = form.elements[id];
            var name = form.querySelector('label[for="' + id + '"]').firstChild.textContent.trim();
            if (input.value.trim()) lines.push(name + '\r\n' + input.value.trim().slice(0, 1200));
        });
        return 'mailto:mail@aruizdlt.com?subject=' + encodeURIComponent(document.querySelector('h1').textContent) +
            '&body=' + encodeURIComponent(lines.join('\r\n\r\n'));
    }

    form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (sending) return;
        fail.hidden = true;
        var wrong = required.filter(function (input) { return !check(input); });
        if (wrong.length) { wrong[0].focus(); return; }

        setSending(true);
        var abort = new AbortController();
        var timer = setTimeout(function () { abort.abort(); }, 20000);
        fetch(form.action, {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: new URLSearchParams(new FormData(form)),
            signal: abort.signal
        }).then(function (res) {
            if (!res.ok) throw new Error(String(res.status));
            return res.json();
        }).then(function (data) {
            if (!data.ok) throw new Error('not sent');
            window.location.assign(form.dataset.sent);
        }).catch(function (error) {
            setSending(false);
            // the server refused the data: only the email can fail there after passing here
            if (error.message === '400') {
                show(form.elements.email, form.elements.email.dataset.invalid);
                form.elements.email.focus();
                return;
            }
            fallback.href = mailto();
            fail.hidden = false;
        }).then(function () { clearTimeout(timer); });
    });
})();
