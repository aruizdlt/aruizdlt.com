// Station board behaviour. The page is complete without this file;
// it adds the Málaga clock, the split-flap updates, copy-email and the
// language switch that keeps your place.
(function () {
    'use strict';

    var board = document.querySelector('[data-board]');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var FLIP_KEY = 'aruizdlt:flip';

    // ---- Málaga clock: useful to a recruiter in another time zone ----
    var clock = document.querySelector('[data-clock]');
    var clockTime = document.querySelector('[data-clock-time]');
    if (clock && clockTime && window.Intl) {
        var lang = document.documentElement.lang || 'en';
        var fmt = new Intl.DateTimeFormat(lang, {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: 'Europe/Madrid'
        });
        var tick = function () {
            var now = new Date();
            clockTime.textContent = fmt.format(now);
            clockTime.setAttribute('datetime', now.toISOString());
        };
        tick();
        clock.hidden = false;
        setInterval(tick, 15000);
    }

    // ---- copy email: mailto fails silently without a mail app ----
    // Each [data-copy] button copies its address; the shared status announces it.
    var copyStatus = document.querySelector('[data-copy-status]');
    if (navigator.clipboard && window.isSecureContext) {
        document.querySelectorAll('[data-copy]').forEach(function (btn) {
            var label = btn.textContent;
            var timer;
            var source = btn.parentNode.querySelector('[data-copy-source]');
            btn.hidden = false;
            btn.addEventListener('click', function () {
                navigator.clipboard.writeText(btn.dataset.copy).then(function () {
                    btn.textContent = btn.dataset.copied;
                    btn.dataset.state = 'done';
                    if (copyStatus) {
                        copyStatus.textContent = '';
                        setTimeout(function () { copyStatus.textContent = copyStatus.dataset.message; }, 50);
                    }
                    clearTimeout(timer);
                    timer = setTimeout(function () {
                        btn.textContent = label;
                        delete btn.dataset.state;
                    }, 2500);
                }, function () {
                    // clipboard denied: select the address so Ctrl/Cmd+C copies it
                    if (!source || !window.getSelection) return;
                    var range = document.createRange();
                    range.selectNodeContents(source);
                    var sel = window.getSelection();
                    sel.removeAllRanges();
                    sel.addRange(range);
                });
            });
        });
    }

    // ---- language switch keeps the reader's place ----
    // Both pages share section ids; carry the section in view to the other page.
    var headings = Array.prototype.slice.call(document.querySelectorAll('main h2[id], main h3[id]'));
    document.querySelectorAll('[data-switch]').forEach(function (link) {
        var base = link.getAttribute('href').split('#')[0];
        link.addEventListener('click', function (ev) {
            if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
            var here = null;
            if (window.scrollY > 200) {
                headings.forEach(function (h) {
                    if (h.getBoundingClientRect().top <= window.innerHeight * 0.35) here = h.id;
                });
            }
            link.setAttribute('href', here ? base + '#' + here : base);
            if (!reduceMotion) {
                try { sessionStorage.setItem(FLIP_KEY, '1'); } catch (_e) { /* ignore */ }
            }
        });
    });

    if (!board) return;

    // ---- split each result into individual flaps ----
    var flapGroups = Array.prototype.slice.call(board.querySelectorAll('[data-flaps]'));
    flapGroups.forEach(function (group) {
        var text = group.textContent.trim();
        group.textContent = '';
        Array.prototype.forEach.call(text, function (ch) {
            var cell = document.createElement('span');
            cell.className = 'flap-cell';
            cell.textContent = ch;
            cell.dataset.final = ch;
            group.appendChild(cell);
        });
        group.classList.add('is-split');
    });

    if (reduceMotion) return;

    // ---- the one authored moment: the board settles its results ----
    // Like a real split-flap: each cell steps forward through its character
    // set in order (digits from 0, letters from A) and stops on its value.
    var SETS = ['0123456789', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
    function settle(cell, delay) {
        var final = cell.dataset.final;
        var upper = final.toUpperCase();
        var set = SETS.filter(function (s) { return s.indexOf(upper) !== -1; })[0];
        if (!set) return; // symbols stay put
        var target = set.indexOf(upper);
        var n = 0;
        cell.textContent = set[0];
        if (target === 0) { cell.textContent = final; return; }
        var step = set.length > 10 ? 22 : 45;
        setTimeout(function () {
            var timer = setInterval(function () {
                n += 1;
                cell.textContent = n >= target ? final : set[n];
                cell.classList.remove('is-ticking');
                void cell.offsetWidth;
                cell.classList.add('is-ticking');
                if (n >= target) clearInterval(timer);
            }, step);
        }, delay);
    }

    flapGroups.forEach(function (group, gi) {
        Array.prototype.forEach.call(group.children, function (cell, ci) {
            settle(cell, gi * 90 + ci * 30);
        });
    });

    // ---- language switch: the destination board flips its rows in ----
    var arrivedBySwitch = false;
    try {
        arrivedBySwitch = sessionStorage.getItem(FLIP_KEY) === '1';
        sessionStorage.removeItem(FLIP_KEY);
    } catch (_e) { /* storage blocked: no flip, page still correct */ }

    if (arrivedBySwitch) {
        var root = document.documentElement;
        root.classList.add('is-flipping');
        // longest delay: row 5 x 70ms + column 3 x 40ms = 470ms, plus 520ms of flip
        setTimeout(function () { root.classList.remove('is-flipping'); }, 1050);
    }
})();
