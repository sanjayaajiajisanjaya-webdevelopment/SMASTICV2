/* =====================================================
   komunitas.js — Komentar anonim, Suka, Statistik pengunjung
   Mode online (Supabase) bila dua baris di bawah diisi.
   Bila kosong: mode lokal (hanya terlihat di browser ini).
   ===================================================== */
(function () {
    'use strict';

    /* ====== ISI DUA BARIS INI SETELAH MEMBUAT PROJECT SUPABASE ====== */
    const SUPABASE_URL = 'https://tcfknpjovwrrfrmonqqb.supabase.co';   // contoh: 'https://abcdefgh.supabase.co'
    const SUPABASE_KEY = 'sb_publishable_1cO5mRJpVKZ1XB6w_HKVJg_kbZ9OXmb';   // kunci "anon" / "publishable" (BUKAN service_role)
    const HITUNG_DI_LOKAL = false;   // true = kunjungan dari localhost ikut dihitung

    const ONLINE = !!(SUPABASE_URL && SUPABASE_KEY);
    const SK = ONLINE ? 'sukaOnline' : 'sukaSaya';   // penyimpanan 'sudah suka' dipisah antara mode lokal & online
    const BATAS = 20, MAKS_NAMA = 30, MAKS_ISI = 500, JEDA = 30000;
    const KATA_DILARANG = ['admin', 'kepala sekolah', 'super admin', 'operator'];

    const q = (s, r = document) => r.querySelector(s);
    const qa = (s, r = document) => Array.from(r.querySelectorAll(s));
    const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const pesan = (t, tipe) => (typeof toast === 'function') ? toast(t, tipe) : alert(t);
    const baca = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
    const tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
    const hari = () => new Date().toLocaleDateString('en-CA');

    function klien() {
        let k = null;
        try { k = localStorage.getItem('klienId'); } catch (e) {}
        if (!k) {
            k = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : (Date.now() + '-' + Math.random().toString(16).slice(2));
            try { localStorage.setItem('klienId', k); } catch (e) {}
        }
        return k;
    }

    /* ---------- Gaya ---------- */
    const st = document.createElement('style');
    st.textContent = `
    .titik-live{display:inline-block;width:8px;height:8px;margin-right:6px;border-radius:50%;background:#2ECC71;vertical-align:middle;animation:kmDenyut 1.8s infinite}
    @keyframes kmDenyut{0%{box-shadow:0 0 0 0 rgba(46,204,113,.6)}70%,100%{box-shadow:0 0 0 8px rgba(46,204,113,0)}}
    .km-form,.km-list{max-width:760px;margin-left:auto;margin-right:auto}
    .km-form{border-top:3px solid var(--emas)}
    .km-form textarea{resize:vertical;min-height:110px;line-height:1.6}
    .km-baris{display:flex;gap:.5rem;align-items:center}
    .km-baris input{flex:1;min-width:0}
    .km-hitung{font-size:.78rem;color:var(--teks-redup);text-align:right;margin-top:.3rem}
    .km-list{display:flex;flex-direction:column;gap:.85rem;margin-top:1rem}
    .km-kartu{display:grid;grid-template-columns:46px minmax(0,1fr);gap:.95rem;padding:1.1rem 1.25rem;background:var(--putih-bersih);border:1px solid var(--abu-gelap);border-radius:var(--radius);box-shadow:var(--bayangan);transition:transform .3s var(--ease),border-color .3s,box-shadow .3s;animation:slideUp .5s var(--ease) backwards}
    .km-kartu:hover{border-color:var(--emas);transform:translateY(-2px);box-shadow:var(--bayangan-kuat)}
    .km-av{width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:var(--font-judul);font-weight:700;font-size:1.1rem;background:linear-gradient(135deg,var(--emas-terang),var(--emas));color:#1a1405}
    .km-isi{min-width:0}
    .km-atas{display:flex;justify-content:space-between;align-items:baseline;gap:.15rem .8rem;flex-wrap:wrap}
    .km-atas b{color:var(--aksen);font-size:1rem}
    .dark-mode .km-atas b{color:var(--emas-terang)}
    .km-atas small{color:var(--teks-redup);font-size:.78rem}
    .km-isi p{margin:.35rem 0 .8rem;line-height:1.65;white-space:pre-line;overflow-wrap:anywhere}
    .km-suka{display:inline-flex;align-items:center;gap:.4rem;border:1px solid var(--abu-gelap);background:transparent;color:var(--teks-redup);border-radius:999px;padding:.2rem .9rem;cursor:pointer;font-size:.85rem;font-family:inherit;transition:all .2s}
    .km-suka:hover{border-color:#D9634E;color:#D9634E}
    .km-suka.sudah,[data-suka-situs].sudah{color:#D9634E;border-color:#D9634E}
    .km-suka.sudah,[data-suka-situs].sudah{background:rgba(217,99,78,.1)}
    @media(max-width:520px){.km-kartu{grid-template-columns:38px minmax(0,1fr);gap:.7rem;padding:.9rem}.km-av{width:38px;height:38px;font-size:.95rem}}
    `;
    document.head.appendChild(st);

    /* ---------- Lapisan data: ONLINE (Supabase) ---------- */
    async function api(path, opt) {
        opt = opt || {};
        const h = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' };
        if (SUPABASE_KEY.indexOf('eyJ') === 0) h.Authorization = 'Bearer ' + SUPABASE_KEY;
        const r = await fetch(SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/' + path, Object.assign({}, opt, { headers: Object.assign(h, opt.headers || {}) }));
        if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
        const t = await r.text();
        try { return t ? JSON.parse(t) : null; } catch (e) { return null; }
    }
    const Remote = {
        async stat() { const r = await api('statistik?select=*'); return (r && r[0]) || {}; },
        async daftar(off) { return (await api('komentar?select=id,nama,isi,dibuat&order=dibuat.desc&limit=' + BATAS + '&offset=' + off)) || []; },
        async hitungSuka() { const r = (await api('hitung_suka?select=target,jumlah')) || [], m = {}; r.forEach(x => { m[x.target] = Number(x.jumlah); }); return m; },
        async kirim(nama, isi) { await api('komentar', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ nama, isi }) }); },
        async toggle(target) { return (await api('rpc/toggle_suka', { method: 'POST', body: JSON.stringify({ p_target: target, p_klien: klien() }) })) === true; },
        async milik() { return (await api('rpc/saya_suka', { method: 'POST', body: JSON.stringify({ p_klien: klien() }) })) || []; },
        async ping() { await api('rpc/ping', { method: 'POST', body: JSON.stringify({ p_klien: klien() }) }); },
        async kunjungan() {
            try { await api('kunjungan', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ klien: klien() }) }); }
            catch (e) { if (e.status !== 409) throw e; }
        }
    };

    /* ---------- Lapisan data: LOKAL (cadangan) ---------- */
    const Local = {
        async stat() {
            const kj = baca('lokalKunjungan', []);
            return { pengunjung: kj.length ? 1 : 0, kunjungan: kj.length, komentar: baca('lokalKomentar', []).length, suka_situs: baca('lokalSuka', {}).situs || 0, online: 1 };
        },
        async daftar(off) { return baca('lokalKomentar', []).slice().reverse().slice(off, off + BATAS); },
        async hitungSuka() { return baca('lokalSuka', {}); },
        async kirim(nama, isi) { const k = baca('lokalKomentar', []); k.push({ id: Date.now(), nama, isi, dibuat: new Date().toISOString() }); tulis('lokalKomentar', k); },
        async toggle(target) { const s = baca('lokalSuka', {}), ada = milik.indexOf(target) >= 0; s[target] = Math.max(0, (s[target] || 0) + (ada ? -1 : 1)); tulis('lokalSuka', s); return !ada; },
        async milik() { return baca(SK, []); },
        async ping() {},
        async kunjungan() { const k = baca('lokalKunjungan', []); k.push(hari()); tulis('lokalKunjungan', k); }
    };
    const D = ONLINE ? Remote : Local;

    /* ---------- Suka: SERVER adalah sumber kebenaran, penyimpanan browser hanya cadangan ---------- */
    let milik = baca(SK, []);
    const sudahSuka = t => milik.indexOf(t) >= 0;
    async function sinkron() {
        try { const r = await D.milik(); if (Array.isArray(r)) { milik = r; tulis(SK, milik); } } catch (e) {}
    }
    // true = sekarang disukai, false = suka dibatalkan, null = gagal
    async function sukai(target) {
        let v;
        try { v = await D.toggle(target); } catch (e) { pesan('Gagal menyimpan suka. Coba lagi.', 'galat'); return null; }
        milik = milik.filter(x => x !== target); if (v) milik.push(target);
        tulis(SK, milik);
        return v;
    }

    /* ---------- Pelacakan kunjungan ---------- */
    async function lacak() {
        const lokal = ['localhost', '127.0.0.1', '::1', ''].indexOf(location.hostname) >= 0;
        if (lokal && ONLINE && !HITUNG_DI_LOKAL) return;
        let sudah = null; try { sudah = sessionStorage.getItem('kunjunganSesi'); } catch (e) {}
        if (sudah) return;
        try { await D.kunjungan(); try { sessionStorage.setItem('kunjunganSesi', '1'); } catch (e) {} } catch (e) {}
    }
    /* Denyut jantung: memberi tahu server "saya sedang online" tiap 30 detik */
    function denyut() {
        const kirim = () => { if (!document.hidden) D.ping().then(isiStat).catch(() => {}); };
        kirim(); setInterval(kirim, 30000);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) kirim(); });
    }

    /* ---------- Statistik di halaman mana pun ---------- */
    async function isiStat() {
        const els = qa('[data-stat]'); if (!els.length) return;
        try {
            const s = await D.stat();
            els.forEach(e => { const v = s[e.dataset.stat]; e.textContent = v == null ? '0' : Number(v).toLocaleString('id-ID'); });
        } catch (e) { els.forEach(x => { x.textContent = '–'; }); }
    }
    function pasangSukaSitus() {
        qa('[data-suka-situs]').forEach(b => {
            const tampil = () => {
                const s = sudahSuka('situs'); b.classList.toggle('sudah', s);
                const i = q('i', b); if (i) i.className = 'fa ' + (s ? 'fa-heart' : 'fa-heart-o');
            };
            tampil();
            b.onclick = async () => {
                const v = await sukai('situs'); if (v === null) return;
                pesan(v ? 'Terima kasih! 💚' : 'Suka dibatalkan', v ? 'sukses' : 'info'); tampil(); isiStat();
            };
        });
    }

    /* ---------- Tautan menu otomatis ---------- */
    function menuTambah() {
        try {
            if (typeof MENU === 'undefined' || typeof BASE === 'undefined') return;
            if (!MENU.some(m => m.id === 'komentar')) MENU.push({ id: 'komentar', path: 'pages/komentar.html', ikon: 'fa-comments-o', label: 'Komentar & Statistik', g: 'utama' });
            const isi = q('.nv-d-isi'); if (!isi || q('a[href$="pages/komentar.html"]', isi)) return;
            const grup = q('.nv-grup', isi); if (!grup) return;
            const a = document.createElement('a');
            a.href = BASE + 'pages/komentar.html';
            a.className = 'nv-item' + (typeof HALAMAN !== 'undefined' && HALAMAN === 'komentar' ? ' aktif' : '');
            a.style.setProperty('--i', qa('.nv-item', isi).length);
            a.innerHTML = '<i class="fa fa-comments-o"></i><span>Komentar &amp; Statistik</span>';
            grup.appendChild(a);
        } catch (e) {}
    }

    /* ---------- Halaman komentar ---------- */
    function waktu(t) {
        const d = new Date(t), s = (Date.now() - d.getTime()) / 1000;
        if (isNaN(s)) return '';
        if (s < 60) return 'baru saja';
        if (s < 3600) return Math.floor(s / 60) + ' menit lalu';
        if (s < 86400) return Math.floor(s / 3600) + ' jam lalu';
        if (s < 604800) return Math.floor(s / 86400) + ' hari lalu';
        return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    function namaAcak() {
        const a = ['Kucing', 'Elang', 'Harimau', 'Rusa', 'Kancil', 'Pipit', 'Bintang', 'Rembulan', 'Camar', 'Kumbang'];
        const b = ['Ceria', 'Tenang', 'Cerdas', 'Ramah', 'Gesit', 'Santun', 'Bijak', 'Riang'];
        const p = x => x[Math.floor(Math.random() * x.length)];
        return p(a) + ' ' + p(b) + ' ' + (Math.floor(Math.random() * 900) + 100);
    }

    function halaman(app) {
        let offset = 0, sukaMap = {};
        let nama0 = ''; try { nama0 = localStorage.getItem('namaAnon') || ''; } catch (e) {}
        if (!nama0) nama0 = namaAcak();

        app.innerHTML = `
            ${ONLINE ? '' : '<div class="info-box peringatan"><p><i class="fa fa-info-circle"></i> <b>Mode lokal:</b> Supabase belum diisi, jadi komentar hanya terlihat di browser ini. Ikuti panduan untuk mengaktifkan mode online agar semua pengunjung bisa saling melihat komentar.</p></div>'}
            <div class="info-box km-form"><h3><i class="fa fa-pencil"></i> Tulis Komentar</h3>
                <div class="form-group"><label for="kmNama">Nama anonim</label>
                    <div class="km-baris"><input id="kmNama" maxlength="${MAKS_NAMA}" value="${esc(nama0)}" placeholder="Nama samaran kamu">
                        <button type="button" class="btn btn-kecil btn-abu" id="kmAcak" title="Nama acak">🎲 Acak</button></div>
                    <small class="hint">Tidak perlu login. Jangan tulis data pribadi seperti nomor HP atau alamat.</small></div>
                <div class="form-group"><label for="kmIsi">Komentar</label>
                    <textarea id="kmIsi" maxlength="${MAKS_ISI}" placeholder="Tulis komentar, saran, atau kesanmu tentang website ini…"></textarea>
                    <div class="km-hitung"><span id="kmCount">0</span> / ${MAKS_ISI}</div></div>
                <button class="btn" id="kmKirim"><i class="fa fa-paper-plane"></i> Kirim Komentar</button></div>
            <h2 style="margin-top:2rem"><i class="fa fa-comments-o"></i> Komentar Pengunjung</h2>
            <div class="km-list" id="kmList"></div><div id="kmMore" style="margin-top:1rem;text-align:center"></div>`;

        const kartu = k => {
            const id = 'k' + k.id, n = sukaMap[id] || 0, s = sudahSuka(id);
            return `<div class="km-kartu"><div class="km-av">${esc(String(k.nama).charAt(0).toUpperCase())}</div>
                <div class="km-isi"><div class="km-atas"><b>${esc(k.nama)}</b><small>${esc(waktu(k.dibuat))}</small></div>
                <p>${esc(k.isi)}</p>
                <button class="km-suka ${s ? 'sudah' : ''}" data-t="${esc(id)}"><i class="fa ${s ? 'fa-heart' : 'fa-heart-o'}"></i> <span>${n}</span></button></div></div>`;
        };

        async function muat(reset) {
            const list = q('#kmList'), more = q('#kmMore');
            if (reset) { offset = 0; list.innerHTML = '<p class="hint-teks">Memuat komentar…</p>'; }
            try {
                const hasil = await Promise.all([D.daftar(offset), D.hitungSuka()]);
                const data = hasil[0]; sukaMap = hasil[1];
                if (reset) list.innerHTML = '';
                data.forEach(k => list.insertAdjacentHTML('beforeend', kartu(k)));
                offset += data.length;
                if (reset && !data.length) list.innerHTML = '<p class="hint-teks">Belum ada komentar. Jadilah yang pertama! ✍️</p>';
                more.innerHTML = data.length === BATAS ? '<button class="btn btn-kecil btn-abu" id="kmLagi">Muat lebih banyak</button>' : '';
            } catch (e) {
                list.innerHTML = '<div class="info-box peringatan"><p><i class="fa fa-exclamation-triangle"></i> Komentar tidak bisa dimuat. Periksa koneksi internet atau pengaturan Supabase.</p></div>';
            }
        }

        q('#kmAcak').onclick = () => { q('#kmNama').value = namaAcak(); };
        q('#kmIsi').addEventListener('input', e => { q('#kmCount').textContent = e.target.value.length; });
        q('#kmMore').onclick = e => { if (e.target.id === 'kmLagi') muat(false); };

        q('#kmList').onclick = async e => {
            const b = e.target.closest('.km-suka'); if (!b) return;
            const t = b.dataset.t;
            const v = await sukai(t); if (v === null) return;
            b.classList.toggle('sudah', v); q('i', b).className = 'fa ' + (v ? 'fa-heart' : 'fa-heart-o');
            const s = q('span', b); s.textContent = Math.max(0, (Number(s.textContent) || 0) + (v ? 1 : -1));
            isiStat();
        };

        q('#kmKirim').onclick = async () => {
            const nama = q('#kmNama').value.trim().replace(/\s+/g, ' '), isi = q('#kmIsi').value.trim();
            if (!nama) return pesan('Isi nama anonim dulu (atau klik 🎲 Acak).', 'galat');
            if (nama.length > MAKS_NAMA) return pesan('Nama maksimal ' + MAKS_NAMA + ' karakter.', 'galat');
            if (KATA_DILARANG.some(k => nama.toLowerCase().indexOf(k) >= 0)) return pesan('Nama tersebut tidak diperbolehkan. Pilih nama lain.', 'galat');
            if (!isi) return pesan('Komentar tidak boleh kosong.', 'galat');
            if (isi.length > MAKS_ISI) return pesan('Komentar maksimal ' + MAKS_ISI + ' karakter.', 'galat');
            let terakhir = 0; try { terakhir = Number(localStorage.getItem('komTerakhir') || 0); } catch (e) {}
            const sisa = JEDA - (Date.now() - terakhir);
            if (sisa > 0) return pesan('Tunggu ' + Math.ceil(sisa / 1000) + ' detik sebelum mengirim lagi.', 'peringatan');
            const btn = q('#kmKirim'); btn.disabled = true;
            try {
                await D.kirim(nama, isi);
                try { localStorage.setItem('komTerakhir', String(Date.now())); localStorage.setItem('namaAnon', nama); } catch (e) {}
                q('#kmIsi').value = ''; q('#kmCount').textContent = '0';
                pesan('Komentar terkirim ✅', 'sukses');
                await muat(true); isiStat();
            } catch (e) { pesan('Gagal mengirim komentar. Periksa koneksi atau pengaturan Supabase.', 'galat'); }
            btn.disabled = false;
        };

        muat(true);
    }

    /* ---------- Jalankan ---------- */
    menuTambah();
    lacak().then(isiStat);
    denyut();
    pasangSukaSitus();
    const app = q('#komunitas-app');
    sinkron().then(() => { pasangSukaSitus(); if (app) halaman(app); });   // tanya server dulu: perangkat ini sudah suka atau belum
    setInterval(() => { isiStat(); sinkron().then(pasangSukaSitus); }, 15000);
})();
