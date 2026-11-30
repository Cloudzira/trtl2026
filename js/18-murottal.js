/* =====================================================================
   TartiliKu - Bar Murottal Al-Qur'an
   Berkas : js/18-murottal.js  (urutan muat ke-18)
   Tugas  : Pemutar murottal 114 surat di Menu Utama (menggantikan teks
            "DALAM PENGEMBANGAN KURNIAPEDIA"). Gratis, tanpa API key.
   Isi    : - Data 114 surat (nama, ayat, halaman mushaf, juz)
            - Daftar syaikh: pilihan utama + daftar lengkap dari mp3quran.net
            - Server UTAMA + CADANGAN otomatis (lihat bagian SUMBER AUDIO)
            - Pencarian: surat (nama/nomor), juz, halaman
            - Mulai dari: awal surat, awal juz, awal halaman, atau ayat tertentu
              (memakai audio per ayat dari syaikh yang mendukung)
            - Pemutar: putar/jeda, sebelumnya/berikutnya, geser, kecepatan,
              ulang, timer tidur, kontrol layar kunci (Media Session)
   Cara menambah syaikh sendiri: lihat daftar CURATED di bawah.
   ===================================================================== */
(function () {
    'use strict';
    if (typeof document === 'undefined') return;

    /* ------------------------------------------------------------------
       1. DATA SURAT
       [nama Latin, nama Arab, jumlah ayat, halaman awal (Mushaf Madinah 604
        halaman), kata kunci tambahan untuk pencarian]
       ------------------------------------------------------------------ */
    var SURAH_RAW = [
        ['Al-Fatihah', 'الفاتحة', 7, 1, 'fatiha pembukaan'],
        ['Al-Baqarah', 'البقرة', 286, 2, 'baqara sapi betina'],
        ['Ali \'Imran', 'آل عمران', 200, 50, 'ali imran imron'],
        ['An-Nisa\'', 'النساء', 176, 77, 'nisa nisaa wanita'],
        ['Al-Ma\'idah', 'المائدة', 120, 106, 'maidah hidangan'],
        ['Al-An\'am', 'الأنعام', 165, 128, 'anam binatang ternak'],
        ['Al-A\'raf', 'الأعراف', 206, 151, 'araf'],
        ['Al-Anfal', 'الأنفال', 75, 177, 'anfaal'],
        ['At-Taubah', 'التوبة', 129, 187, 'tawbah taubat baraah'],
        ['Yunus', 'يونس', 109, 208, 'yunus'],
        ['Hud', 'هود', 123, 221, 'hud hood'],
        ['Yusuf', 'يوسف', 111, 235, 'yusuf yusuph'],
        ['Ar-Ra\'d', 'الرعد', 43, 249, 'raad guruh'],
        ['Ibrahim', 'إبراهيم', 52, 255, 'ibrahim'],
        ['Al-Hijr', 'الحجر', 99, 262, 'hijr'],
        ['An-Nahl', 'النحل', 128, 267, 'nahl lebah'],
        ['Al-Isra\'', 'الإسراء', 111, 282, 'isra bani israil'],
        ['Al-Kahfi', 'الكهف', 110, 293, 'kahf gua'],
        ['Maryam', 'مريم', 98, 305, 'maryam'],
        ['Thaha', 'طه', 135, 312, 'taha toha'],
        ['Al-Anbiya\'', 'الأنبياء', 112, 322, 'anbiya nabi'],
        ['Al-Hajj', 'الحج', 78, 332, 'haji hajj'],
        ['Al-Mu\'minun', 'المؤمنون', 118, 342, 'mukminun mukminin mu minun'],
        ['An-Nur', 'النور', 64, 350, 'nur cahaya noor'],
        ['Al-Furqan', 'الفرقان', 77, 359, 'furqon furqan'],
        ['Asy-Syu\'ara\'', 'الشعراء', 227, 367, 'syuara shuara penyair'],
        ['An-Naml', 'النمل', 93, 377, 'naml semut'],
        ['Al-Qashash', 'القصص', 88, 385, 'qasas qashas kisah'],
        ['Al-\'Ankabut', 'العنكبوت', 69, 396, 'ankabut laba-laba'],
        ['Ar-Rum', 'الروم', 60, 404, 'rum rum romawi'],
        ['Luqman', 'لقمان', 34, 411, 'luqman lukman'],
        ['As-Sajdah', 'السجدة', 30, 415, 'sajda sujud'],
        ['Al-Ahzab', 'الأحزاب', 73, 418, 'ahzab'],
        ['Saba\'', 'سبأ', 54, 428, 'saba sabaa'],
        ['Fathir', 'فاطر', 45, 434, 'fatir fathir'],
        ['Yasin', 'يس', 83, 440, 'yaseen yasin yaasiin'],
        ['Ash-Shaffat', 'الصافات', 182, 446, 'saffat shaffat'],
        ['Shad', 'ص', 88, 453, 'sad shad'],
        ['Az-Zumar', 'الزمر', 75, 458, 'zumar'],
        ['Ghafir', 'غافر', 85, 467, 'gafir mukmin'],
        ['Fushshilat', 'فصلت', 54, 477, 'fussilat fusilat'],
        ['Asy-Syura', 'الشورى', 53, 483, 'syura shura musyawarah'],
        ['Az-Zukhruf', 'الزخرف', 89, 489, 'zukhruf zukruf'],
        ['Ad-Dukhan', 'الدخان', 59, 496, 'dukhan dukhon asap'],
        ['Al-Jatsiyah', 'الجاثية', 37, 499, 'jasiyah jathiyah jatsiyah'],
        ['Al-Ahqaf', 'الأحقاف', 35, 502, 'ahqaf'],
        ['Muhammad', 'محمد', 38, 507, 'muhammad'],
        ['Al-Fath', 'الفتح', 29, 511, 'fath kemenangan'],
        ['Al-Hujurat', 'الحجرات', 18, 515, 'hujurat'],
        ['Qaf', 'ق', 45, 518, 'qaf kaf'],
        ['Adz-Dzariyat', 'الذاريات', 60, 520, 'dzariyat zariyat dhariyat'],
        ['Ath-Thur', 'الطور', 49, 523, 'tur thur bukit'],
        ['An-Najm', 'النجم', 62, 526, 'najm bintang'],
        ['Al-Qamar', 'القمر', 55, 528, 'qamar bulan'],
        ['Ar-Rahman', 'الرحمن', 78, 531, 'rahman rahmaan'],
        ['Al-Waqi\'ah', 'الواقعة', 96, 534, 'waqiah waqia hari kiamat'],
        ['Al-Hadid', 'الحديد', 29, 537, 'hadid besi'],
        ['Al-Mujadilah', 'المجادلة', 22, 542, 'mujadilah mujadalah'],
        ['Al-Hasyr', 'الحشر', 24, 545, 'hasyr hashr'],
        ['Al-Mumtahanah', 'الممتحنة', 13, 549, 'mumtahanah mumtahina'],
        ['Ash-Shaff', 'الصف', 14, 551, 'saff shaff barisan'],
        ['Al-Jumu\'ah', 'الجمعة', 11, 553, 'jumuah jumat'],
        ['Al-Munafiqun', 'المنافقون', 11, 554, 'munafiqun munafik'],
        ['At-Taghabun', 'التغابن', 18, 556, 'taghabun tagabun'],
        ['Ath-Thalaq', 'الطلاق', 12, 558, 'talaq thalaq cerai'],
        ['At-Tahrim', 'التحريم', 12, 560, 'tahrim'],
        ['Al-Mulk', 'الملك', 30, 562, 'mulk tabarak kerajaan'],
        ['Al-Qalam', 'القلم', 52, 564, 'qalam pena nun'],
        ['Al-Haqqah', 'الحاقة', 52, 566, 'haqqah haaqqah'],
        ['Al-Ma\'arij', 'المعارج', 44, 568, 'maarij'],
        ['Nuh', 'نوح', 28, 570, 'nuh nuuh'],
        ['Al-Jinn', 'الجن', 28, 572, 'jin jinn'],
        ['Al-Muzzammil', 'المزمل', 20, 574, 'muzzammil muzammil'],
        ['Al-Muddatstsir', 'المدثر', 56, 575, 'muddatsir muddassir mudatsir'],
        ['Al-Qiyamah', 'القيامة', 40, 577, 'qiyamah kiamat'],
        ['Al-Insan', 'الإنسان', 31, 578, 'insan dahr manusia'],
        ['Al-Mursalat', 'المرسلات', 50, 580, 'mursalat'],
        ['An-Naba\'', 'النبأ', 40, 582, 'naba nabaa berita'],
        ['An-Nazi\'at', 'النازعات', 46, 583, 'naziat nazi at'],
        ['\'Abasa', 'عبس', 42, 585, 'abasa abasa bermuka masam'],
        ['At-Takwir', 'التكوير', 29, 586, 'takwir takwiir'],
        ['Al-Infithar', 'الانفطار', 19, 587, 'infitar infithar'],
        ['Al-Muthaffifin', 'المطففين', 36, 587, 'mutaffifin muthaffifin'],
        ['Al-Insyiqaq', 'الانشقاق', 25, 589, 'insyiqaq inshiqaq'],
        ['Al-Buruj', 'البروج', 22, 590, 'buruj'],
        ['Ath-Thariq', 'الطارق', 17, 591, 'tariq thariq'],
        ['Al-A\'la', 'الأعلى', 19, 591, 'ala a la'],
        ['Al-Ghasyiyah', 'الغاشية', 26, 592, 'gasyiyah ghashiyah'],
        ['Al-Fajr', 'الفجر', 30, 593, 'fajr fajar'],
        ['Al-Balad', 'البلد', 20, 594, 'balad negeri'],
        ['Asy-Syams', 'الشمس', 15, 595, 'syams shams matahari'],
        ['Al-Lail', 'الليل', 21, 595, 'lail layl malam'],
        ['Adh-Dhuha', 'الضحى', 11, 596, 'duha dhuha dluha'],
        ['Al-Insyirah', 'الشرح', 8, 596, 'insyirah syarh sharh alam nasyrah'],
        ['At-Tin', 'التين', 8, 597, 'tin'],
        ['Al-\'Alaq', 'العلق', 19, 597, 'alaq iqra'],
        ['Al-Qadr', 'القدر', 5, 598, 'qadr kemuliaan'],
        ['Al-Bayyinah', 'البينة', 8, 598, 'bayyinah'],
        ['Az-Zalzalah', 'الزلزلة', 8, 599, 'zalzalah zilzal goncangan'],
        ['Al-\'Adiyat', 'العاديات', 11, 599, 'adiyat'],
        ['Al-Qari\'ah', 'القارعة', 11, 600, 'qariah qaria'],
        ['At-Takatsur', 'التكاثر', 8, 600, 'takatsur takasur takathur'],
        ['Al-\'Ashr', 'العصر', 3, 601, 'asr ashr'],
        ['Al-Humazah', 'الهمزة', 9, 601, 'humazah'],
        ['Al-Fil', 'الفيل', 5, 601, 'fil gajah'],
        ['Quraisy', 'قريش', 4, 602, 'quraish quraisy'],
        ['Al-Ma\'un', 'الماعون', 7, 602, 'maun'],
        ['Al-Kautsar', 'الكوثر', 3, 602, 'kautsar kausar kawthar'],
        ['Al-Kafirun', 'الكافرون', 6, 603, 'kafirun kafir'],
        ['An-Nashr', 'النصر', 3, 603, 'nasr nashr pertolongan'],
        ['Al-Lahab', 'المسد', 5, 603, 'lahab masad tabbat'],
        ['Al-Ikhlash', 'الإخلاص', 4, 604, 'ikhlas ikhlash tauhid'],
        ['Al-Falaq', 'الفلق', 5, 604, 'falaq subuh'],
        ['An-Nas', 'الناس', 6, 604, 'nas manusia']
    ];

    // Halaman awal tiap juz (Mushaf Madinah)
    var JUZ_START = [1, 22, 42, 62, 82, 102, 122, 142, 162, 182, 202, 222, 242, 262, 282,
        302, 322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582];

    function juzOfPage(p) {
        var j = 1;
        for (var i = 0; i < JUZ_START.length; i++) { if (p >= JUZ_START[i]) j = i + 1; }
        return j;
    }
    function juzEndPage(j) { return j >= 30 ? 604 : JUZ_START[j] - 1; }

    // Ayat pertama tiap juz [surat, ayat] (tepat di awal halaman juz)
    var JUZ_AYAH = [[1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41],
        [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56],
        [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]];

    var SURAHS = SURAH_RAW.map(function (r, i) {
        return { n: i + 1, lat: r[0], ar: r[1], ay: r[2], pg: r[3], alias: r[4] || '', juz: juzOfPage(r[3]) };
    });
    // Nomor ayat global (1..6236) untuk sumber audio yang memakai nomor urut seluruh Al-Qur'an
    var CUM = [0];
    SURAHS.forEach(function (s) { CUM.push(CUM[CUM.length - 1] + s.ay); });
    function globalAyah(s, a) { return CUM[s - 1] + a; }
    SURAHS.forEach(function (s, i) {
        var next = SURAHS[i + 1];
        s.endPg = next ? Math.max(s.pg, next.pg - 1) : 604;   // halaman akhir (perkiraan)
        s.key = norm(s.lat + ' ' + s.alias);
        s.arKey = stripArabic(s.ar);
    });

    /* ------------------------------------------------------------------
       2. UTILITAS
       ------------------------------------------------------------------ */
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function pad3(n) { return ('00' + n).slice(-3); }
    function stripArabic(s) { return String(s || '').replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا'); }
    // Samakan ejaan (sy/sh, ts/th, dz/dh, q/k, dst.) supaya "syams" = "shams"
    function norm(s) {
        return String(s || '').toLowerCase()
            .replace(/[’'`´ʿʾ‘]/g, '')
            .replace(/[^a-z0-9]/g, '')
            .replace(/sy|sh/g, 's').replace(/kh/g, 'k').replace(/ts|th/g, 't')
            .replace(/dz|dh|zh/g, 'd').replace(/gh/g, 'g')
            .replace(/z/g, 'd').replace(/q/g, 'k')
            .replace(/ee|ii|ie/g, 'i').replace(/oo|uu/g, 'u').replace(/aa/g, 'a')
            .replace(/(.)\1+/g, '$1');
    }
    function fmt(t) {
        if (!isFinite(t) || t < 0) t = 0;
        t = Math.floor(t);
        var h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
        return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2);
    }
    function lsGet(k, def) {
        try { var v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch (e) { return def; }
    }
    function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abaikan */ } }
    function toast(msg) { if (typeof window.showToast === 'function') { try { window.showToast(msg); } catch (e) { /* abaikan */ } } }
    function $(id) { return document.getElementById(id); }

    /* ------------------------------------------------------------------
       3. SUMBER AUDIO (SERVER UTAMA + CADANGAN)
       Setiap syaikh punya daftar sumber `s`, dicoba berurutan dari atas.
       Kalau sumber pertama gagal / lambat, otomatis pindah ke berikutnya
       dan melanjutkan dari detik terakhir.
         t:'is'  -> cdn.islamic.network   e = kode edisi
         t:'mq'  -> mp3quran.net          b = alamat server, l = daftar surat
         t:'qa'  -> quranicaudio.com      d = nama folder
         t:'qc'  -> api.quran.com         i = nomor qari (ambil tautan via API)
       ------------------------------------------------------------------ */
    var IS = function (e, br) { return { t: 'is', e: e, br: br || 128 }; };
    var MQ = function (b) { return { t: 'mq', b: b, l: '*' }; };
    var QA = function (d) { return { t: 'qa', d: d }; };
    var QC = function (i) { return { t: 'qc', i: i }; };

    // a = audio PER AYAT (untuk mulai dari ayat / halaman / juz tertentu):
    //     ea = nama folder di everyayah.com, ed = kode edisi di cdn.islamic.network
    var AY = function (ea, ed) { return { ea: ea, ed: ed || '' }; };

    // ===== PILIHAN UTAMA (selalu tersedia, bahkan kalau daftar online gagal dimuat) =====
    // m = pola nama (bahasa Inggris) untuk mencocokkan dengan daftar mp3quran.net,
    //     sehingga server resmi dari mp3quran.net ikut menjadi cadangan.
    var CURATED = [
        { id: 'alafasy', n: 'Mishary Rashid Alafasy', ar: 'مشاري راشد العفاسي', m: /afasy|afassy/i,
          s: [IS('ar.alafasy'), MQ('https://server8.mp3quran.net/afs/'), QA('mishaari_raashid_al_3afaasee'), QC(7)],
          a: AY('Alafasy_128kbps', 'ar.alafasy') },
        { id: 'sudais', n: 'Abdurrahman As-Sudais', ar: 'عبدالرحمن السديس', m: /sudais|sudays|sdais/i,
          s: [IS('ar.abdurrahmaansudais'), MQ('https://server11.mp3quran.net/sds/'), QA('abdurrahmaan_as-sudays'), QC(3)],
          a: AY('Abdurrahmaan_As-Sudais_192kbps', 'ar.abdurrahmaansudais') },
        { id: 'shuraim', n: 'Sa\'ud Asy-Syuraim', ar: 'سعود الشريم', m: /shuraim|shuraym|shraym/i,
          s: [IS('ar.saoodshuraym'), MQ('https://server7.mp3quran.net/shur/'), QA('sa3ood_al-shuraym'), QC(10)],
          a: AY('Saood_ash-Shuraym_128kbps', 'ar.saoodshuraym') },
        { id: 'maher', n: 'Maher Al-Mu\'aiqly', ar: 'ماهر المعيقلي', m: /maher|mu?aiq?ly|muaiqly/i,
          s: [IS('ar.mahermuaiqly'), MQ('https://server12.mp3quran.net/maher/'), QA('maher_almuaiqly/year1440')],
          a: AY('MaherAlMuaiqly128kbps', 'ar.mahermuaiqly') },
        { id: 'husary', n: 'Mahmud Khalil Al-Husari', ar: 'محمود خليل الحصري', m: /husar|hosar|hussary/i,
          s: [IS('ar.husary'), MQ('https://server13.mp3quran.net/husr/'), QC(6)],
          a: AY('Husary_128kbps', 'ar.husary') },
        { id: 'minshawi', n: 'Muhammad Siddiq Al-Minshawi', ar: 'محمد صديق المنشاوي', m: /minsh?awi|minshawy/i,
          s: [IS('ar.minshawi'), MQ('https://server10.mp3quran.net/minsh/'), QC(9)],
          a: AY('Minshawy_Murattal_128kbps', 'ar.minshawi') },
        { id: 'minshawi-mj', n: 'Al-Minshawi (Mujawwad)', ar: 'المنشاوي - مجوّد', m: null,
          s: [QC(8), IS('ar.minshawimujawwad')],
          a: AY('Minshawy_Mujawwad_192kbps', 'ar.minshawimujawwad') },
        { id: 'basit', n: 'Abdul Basit Abdus Samad (Murattal)', ar: 'عبدالباسط عبدالصمد', m: /basit|basset/i,
          s: [IS('ar.abdulbasitmurattal'), MQ('https://server7.mp3quran.net/basit/'), QC(2)],
          a: AY('Abdul_Basit_Murattal_192kbps', 'ar.abdulbasitmurattal') },
        { id: 'basit-mj', n: 'Abdul Basit Abdus Samad (Mujawwad)', ar: 'عبدالباسط - مجوّد', m: null,
          s: [QC(1)],
          a: AY('Abdul_Basit_Mujawwad_128kbps') },
        { id: 'shatri', n: 'Abu Bakr Asy-Syatiri', ar: 'أبو بكر الشاطري', m: /shatri|shaatree|shatry/i,
          s: [IS('ar.shaatree'), MQ('https://server11.mp3quran.net/shatri/'), QC(4)],
          a: AY('Abu_Bakr_Ash-Shaatree_128kbps', 'ar.shaatree') },
        { id: 'rifai', n: 'Hani Ar-Rifa\'i', ar: 'هاني الرفاعي', m: /rifai|rifa'i|refai/i,
          s: [IS('ar.hanirifai'), MQ('https://server8.mp3quran.net/hani/'), QC(5)],
          a: AY('Hani_Rifai_192kbps', 'ar.hanirifai') },
        { id: 'hudhaify', n: 'Ali Al-Hudzaifi', ar: 'علي الحذيفي', m: /hudhaif|hodhaif|huthaif|hudaify/i,
          s: [IS('ar.hudhaify'), MQ('https://server9.mp3quran.net/hthfi/')],
          a: AY('Hudhaify_128kbps', 'ar.hudhaify') },
        { id: 'ajmi', n: 'Ahmad bin Ali Al-Ajmi', ar: 'أحمد بن علي العجمي', m: /ajm[iy]|ajamy/i,
          s: [IS('ar.ahmedajamy'), MQ('https://server10.mp3quran.net/ajm/')],
          a: AY('Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaab.net', 'ar.ahmedajamy') },
        { id: 'ayyub', n: 'Muhammad Ayyub', ar: 'محمد أيوب', m: /ayyub|ayoub|ayyoub/i,
          s: [IS('ar.muhammadayyoub'), MQ('https://server8.mp3quran.net/ayyub/')],
          a: AY('Muhammad_Ayyoub_128kbps', 'ar.muhammadayyoub') },
        { id: 'jibril', n: 'Muhammad Jibril', ar: 'محمد جبريل', m: /jibr[ie]l|jibreel/i,
          s: [IS('ar.muhammadjibreel'), MQ('https://server8.mp3quran.net/jibril/')],
          a: AY('Muhammad_Jibreel_128kbps', 'ar.muhammadjibreel') },
        { id: 'basfar', n: 'Abdullah Basfar', ar: 'عبدالله بصفر', m: /basfar|basfr/i,
          s: [IS('ar.abdullahbasfar')],
          a: AY('Abdullah_Basfar_192kbps', 'ar.abdullahbasfar') },
        { id: 'akhdar', n: 'Ibrahim Al-Akhdar', ar: 'إبراهيم الأخضر', m: /akh?dar|akdar/i,
          s: [IS('ar.ibrahimakhbar'), MQ('https://server6.mp3quran.net/akdr/')],
          a: AY('Ibrahim_Akhdar_32kbps', 'ar.ibrahimakhbar') },
        { id: 'ayman', n: 'Ayman Suwaid', ar: 'أيمن سويد', m: /ayman|aiman/i,
          s: [IS('ar.aymanswoaid')],
          a: AY('Ayman_Sowaid_64kbps', 'ar.aymanswoaid') },
        // Syaikh di bawah ini hanya punya audio per ayat di sumber bawaan; untuk surat utuh,
        // aplikasi menyambung ayat demi ayat (dan memakai server mp3quran.net kalau daftar online termuat)
        { id: 'ghamdi', n: 'Sa\'d Al-Ghamdi', ar: 'سعد الغامدي', m: /ghamd|ghamid|gamdi/i, s: [], a: AY('Ghamadi_40kbps') },
        { id: 'dosari', n: 'Yasser Ad-Dosari', ar: 'ياسر الدوسري', m: /yasser|dos+ari|dussary/i, s: [], a: AY('Yasser_Ad-Dussary_128kbps') },
        { id: 'qatami', n: 'Nasser Al-Qatami', ar: 'ناصر القطامي', m: /qatami|katami/i, s: [], a: AY('Nasser_Alqatami_128kbps') },
        { id: 'fares', n: 'Fares Abbad', ar: 'فارس عباد', m: /fares/i, s: [], a: AY('Fares_Abbad_64kbps') },
        { id: 'budair', n: 'Salah Al-Budair', ar: 'صلاح البدير', m: /budair|budayr/i, s: [], a: AY('Salah_Al_Budair_128kbps') },
        { id: 'qahtani', n: 'Khalid Al-Qahtani', ar: 'خالد القحطاني', m: /qahtan/i, s: [], a: AY('Khaalid_Abdullaah_al-Qahtaanee_192kbps') },
        { id: 'tablawi', n: 'Muhammad Ath-Thablawi', ar: 'محمد الطبلاوي', m: /tablaw/i, s: [], a: AY('Mohammad_al_Tablaway_128kbps') },
        { id: 'matroud', n: 'Abdullah Matroud', ar: 'عبدالله مطرود', m: /matroud|mtroud/i, s: [], a: AY('Abdullah_Matroud_128kbps') },
        { id: 'alijaber', n: 'Ali Jaber', ar: 'علي جابر', m: /ali.{0,3}jaber/i, s: [], a: AY('Ali_Jaber_64kbps') }
    ];
    var FALLBACK_ID = 'alafasy';   // syaikh cadangan terakhir kalau semua server syaikh pilihan gagal

    // ===== DAFTAR LENGKAP DARI mp3quran.net (gratis, tanpa API key) =====
    var API_URLS = [
        'https://mp3quran.net/api/v3/reciters?language=eng',
        'https://www.mp3quran.net/api/v3/reciters?language=eng'
    ];
    var API_CACHE_KEY = 'tartili_murottal_api_v1';
    var API_TTL = 7 * 24 * 3600 * 1000;      // simpan 7 hari
    var apiRows = [];                         // hasil ringkas dari API
    var apiState = 'idle';                    // idle | loading | ok | fail
    var ALL = [];                             // gabungan CURATED + API

    // moshaf yang dianggap "bacaan biasa" (Hafs) -> digabung sebagai cadangan syaikh pilihan
    var NON_STANDARD = /mojawwad|mujawwad|warsh|qalon|qaloon|douri|doori|soosi|sousi|shu'?ba|khalaf|bazzi|qunbul|hisham|ruways|rawh|teaching|learning|translat|indones|tafs[ie]r|children|kids/i;

    function loadApi(force) {
        var cached = lsGet(API_CACHE_KEY, null);
        if (!force && cached && cached.rows && cached.at && (Date.now() - cached.at) < API_TTL) {
            apiRows = cached.rows; apiState = 'ok'; rebuild(); return;
        }
        if (cached && cached.rows) { apiRows = cached.rows; rebuild(); }   // pakai cache lama dulu sambil menyegarkan
        apiState = 'loading'; refreshPickerStatus();
        var i = 0;
        (function next() {
            if (i >= API_URLS.length) { apiState = apiRows.length ? 'ok' : 'fail'; rebuild(); return; }
            fetchJson(API_URLS[i++], 12000).then(function (data) {
                var rows = parseApi(data);
                if (!rows.length) { next(); return; }
                apiRows = rows; apiState = 'ok';
                lsSet(API_CACHE_KEY, { at: Date.now(), rows: rows });
                rebuild();
            }).catch(next);
        })();
    }

    function parseApi(data) {
        var out = [];
        var list = data && data.reciters;
        if (!list || !list.length) return out;
        list.forEach(function (r) {
            (r.moshaf || []).forEach(function (m) {
                if (!m.server) return;
                var l = String(m.surah_list || '');
                var cnt = l ? l.split(',').length : (m.surah_total || 0);
                if (!cnt) return;
                out.push({
                    i: r.id + '_' + m.id,
                    n: String(r.name || '').trim(),
                    mo: String(m.name || '').trim(),
                    b: String(m.server).replace(/\/?$/, '/'),
                    l: cnt >= 114 ? '*' : l,
                    c: cnt
                });
            });
        });
        return out;
    }

    function fetchJson(url, timeout) {
        return new Promise(function (resolve, reject) {
            var done = false;
            var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
            var timer = setTimeout(function () { if (!done) { done = true; if (ctl) ctl.abort(); reject(new Error('timeout')); } }, timeout || 10000);
            fetch(url, ctl ? { signal: ctl.signal } : undefined).then(function (r) {
                if (!r.ok) throw new Error('http ' + r.status);
                return r.json();
            }).then(function (j) { if (!done) { done = true; clearTimeout(timer); resolve(j); } })
              .catch(function (e) { if (!done) { done = true; clearTimeout(timer); reject(e); } });
        });
    }

    // Susun ulang daftar syaikh: pilihan utama (+ server resmi mp3quran sebagai cadangan) + daftar lengkap
    function rebuild() {
        var cur = CURATED.map(function (c) {
            return { id: c.id, n: c.n, ar: c.ar, sub: c.ar, m: c.m, s: c.s.slice(), a: c.a || null, main: true };
        });
        var extra = [];
        apiRows.forEach(function (r) {
            var attached = false;
            if (!NON_STANDARD.test(r.mo)) {
                for (var k = 0; k < cur.length; k++) {
                    if (cur[k].m && cur[k].m.test(r.n)) {
                        var dup = cur[k].s.some(function (s) { return s.t === 'mq' && s.b === r.b; });
                        if (!dup) cur[k].s.push({ t: 'mq', b: r.b, l: r.l });
                        attached = true; break;
                    }
                }
            }
            if (!attached) {
                var mo = r.mo.replace(/^rewayat\s+/i, '').replace(/^riwayat\s+/i, '');
                extra.push({ id: 'mq' + r.i, n: r.n, ar: '', sub: mo + (r.c < 114 ? ' · ' + r.c + ' surat' : ''),
                    s: [{ t: 'mq', b: r.b, l: r.l }], a: null, main: false });
            }
        });
        extra.sort(function (a, b) { return a.n.toLowerCase() < b.n.toLowerCase() ? -1 : a.n.toLowerCase() > b.n.toLowerCase() ? 1 : 0; });
        ALL = cur.concat(extra);
        var pick = findReciter(state.rid);
        if (!pick) { state.rid = FALLBACK_ID; }
        renderReciterButton();
        if (sheetOpen) renderSheet();
        refreshPickerStatus();
    }
    function findReciter(id) {
        for (var i = 0; i < ALL.length; i++) { if (ALL[i].id === id) return ALL[i]; }
        return null;
    }

    // Daftar alamat yang akan dicoba (berurutan) untuk 1 syaikh + 1 surat
    function buildCandidates(rec, n) {
        var out = [];
        rec.s.forEach(function (s) {
            if (s.t === 'is') out.push({ url: 'https://cdn.islamic.network/quran/audio-surah/' + (s.br || 128) + '/' + s.e + '/' + n + '.mp3' });
            else if (s.t === 'qa') out.push({ url: 'https://download.quranicaudio.com/quran/' + s.d + '/' + pad3(n) + '.mp3' });
            else if (s.t === 'qc') out.push({ api: 'https://api.quran.com/api/v4/chapter_recitations/' + s.i + '/' + n });
            else if (s.t === 'mq') {
                if (s.l !== '*') {
                    if (!s._set) { s._set = {}; String(s.l).split(',').forEach(function (x) { s._set[x.trim()] = 1; }); }
                    if (!s._set[String(n)]) return;       // surat ini tidak tersedia di server tersebut
                }
                out.push({ url: s.b + pad3(n) + '.mp3' });
            }
        });
        return out;
    }
    function resolveUrl(c) {
        if (c.url) return Promise.resolve(c.url);
        return fetchJson(c.api, 9000).then(function (j) {
            var u = j && j.audio_file && j.audio_file.audio_url;
            if (!u) return '';
            if (/^\/\//.test(u)) return 'https:' + u;
            if (!/^https?:/i.test(u)) return 'https://download.quranicaudio.com/' + u.replace(/^\//, '');
            return u;
        }).catch(function () { return ''; });
    }

    // Daftar alamat audio PER AYAT (berurutan: utama, lalu cadangan)
    function buildAyahCandidates(rec, s, a) {
        var out = [];
        if (!rec || !rec.a) return out;
        if (rec.a.ea) out.push({ url: 'https://everyayah.com/data/' + rec.a.ea + '/' + pad3(s) + pad3(a) + '.mp3' });
        if (rec.a.ed) out.push({ url: 'https://cdn.islamic.network/quran/audio/128/' + rec.a.ed + '/' + globalAyah(s, a) + '.mp3' });
        return out;
    }

    /* ------------------------------------------------------------------
       4. STATE & PEMUTAR
       Ada dua cara memutar:
         - mode 'surah': satu berkas audio utuh per surat (mulai dari awal surat)
         - mode 'ayah' : ayat demi ayat (mulai dari ayat / halaman / juz tertentu)
       ------------------------------------------------------------------ */
    var saved = lsGet('tartili_murottal_v1', {}) || {};
    var state = {
        rid: saved.rid || FALLBACK_ID,
        n: (saved.n >= 1 && saved.n <= 114) ? saved.n : 1,
        ay: 1,
        rate: [0.75, 1, 1.25, 1.5].indexOf(saved.rate) >= 0 ? saved.rate : 1,
        loop: ['off', 'all', 'one'].indexOf(saved.loop) >= 0 ? saved.loop : 'off',
        open: false,
        recent: Array.isArray(saved.recent) ? saved.recent.slice(0, 4) : []
    };
    if (saved.ay >= 1 && saved.ay <= SURAHS[state.n - 1].ay) state.ay = saved.ay;
    function persist() {
        lsSet('tartili_murottal_v1', { rid: state.rid, n: state.n, ay: state.ay, rate: state.rate, loop: state.loop, recent: state.recent });
    }

    var audio = new Audio();
    audio.preload = 'none';
    var warm = new Audio();       // memanaskan ayat berikutnya supaya sambungan antar ayat mulus
    warm.preload = 'auto';
    var token = 0;                // penanda proses muat terbaru (membatalkan proses lama)
    var cands = [], candIdx = 0, effRec = null, usedFallback = false;
    var loadedKey = '';           // "idSyaikh:surat" yang sedang dimuat di elemen audio
    var loadTimer = null, resumeAt = 0, wantPlay = false, busy = false, dragging = false;
    var statusMsg = '';
    var sleepMin = 0, sleepTimer = null;
    var mode = 'surah', ayStart = 1, ayCur = 1, ayEnd = 1;
    var gap = false;              // jeda sangat singkat antar ayat (jangan tampilkan spinner)

    function curRec() { return findReciter(state.rid) || findReciter(FALLBACK_ID); }
    function supportsAyah(rec) { return !!(rec && rec.a); }

    // ayah > 1 -> mulai dari ayat itu (mode per ayat). Selain itu mulai dari awal surat.
    function startLoad(n, autoplay, fromTime, ayah) {
        token++;
        var my = token;
        clearTimeout(loadTimer);
        var rec = curRec();
        ayah = (ayah > 1 && ayah <= SURAHS[n - 1].ay) ? ayah : 1;
        var swapped = false;
        if (ayah > 1 && !supportsAyah(rec)) {
            var fb = findReciter(FALLBACK_ID);
            if (fb && supportsAyah(fb)) {
                rec = fb; swapped = true;
                toast(curRec().n + ' hanya mendukung mulai dari awal surat. Memakai ' + fb.n + ' untuk bagian ini.');
            } else { ayah = 1; }
        }
        var full = ayah > 1 ? [] : buildCandidates(rec, n);
        // syaikh yang hanya punya audio per ayat: surat utuh disambung ayat demi ayat
        var useAyah = ayah > 1 || (!full.length && supportsAyah(rec));
        effRec = rec; usedFallback = swapped;
        state.n = n; state.ay = ayah;
        mode = useAyah ? 'ayah' : 'surah';
        if (useAyah) {
            ayStart = ayah; ayCur = ayah; ayEnd = SURAHS[n - 1].ay;
            cands = buildAyahCandidates(rec, n, ayah);
        } else { cands = full; }
        persist();
        candIdx = 0; wantPlay = !!autoplay; resumeAt = fromTime || 0;
        loadedKey = '';
        busy = true; gap = false; statusMsg = swapped ? 'Per ayat: ' + rec.n : '';
        try { audio.pause(); } catch (e) { /* abaikan */ }
        renderAll();
        tryNext(my);
    }

    // Pindah ke ayat berikutnya / lompat ke ayat lain pada surat yang sama (mode per ayat)
    function loadAyah(quiet) {
        token++;
        var my = token;
        clearTimeout(loadTimer);
        cands = buildAyahCandidates(effRec, state.n, ayCur); candIdx = 0;
        resumeAt = 0; wantPlay = true;
        state.ay = ayCur; persist();
        gap = !!quiet;
        if (gap) setTimeout(function () { if (my === token && gap) { gap = false; renderState(); } }, 1500);
        renderHeader();
        tryNext(my, quiet);
    }
    function jumpToAyah(a) {
        var max = SURAHS[state.n - 1].ay;
        a = Math.max(1, Math.min(max, a));
        if (mode !== 'ayah') { startLoad(state.n, true, 0, a); return; }
        ayCur = a;
        busy = true; renderState();
        loadAyah(false);
    }

    function tryNext(my, quiet) {
        if (my !== token) return;
        if (candIdx >= cands.length) { allFailed(my); return; }
        var c = cands[candIdx];
        busy = true; if (!quiet) renderState();
        resolveUrl(c).then(function (url) {
            if (my !== token) return;
            if (!url) { candIdx++; tryNext(my); return; }
            clearTimeout(loadTimer);
            loadTimer = setTimeout(function () { if (my === token && busy) failCurrent(my); }, 20000);
            audio.src = url;
            audio.playbackRate = state.rate;
            try { audio.load(); } catch (e) { /* abaikan */ }
            if (wantPlay) {
                var p = audio.play();
                if (p && p.catch) p.catch(function (err) {
                    if (my !== token) return;
                    if (err && err.name === 'NotAllowedError') { wantPlay = false; busy = false; renderState(); }
                    // kegagalan lain ditangani event 'error'
                });
            }
        });
    }

    function failCurrent(my) {
        if (my !== token) return;
        clearTimeout(loadTimer);
        var t = audio.currentTime || 0;
        if (t > 1) resumeAt = t;
        candIdx++;
        if (candIdx < cands.length) {
            statusMsg = 'Server cadangan ' + candIdx;
            toast('Server gagal, pindah ke cadangan ' + candIdx + ' dari ' + (cands.length - 1));
        }
        tryNext(my);
    }

    function allFailed(my) {
        if (my !== token) return;
        var fb = findReciter(FALLBACK_ID);
        if (!usedFallback && fb && effRec && effRec.id !== FALLBACK_ID) {
            // semua server syaikh ini gagal -> pakai syaikh cadangan (pilihan pengguna tidak diubah)
            usedFallback = true; effRec = fb; resumeAt = 0;
            cands = mode === 'ayah' ? buildAyahCandidates(fb, state.n, ayCur) : buildCandidates(fb, state.n);
            candIdx = 0;
            statusMsg = 'Cadangan: ' + fb.n;
            toast('Syaikh ini sedang tidak bisa diputar. Memakai cadangan: ' + fb.n);
            tryNext(my);
            return;
        }
        busy = false; gap = false; wantPlay = false; loadedKey = '';
        statusMsg = 'Gagal memuat. Periksa internet / coba syaikh lain';
        toast('Murottal gagal dimuat. Periksa koneksi internet atau pilih syaikh lain.');
        renderState();
    }

    function warmNext() {
        if (mode !== 'ayah' || ayCur >= ayEnd) return;
        var c = buildAyahCandidates(effRec, state.n, ayCur + 1)[0];
        if (c && c.url) { try { warm.src = c.url; warm.load(); } catch (e) { /* abaikan */ } }
    }

    audio.addEventListener('error', function () {
        if (!audio.getAttribute('src')) return;
        failCurrent(token);
    });
    audio.addEventListener('loadedmetadata', function () {
        clearTimeout(loadTimer);
        audio.playbackRate = state.rate;
        if (resumeAt > 0 && isFinite(audio.duration) && resumeAt < audio.duration) {
            try { audio.currentTime = resumeAt; } catch (e) { /* abaikan */ }
        }
        resumeAt = 0;
        loadedKey = (effRec ? effRec.id : state.rid) + ':' + state.n;
        renderState();
    });
    audio.addEventListener('playing', function () { gap = false; busy = false; clearTimeout(loadTimer); setMediaSession(); renderState(); warmNext(); });
    audio.addEventListener('waiting', function () { if (!audio.paused) { busy = true; renderState(); } });
    audio.addEventListener('canplay', function () { if (!audio.paused) { busy = false; renderState(); } });
    audio.addEventListener('pause', function () { renderState(); });
    audio.addEventListener('play', function () { renderState(); });
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', function () {
        if (mode === 'ayah') {
            if (ayCur < ayEnd) { ayCur++; loadAyah(true); return; }
            // ayat terakhir surat ini sudah selesai
            if (state.loop === 'one') { startLoad(state.n, true, 0, ayStart); return; }
            if (state.loop === 'all' && state.n < 114) { startLoad(state.n + 1, true); return; }
            wantPlay = false; state.ay = 1; persist();
            mode = 'surah'; loadedKey = ''; statusMsg = '';        // selesai: tekan ▶ memutar ulang dari awal surat
            renderAll(); return;
        }
        if (state.loop === 'one') { audio.currentTime = 0; audio.play().catch(function () { }); return; }
        if (state.loop === 'all' && state.n < 114) { startLoad(state.n + 1, true); return; }
        wantPlay = false; audio.currentTime = 0; renderState(); updateProgress();
    });

    function togglePlay() {
        if (busy && !loadedKey) {            // sedang memuat -> ketukan kedua = batal
            token++; clearTimeout(loadTimer); wantPlay = false; busy = false; statusMsg = '';
            try { audio.pause(); audio.removeAttribute('src'); audio.load(); } catch (e) { /* abaikan */ }
            renderState();
            return;
        }
        var key = (effRec ? effRec.id : state.rid) + ':' + state.n;
        var recKey = state.rid + ':' + state.n;
        if (loadedKey && (loadedKey === recKey || (usedFallback && loadedKey === key))) {
            if (audio.paused) { wantPlay = true; var p = audio.play(); if (p && p.catch) p.catch(function () { }); }
            else { wantPlay = false; audio.pause(); }
        } else {
            startLoad(state.n, true, 0, state.ay);
        }
    }
    function playSurah(n) { if (n < 1) n = 114; if (n > 114) n = 1; startLoad(n, true); }
    function isPlaying() { return !audio.paused && !audio.ended; }

    function setSleep(min) {
        sleepMin = min; clearTimeout(sleepTimer);
        if (min > 0) {
            sleepTimer = setTimeout(function () {
                if (isPlaying()) audio.pause();
                sleepMin = 0; renderControls();
                toast('Timer tidur selesai. Murottal dihentikan.');
            }, min * 60000);
            toast('Murottal berhenti otomatis dalam ' + min + ' menit');
        }
        renderControls();
    }

    function setMediaSession() {
        if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
        try {
            var s = SURAHS[state.n - 1], r = effRec || curRec();
            navigator.mediaSession.metadata = new MediaMetadata({
                title: 'Surat ' + s.lat + (mode === 'ayah' ? ' · Ayat ' + ayCur : ''), artist: r.n, album: 'Murottal · TartiliKu' });
            navigator.mediaSession.setActionHandler('play', function () { togglePlay(); });
            navigator.mediaSession.setActionHandler('pause', function () { audio.pause(); });
            navigator.mediaSession.setActionHandler('previoustrack', function () { playSurah(state.n - 1); });
            navigator.mediaSession.setActionHandler('nexttrack', function () { playSurah(state.n + 1); });
            navigator.mediaSession.setActionHandler('seekto', function (d) {
                if (mode === 'surah' && d && isFinite(d.seekTime)) audio.currentTime = d.seekTime;
            });
        } catch (e) { /* abaikan */ }
    }

    /* ------------------------------------------------------------------
       5. PENCARIAN & POSISI (surat / juz / halaman / ayat)
       ------------------------------------------------------------------ */
    var search = { mode: 'surat', q: '', ay: { s: state.n, a: state.ay } };

    function runSearch() {
        var q = search.q.trim(), sm = search.mode, m;
        // Kata awalan otomatis: "juz 30", "hal 604" -> pindah mode
        if ((m = q.match(/^(?:juz|jus|j)\s*(\d{1,2})$/i))) { sm = 'juz'; q = m[1]; }
        else if ((m = q.match(/^(?:halaman|hal|h|page|p)\s*(\d{1,3})$/i))) { sm = 'hal'; q = m[1]; }
        var res = { mode: sm, list: SURAHS, note: '' };
        if (sm === 'ayat') { res.list = []; return res; }
        if (!q) { if (sm !== 'surat') res.list = []; return res; }

        if (sm === 'juz') {
            var j = parseInt(q, 10);
            if (!(j >= 1 && j <= 30)) { res.list = []; res.note = 'Juz hanya 1 sampai 30.'; return res; }
            var a = JUZ_START[j - 1], b = juzEndPage(j);
            res.list = SURAHS.filter(function (s) { return s.pg <= b && s.endPg >= a; });
            res.juz = j;
            res.note = 'Juz ' + j + ' · halaman ' + a + '–' + b + ' · ' + res.list.length + ' surat';
            return res;
        }
        if (sm === 'hal') {
            var p = parseInt(q, 10);
            if (!(p >= 1 && p <= 604)) { res.list = []; res.note = 'Halaman hanya 1 sampai 604 (Mushaf Madinah).'; return res; }
            res.list = SURAHS.filter(function (s, i) {
                var next = SURAHS[i + 1];
                return (s.pg <= p && (!next || p < next.pg)) || s.pg === p;
            });
            res.page = p;
            res.note = 'Halaman ' + p + ' · Juz ' + juzOfPage(p);
            return res;
        }
        // mode surat: nomor atau nama
        if (/^\d+$/.test(q)) {
            var num = parseInt(q, 10);
            res.list = SURAHS.filter(function (s) { return String(s.n).indexOf(q) === 0; })
                .sort(function (x, y) { return (x.n === num ? -1 : 0) - (y.n === num ? -1 : 0); });
            return res;
        }
        var nq = norm(q), aq = stripArabic(q);
        res.list = SURAHS.filter(function (s) {
            return (nq && s.key.indexOf(nq) >= 0) || (aq && s.arKey.indexOf(aq) >= 0);
        });
        return res;
    }

    // ----- Awal halaman -> (surat, ayat). Diambil dari API gratis, disimpan di perangkat. -----
    var PAGE_KEY = 'tartili_pagemap_v1';
    var pageMap = lsGet(PAGE_KEY, {}) || {};
    JUZ_START.forEach(function (p, i) { pageMap[p] = JUZ_AYAH[i][0] + ':' + JUZ_AYAH[i][1]; });   // titik pasti

    function parseKey(k, approx) {
        var m = String(k).match(/^(\d+):(\d+)$/);
        if (!m) return null;
        var s = parseInt(m[1], 10), a = parseInt(m[2], 10);
        if (!(s >= 1 && s <= 114) || !(a >= 1 && a <= SURAHS[s - 1].ay)) return null;
        return { s: s, a: a, approx: !!approx };
    }
    // Perkiraan kalau API tidak bisa dijangkau (kurang akurat bila surat dimulai di tengah halaman)
    function estimatePage(p) {
        var idx = 0;
        for (var i = 0; i < SURAHS.length; i++) { if (SURAHS[i].pg <= p) { idx = i; if (SURAHS[i].pg === p) break; } }
        var s = SURAHS[idx];
        var a = 1;
        if (p > s.pg) a = Math.max(1, Math.min(s.ay, 1 + Math.round(((p - s.pg) / (s.endPg - s.pg + 1)) * s.ay)));
        return { s: s.n, a: a, approx: true };
    }
    var pagePending = {};
    function resolvePage(p) {
        if (pageMap[p]) { var hit = parseKey(pageMap[p], false); if (hit) return Promise.resolve(hit); }
        if (pagePending[p]) return pagePending[p];
        var pr = fetchJson('https://api.quran.com/api/v4/verses/by_page/' + p + '?per_page=1&fields=verse_key', 8000)
            .then(function (j) {
                var k = j && j.verses && j.verses[0] && j.verses[0].verse_key;
                if (!k) throw new Error('kosong');
                return k;
            })
            .catch(function () {
                return fetchJson('https://api.alquran.cloud/v1/page/' + p + '/quran-uthmani', 12000).then(function (j) {
                    var a = j && j.data && j.data.ayahs && j.data.ayahs[0];
                    if (!a) throw new Error('kosong');
                    return a.surah.number + ':' + a.numberInSurah;
                });
            })
            .then(function (k) {
                var r = parseKey(k, false);
                if (!r) throw new Error('tidak valid');
                pageMap[p] = k;
                lsSet(PAGE_KEY, pageMap);
                return r;
            })
            .catch(function () { return estimatePage(p); })
            .then(function (r) { delete pagePending[p]; return r; });
        pagePending[p] = pr;
        return pr;
    }

    /* ------------------------------------------------------------------
       6. TAMPILAN
       ------------------------------------------------------------------ */
    var IC = {
        play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
        pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>',
        prev: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5.5" width="2.4" height="13" rx="1"/><path d="M19 6.2v11.6a.8.8 0 0 1-1.25.66l-8.2-5.8a.8.8 0 0 1 0-1.32l8.2-5.8A.8.8 0 0 1 19 6.2z"/></svg>',
        next: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="16.6" y="5.5" width="2.4" height="13" rx="1"/><path d="M5 6.2v11.6a.8.8 0 0 0 1.25.66l8.2-5.8a.8.8 0 0 0 0-1.32l-8.2-5.8A.8.8 0 0 0 5 6.2z"/></svg>',
        chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
        repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
        search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.6" y2="16.6"/></svg>',
        mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>',
        timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><polyline points="12 9 12 13 15 15"/><line x1="9" y1="2" x2="15" y2="2"/></svg>',
        close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>'
    };
    var RATES = [0.75, 1, 1.25, 1.5];
    var LOOP_LABEL = { off: 'Sekali', all: 'Lanjut', one: 'Ulang' };

    var bar = null;

    function buildBar() {
        bar = $('murottalBar');
        if (!bar) return false;
        bar.className = 'mp-bar';
        bar.innerHTML =
            '<div class="mp-top">' +
              '<button type="button" class="mp-play" id="mpPlay" aria-label="Putar murottal"></button>' +
              '<button type="button" class="mp-info" id="mpInfo" aria-expanded="false" aria-controls="mpPanel">' +
                '<span class="mp-tag" id="mpTag">Murottal</span>' +
                '<span class="mp-title"><b id="mpName"></b></span>' +
                '<span class="mp-sub" id="mpSub"></span>' +
              '</button>' +
              '<button type="button" class="mp-icon" id="mpPrev" aria-label="Surat sebelumnya">' + IC.prev + '</button>' +
              '<button type="button" class="mp-icon" id="mpNext" aria-label="Surat berikutnya">' + IC.next + '</button>' +
              '<button type="button" class="mp-icon mp-chev" id="mpToggle" aria-label="Buka pilihan murottal" aria-expanded="false" aria-controls="mpPanel">' + IC.chev + '</button>' +
            '</div>' +
            '<div class="mp-mini" aria-hidden="true"><i id="mpMini"></i></div>' +
            '<div class="mp-panel" id="mpPanel"><div class="mp-panel-in">' +
              '<button type="button" class="mp-reciter" id="mpReciter" aria-haspopup="dialog">' +
                '<span class="mp-rc-ico">' + IC.mic + '</span>' +
                '<span class="mp-rc-txt"><small>Syaikh / Qari</small><b id="mpRcName"></b></span>' +
                '<span class="mp-rc-act">Ganti</span>' +
              '</button>' +
              '<div class="mp-seek">' +
                '<span id="mpCur">0:00</span>' +
                '<input type="range" id="mpSeek" min="0" max="1000" step="1" value="0" aria-label="Geser posisi audio" style="--p:0%">' +
                '<span id="mpDur">0:00</span>' +
              '</div>' +
              '<div class="mp-opts">' +
                '<button type="button" class="mp-chip" id="mpLoop" title="Mode ulang">' + IC.repeat + '<span id="mpLoopTxt"></span></button>' +
                '<button type="button" class="mp-chip" id="mpRate" title="Kecepatan"><b id="mpRateTxt">1x</b></button>' +
                '<button type="button" class="mp-chip" id="mpSleep" title="Timer tidur">' + IC.timer + '<span id="mpSleepTxt">Timer</span></button>' +
              '</div>' +
              '<div class="mp-from">Mulai dari</div>' +
              '<div class="mp-search">' +
                '<div class="mp-modes" role="tablist" aria-label="Mulai dari">' +
                  '<button type="button" role="tab" data-mode="surat" class="on">Surat</button>' +
                  '<button type="button" role="tab" data-mode="juz">Juz</button>' +
                  '<button type="button" role="tab" data-mode="hal">Halaman</button>' +
                  '<button type="button" role="tab" data-mode="ayat">Ayat</button>' +
                '</div>' +
                '<label class="mp-input" id="mpInputWrap">' + IC.search +
                  '<input type="search" id="mpQuery" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Cari surat, juz, atau halaman">' +
                  '<button type="button" id="mpClear" aria-label="Hapus pencarian" hidden>' + IC.close + '</button>' +
                '</label>' +
              '</div>' +
              '<div class="mp-note" id="mpNote"></div>' +
              '<div class="mp-list" id="mpList" role="listbox" aria-label="Daftar surat"></div>' +
            '</div></div>';
        return true;
    }

    // ----- tampilan yang berubah-ubah -----
    function shownAyah() {
        if (mode === 'ayah') return ayCur;
        return (!loadedKey && state.ay > 1) ? state.ay : 0;
    }
    function renderHeader() {
        var s = SURAHS[state.n - 1], a = shownAyah();
        $('mpName').textContent = s.n + '. ' + s.lat;
        $('mpTag').textContent = a ? 'Murottal · Ayat ' + a : 'Murottal';
    }
    function renderState() {
        if (!bar) return;
        var btn = $('mpPlay');
        var spin = busy && !gap, playingNow = isPlaying() || gap;
        bar.classList.toggle('is-playing', playingNow && !spin);
        bar.classList.toggle('is-busy', !!spin);
        btn.innerHTML = spin ? '<span class="mp-spin" aria-hidden="true"></span>' : (playingNow ? IC.pause : IC.play);
        btn.setAttribute('aria-label', playingNow ? 'Jeda murottal' : 'Putar murottal');
        var r = effRec && usedFallback ? effRec : curRec();
        var sub = r.n;
        if (busy) sub += ' · Memuat…';
        else if (statusMsg) sub += ' · ' + statusMsg;
        else if (!loadedKey) sub += ' · Ketuk ▶ untuk memutar';
        $('mpSub').textContent = sub;
        renderHeader();
        updateProgress();
        markActive();
    }
    function renderControls() {
        if (!bar) return;
        $('mpLoopTxt').textContent = LOOP_LABEL[state.loop];
        $('mpLoop').classList.toggle('on', state.loop !== 'off');
        $('mpRateTxt').textContent = state.rate + 'x';
        $('mpRate').classList.toggle('on', state.rate !== 1);
        $('mpSleepTxt').textContent = sleepMin ? sleepMin + ' mnt' : 'Timer';
        $('mpSleep').classList.toggle('on', sleepMin > 0);
    }
    function renderReciterButton() {
        if (!bar) return;
        var r = curRec();
        $('mpRcName').textContent = r.n;
        if ($('mpSub') && !busy) renderState();
    }
    function updateProgress() {
        if (!bar) return;
        var d = audio.duration, t = audio.currentTime || 0;
        var has = isFinite(d) && d > 0 && loadedKey;
        var pct, curTxt, durTxt;
        if (mode === 'ayah' && loadedKey) {
            // mode per ayat: bilah menunjukkan posisi ayat di antara ayat yang akan diputar
            var count = ayEnd - ayStart + 1, frac = has ? Math.min(1, t / d) : 0;
            pct = Math.min(100, ((ayCur - ayStart) + frac) / count * 100);
            curTxt = 'Ay. ' + ayCur; durTxt = 'Ay. ' + ayEnd;
        } else {
            pct = has ? Math.min(100, (t / d) * 100) : 0;
            curTxt = fmt(has ? t : 0); durTxt = fmt(has ? d : 0);
        }
        $('mpMini').style.width = pct + '%';
        $('mpCur').textContent = curTxt;
        $('mpDur').textContent = durTxt;
        if (!dragging) {
            var sk = $('mpSeek');
            sk.value = Math.round(pct * 10);
            sk.style.setProperty('--p', pct + '%');
        }
    }

    // Peringatan kalau syaikh terpilih hanya mendukung audio utuh per surat
    function ayahNote() {
        var r = curRec();
        if (supportsAyah(r)) return '';
        var fb = findReciter(FALLBACK_ID);
        return '<div class="mp-warn">' + esc(r.n) + ' hanya mendukung mulai dari awal surat. Untuk mulai dari juz, halaman, atau ayat, aplikasi memakai ' +
            esc(fb ? fb.n : 'syaikh cadangan') + ' ' + '<button type="button" class="mp-link" data-act="pick">atau pilih syaikh lain</button></div>';
    }
    function startCard(act, attrs, title, sub, enabled) {
        return '<button type="button" class="mp-start" data-act="' + act + '"' + attrs + (enabled ? '' : ' disabled') + '>' +
            '<span class="mp-start-ico">' + IC.play + '</span>' +
            '<span class="mp-start-t"><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></span></button>';
    }
    function pageCardText(r, p) {
        var s = SURAHS[r.s - 1];
        return { title: 'Mulai dari awal halaman ' + p, sub: s.lat + ' ayat ' + r.a + ' · Juz ' + juzOfPage(p) + (r.approx ? ' · perkiraan' : '') };
    }

    // ----- area daftar: surat / juz / halaman / ayat -----
    function renderList(scrollToActive) {
        if (!bar) return;
        var qm = search.q.trim().match(/^(\d{1,3})\s*[:.]\s*(\d{1,3})$/);          // "36:5" -> tab Ayat
        if (qm && +qm[1] >= 1 && +qm[1] <= 114) {
            search.mode = 'ayat'; search.q = ''; $('mpQuery').value = '';
            search.ay = { s: +qm[1], a: Math.max(1, Math.min(SURAHS[+qm[1] - 1].ay, +qm[2])) };
        }
        var res = runSearch();
        var list = $('mpList'), note = $('mpNote');
        Array.prototype.forEach.call(bar.querySelectorAll('.mp-modes button'), function (b) {
            var on = b.getAttribute('data-mode') === res.mode;
            b.classList.toggle('on', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        var isAyat = res.mode === 'ayat';
        $('mpInputWrap').style.display = isAyat ? 'none' : '';
        var ph = { surat: 'Cari nama atau nomor surat', juz: 'Ketik nomor juz (1–30)', hal: 'Ketik nomor halaman (1–604)' };
        if (!isAyat) {
            $('mpQuery').placeholder = ph[res.mode];
            $('mpQuery').setAttribute('inputmode', res.mode === 'surat' ? 'search' : 'numeric');
        }
        $('mpClear').hidden = !search.q;

        if (isAyat) { note.textContent = 'Pilih surat dan nomor ayat, lalu putar.'; list.innerHTML = ayatFormHtml(); refreshAyForm(); return; }

        var html = '';
        var qEmpty = !search.q.trim();
        if (qEmpty && res.mode === 'juz') {
            html = '<div class="mp-juzgrid">';
            for (var j = 1; j <= 30; j++) html += '<button type="button" data-juz="' + j + '" title="Juz ' + j + ' · ' + SURAHS[JUZ_AYAH[j - 1][0] - 1].lat + ' ' + JUZ_AYAH[j - 1][1] + '">' + j + '</button>';
            html += '</div>';
            note.textContent = 'Pilih juz, lalu tekan "Mulai dari awal juz".';
        } else if (qEmpty && res.mode === 'hal') {
            html = '<div class="mp-empty">Ketik nomor halaman (1–604, Mushaf Madinah). Murottal akan dimulai tepat dari awal halaman itu.</div>';
            note.textContent = '';
        } else if (!res.list.length) {
            html = '<div class="mp-empty">' + esc(res.note || 'Tidak ditemukan. Coba ejaan lain, mis. "syams" / "shams".') + '</div>';
            note.textContent = '';
        } else {
            if (res.mode === 'juz' && res.juz) {
                var ja = JUZ_AYAH[res.juz - 1], js = SURAHS[ja[0] - 1];
                html += startCard('juz', ' data-j="' + res.juz + '"', 'Mulai dari awal juz ' + res.juz, js.lat + ' ayat ' + ja[1] + ' · hal ' + JUZ_START[res.juz - 1], true) + ayahNote();
            } else if (res.mode === 'hal' && res.page) {
                html += startCard('page', ' id="mpPageCard" data-p="' + res.page + '"', 'Mulai dari awal halaman ' + res.page, 'Mencari posisi halaman…', false) + ayahNote();
                resolvePage(res.page).then(function (r) {
                    var el = $('mpPageCard');
                    if (!el || el.getAttribute('data-p') !== String(res.page)) return;
                    var t = pageCardText(r, res.page);
                    el.querySelector('b').textContent = t.title;
                    el.querySelector('small').textContent = t.sub;
                    el.setAttribute('data-s', r.s); el.setAttribute('data-a', r.a);
                    el.disabled = false;
                });
            }
            note.textContent = res.note || (search.q.trim() ? res.list.length + ' surat ditemukan' : '114 surat · ketuk untuk mulai dari awal surat');
            if (res.mode === 'juz' || res.mode === 'hal') note.textContent += ' · ketuk surat = dari awal surat';
            res.list.forEach(function (s) {
                html += '<button type="button" role="option" class="mp-item" data-n="' + s.n + '">' +
                    '<span class="mp-num"><i>' + s.n + '</i></span>' +
                    '<span class="mp-it"><b>' + esc(s.lat) + '</b><small>' + s.ay + ' ayat · Hal ' + s.pg + ' · Juz ' + s.juz + '</small></span>' +
                    '<span class="mp-eq" aria-hidden="true"><u></u><u></u><u></u></span>' +
                    '<span class="mp-ar" lang="ar" dir="rtl">' + esc(s.ar) + '</span>' +
                '</button>';
            });
        }
        list.innerHTML = html;
        markActive(scrollToActive);
    }

    // ----- formulir "Ayat" -----
    function ayatFormHtml() {
        var sa = search.ay;
        var opts = SURAHS.map(function (s) {
            return '<option value="' + s.n + '"' + (s.n === sa.s ? ' selected' : '') + '>' + s.n + '. ' + esc(s.lat) + '</option>';
        }).join('');
        return '<div class="mp-ayform">' +
            '<label class="mp-field"><span>Surat</span><select id="mpAySurah" aria-label="Pilih surat">' + opts + '</select></label>' +
            '<div class="mp-field"><span>Mulai dari ayat</span>' +
              '<div class="mp-stepper">' +
                '<button type="button" id="mpAyMinus" aria-label="Kurangi ayat">−</button>' +
                '<input type="number" id="mpAyNum" inputmode="numeric" min="1" value="' + sa.a + '" aria-label="Nomor ayat">' +
                '<button type="button" id="mpAyPlus" aria-label="Tambah ayat">+</button>' +
              '</div>' +
              '<small id="mpAyMax"></small>' +
            '</div>' +
            startCard('ayat', ' id="mpAyGo"', 'Putar dari ayat', '', true) +
            ayahNote() +
        '</div>';
    }
    function refreshAyForm() {
        var sa = search.ay, s = SURAHS[sa.s - 1];
        sa.a = Math.max(1, Math.min(s.ay, sa.a || 1));
        var num = $('mpAyNum');
        if (!num) return;
        num.max = s.ay;
        if (document.activeElement !== num) num.value = sa.a;
        $('mpAyMax').textContent = 'dari ' + s.ay + ' ayat · Hal ' + s.pg + ' · Juz ' + s.juz;
        var go = $('mpAyGo');
        go.querySelector('b').textContent = 'Putar dari ayat ' + sa.a;
        go.querySelector('small').textContent = 'Surat ' + s.lat + (sa.a === 1 ? ' · dari awal surat' : '');
    }
    function playFromAyahForm() {
        var sa = search.ay;
        startLoad(sa.s, true, 0, sa.a);
    }

    function markActive(scroll) {
        if (!bar) return;
        var items = bar.querySelectorAll('.mp-item');
        var act = null;
        Array.prototype.forEach.call(items, function (el) {
            var on = parseInt(el.getAttribute('data-n'), 10) === state.n;
            el.classList.toggle('active', on);
            el.setAttribute('aria-selected', on ? 'true' : 'false');
            if (on) act = el;
        });
        if (scroll && act && state.open) {
            var list = $('mpList');
            list.scrollTop = Math.max(0, act.offsetTop - list.clientHeight / 2 + act.clientHeight / 2);
        }
    }
    function renderAll() { renderHeader(); renderControls(); renderReciterButton(); renderState(); }

    function setOpen(open) {
        state.open = open;
        bar.classList.toggle('open', open);
        $('mpInfo').setAttribute('aria-expanded', open ? 'true' : 'false');
        $('mpToggle').setAttribute('aria-expanded', open ? 'true' : 'false');
        $('mpPanel').setAttribute('aria-hidden', open ? 'false' : 'true');
        if (open) { renderList(true); setTimeout(function () { markActive(true); }, 380); }
    }

    /* ------------------------------------------------------------------
       7. LEMBAR PILIH SYAIKH
       ------------------------------------------------------------------ */
    var sheet = null, sheetOpen = false, sheetQ = '', sheetOnlyAyah = false;
    function buildSheet() {
        sheet = document.createElement('div');
        sheet.className = 'mp-sheet';
        sheet.id = 'mpSheet';
        sheet.innerHTML =
            '<div class="mp-sheet-box" role="dialog" aria-modal="true" aria-labelledby="mpSheetTitle">' +
              '<div class="mp-sheet-head"><h3 id="mpSheetTitle">Pilih Syaikh / Qari</h3>' +
                '<button type="button" class="mp-icon" id="mpSheetClose" aria-label="Tutup">' + IC.close + '</button></div>' +
              '<label class="mp-input">' + IC.search +
                '<input type="search" id="mpSheetQ" placeholder="Cari nama syaikh…" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Cari syaikh">' +
              '</label>' +
              '<button type="button" class="mp-chip mp-filter" id="mpOnlyAyah" aria-pressed="false">Hanya yang bisa mulai dari ayat / halaman / juz</button>' +
              '<div class="mp-note" id="mpSheetNote"></div>' +
              '<div class="mp-sheet-list" id="mpSheetList"></div>' +
            '</div>';
        document.body.appendChild(sheet);
        sheet.addEventListener('click', function (e) {
            if (e.target === sheet || e.target.closest('#mpSheetClose')) { closeSheet(); return; }
            var it = e.target.closest('[data-rid]');
            if (it) { chooseReciter(it.getAttribute('data-rid')); return; }
            if (e.target.closest('#mpRetryApi')) { loadApi(true); return; }
            if (e.target.closest('#mpOnlyAyah')) { sheetOnlyAyah = !sheetOnlyAyah; renderSheet(); }
        });
        $('mpSheetQ').addEventListener('input', function () { sheetQ = this.value; renderSheet(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheetOpen) closeSheet(); });
    }
    function openSheet(onlyAyah) {
        if (!sheet) buildSheet();
        sheetOpen = true; sheetQ = ''; $('mpSheetQ').value = '';
        sheetOnlyAyah = !!onlyAyah;
        sheet.classList.add('open');
        renderSheet();
        if (apiState === 'idle' || apiState === 'fail') loadApi(apiState === 'fail');
        setTimeout(function () { try { $('mpSheetList').scrollTop = 0; } catch (e) { /* abaikan */ } }, 0);
    }
    function closeSheet() { sheetOpen = false; if (sheet) sheet.classList.remove('open'); }
    function refreshPickerStatus() {
        if (!sheet || !sheetOpen) return;
        var n = $('mpSheetNote');
        if (!n) return;
        var base = ALL.length + ' syaikh tersedia';
        if (apiState === 'loading') n.textContent = base + ' · memuat daftar lengkap…';
        else if (apiState === 'fail') n.innerHTML = esc(base) + ' · daftar lengkap belum termuat <button type="button" id="mpRetryApi" class="mp-link">Coba lagi</button>';
        else n.textContent = base;
    }
    function recItem(r) {
        var on = r.id === state.rid;
        var pills = '';
        if (r.a) pills += '<span class="mp-rec-bk ay" title="Bisa mulai dari ayat, halaman, atau juz tertentu">Per ayat</span>';
        if (r.s.length) pills += '<span class="mp-rec-bk" title="Jumlah server (utama + cadangan)">' + r.s.length + ' server</span>';
        return '<button type="button" class="mp-rec' + (on ? ' active' : '') + '" data-rid="' + esc(r.id) + '">' +
            '<span class="mp-rec-ico">' + IC.mic + '</span>' +
            '<span class="mp-rec-t"><b>' + esc(r.n) + '</b>' + (r.sub ? '<small' + (r.main ? ' lang="ar" dir="auto"' : '') + '>' + esc(r.sub) + '</small>' : '') + '</span>' +
            '<span class="mp-rec-pills">' + pills + '</span>' +
            (on ? '<span class="mp-rec-ck" aria-hidden="true">✓</span>' : '') +
        '</button>';
    }
    function renderSheet() {
        if (!sheet) return;
        var sq = sheetQ.trim();
        var q = norm(sq), aq = stripArabic(sq);
        function ok(r) {
            if (sheetOnlyAyah && !r.a) return false;
            return !q && !aq || (q && norm(r.n + ' ' + (r.main ? '' : r.sub)).indexOf(q) >= 0) || (aq && stripArabic(r.ar).indexOf(aq) >= 0);
        }
        var f = $('mpOnlyAyah');
        f.classList.toggle('on', sheetOnlyAyah); f.setAttribute('aria-pressed', sheetOnlyAyah ? 'true' : 'false');
        var html = '', shown = 0;
        var main = ALL.filter(function (r) { return r.main && ok(r); });
        var rest = ALL.filter(function (r) { return !r.main && ok(r); });
        if (!q && !aq && !sheetOnlyAyah && state.recent.length) {
            var rec = state.recent.map(findReciter).filter(Boolean);
            if (rec.length) { html += '<div class="mp-grp">Terakhir dipakai</div>' + rec.map(recItem).join(''); }
        }
        if (main.length) { html += '<div class="mp-grp">Pilihan utama (' + main.length + ')</div>' + main.map(recItem).join(''); shown += main.length; }
        if (rest.length) { html += '<div class="mp-grp">Daftar lengkap (' + rest.length + ')</div>' + rest.map(recItem).join(''); shown += rest.length; }
        if (!shown) html = '<div class="mp-empty">' + (apiState === 'loading' ? 'Memuat daftar lengkap…' : 'Syaikh tidak ditemukan.') + '</div>';
        $('mpSheetList').innerHTML = html;
        refreshPickerStatus();
    }
    function chooseReciter(id) {
        var r = findReciter(id);
        if (!r) return;
        var was = isPlaying();
        // kalau sedang memutar per ayat dan syaikh baru mendukungnya, lanjut dari ayat yang sama
        var keepAyah = (mode === 'ayah' && r.a) ? ayCur : 1;
        state.rid = id;
        state.recent = [id].concat(state.recent.filter(function (x) { return x !== id; })).slice(0, 4);
        persist();
        closeSheet();
        renderReciterButton();
        if (was || busy) startLoad(state.n, true, 0, keepAyah);
        else { loadedKey = ''; statusMsg = ''; mode = 'surah'; try { audio.pause(); audio.removeAttribute('src'); audio.load(); } catch (e) { /* abaikan */ } renderAll(); }
        if (search.mode !== 'surat' && state.open) renderList(false);      // peringatan "hanya awal surat" ikut menyesuaikan
        toast('Syaikh: ' + r.n);
    }

    /* ------------------------------------------------------------------
       8. PASANG EVENT & JALANKAN
       ------------------------------------------------------------------ */
    function init() {
        if (!buildBar()) return;
        rebuild();               // mulai dari daftar pilihan utama (tanpa menunggu internet)
        renderAll();
        $('mpQuery').value = '';

        $('mpPlay').addEventListener('click', togglePlay);
        $('mpPrev').addEventListener('click', function () { playSurah(state.n - 1); });
        $('mpNext').addEventListener('click', function () { playSurah(state.n + 1); });
        $('mpInfo').addEventListener('click', function () { setOpen(!state.open); });
        $('mpToggle').addEventListener('click', function () { setOpen(!state.open); });
        $('mpReciter').addEventListener('click', function () { openSheet(false); });

        $('mpLoop').addEventListener('click', function () {
            state.loop = state.loop === 'off' ? 'all' : state.loop === 'all' ? 'one' : 'off';
            persist(); renderControls();
            toast(state.loop === 'off' ? 'Berhenti setelah surat selesai' : state.loop === 'all' ? 'Lanjut ke surat berikutnya otomatis' : 'Ulangi surat ini terus-menerus');
        });
        $('mpRate').addEventListener('click', function () {
            state.rate = RATES[(RATES.indexOf(state.rate) + 1) % RATES.length];
            audio.playbackRate = state.rate; persist(); renderControls();
        });
        $('mpSleep').addEventListener('click', function () {
            var opts = [0, 15, 30, 60];
            setSleep(opts[(opts.indexOf(sleepMin) + 1) % opts.length]);
        });

        var sk = $('mpSeek');
        function seekAyah() {
            var count = ayEnd - ayStart + 1;
            return ayStart + Math.min(count - 1, Math.floor(sk.value / 1000 * count));
        }
        sk.addEventListener('input', function () {
            dragging = true;
            sk.style.setProperty('--p', (sk.value / 10) + '%');
            if (mode === 'ayah' && loadedKey) $('mpCur').textContent = 'Ay. ' + seekAyah();
            else if (isFinite(audio.duration)) $('mpCur').textContent = fmt(audio.duration * sk.value / 1000);
        });
        sk.addEventListener('change', function () {
            if (mode === 'ayah' && loadedKey) { var a = seekAyah(); dragging = false; if (a !== ayCur) jumpToAyah(a); else updateProgress(); return; }
            if (isFinite(audio.duration) && audio.duration > 0) audio.currentTime = audio.duration * sk.value / 1000;
            dragging = false;
        });

        bar.querySelector('.mp-modes').addEventListener('click', function (e) {
            var b = e.target.closest('button[data-mode]');
            if (!b) return;
            search.mode = b.getAttribute('data-mode');
            search.q = ''; $('mpQuery').value = '';
            if (search.mode === 'ayat') search.ay = { s: state.n, a: state.ay > 0 ? state.ay : 1 };
            renderList(true);
            if (search.mode !== 'ayat') $('mpQuery').focus();
        });
        $('mpQuery').addEventListener('input', function () { search.q = this.value; renderList(false); });
        $('mpClear').addEventListener('click', function () { search.q = ''; $('mpQuery').value = ''; renderList(true); $('mpQuery').focus(); });

        var listEl = $('mpList');
        listEl.addEventListener('click', function (e) {
            var jb = e.target.closest('[data-juz]');
            if (jb) { search.q = jb.getAttribute('data-juz'); $('mpQuery').value = search.q; renderList(false); return; }
            var act = e.target.closest('[data-act]');
            if (act) {
                var kind = act.getAttribute('data-act');
                if (kind === 'pick') { openSheet(true); return; }
                if (act.disabled) return;
                if (kind === 'juz') {
                    var j = parseInt(act.getAttribute('data-j'), 10), ja = JUZ_AYAH[j - 1];
                    startLoad(ja[0], true, 0, ja[1]); return;
                }
                if (kind === 'page') {
                    var ps = parseInt(act.getAttribute('data-s'), 10), pa = parseInt(act.getAttribute('data-a'), 10);
                    if (ps) startLoad(ps, true, 0, pa);
                    return;
                }
                if (kind === 'ayat') { playFromAyahForm(); return; }
            }
            if (e.target.closest('#mpAyMinus')) { search.ay.a -= 1; refreshAyForm(); $('mpAyNum').value = search.ay.a; return; }
            if (e.target.closest('#mpAyPlus')) { search.ay.a += 1; refreshAyForm(); $('mpAyNum').value = search.ay.a; return; }
            var it = e.target.closest('.mp-item');
            if (!it) return;
            var n = parseInt(it.getAttribute('data-n'), 10);
            if (n === state.n && loadedKey && mode === 'surah') { togglePlay(); } else { startLoad(n, true); }
        });
        listEl.addEventListener('change', function (e) {
            if (e.target.id === 'mpAySurah') { search.ay = { s: parseInt(e.target.value, 10), a: 1 }; refreshAyForm(); $('mpAyNum').value = 1; }
        });
        listEl.addEventListener('input', function (e) {
            if (e.target.id === 'mpAyNum') { var v = parseInt(e.target.value, 10); if (v >= 1) { search.ay.a = v; refreshAyForm(); } }
        });
        listEl.addEventListener('focusout', function (e) {
            if (e.target.id === 'mpAyNum') { refreshAyForm(); e.target.value = search.ay.a; }
        });
        listEl.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' && e.target.id === 'mpAyNum') { e.preventDefault(); refreshAyForm(); playFromAyahForm(); }
        });

        // Murottal dijeda saat pengguna meninggalkan Menu Utama (supaya tidak bentrok dengan audio pelajaran)
        var menu = $('menu-screen');
        if (menu && typeof MutationObserver !== 'undefined') {
            new MutationObserver(function () {
                if (!menu.classList.contains('active') && isPlaying()) audio.pause();
            }).observe(menu, { attributes: true, attributeFilter: ['class'] });
        }
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.open && !sheetOpen) setOpen(false); });

        if (window.requestIdleCallback) window.requestIdleCallback(function () { loadApi(false); }, { timeout: 4000 });
        else setTimeout(function () { loadApi(false); }, 1500);
    }

    // Untuk pengujian / panggilan dari berkas lain
    window.TartiliMurottal = {
        play: function (n, ayah) { startLoad(n || state.n, true, 0, ayah); },
        pause: function () { audio.pause(); },
        toggle: togglePlay,
        surahs: SURAHS,
        search: function (q, mode) { search.q = q; search.mode = mode || 'surat'; return runSearch(); },
        resolvePage: resolvePage
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
