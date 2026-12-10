/* =====================================================
   WAJAH.JS — pendaftaran wajah & absensi wajah (face-api.js)
   Dipakai oleh script.js: daftarWajahSaya(), daftarWajahDari(u), mulaiPemindaian(kunci, kembali)
   Mesin & model dimuat dari CDN saat pertama dipakai (± 7 MB, lalu tersimpan di cache browser).
   ===================================================== */
(function () {
    'use strict';
    /* ---- PENGATURAN (boleh diubah) ---- */
    const VERSI = '1.7.12';
    const URL_LIB = ['https://cdn.jsdelivr.net/npm/@vladmandic/face-api@' + VERSI + '/dist/face-api.js',
                     'https://unpkg.com/@vladmandic/face-api@' + VERSI + '/dist/face-api.js'];
    const URL_MODEL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@' + VERSI + '/model/';
    // Hosting model sendiri? Taruh file di folder  models/  lalu ganti baris di atas dengan:  const URL_MODEL = BASE + 'models/';
    const JUMLAH_SAMPEL = 5;       // berapa foto wajah disimpan saat mendaftar
    const SELISIH_AMAN = 0.04;     // jarak minimal antara kandidat terbaik & kedua (mencegah salah orang)
    const EAR_TUTUP = 0.21, EAR_BUKA = 0.26;   // ambang kedip mata

    /* ---- memuat mesin ---- */
    let siap = null;
    const muatSkrip = src => new Promise((ok, gagal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => gagal(new Error('gagal memuat ' + src)); document.head.appendChild(s); });
    function muatMesin(info) {
        if (siap) return siap;
        siap = (async () => {
            if (!window.faceapi) {
                let err;
                for (const u of URL_LIB) { try { await muatSkrip(u); err = null; break; } catch (e) { err = e; } }
                if (err) throw new Error('Mesin pengenal wajah tidak bisa dimuat. Periksa koneksi internet.');
            }
            if (info) info('Memuat model pengenal wajah… (pertama kali agak lama)');
            await Promise.all([faceapi.nets.tinyFaceDetector.loadFromUri(URL_MODEL), faceapi.nets.faceLandmark68TinyNet.loadFromUri(URL_MODEL), faceapi.nets.faceRecognitionNet.loadFromUri(URL_MODEL)]);
        })().catch(e => { siap = null; throw e; });
        return siap;
    }
    const opsi = () => new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 });

    /* ---- kamera ---- */
    async function bukaKamera(video) {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
            throw new Error('Kamera tidak tersedia. Buka website lewat alamat HTTPS (bukan http) dan pakai browser terbaru.');
        try {
            const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
            video.srcObject = st; video.muted = true; video.setAttribute('playsinline', ''); await video.play();
            return st;
        } catch (e) {
            const n = e && e.name;
            throw new Error(n === 'NotAllowedError' ? 'Izin kamera ditolak. Izinkan kamera pada ikon gembok di address bar, lalu coba lagi.'
                : n === 'NotFoundError' ? 'Kamera tidak ditemukan di perangkat ini.'
                : n === 'NotReadableError' ? 'Kamera sedang dipakai aplikasi lain.' : 'Kamera gagal dibuka: ' + (e && e.message || e));
        }
    }
    const hentikan = st => { try { st && st.getTracks().forEach(t => t.stop()); } catch (e) {} };
    const ear = p => {   // p = 6 titik mata
        const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
        return (d(p[1], p[5]) + d(p[2], p[4])) / (2 * d(p[0], p[3]));
    };
    const earWajah = f => { const P = f.landmarks.positions; return (ear(P.slice(36, 42)) + ear(P.slice(42, 48))) / 2; };
    const bulat = d => Array.from(d, v => Math.round(v * 10000) / 10000);
    const jarak = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) { const x = a[i] - b[i]; s += x * x; } return Math.sqrt(s); };
    const tunda = ms => new Promise(r => setTimeout(r, ms));
    const kunciUser = u => (typeof kunciKelompok === 'function') ? kunciKelompok(u) : '';

    function modalKamera(judul, bawah) {
        const m = bukaModal(`<h3>${esc(judul)}</h3>
            <div class="kamera"><video autoplay muted playsinline></video><div class="kamera-bingkai"></div></div>
            <div class="kamera-info" id="wjInfo" role="status">Menyiapkan kamera…</div>${bawah || ''}
            <div class="modal-aksi"><button class="btn btn-kecil btn-abu" id="wjTutup">Tutup</button></div>`);
        return { m, video: m.querySelector('video'), info: t => { const e = m.querySelector('#wjInfo'); if (e) e.textContent = t; }, tutup: m.querySelector('#wjTutup') };
    }

    /* =====================================================
       PENDAFTARAN WAJAH
       ===================================================== */
    async function daftarWajahUntuk(u) {
        const target = akunList.find(x => x.username === u.username); if (!target) return;
        const ui = modalKamera('Daftarkan Wajah: ' + target.nama,
            '<div class="hint-teks" style="text-align:center;margin-top:.4rem" id="wjProg">0 / ' + JUMLAH_SAMPEL + ' sampel</div>');
        let st = null, jalan = true; const sampel = [];
        const selesai = () => { jalan = false; hentikan(st); ui.m.remove(); };
        ui.tutup.onclick = selesai;
        try {
            ui.info('Memuat mesin pengenal wajah…'); await muatMesin(ui.info);
            st = await bukaKamera(ui.video);
        } catch (e) { ui.info('❌ ' + e.message); return; }
        ui.info('Hadapkan wajah ke kamera. Tahan sebentar lalu sedikit miringkan kepala.');
        let terakhir = 0;
        while (jalan) {
            await tunda(250);
            if (!jalan || ui.video.readyState < 2) continue;
            let hasil;
            try { hasil = await faceapi.detectAllFaces(ui.video, opsi()).withFaceLandmarks(true).withFaceDescriptors(); } catch (e) { continue; }
            if (hasil.length === 0) { ui.info('Wajah belum terdeteksi. Pastikan cahaya cukup.'); continue; }
            if (hasil.length > 1) { ui.info('Terdeteksi lebih dari satu wajah. Harus satu orang saja.'); continue; }
            if (hasil[0].detection.score < 0.6) { ui.info('Wajah kurang jelas, dekatkan dan hadap lurus.'); continue; }
            if (Date.now() - terakhir < 700) continue;
            terakhir = Date.now(); sampel.push(bulat(hasil[0].descriptor));
            const p = ui.m.querySelector('#wjProg'); if (p) p.textContent = sampel.length + ' / ' + JUMLAH_SAMPEL + ' sampel';
            ui.info('Sampel ' + sampel.length + ' tersimpan. Ubah sedikit posisi kepala…');
            if (sampel.length >= JUMLAH_SAMPEL) break;
        }
        if (!jalan) return;
        target.wajah = sampel;
        if (typeof akunAktif !== 'undefined' && akunAktif && akunAktif.username === target.username) akunAktif.wajah = sampel;
        simpan('dataAkunSMA', akunList);
        selesai();
        toast('✅ Wajah ' + target.nama + ' berhasil didaftarkan', 'sukses');
        if (typeof renderInfoAkun === 'function') renderInfoAkun();
        if (document.getElementById('area-absensi') && typeof halamanAbsensi === 'function') halamanAbsensi();
    }
    window.daftarWajahSaya = function () {
        segarkan(); if (!akunAktif) { toast('Silakan login dulu', 'peringatan'); return; }
        return daftarWajahUntuk(akunAktif);
    };
    window.daftarWajahDari = function (u) {
        segarkan();
        if (!akunAktif || !(typeof bolehUbah === 'function' && bolehUbah(akunAktif, kunciUser(u)))) { toast('Anda tidak berwenang mendaftarkan wajah ini', 'galat'); return; }
        return daftarWajahUntuk(u);
    };

    /* =====================================================
       PEMINDAIAN (kamera operator: guru/wali kelas atau Super Admin)
       ===================================================== */
    window.mulaiPemindaian = async function (kunci, kembali) {
        segarkan();
        if (!akunAktif || !bolehOperasi(akunAktif, kunci)) { toast('Anda tidak berwenang memulai absensi wajah untuk kelompok ini', 'galat'); return; }
        if (KONFIG.wajahAktif === false) { toast('Absensi wajah sedang dinonaktifkan Super Admin', 'peringatan'); return; }
        const ui = modalKamera('Absensi Wajah', '<div id="wjDaftar" class="hint-teks" style="margin-top:.6rem;max-height:120px;overflow:auto"></div>');
        let st = null, jalan = true, hb = null;
        const berhenti = () => { if (!jalan) return; jalan = false; clearInterval(hb); hentikan(st); setSesi(kunci, false); ui.m.remove(); if (kembali) kembali(); };
        ui.tutup.onclick = berhenti;
        try {
            ui.info('Memuat mesin pengenal wajah…'); await muatMesin(ui.info);
            st = await bukaKamera(ui.video);
        } catch (e) { ui.info('❌ ' + e.message); setSesi(kunci, false); return; }
        setSesi(kunci, true); hb = setInterval(() => setSesi(kunci, true), 5000);

        const ambang = KONFIG.ambangWajah || 0.5;
        const galeri = anggotaKelompok(kunci).filter(u => u.wajah && u.wajah.length).map(u => ({ u, d: u.wajah.map(a => Float32Array.from(a)) }));
        if (!galeri.length) ui.info('⚠️ Belum ada anggota yang mendaftarkan wajah. Daftarkan wajah dulu di tabel.');
        else ui.info(KONFIG.antiFoto ? 'Hadapkan wajah ke kamera, lalu berkedip satu kali.' : 'Hadapkan wajah ke kamera.');
        const lacak = {}, tercatat = [];   // lacak[username] = { n: cocok berturut-turut, tutup, kedip }
        let sepi = 0;
        while (jalan) {
            await tunda(200);
            if (!jalan || ui.video.readyState < 2) continue;
            if (KONFIG.wajahAktif === false || (typeof KONFIG !== 'undefined' && muat('dataKonfig', {}).wajahAktif === false)) { toast('Absensi wajah dinonaktifkan Super Admin', 'peringatan'); berhenti(); return; }
            let hasil;
            try { hasil = await faceapi.detectAllFaces(ui.video, opsi()).withFaceLandmarks(true).withFaceDescriptors(); } catch (e) { continue; }
            if (!hasil.length) { if (++sepi % 15 === 0 && !tercatat.length) ui.info(KONFIG.antiFoto ? 'Menunggu wajah… lalu berkedip satu kali.' : 'Menunggu wajah…'); Object.keys(lacak).forEach(k => lacak[k].n = 0); continue; }
            sepi = 0; const anti = !!KONFIG.antiFoto;   // dibaca ulang tiap frame
            for (const f of hasil) {
                if (!galeri.length) break;
                // cari kandidat terbaik per orang
                const urut = galeri.map(g => ({ g, j: Math.min.apply(null, g.d.map(x => jarak(x, f.descriptor))) })).sort((a, b) => a.j - b.j);
                const best = urut[0], kedua = urut[1];
                if (best.j > ambang) { continue; }
                if (kedua && kedua.j - best.j < SELISIH_AMAN) { ui.info('Wajah mirip beberapa orang, hadap lurus & lebih dekat.'); continue; }
                const u = best.g.u, L = lacak[u.username] = lacak[u.username] || { n: 0, tutup: false, kedip: false };
                if (absenHariIni(u.username) && !tercatat.includes(u.username)) { ui.info(u.nama + ' sudah absen hari ini.'); continue; }
                if (tercatat.includes(u.username)) continue;
                L.n++;
                const e = earWajah(f);
                if (e < EAR_TUTUP) L.tutup = true; else if (L.tutup && e > EAR_BUKA) L.kedip = true;
                if (anti && !L.kedip) { ui.info(u.nama + ' terdeteksi. Berkedip satu kali…'); continue; }
                if (L.n < 2) continue;
                segarkan();
                const skor = Math.max(0, Math.min(100, Math.round((1 - best.j / (ambang * 2)) * 100)));
                const r = catatHadirOleh(u, 'wajah', { skorWajah: skor, anti: anti && L.kedip });
                tercatat.push(u.username);
                if (r) {
                    kartuHadir(u, r);
                    ui.info('✅ ' + u.nama + ' — HADIR' + (r.terlambat ? ' (terlambat)' : ''));
                    const d = ui.m.querySelector('#wjDaftar'); if (d) d.insertAdjacentHTML('afterbegin', '<div>✅ ' + esc(u.nama) + ' • ' + esc(r.jam) + '</div>');
                    if (kembali) kembali();
                }
            }
        }
    };
})();
