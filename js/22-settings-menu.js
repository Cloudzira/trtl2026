/* =====================================================================
   TartiliKu - Menu Pengaturan & Konfirmasi Keluar
   Berkas : js/22-settings-menu.js  (dimuat paling akhir)
   Tugas  : (1) Membuka/menutup menu roda gigi (Panduan, Tentang, Tema,
                Simpan untuk Offline).
            (2) showConfirmDialog(): dialog konfirmasi bertema (mengembalikan Promise).
            (3) Membungkus handleLogout() agar selalu meminta konfirmasi dulu,
                di semua tombol keluar (menu utama dan layar verifikasi).
   ===================================================================== */
(function () {
    'use strict';

    /* ---------- Menu pengaturan ---------- */
    function menu() { return document.getElementById('settingsMenu'); }
    function btn() { return document.getElementById('btnSettings'); }
    function isOpen() { var m = menu(); return !!(m && m.classList.contains('open')); }

    function closeSettingsMenu() {
        var m = menu(), b = btn();
        if (m) m.classList.remove('open');
        if (b) b.setAttribute('aria-expanded', 'false');
    }
    function toggleSettingsMenu(e) {
        if (e) e.stopPropagation();
        var m = menu(), b = btn();
        if (!m || !b) return;
        var open = !m.classList.contains('open');
        m.classList.toggle('open', open);
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) { var first = m.querySelector('.settings-item'); if (first) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (x) { /* abaikan */ } }, 30); }
    }
    // Jalankan fungsi menu (panduan/tentang/tema/offline) setelah menu ditutup
    function settingsAction(fnName) {
        closeSettingsMenu();
        var fn = window[fnName];
        if (typeof fn === 'function') fn();
    }

    document.addEventListener('click', function (e) {
        if (!isOpen()) return;
        if (e.target.closest && (e.target.closest('#settingsMenu') || e.target.closest('#btnSettings'))) return;
        closeSettingsMenu();
    });
    document.addEventListener('keydown', function (e) {
        if (!isOpen()) return;
        if (e.key === 'Escape') { closeSettingsMenu(); var b = btn(); if (b) b.focus(); return; }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            var items = Array.prototype.slice.call(menu().querySelectorAll('.settings-item'));
            var i = items.indexOf(document.activeElement);
            i = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
            items[i].focus(); e.preventDefault();
        }
    });
    window.addEventListener('resize', closeSettingsMenu);

    /* ---------- Dialog konfirmasi ---------- */
    var overlay = null, resolver = null, lastFocus = null;
    var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>';

    function build() {
        overlay = document.createElement('div');
        overlay.className = 'confirm-overlay';
        overlay.innerHTML =
            '<div class="confirm-box" role="alertdialog" aria-modal="true" aria-labelledby="confirmTitle" aria-describedby="confirmMsg">' +
              '<div class="confirm-icon">' + ICON + '</div>' +
              '<h3 class="confirm-title" id="confirmTitle"></h3>' +
              '<p class="confirm-msg" id="confirmMsg"></p>' +
              '<div class="confirm-actions">' +
                '<button type="button" class="confirm-cancel" id="confirmCancel"></button>' +
                '<button type="button" class="confirm-ok" id="confirmOk"></button>' +
              '</div>' +
            '</div>';
        document.body.appendChild(overlay);
        overlay.addEventListener('click', function (e) { if (e.target === overlay) settle(false); });
        overlay.querySelector('#confirmCancel').addEventListener('click', function () { settle(false); });
        overlay.querySelector('#confirmOk').addEventListener('click', function () { settle(true); });
        document.addEventListener('keydown', function (e) {
            if (!overlay.classList.contains('open')) return;
            if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); settle(false); }
            else if (e.key === 'Tab') {   // fokus tetap di dalam dialog
                var a = overlay.querySelector('#confirmCancel'), b = overlay.querySelector('#confirmOk');
                if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
                else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
            }
        }, true);
    }
    function settle(result) {
        if (!overlay || !overlay.classList.contains('open')) return;
        overlay.classList.remove('open');
        var r = resolver; resolver = null;
        if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (x) { /* abaikan */ } }
        if (r) r(result);
    }
    function showConfirmDialog(opts) {
        opts = opts || {};
        if (!overlay) build();
        if (resolver) settle(false);
        lastFocus = document.activeElement;
        overlay.querySelector('#confirmTitle').textContent = opts.title || 'Yakin?';
        overlay.querySelector('#confirmMsg').textContent = opts.message || '';
        overlay.querySelector('#confirmCancel').textContent = opts.cancelText || 'Batal';
        overlay.querySelector('#confirmOk').textContent = opts.confirmText || 'Ya';
        return new Promise(function (resolve) {
            resolver = resolve;
            overlay.classList.add('open');
            // fokus awal di "Batal" supaya tidak keluar tak sengaja
            setTimeout(function () { var c = overlay.querySelector('#confirmCancel'); if (c) c.focus({ preventScroll: true }); }, 30);
        });
    }

    /* ---------- Keluar akun dengan konfirmasi ---------- */
    var originalLogout = window.handleLogout;
    window.handleLogout = function () {
        var nm = '';
        try { nm = (document.getElementById('userUsernameText') || {}).textContent || ''; } catch (e) { /* abaikan */ }
        nm = nm.trim();
        var who = nm && nm !== 'Pengguna' ? 'Akun ' + nm + ' akan keluar dari aplikasi. ' : 'Anda akan keluar dari aplikasi. ';
        return showConfirmDialog({
            title: 'Keluar dari akun?',
            message: who + 'Anda perlu masuk lagi untuk melanjutkan belajar.',
            confirmText: 'Ya, Keluar',
            cancelText: 'Batal'
        }).then(function (ok) {
            if (ok && typeof originalLogout === 'function') originalLogout();
        });
    };

    window.toggleSettingsMenu = toggleSettingsMenu;
    window.closeSettingsMenu = closeSettingsMenu;
    window.settingsAction = settingsAction;
    window.showConfirmDialog = showConfirmDialog;
})();
