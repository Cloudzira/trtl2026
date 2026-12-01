/* =====================================================================
   TartiliKu - Layar Tetap Menyala
   Berkas : js/20-wake-lock.js  (dimuat paling akhir)
   Tugas  : Selama aplikasi terbuka dan terlihat, layar tidak dimatikan otomatis
            (berguna saat membaca halaman dan mendengarkan audio).
   Cara   : Screen Wake Lock API. Kunci layar dilepas browser setiap aplikasi
            disembunyikan (pindah tab / layar dikunci), jadi dipasang ulang
            saat aplikasi terlihat lagi.
   Matikan: localStorage.setItem('tartili_keep_awake', '0')  (nyalakan lagi: hapus kuncinya)
   ===================================================================== */
(function () {
    'use strict';
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;   // browser belum mendukung

    var lock = null, requesting = false;

    function enabled() {
        try { return localStorage.getItem('tartili_keep_awake') !== '0'; } catch (e) { return true; }
    }

    async function acquire() {
        if (!enabled() || lock || requesting) return;
        if (document.visibilityState !== 'visible') return;
        requesting = true;
        try {
            lock = await navigator.wakeLock.request('screen');
            lock.addEventListener('release', function () { lock = null; });
        } catch (e) {
            // Ditolak (mis. hemat baterai aktif / belum ada interaksi): dicoba lagi saat layar disentuh
            lock = null;
        } finally {
            requesting = false;
        }
    }

    function release() {
        if (lock) { try { lock.release(); } catch (e) { /* abaikan */ } lock = null; }
    }

    // Kembali terlihat -> pasang ulang
    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') acquire();
    });
    window.addEventListener('pageshow', acquire);
    window.addEventListener('focus', acquire);

    // Cadangan: kalau pemasangan awal ditolak, coba lagi pada sentuhan/klik berikutnya
    ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(function (ev) {
        document.addEventListener(ev, function () { if (!lock) acquire(); }, { passive: true, capture: true });
    });

    window.TartiliWakeLock = {
        enable: function () { try { localStorage.removeItem('tartili_keep_awake'); } catch (e) {} acquire(); },
        disable: function () { try { localStorage.setItem('tartili_keep_awake', '0'); } catch (e) {} release(); },
        active: function () { return !!lock; }
    };

    acquire();
})();
