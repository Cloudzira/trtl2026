/* =====================================================================
   TartiliKu - Popup Dropdown Bertema
   Berkas : js/21-custom-select.js  (dimuat paling akhir)
   Tugas  : Mengganti daftar pilihan bawaan browser (putih/hitam, tidak ikut tema)
            dengan popup yang mengikuti tema aplikasi, untuk SEMUA <select>.
   Cara   : <select> aslinya tetap dipakai (tampilan tertutup, nilai, onchange),
            hanya daftar yang terbuka diganti. Pilihan dibaca saat popup dibuka,
            jadi <select> yang isinya diisi lewat JavaScript otomatis ikut.
            Layar kecil / sentuh -> lembar dari bawah; layar lebar -> popup di bawah kotak.
            Kalau skrip ini gagal dimuat, dropdown bawaan browser tetap bekerja.
   ===================================================================== */
(function () {
    'use strict';
    if (typeof document === 'undefined') return;

    var TICK = '<svg class="cs-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
    var SEARCH_MIN = 40;           // pakai kotak cari kalau pilihannya sebanyak ini atau lebih
    var cur = null;                // popup yang sedang terbuka

    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function useSheet() { return window.innerWidth <= 600 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches); }

    function getTitle(sel) {
        var a = sel.getAttribute('aria-label');
        if (a) return a;
        var box = sel.closest('.shortcut-row, .mp-field, label');
        var sp = box && box.querySelector('span');
        if (sp && sp.textContent.trim()) return sp.textContent.trim();
        var prev = sel.previousElementSibling;
        if (prev && prev.tagName === 'SPAN' && prev.textContent.trim()) return prev.textContent.trim();
        return 'Pilih';
    }

    // Daftar item dari <option>/<optgroup>
    function collect(sel) {
        var items = [];
        Array.prototype.forEach.call(sel.children, function (ch) {
            if (ch.tagName === 'OPTGROUP') {
                items.push({ group: ch.label || '' });
                Array.prototype.forEach.call(ch.children, function (o) { if (o.tagName === 'OPTION') items.push(opt(o)); });
            } else if (ch.tagName === 'OPTION') items.push(opt(ch));
        });
        function opt(o) { return { index: o.index, label: o.textContent.trim(), sub: o.title || '', disabled: o.disabled, selected: o.selected }; }
        return items;
    }

    function close(refocus) {
        if (!cur) return;
        var c = cur; cur = null;
        document.removeEventListener('keydown', c.onKey, true);
        window.removeEventListener('resize', c.onResize);
        window.removeEventListener('scroll', c.onScroll, true);
        c.pop.classList.remove('cs-open');
        c.sel.setAttribute('aria-expanded', 'false');
        setTimeout(function () { if (c.back.parentNode) c.back.parentNode.removeChild(c.back); }, 160);
        if (refocus) { try { c.sel.focus({ preventScroll: true }); } catch (e) { /* abaikan */ } }
    }

    function choose(c, index) {
        var sel = c.sel;
        if (sel.selectedIndex !== index) {
            sel.selectedIndex = index;
            sel.dispatchEvent(new Event('input', { bubbles: true }));
            sel.dispatchEvent(new Event('change', { bubbles: true }));
        }
        close(true);
    }

    function open(sel) {
        if (sel.disabled) return;
        if (cur) { var same = cur.sel === sel; close(false); if (same) return; }
        var items = collect(sel);
        if (!items.length) return;
        var sheet = useSheet();
        var searchable = items.filter(function (i) { return !i.group; }).length >= SEARCH_MIN;

        var back = document.createElement('div');
        back.className = 'cs-backdrop' + (sheet ? ' cs-sheet-mode' : '');
        var pop = document.createElement('div');
        pop.className = 'cs-pop' + (sheet ? ' cs-sheet' : '');
        pop.setAttribute('role', 'dialog');
        pop.setAttribute('aria-label', getTitle(sel));
        var html = '';
        if (sheet || searchable) {
            html += '<div class="cs-head"><div class="cs-title">' + esc(getTitle(sel)) + '</div>' +
                    (sheet ? '<button type="button" class="cs-close" aria-label="Tutup">×</button>' : '') + '</div>';
        }
        if (searchable) html += '<div class="cs-search"><input type="search" placeholder="Cari…" autocomplete="off" spellcheck="false" aria-label="Cari pilihan"></div>';
        html += '<div class="cs-list" role="listbox" tabindex="-1"></div>';
        pop.innerHTML = html;
        back.appendChild(pop);
        document.body.appendChild(back);

        var list = pop.querySelector('.cs-list');
        var c = { sel: sel, back: back, pop: pop, list: list, hl: -1, q: '' };
        c.visible = [];

        function render() {
            var q = c.q.trim().toLowerCase();
            var out = '', n = 0;
            c.visible = [];
            items.forEach(function (it) {
                if ('group' in it) {
                    if (!q) out += '<div class="cs-group">' + esc(it.group) + '</div>';
                    return;
                }
                if (q && (it.label + ' ' + it.sub).toLowerCase().indexOf(q) === -1) return;
                c.visible.push(it);
                out += '<div class="cs-item' + (it.selected ? ' cs-sel' : '') + (it.disabled ? ' cs-dis' : '') + '" role="option" id="cs-o-' + n + '"' +
                       ' data-i="' + it.index + '" data-n="' + n + '" aria-selected="' + (it.selected ? 'true' : 'false') + '"' + (it.disabled ? ' aria-disabled="true"' : '') + '>' +
                       '<span>' + esc(it.label) + (it.sub ? '<small>' + esc(it.sub) + '</small>' : '') + '</span>' + TICK + '</div>';
                n++;
            });
            list.innerHTML = out || '<div class="cs-empty">Tidak ada yang cocok.</div>';
            var selN = c.visible.findIndex(function (i) { return i.selected; });
            setHl(selN >= 0 ? selN : firstEnabled(0, 1), true);
        }
        function firstEnabled(from, dir) {
            for (var i = from; i >= 0 && i < c.visible.length; i += dir) if (!c.visible[i].disabled) return i;
            return -1;
        }
        function setHl(n, center) {
            var prev = list.querySelector('.cs-hl'); if (prev) prev.classList.remove('cs-hl');
            c.hl = n;
            var el = n >= 0 ? list.querySelector('[data-n="' + n + '"]') : null;
            if (el) {
                el.classList.add('cs-hl');
                list.setAttribute('aria-activedescendant', el.id);
                if (center) list.scrollTop = Math.max(0, el.offsetTop - list.clientHeight / 2 + el.offsetHeight / 2);
                else el.scrollIntoView({ block: 'nearest' });
            }
        }
        function move(dir) {
            var i = c.hl;
            do { i += dir; } while (i >= 0 && i < c.visible.length && c.visible[i].disabled);
            if (i >= 0 && i < c.visible.length) setHl(i, false);
        }

        // Posisi (popup di bawah/atas kotak, atau lembar dari bawah)
        function place() {
            if (sheet) return;
            var r = sel.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, gap = 6, margin = 8;
            var w = Math.min(Math.max(r.width, 180), vw - margin * 2);
            var left = Math.min(Math.max(margin, r.left), vw - w - margin);
            var below = vh - r.bottom - gap - margin, above = r.top - gap - margin;
            var want = Math.min(pop.scrollHeight || 320, 340);
            var up = below < Math.min(want, 200) && above > below;
            var maxH = Math.max(120, Math.min(340, up ? above : below));
            pop.style.width = w + 'px'; pop.style.left = left + 'px'; pop.style.maxHeight = maxH + 'px';
            if (up) { pop.style.top = 'auto'; pop.style.bottom = (vh - r.top + gap) + 'px'; pop.classList.add('cs-up'); }
            else { pop.style.bottom = 'auto'; pop.style.top = (r.bottom + gap) + 'px'; }
        }

        c.onKey = function (e) {
            var inSearch = e.target && e.target.closest && e.target.closest('.cs-search');
            if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(true); return; }
            if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
            else if (e.key === 'Home' && !inSearch) { e.preventDefault(); setHl(firstEnabled(0, 1), false); }
            else if (e.key === 'End' && !inSearch) { e.preventDefault(); setHl(firstEnabled(c.visible.length - 1, -1), false); }
            else if (e.key === 'Enter' || (e.key === ' ' && !inSearch)) {
                e.preventDefault();
                if (c.hl >= 0 && !c.visible[c.hl].disabled) choose(c, c.visible[c.hl].index);
            } else if (e.key === 'Tab') { close(false); return; }
            else if (!searchable && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                // ketik huruf/angka untuk melompat ke pilihan
                c.type = (c.type || '') + e.key.toLowerCase();
                clearTimeout(c.typeT); c.typeT = setTimeout(function () { c.type = ''; }, 700);
                var hit = c.visible.findIndex(function (i) { return !i.disabled && i.label.toLowerCase().indexOf(c.type) === 0; });
                if (hit >= 0) setHl(hit, false);
                return;
            } else return;
            e.stopPropagation();
        };
        c.onResize = function () { close(false); };
        c.onScroll = function (e) { if (!pop.contains(e.target)) close(false); };
        cur = c;
        sel.setAttribute('aria-expanded', 'true');

        // Interaksi
        list.addEventListener('click', function (e) {
            var el = e.target.closest('.cs-item'); if (!el || el.classList.contains('cs-dis')) return;
            choose(c, parseInt(el.getAttribute('data-i'), 10));
        });
        list.addEventListener('mousemove', function (e) {
            var el = e.target.closest('.cs-item'); if (!el || el.classList.contains('cs-dis')) return;
            var n = parseInt(el.getAttribute('data-n'), 10); if (n !== c.hl) setHl(n, false);
        });
        back.addEventListener('mousedown', function (e) { if (e.target === back) { e.preventDefault(); close(false); } });
        back.addEventListener('touchend', function (e) { if (e.target === back) { e.preventDefault(); close(false); } });
        var xb = pop.querySelector('.cs-close'); if (xb) xb.addEventListener('click', function () { close(true); });
        var si = pop.querySelector('.cs-search input');
        if (si) si.addEventListener('input', function () { c.q = si.value; render(); });

        render();
        place();
        document.addEventListener('keydown', c.onKey, true);
        window.addEventListener('resize', c.onResize);
        window.addEventListener('scroll', c.onScroll, true);
        requestAnimationFrame(function () {
            pop.classList.add('cs-open');
            if (si && !sheet) { try { si.focus({ preventScroll: true }); } catch (e) { /* abaikan */ } }
            else { try { list.focus({ preventScroll: true }); } catch (e) { /* abaikan */ } }
            setHl(c.hl, true);
        });
    }

    // ---- Menangkap <select> mana pun (termasuk yang dibuat belakangan) ----
    var touch = null;
    function isSel(t) { return t && t.tagName === 'SELECT' && !t.multiple && !t.hasAttribute('data-native'); }

    document.addEventListener('mousedown', function (e) {
        if (!isSel(e.target) || e.button !== 0) return;
        e.preventDefault();                    // cegah daftar bawaan browser
        e.target.focus({ preventScroll: true });
        open(e.target);
    }, true);
    document.addEventListener('touchstart', function (e) {
        if (!isSel(e.target)) return;
        var t = e.touches[0]; touch = { el: e.target, x: t.clientX, y: t.clientY, moved: false };
    }, { passive: true, capture: true });
    document.addEventListener('touchmove', function (e) {
        if (!touch) return; var t = e.touches[0];
        if (Math.abs(t.clientX - touch.x) > 10 || Math.abs(t.clientY - touch.y) > 10) touch.moved = true;
    }, { passive: true, capture: true });
    document.addEventListener('touchend', function (e) {
        if (!touch) return;
        var tc = touch; touch = null;
        if (tc.moved || !isSel(tc.el)) return;
        if (e.cancelable) e.preventDefault();  // cegah klik susulan yang membuka daftar bawaan
        open(tc.el);
    }, { passive: false, capture: true });
    document.addEventListener('click', function (e) {
        if (isSel(e.target)) e.preventDefault();
    }, true);
    document.addEventListener('keydown', function (e) {
        if (cur || !isSel(e.target)) return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp' || (e.altKey && e.key === 'ArrowDown')) {
            e.preventDefault(); open(e.target);
        }
    }, true);

    // Penanda aksesibilitas untuk semua <select> (juga yang muncul belakangan)
    function mark(root) {
        (root.querySelectorAll ? root.querySelectorAll('select') : []).forEach(function (s) {
            if (!s.hasAttribute('aria-haspopup')) { s.setAttribute('aria-haspopup', 'listbox'); s.setAttribute('aria-expanded', 'false'); }
        });
    }
    mark(document);
    new MutationObserver(function (muts) {
        muts.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.tagName === 'SELECT') mark({ querySelectorAll: function () { return [n]; } }); else mark(n); } }); });
    }).observe(document.documentElement, { childList: true, subtree: true });

    window.TartiliSelect = { open: open, close: close };
})();
