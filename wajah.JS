/* =====================================================
   ABSENSI WAJAH (face-api.js, berjalan di browser)
   - Pendaftaran wajah: 4 pose dengan penanda kemajuan
   - Pemindaian kios: banyak wajah, anti-foto (kedip), konfirmasi 2x,
     blok notifikasi langsung di kamera, progres kelas, ringkasan sesi
   - Berhenti otomatis bila Super Admin menonaktifkan absensi wajah
   ===================================================== */
const FACE_CDN = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.12";
// Urutan percobaan: CDN 1 -> CDN 2 -> salinan di hosting sendiri (folder face-api/ berisi dist/ dan model/, untuk jaringan yang memblokir CDN)
const FACE_SUMBER = [FACE_CDN, "https://unpkg.com/@vladmandic/face-api@1.7.12", (typeof BASE !== 'undefined' ? BASE : '../') + 'face-api'];
let faceSiap = false, suaraScan = true, ucapScan = false;
const jeda = ms => new Promise(r => setTimeout(r, ms));

(function () {
    const st = document.createElement('style');
    st.textContent = `
    .kamera-overlay{position:absolute;inset:0;width:100%;height:100%;transform:scaleX(-1);pointer-events:none}
    .scan-chip{position:absolute;top:10px;left:10px;z-index:3;display:inline-flex;align-items:center;gap:.4rem;padding:.25rem .8rem;border-radius:999px;font-size:.78rem;font-weight:700;background:rgba(0,0,0,.6);color:#fff;backdrop-filter:blur(4px)}
    .scan-chip.ada{background:rgba(62,122,95,.9)}
    .scan-banner{position:absolute;left:10px;right:10px;bottom:10px;z-index:3;display:flex;align-items:center;gap:.8rem;padding:.7rem .9rem;border-radius:14px;color:#fff;
        background:rgba(15,30,24,.92);border-left:5px solid #78B697;transform:translateY(130%);opacity:0;transition:transform .4s cubic-bezier(.22,.8,.3,1),opacity .3s;pointer-events:none}
    .scan-banner.tampil{transform:none;opacity:1}
    .scan-banner i{font-size:1.5rem}
    .scan-banner b{display:block;line-height:1.25}
    .scan-banner small{display:block;opacity:.85;line-height:1.3}
    .scan-banner.ok{border-left-color:#4CAF50}.scan-banner.ok i{color:#6fdc8c}
    .scan-banner.info{border-left-color:#64B5F6}.scan-banner.info i{color:#64B5F6}
    .scan-banner.warn{border-left-color:#FB8C00}.scan-banner.warn i{color:#FB8C00}
    .scan-banner.bad{border-left-color:#E53935}.scan-banner.bad i{color:#ef6b66}
    .scan-prog{margin-top:.8rem}
    .scan-stat{display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem;margin:.6rem 0}
    .scan-stat div{text-align:center;background:var(--abu-lembut);border:1px solid var(--abu-gelap);border-radius:10px;padding:.35rem .2rem}
    .scan-stat b{display:block;font-family:var(--font-judul);font-size:1.3rem;line-height:1.2}
    .scan-stat small{font-size:.68rem;color:var(--teks-redup)}
    .kios-opsi{display:flex;align-items:center;gap:.5rem;margin:.4rem 1rem 0 0;font-weight:500;font-size:.85rem;display:inline-flex}
    .kios-opsi input{width:auto}
    .kios-item i{margin-right:.4rem}
    .kios-item.ok i{color:#3E7A5F}.kios-item.info i{color:#35566B}.kios-item.warn i{color:#FB8C00}.kios-item.bad i{color:#A8412F}
    .scan-belum{display:inline-block;margin:.15rem .25rem .15rem 0;padding:.05rem .6rem;border-radius:999px;border:1px solid var(--abu-gelap);font-size:.8rem}
    details.scan-detail{margin:.6rem 0}details.scan-detail summary{cursor:pointer;font-weight:600;font-size:.9rem}
    .pose-titik{display:flex;justify-content:center;gap:.5rem;margin-top:.7rem}
    .pose-titik i{width:12px;height:12px;border-radius:50%;background:var(--abu-gelap);transition:background .3s,transform .3s}
    .pose-titik i.aktif{background:var(--emas);transform:scale(1.35)}
    .pose-titik i.ok{background:#3E7A5F}
    `;
    document.head.appendChild(st);
})();

