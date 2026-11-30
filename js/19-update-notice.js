/* =====================================================================
   TartiliKu - Notifikasi Pembaruan Aplikasi
   Berkas : js/19-update-notice.js  (urutan muat ke-19)
   Tugas  : Saat aplikasi dibuka, cek berkas version.json di server. Kalau
            nomor versinya berbeda dari yang terakhir dipasang di perangkat,
            tampilkan kartu "Pembaruan Tersedia" berisi daftar yang baru.
            Tombol "Perbarui Sekarang" menyegarkan cache aplikasi lalu
            memuat ulang, jadi pasti masuk ke versi terbaru.
   Cara merilis pembaruan:
            1) Upload perubahan aplikasi seperti biasa.
            2) Ubah "version" (dan "notes") di version.json, upload juga.
            Selama nomor "version" tidak diubah, pengguna tidak diberi notifikasi.
   ===================================================================== */
(function () {
    'use strict';
    if (typeof document === 'undefined') return;

    var VERSION_URL = 'version.json';
    var APPLIED_KEY = 'tartili_app_version';     // versi yang sudah terpasang di perangkat ini
    var SNOOZE_KEY = 'tartili_update_snooze';    // "Nanti" berlaku selama aplikasi terbuka (sesi ini)
    var JUST_KEY = 'tartili_just_updated';

    var shown = false, checking = false, overlay = null;

    function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
    function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* abaikan */ } }
    function ssGet(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
    function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* abaikan */ } }
    function ssDel(k) { try { sessionStorage.removeItem(k); } catch (e) { /* abaikan */ } }

    function fetchRemote() {
        var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
        var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
        return fetch(VERSION_URL + '?t=' + Date.now(), { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
            .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error('http'); return r.json(); })
            .catch(function (e) { clearTimeout(timer); throw e; });
    }

    // Sedang membaca / mengirim rekaman? Jangan ganggu (hanya untuk pemicu di tengah pemakaian)
    function userBusy() {
        var read = document.getElementById('read-screen');
        var up = document.getElementById('uploadingOverlay');
        return (read && read.classList.contains('active')) || (up && up.style.display && up.style.display !== 'none');
    }
    function whenFree(cb) {
        var tries = 0;
        (function tick() {
            if (!userBusy() || ++tries > 400) { cb(); return; }
            setTimeout(tick, 3000);
        })();
    }

    /* ---------- Tampilan ---------- */
    var ICON_UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><polyline points="7 10 12 15 17 10"/><path d="M5 21h14"/></svg>';

    function closeNotice(snoozeId) {
        if (snoozeId) ssSet(SNOOZE_KEY, snoozeId);
        if (!overlay) return;
        var el = overlay; overlay = null; shown = false;
        el.classList.remove('open');
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300);
        document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape' && overlay && !overlay.classList.contains('busy')) closeNotice(overlay.getAttribute('data-id')); }

    function showNotice(info) {
        if (shown) return;
        shown = true;
        var id = info.version || 'generic';
        overlay = document.createElement('div');
        overlay.className = 'un-overlay';
        overlay.setAttribute('data-id', id);
        var card = document.createElement('div');
        card.className = 'un-card';
        card.setAttribute('role', 'dialog');
        card.setAttribute('aria-modal', 'true');
        card.setAttribute('aria-labelledby', 'unTitle');

        var ico = document.createElement('div'); ico.className = 'un-ico'; ico.innerHTML = ICON_UP;
        var h = document.createElement('h3'); h.id = 'unTitle'; h.textContent = 'Pembaruan Tersedia';
        var meta = document.createElement('div'); meta.className = 'un-meta';
        var bits = [];
        if (info.version) bits.push('Versi ' + info.version);
        if (info.date) bits.push(info.date);
        meta.textContent = bits.join(' · ');
        card.appendChild(ico); card.appendChild(h);
        if (bits.length) card.appendChild(meta);

        if (info.title) { var t = document.createElement('div'); t.className = 'un-sub'; t.textContent = info.title; card.appendChild(t); }

        var notes = (info.notes || []).slice(0, 7);
        if (notes.length) {
            var lab = document.createElement('div'); lab.className = 'un-lab'; lab.textContent = 'Yang baru';
            var ul = document.createElement('ul'); ul.className = 'un-list';
            notes.forEach(function (n) { var li = document.createElement('li'); li.textContent = n; ul.appendChild(li); });
            card.appendChild(lab); card.appendChild(ul);
        } else {
            var p = document.createElement('p'); p.className = 'un-plain';
            p.textContent = 'Ada perbaikan dan peningkatan terbaru untuk aplikasi ini.';
            card.appendChild(p);
        }

        var row = document.createElement('div'); row.className = 'un-actions';
        var later = document.createElement('button'); later.type = 'button'; later.className = 'un-btn ghost'; later.textContent = 'Nanti';
        var go = document.createElement('button'); go.type = 'button'; go.className = 'un-btn main'; go.textContent = 'Perbarui Sekarang';
        row.appendChild(later); row.appendChild(go); card.appendChild(row);
        overlay.appendChild(card);
        document.body.appendChild(overlay);

        later.onclick = function () { closeNotice(id); };
        go.onclick = function () { applyUpdate(info, go, later); };
        document.addEventListener('keydown', onKey);
        requestAnimationFrame(function () { if (overlay) overlay.classList.add('open'); });
        setTimeout(function () { try { go.focus({ preventScroll: true }); } catch (e) { /* abaikan */ } }, 350);
    }

    /* ---------- Terapkan pembaruan ---------- */
    function applyUpdate(info, goBtn, laterBtn) {
        if (!overlay) return;
        overlay.classList.add('busy');
        goBtn.disabled = true; laterBtn.disabled = true;
        goBtn.innerHTML = '<span class="un-spin" aria-hidden="true"></span>Memperbarui…';
        var done = false;
        function finish() {
            if (done) return; done = true;
            if (info.version) lsSet(APPLIED_KEY, info.version);
            ssDel(SNOOZE_KEY);
            ssSet(JUST_KEY, info.version || '1');
            location.reload();
        }
        var timer = setTimeout(finish, 15000);
        var sw = ('serviceWorker' in navigator) ? navigator.serviceWorker.controller : null;
        if (sw) {
            // Minta Service Worker mengambil ulang semua berkas aplikasi dari server, baru muat ulang
            var ch = new MessageChannel();
            ch.port1.onmessage = function () { clearTimeout(timer); finish(); };
            try { sw.postMessage({ type: 'REFRESH_SHELL' }, [ch.port2]); }
            catch (e) { clearTimeout(timer); finish(); }
        } else {
            clearTimeout(timer); finish();
        }
    }

    /* ---------- Pengecekan ---------- */
    // opts.force = true : dipanggil karena Service Worker mendeteksi berkas aplikasi berubah
    function check(opts) {
        opts = opts || {};
        if (shown || checking) return;
        checking = true;
        fetchRemote().then(function (info) {
            checking = false;
            if (!info || !info.version) { if (opts.force) maybeShow({}, opts); return; }
            var applied = lsGet(APPLIED_KEY);
            if (!applied) { lsSet(APPLIED_KEY, info.version); if (!opts.force) return; }   // pemakaian pertama: catat saja
            else if (applied === info.version) { if (opts.force) maybeShow({ version: info.version, date: info.date, title: '', notes: [] }, opts); return; }
            maybeShow(info, opts);
        }).catch(function () {
            checking = false;
            if (opts.force) maybeShow({}, opts);       // offline / gagal: tidak mengganggu pemakaian saat start
        });
    }
    function maybeShow(info, opts) {
        var id = info.version || 'generic';
        if (ssGet(SNOOZE_KEY) === id) return;            // pengguna sudah menekan "Nanti" di sesi ini
        if (opts.force) whenFree(function () { showNotice(info); });
        else showNotice(info);
    }

    // Tunggu splash selesai, lalu cek (saat aplikasi pertama dibuka)
    function startCheck() {
        var tries = 0;
        (function wait() {
            var splash = document.getElementById('splash-screen');
            if (!splash || ++tries > 50) { setTimeout(function () { check({}); }, 500); return; }
            setTimeout(wait, 300);
        })();
    }

    function init() {
        // Setelah memuat ulang karena pembaruan: beri kabar singkat
        var just = ssGet(JUST_KEY);
        if (just) {
            ssDel(JUST_KEY);
            setTimeout(function () {
                if (typeof window.showToast === 'function') window.showToast('Aplikasi sudah diperbarui' + (just !== '1' ? ' ke versi ' + just : ''));
            }, 1500);
        }
        if (navigator.onLine === false) return;
        if (document.readyState === 'complete') startCheck();
        else window.addEventListener('load', startCheck);
    }

    window.TartiliUpdate = { check: check };
    init();
})();