function muatSkrip(src) {
    return new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = src; s.onload = res; s.onerror = () => rej(new Error('Gagal memuat pustaka wajah (cek internet)'));
        document.head.appendChild(s);
    });
}
async function siapkanFace(setInfo) {
    if (faceSiap) return;
    if (!window.faceapi) {
        setInfo('Memuat pustaka pengenal wajah...');
        let galat = null;
        for (const sumber of FACE_SUMBER) { try { await muatSkrip(sumber + '/dist/face-api.js'); galat = null; break; } catch (e) { galat = e; } }
        if (galat) throw galat;
    }
    if (faceapi.tf) {   // pilih mesin hitung: GPU (webgl); bila tidak ada pakai CPU
        try { await faceapi.tf.setBackend('webgl'); await faceapi.tf.ready(); }
        catch (e) { try { await faceapi.tf.setBackend('cpu'); await faceapi.tf.ready(); } catch (e2) {} }
    }
    setInfo('Memuat model (pertama kali agak lama)...');
    let galatModel = null;
    for (const sumber of FACE_SUMBER) {
        const url = sumber + '/model';
        try {
            await Promise.all([
                faceapi.nets.tinyFaceDetector.loadFromUri(url),
                faceapi.nets.faceLandmark68Net.loadFromUri(url),
                faceapi.nets.faceRecognitionNet.loadFromUri(url)
            ]);
            galatModel = null; break;
        } catch (e) { galatModel = e; }
    }
    if (galatModel) throw new Error('Model wajah gagal dimuat (jaringan memblokir CDN?). Buka pages/cek-wajah.html untuk diagnosa.');
    faceSiap = true;
}
function pesanKamera(e) {
    return (e.name === 'NotAllowedError' ? 'Izin kamera ditolak.' : e.message) + ' Kamera hanya jalan di HTTPS atau localhost.';
}

/* ---------- Bunyi, getar, suara ---------- */
function nada(jenis) {
    if (!suaraScan) return;
    try {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        nada.c = nada.c || new AC(); const c = nada.c; if (c.state === 'suspended') c.resume();
        const seq = jenis === 'ok' ? [[660, 0, .1], [990, .11, .14]] : jenis === 'bad' ? [[220, 0, .18], [165, .2, .22]] : [[520, 0, .1]];
        seq.forEach(([f, t, d]) => {
            const o = c.createOscillator(), g = c.createGain();
            o.type = jenis === 'bad' ? 'sawtooth' : 'sine'; o.frequency.value = f; g.gain.value = .07;
            o.connect(g); g.connect(c.destination); o.start(c.currentTime + t); o.stop(c.currentTime + t + d);
        });
        if (navigator.vibrate) navigator.vibrate(jenis === 'ok' ? [60, 40, 60] : jenis === 'bad' ? 200 : 40);
    } catch (e) {}
}
const bip = () => nada('info');
function ucap(teks) {
    if (!ucapScan || !('speechSynthesis' in window)) return;
    try { const u = new SpeechSynthesisUtterance(teks); u.lang = 'id-ID'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
}
const jarakTitik = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function earMata(p) { return (jarakTitik(p[1], p[5]) + jarakTitik(p[2], p[4])) / (2 * jarakTitik(p[0], p[3])); }

/* ---------- Pendaftaran wajah ---------- */
const LANGKAH_WAJAH = ['Hadap lurus ke kamera', 'Tengok sedikit ke kiri', 'Tengok sedikit ke kanan', 'Hadap lurus lagi dan tersenyum'];

function ambilWajah(judul) {
    return new Promise(resolve => {
        const m = bukaModal(`<h3><i class="fa fa-camera"></i> ${esc(judul)}</h3>
            <div class="kamera"><video autoplay muted playsinline></video><div class="kamera-bingkai"></div></div>
            <div class="pose-titik" id="pTitik">${LANGKAH_WAJAH.map(() => '<i></i>').join('')}</div>
            <p class="kamera-info" id="kamInfo">Menyiapkan...</p>
            <div class="modal-aksi"><button class="btn btn-kecil btn-abu" data-k="batal">Batal</button>
            <button class="btn btn-kecil" data-k="mulai" disabled>Mulai Pindai</button></div>`);
        const video = $('video', m), info = $('#kamInfo', m), btnMulai = $('[data-k=mulai]', m), titik = $$('#pTitik i', m);
        let stream = null, tutup = false, sibuk = false;
        const tandaiTitik = n => titik.forEach((t, i) => { t.classList.toggle('ok', i < n); t.classList.toggle('aktif', i === n); });
        const selesai = h => { tutup = true; if (stream) stream.getTracks().forEach(t => t.stop()); m.remove(); resolve(h); };
        m.addEventListener('click', e => {
            const k = e.target.dataset.k;
            if (k === 'batal') selesai(null);
            if (k === 'mulai' && !sibuk) pindai();
        });
        (async () => {
            try {
                await siapkanFace(t => { info.textContent = t; });
                if (tutup) return;
                stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 } } });
                if (tutup) { stream.getTracks().forEach(t => t.stop()); return; }
                video.srcObject = stream;
                info.textContent = 'Posisikan wajah di dalam bingkai (cahaya cukup, tanpa masker), lalu tekan Mulai Pindai. Anda akan diarahkan 4 pose.';
                btnMulai.disabled = false;
            } catch (e) { info.textContent = '❌ ' + pesanKamera(e); }
        })();
        async function pindai() {
            sibuk = true; btnMulai.disabled = true;
            const sampel = []; let coba = 0;
            const opsi = new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 });
            while (!tutup && sampel.length < LANGKAH_WAJAH.length && coba < 120) {
                coba++;
                tandaiTitik(sampel.length);
                info.textContent = `(${sampel.length + 1}/${LANGKAH_WAJAH.length}) ${LANGKAH_WAJAH[sampel.length]}`;
                const det = await faceapi.detectSingleFace(video, opsi).withFaceLandmarks().withFaceDescriptor();
                if (tutup) return;
                if (!det) { info.textContent = 'Wajah belum terdeteksi. Hadap ke kamera dan pastikan cahaya cukup...'; await jeda(300); continue; }
                if (det.detection.box.width < video.videoWidth * 0.2) { info.textContent = 'Wajah terlalu kecil. Dekatkan wajah ke kamera...'; await jeda(400); continue; }
                if (det.detection.score < 0.6) { info.textContent = 'Wajah kurang jelas. Tambah cahaya atau lepas masker/kacamata gelap...'; await jeda(400); continue; }
                sampel.push(Array.from(det.descriptor).map(x => Math.round(x * 1000) / 1000));
                tandaiTitik(sampel.length);
                if (sampel.length < LANGKAH_WAJAH.length) {
                    info.textContent = `✔ Pose ${sampel.length} terekam. Bersiap: ${LANGKAH_WAJAH[sampel.length]}`;
                    bip(); await jeda(1800);
                }
            }
            if (tutup) return;
            if (sampel.length < LANGKAH_WAJAH.length) { info.textContent = 'Wajah tidak terdeteksi dengan baik. Coba lagi.'; sibuk = false; btnMulai.disabled = false; return; }
            nada('ok');
            selesai(sampel);
        }
    });
}

async function daftarWajahDari(u) {
    const sendiri = akunAktif && u.username === akunAktif.username;
    const h = await ambilWajah(sendiri ? 'Daftarkan Wajah Saya' : 'Daftarkan Wajah — ' + u.nama);
    if (!h) return;
    segarkan();
    const target = akunList.find(x => x.username === u.username);
    if (!target) return;

    const baru = new Float32Array(h[0]);
    let mirip = null;
    akunList.forEach(x => {
        if (x.username === target.username || !x.wajah || !x.wajah.length) return;
        x.wajah.forEach(d => {
            const j = faceapi.euclideanDistance(baru, new Float32Array(d));
            if (j < 0.4 && (!mirip || j < mirip.j)) mirip = { x, j };
        });
    });
    if (mirip && !(await konfirmasi(`Wajah ini sangat mirip dengan akun "${mirip.x.nama}".\nPastikan ini orang yang benar, bukan wajah orang lain.\n\nTetap simpan?`, 'Tetap simpan'))) return;

    target.wajah = h;
    simpan('dataAkunSMA', akunList);
    toast('✅ Wajah ' + (sendiri ? 'Anda' : target.nama) + ' berhasil didaftarkan', 'sukses');
    if ($('#area-absensi')) halamanAbsensi();
    if (typeof renderInfoAkun === 'function') renderInfoAkun();
}
const daftarWajahSaya = () => daftarWajahDari(akunAktif);

/* ---------- Pemindaian kios (oleh operator) ---------- */
async function mulaiPemindaian(kunci, setelah) {
    segarkan();
    if (KONFIG.wajahAktif === false) { toast('Absensi wajah sedang dinonaktifkan oleh Super Admin. Gunakan token.', 'peringatan'); return; }
    if (!bolehOperasi(akunAktif, kunci)) { toast('Anda tidak berwenang menjalankan absensi wajah untuk kelompok ini', 'galat'); return; }
    const semua = anggotaKelompok(kunci);
    const terdaftar = semua.filter(u => u.wajah && u.wajah.length);
    if (!terdaftar.length) { toast('Belum ada anggota yang mendaftarkan wajah. Gunakan tombol "Daftarkan" di tabel.', 'peringatan'); return; }
    const lain = akunList.filter(u => u.status === 'aktif' && u.wajah && u.wajah.length && !semua.some(s => s.username === u.username));

    const m = bukaModal(`<h3><i class="fa fa-video-camera"></i> Absensi Wajah — ${esc(pecahKunci(kunci)[1])}</h3>
        <div class="kamera" id="kBox"><video autoplay muted playsinline></video><canvas class="kamera-overlay"></canvas>
            <div class="scan-chip" id="kChip"><i class="fa fa-spinner fa-spin"></i> Menyiapkan…</div>
            <div class="scan-banner" id="kBanner"></div></div>
        <p class="kamera-info" id="kInfo">Menyiapkan...</p>
        <div class="scan-prog"><div class="bar-aksi" style="margin-bottom:0"><b id="kProgTeks">0 dari ${semua.length} sudah tercatat</b><span class="hint" id="kProgPct">0%</span></div>
            <div class="progres"><i id="kProgBar" style="width:0%"></i></div></div>
        <div class="scan-stat"><div><b id="sOk">0</b><small>Tercatat sesi ini</small></div><div><b id="sSudah">0</b><small>Sudah tercatat</small></div>
            <div><b id="sTdk">0</b><small>Tidak dikenal</small></div><div><b id="sBelum">0</b><small>Belum hadir</small></div></div>
        <div><label class="kios-opsi"><input type="checkbox" id="kAnti" ${KONFIG.antiFoto ? 'checked' : ''}> Anti-foto (berkedip)</label>
            <label class="kios-opsi"><input type="checkbox" id="kSuara" ${suaraScan ? 'checked' : ''}> Suara</label>
            <label class="kios-opsi"><input type="checkbox" id="kUcap" ${ucapScan ? 'checked' : ''}> Ucapkan nama</label></div>
        <div class="kios"><div class="kios-daftar" id="kDaftar" style="margin-top:.6rem"><p class="hint-teks">Belum ada aktivitas.</p></div></div>
        <details class="scan-detail"><summary>Belum hadir (<span id="kBelumN">0</span>)</summary><div id="kBelum" style="margin-top:.4rem"></div></details>
        <div class="modal-aksi"><button class="btn btn-kecil btn-merah" data-k="stop">Hentikan Sesi</button></div>`);
    m.firstElementChild.classList.add('lebar');
    const q = s => $(s, m);
    const video = q('video'), canvas = q('canvas'), info = q('#kInfo'), daftar = q('#kDaftar');
    let stream = null, tutup = false, hb = null, jumlah = 0, sudah = 0, tdkN = 0, tracks = [], cekMode = 0, terakhirRefresh = 0, chipLama = '', bannerT = null, logN = 0;
    const lastNotif = {};

    const set = (id, v) => { const e = q(id); if (e) e.textContent = v; };
    const perbarui = () => {
        const adaSet = new Set(muat('dataAbsensi', []).filter(d => d.tanggal === hariIni()).map(d => d.pengguna));
        const hadir = semua.filter(u => adaSet.has(u.username)).length, belum = semua.filter(u => !adaSet.has(u.username));
        const pct = semua.length ? Math.round(hadir / semua.length * 100) : 0;
        set('#kProgTeks', hadir + ' dari ' + semua.length + ' sudah tercatat'); set('#kProgPct', pct + '%');
        const bar = q('#kProgBar'); if (bar) bar.style.width = pct + '%';
        set('#sOk', jumlah); set('#sSudah', sudah); set('#sTdk', tdkN); set('#sBelum', belum.length); set('#kBelumN', belum.length);
        const kb = q('#kBelum');
        if (kb) kb.innerHTML = belum.map(u => `<span class="scan-belum">${esc(u.nama)}${u.wajah && u.wajah.length ? '' : ' <small class="hint">(wajah belum terdaftar)</small>'}</span>`).join('') || '<small class="hint">Semua sudah tercatat 🎉</small>';
    };
    const banner = (jenis, ikon, judul, sub) => {
        const b = q('#kBanner'); if (!b) return;
        b.className = 'scan-banner'; void b.offsetWidth;
        b.className = 'scan-banner tampil ' + jenis;
        b.innerHTML = `<i class="fa ${ikon}"></i><div><b>${esc(judul)}</b><small>${esc(sub || '')}</small></div>`;
        clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove('tampil'), 2800);
    };
    const catat = (jenis, ikon, nama, ket) => {
        if (logN === 0) daftar.innerHTML = ''; logN++;
        daftar.insertAdjacentHTML('afterbegin', `<div class="kios-item ${jenis}"><span><i class="fa ${ikon}"></i><b>${esc(nama)}</b></span><span>${ket}</span></div>`);
        while (daftar.children.length > 50) daftar.lastElementChild.remove();
    };
    const sendiriNotif = (label, ms) => { const n = Date.now(); if (lastNotif[label] && n - lastNotif[label] < ms) return false; lastNotif[label] = n; return true; };

    const tampilRingkasan = () => {
        const adaSet = new Set(muat('dataAbsensi', []).filter(d => d.tanggal === hariIni()).map(d => d.pengguna));
        const belum = semua.filter(u => !adaSet.has(u.username));
        const bisaAlpa = belum.length && typeof pantau !== 'undefined' && pantau.filter === kunci && pantau.tanggal === hariIni();
        const mm = bukaModal(`<h3><i class="fa fa-clipboard"></i> Ringkasan Sesi Absensi Wajah</h3>
            <div class="stat-grid"><div class="stat"><b>${jumlah}</b><small>Tercatat hadir</small></div><div class="stat"><b>${sudah}</b><small>Sudah tercatat</small></div>
                <div class="stat"><b>${tdkN}</b><small>Wajah tidak dikenal</small></div><div class="stat"><b>${belum.length}</b><small>Belum hadir</small></div></div>
            ${belum.length ? `<p><b>Belum tercatat (${belum.length}):</b></p><p class="hint-teks">${belum.map(u => esc(u.nama)).join(', ')}</p>` : '<p>🎉 Semua anggota sudah tercatat.</p>'}
            <div class="modal-aksi">${bisaAlpa ? '<button class="btn btn-kecil btn-kuning" data-x="alpa">Tandai yang belum hadir sebagai alpa</button>' : ''}<button class="btn btn-kecil" data-x="tutup">Tutup</button></div>`);
        mm.addEventListener('click', async e => {
            const x = e.target.dataset.x;
            if (x === 'tutup' || e.target === mm) mm.remove();
            else if (x === 'alpa') { mm.remove(); await tandaiAlpa(); }
        });
    };

    const lepas = () => { if (!tutup) setSesi(kunci, false); };
    addEventListener('beforeunload', lepas);
    const hentikan = () => {
        if (tutup) return;
        tutup = true;
        if (hb) clearInterval(hb);
        if (stream) stream.getTracks().forEach(t => t.stop());
        setSesi(kunci, false);
        removeEventListener('beforeunload', lepas);
        try { speechSynthesis.cancel(); } catch (e) {}
        m.remove();
        if (setelah) setelah();
        if (jumlah || sudah || tdkN) tampilRingkasan();
    };
    m.addEventListener('click', e => { if (e.target.dataset.k === 'stop') hentikan(); });
    m.addEventListener('change', e => {
        if (e.target.id === 'kSuara') suaraScan = e.target.checked;
        else if (e.target.id === 'kUcap') ucapScan = e.target.checked;
    });

    try {
        await siapkanFace(t => { info.textContent = t; });
        if (tutup) return;
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 } } });
        if (tutup) { stream.getTracks().forEach(t => t.stop()); return; }
        video.srcObject = stream;
        await new Promise(r => { if (video.readyState >= 2) r(); else video.onloadeddata = r; });
    } catch (e) { info.textContent = '❌ ' + pesanKamera(e); set('#kChip', 'Kamera gagal'); return; }
    if (tutup) return;
    const trk = stream.getVideoTracks()[0];
    if (trk) trk.onended = () => { if (!tutup) { toast('Kamera terputus. Sesi dihentikan.', 'galat'); hentikan(); } };

    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    q('#kBox').style.aspectRatio = video.videoWidth + ' / ' + video.videoHeight;

    setSesi(kunci, true);
    hb = setInterval(() => setSesi(kunci, true), 5000);
    info.textContent = 'Sesi berjalan. Peserta cukup menghadap kamera.';
    perbarui();

    const berlabel = terdaftar.map(u => new faceapi.LabeledFaceDescriptors(u.username, u.wajah.map(d => new Float32Array(d))));
    const pencocok = new faceapi.FaceMatcher(berlabel, KONFIG.ambangWajah || 0.5);
    const pencocokLain = lain.length ? new faceapi.FaceMatcher(lain.map(u => new faceapi.LabeledFaceDescriptors(u.username, u.wajah.map(d => new Float32Array(d)))), KONFIG.ambangWajah || 0.5) : null;
    const opsi = new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 });
    const ctx = canvas.getContext('2d');

    const gambarKotak = (t, warna, judul, sub, frac) => {
        const b = t.box, s = Math.max(14, Math.min(b.width, b.height) * .22);
        ctx.lineWidth = 3; ctx.strokeStyle = warna; ctx.lineCap = 'round';
        [[b.x, b.y, 1, 1], [b.x + b.width, b.y, -1, 1], [b.x, b.y + b.height, 1, -1], [b.x + b.width, b.y + b.height, -1, -1]].forEach(([x, y, dx, dy]) => {
            ctx.beginPath(); ctx.moveTo(x + dx * s, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * s); ctx.stroke();
        });
        ctx.save(); ctx.scale(-1, 1);
        ctx.font = 'bold 17px sans-serif'; const w1 = ctx.measureText(judul).width;
        ctx.font = '13px sans-serif'; const w2 = sub ? ctx.measureText(sub).width : 0;
        const lebar = Math.max(w1, w2) + 18, tinggi = sub ? 42 : 26, x0 = -(b.x + b.width), y0 = Math.max(2, b.y - tinggi - 6);
        ctx.fillStyle = 'rgba(0,0,0,.68)'; ctx.fillRect(x0, y0, lebar, tinggi);
        ctx.fillStyle = warna; ctx.fillRect(x0, y0, 4, tinggi);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 17px sans-serif'; ctx.fillText(judul, x0 + 11, y0 + 19);
        if (sub) { ctx.font = '13px sans-serif'; ctx.fillStyle = '#ddd'; ctx.fillText(sub, x0 + 11, y0 + 35); }
        ctx.restore();
        if (frac != null) {
            ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(b.x, b.y + b.height + 6, b.width, 5);
            ctx.fillStyle = warna; ctx.fillRect(b.x + b.width * (1 - frac), b.y + b.height + 6, b.width * frac, 5);
        }
    };

    while (!tutup) {
        if (Date.now() - cekMode > 2000) {
            cekMode = Date.now();
            if (muat('dataKonfig', {}).wajahAktif === false) {
                toast('Absensi wajah dinonaktifkan oleh Super Admin. Sesi dihentikan, gunakan token.', 'peringatan');
                hentikan(); break;
            }
        }
        if (Date.now() - terakhirRefresh > 3000) { terakhirRefresh = Date.now(); perbarui(); }

        let dets = [];
        try { dets = await faceapi.detectAllFaces(video, opsi).withFaceLandmarks(); } catch (e) {}
        if (tutup) break;
        const anti = q('#kAnti') ? q('#kAnti').checked : false, perlu = anti ? 1 : 2;
        const now = Date.now(), dipakai = new Set(), pasang = [];

        const chipBaru = dets.length ? '1|' + dets.length : '0';
        if (chipBaru !== chipLama) {
            chipLama = chipBaru; const c = q('#kChip');
            if (c) { c.className = 'scan-chip ' + (dets.length ? 'ada' : ''); c.innerHTML = dets.length ? `<i class="fa fa-user"></i> ${dets.length} wajah terdeteksi` : '<i class="fa fa-search"></i> Mencari wajah…'; }
        }

        for (const d of dets) {
            const b = d.detection.box, cx = b.x + b.width / 2, cy = b.y + b.height / 2;
            let t = null, jr = 1e9;
            tracks.forEach(x => {
                if (dipakai.has(x)) return;
                const dd = Math.hypot(x.cx - cx, x.cy - cy);
                if (dd < b.width * 0.8 && dd < jr) { jr = dd; t = x; }
            });
            if (!t) { t = { closed: false, blinked: false, label: null, n: 0, conf: 0, selesai: false, tdk: false, coba: 0, vis: null }; tracks.push(t); }
            dipakai.add(t); t.cx = cx; t.cy = cy; t.box = b; t.seen = now;
            const ear = (earMata(d.landmarks.getLeftEye()) + earMata(d.landmarks.getRightEye())) / 2;
            if (ear < 0.21) t.closed = true;
            else if (ear > 0.25 && t.closed) { t.blinked = true; t.closed = false; }
            pasang.push({ d, t });
        }
        tracks = tracks.filter(x => now - x.seen < 1500);

        const calon = pasang.filter(p => !p.t.selesai && (!anti || p.t.blinked) && now - p.t.coba > 350).sort((a, b) => a.t.coba - b.t.coba)[0];
        if (calon) {
            const { d, t } = calon; t.coba = now;
            try {
                const cv = await faceapi.extractFaces(video, [d.alignedRect]);
                const desc = await faceapi.computeFaceDescriptor(cv[0]);
                const h = pencocok.findBestMatch(desc);
                if (h.label === 'unknown') {
                    t.label = null; t.n = 0;
                    const o = pencocokLain ? pencocokLain.findBestMatch(desc) : null;
                    if (o && o.label !== 'unknown') {
                        const u2 = akunList.find(x => x.username === o.label);
                        t.selesai = true; t.vis = ['#FB8C00', u2 ? u2.nama : 'Dikenal', 'Bukan anggota kelompok ini'];
                        if (u2 && sendiriNotif('lain-' + o.label, 8000)) {
                            banner('warn', 'fa-exclamation-triangle', u2.nama, 'Dikenal, tetapi bukan anggota kelompok ini'); nada('info');
                            catat('warn', 'fa-exclamation-triangle', u2.nama, 'bukan anggota kelompok');
                        }
                    } else if (!t.tdk) {
                        t.tdk = true; tdkN++; perbarui();
                        if (sendiriNotif('tdk', 3500)) {
                            banner('bad', 'fa-times-circle', 'Wajah tidak dikenal', 'Belum terdaftar atau kurang jelas. Hadap lurus ke kamera.'); nada('bad');
                            catat('bad', 'fa-times-circle', 'Wajah tidak dikenal', esc(new Date().toLocaleTimeString('id-ID')));
                        }
                    }
                } else {
                    t.tdk = false;
                    if (t.label === h.label) t.n++; else { t.label = h.label; t.n = 1; }
                    t.conf = Math.max(0, Math.round((1 - h.distance) * 100));
                    if (t.n >= perlu) {
                        const u = akunList.find(x => x.username === h.label);
                        if (u) {
                            const r = catatHadirOleh(u, 'wajah', { skorWajah: t.conf, anti: anti ? 1 : 0 });
                            t.selesai = true;
                            if (r) {
                                jumlah++; t.vis = ['#4CAF50', u.nama, 'HADIR ' + r.jam + (r.terlambat ? ' • TERLAMBAT' : '')];
                                lastNotif[u.username] = Date.now();
                                banner('ok', 'fa-check-circle', u.nama + ' — HADIR', r.jam + (r.terlambat ? ' • TERLAMBAT' : '') + ' • kecocokan ' + t.conf + '%');
                                nada('ok'); ucap(u.nama.split(' ')[0] + ', hadir');
                                catat('ok', 'fa-check-circle', u.nama, esc(r.jam) + (r.terlambat ? ' • <span class="telat">terlambat</span>' : ''));
                                kartuHadir(u, r); perbarui();
                            } else {
                                const ada = absenHariIni(u.username);
                                t.vis = ['#64B5F6', u.nama, 'Sudah tercatat' + (ada ? ' ' + ada.jam : '')];
                                if (sendiriNotif(u.username, 10000)) {
                                    sudah++; perbarui();
                                    banner('info', 'fa-info-circle', u.nama, 'Sudah tercatat' + (ada ? ': ' + ada.status.toUpperCase() + ' pukul ' + ada.jam : ''));
                                    nada('info'); catat('info', 'fa-info-circle', u.nama, 'sudah tercatat' + (ada ? ' ' + esc(ada.jam) : ''));
                                }
                            }
                        }
                    }
                }
            } catch (e) { /* lewati */ }
        }

        if (tutup) break;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pasang.forEach(({ t }) => {
            if (t.selesai && t.vis) gambarKotak(t, t.vis[0], t.vis[1], t.vis[2]);
            else if (anti && !t.blinked) gambarKotak(t, '#FBC02D', 'Berkedip…', 'Kedipkan mata satu kali');
            else if (t.tdk) gambarKotak(t, '#E53935', 'Tidak dikenal', 'Hadap lurus ke kamera');
            else if (t.label) gambarKotak(t, '#64B5F6', 'Mencocokkan…', t.conf + '% • ' + t.n + '/' + perlu, t.n / perlu);
            else gambarKotak(t, '#FFFFFF', 'Memeriksa…', null);
        });
        await jeda(60);
    }
}
