/* =====================================================
   fitur2.js — Kartu Identitas, Lonceng, Pencarian, Laporan,
   Pengajuan Izin (bisa dihapus), Kotak Saran, Pengingat, Ulang Tahun
   Dimuat otomatis oleh script.js. Memuat fitur3.js di akhir.
   ===================================================== */

/* ---------- 1. Kartu Identitas Digital ---------- */
function kartuIdentitas(username) {
    segarkan();
    const u = akunList.find(x => x.username === (username || (akunAktif && akunAktif.username)));
    if (!u) return;
    const [lk, vk] = labelKelas(u);
    const m = bukaModal(`<div class="id-kartu">
        <div class="id-kop"><i class="fa fa-graduation-cap"></i><div><b>SMA SAINS TAHFIZH</b><small>ISLAMIC CENTER • KAB. SIAK</small></div></div>
        <div class="id-badan"><div class="id-foto">${esc(u.nama.charAt(0).toUpperCase())}</div>
            <div class="id-data"><h3>${esc(u.nama)}</h3><span class="lencana">${esc(rolLabel(u))}</span>
            <dl><dt>${u.jenis === 'murid' ? 'NISN' : 'NIP/ID'}</dt><dd>${esc(nisnDari(u) || '-')}</dd>
                <dt>${esc(lk)}</dt><dd>${esc(vk)}</dd>
                <dt>Lahir</dt><dd>${esc(tglLahirLabel(u.tglLahir))}</dd>
                <dt>JK</dt><dd>${esc(genderLabel(u.gender))}</dd></dl></div></div>
        <div class="id-kaki">KARTU IDENTITAS DIGITAL • ${esc(u.username)}</div></div>
        <div class="modal-aksi"><button class="btn btn-kecil btn-abu" data-x="1">Tutup</button><button class="btn btn-kecil" data-c="1"><i class="fa fa-print"></i> Cetak</button></div>`);
    m.addEventListener('click', e => {
        if (e.target === m || e.target.dataset.x) m.remove();
        if (e.target.closest('[data-c]')) { document.body.classList.add('cetak-id'); window.print(); }
    });
}
addEventListener('afterprint', () => document.body.classList.remove('cetak-id'));

/* ---------- Ulang tahun ---------- */
function ultahHariIni(a) {
    const md = hariIni().slice(5);
    return akunList.filter(x => x.status === 'aktif' && x.jenis !== 'admin' && x.tglLahir && x.tglLahir.slice(5) === md && (
        a.jenis === 'admin' || x.username === a.username ||
        (a.jenis === 'murid' && x.jenis === 'murid' && x.bidang === a.bidang) ||
        (a.jenis === 'guru' && (x.jenis === 'guru' || (x.jenis === 'murid' && guruKelas(a).includes(x.bidang)))) ||
        (a.jenis === 'staff' && (x.jenis === 'staff' || x.jenis === 'guru'))));
}
function ultahDashboard() {
    if (!akunAktif) return;
    const l = ultahHariIni(akunAktif); if (!l.length) return;
    $('#dashboard-app').insertAdjacentHTML('afterbegin', `<div class="ultah-kartu"><i class="fa fa-birthday-cake"></i>
        <div><b>Ulang tahun hari ini 🎉</b><br><span class="hint-teks">${l.map(x => esc(x.nama) + (x.tglLahir ? ' (' + (new Date().getFullYear() - Number(x.tglLahir.slice(0, 4))) + ' th)' : '')).join(', ')}</span></div></div>`);
}
function ucapanUlangTahun() {
    const a = akunAktif; if (!a || !a.tglLahir || a.tglLahir.slice(5) !== hariIni().slice(5)) return;
    const k = 'ultah-' + a.username + '-' + hariIni();
    if (localStorage.getItem(k)) return;
    localStorage.setItem(k, '1');
    toast('🎂 Selamat ulang tahun, ' + a.nama.split(' ')[0] + '! Semoga sehat dan barokah.', 'sukses');
}

/* ---------- 2. Lonceng pemberitahuan ---------- */
function izinUntuk(a) {
    const semua = ambil('izin');
    return a.jenis === 'admin' ? semua : a.jenis === 'guru' ? semua.filter(x => guruKelas(a).includes(x.kelas)) : semua.filter(x => x.u === a.username);
}
function kumpulNotif() {
    const a = akunAktif; if (!a) return [];
    const n = [], tgl = hariIni();
    ambil('pengumuman').filter(p => p.untuk === 'semua' || p.untuk === a.jenis || a.jenis === 'admin')
        .sort((x, y) => String(y.tanggal).localeCompare(String(x.tanggal))).slice(0, 5)
        .forEach(p => n.push({ id: 'peng-' + p.id, ikon: 'fa-bullhorn', judul: p.judul, isi: String(p.isi).slice(0, 90), href: 'pages/dashboard.html' }));
    ultahHariIni(a).forEach(x => n.push({ id: 'ultah-' + tgl + '-' + x.username, ikon: 'fa-birthday-cake',
        judul: x.username === a.username ? 'Selamat ulang tahun, ' + x.nama.split(' ')[0] + '! 🎉' : 'Ulang tahun hari ini',
        isi: x.username === a.username ? 'Semoga sehat dan barokah.' : x.nama + ' berulang tahun hari ini.' }));
    const iz = izinUntuk(a);
    if (a.jenis === 'murid') iz.filter(x => x.status !== 'menunggu').slice(-5).forEach(x => n.push({ id: 'izin-' + x.id + '-' + x.status, ikon: 'fa-file-text-o',
        judul: 'Izin ' + x.status, isi: x.dari + (x.sampai !== x.dari ? ' s/d ' + x.sampai : '') + (x.catatan ? ' • ' + x.catatan : ''), href: 'pages/izin.html' }));
    else { const w = iz.filter(x => x.status === 'menunggu'); if (w.length) n.push({ id: 'izinw-' + w.length + '-' + w[w.length - 1].id, ikon: 'fa-file-text-o',
        judul: w.length + ' pengajuan izin menunggu', isi: 'Buka halaman Pengajuan Izin untuk memproses.', href: 'pages/izin.html' }); }
    if (a.jenis === 'admin') { const p = ambil('pesan').filter(x => !x.dibaca); if (p.length) n.push({ id: 'pesan-' + p.length + '-' + p[p.length - 1].id, ikon: 'fa-envelope-o',
        judul: p.length + ' pesan baru', isi: 'Dari halaman Kontak & Saran.', href: 'pages/pesan.html' }); }

    // TU administrasi / admin: SPMB & layanan
    const tu = a.jenis === 'admin' || (a.jenis === 'staff' && String(a.bidang).toLowerCase() === 'administrasi');
    if (tu) {
        const sp = muat('dataSPMB', []).filter(x => x.status === 'Menunggu verifikasi');
        if (sp.length) n.push({ id: 'spmb-' + sp.length + '-' + sp[sp.length - 1].id, ikon: 'fa-user-plus',
            judul: sp.length + ' pendaftar SPMB menunggu verifikasi', isi: 'Buka halaman SPMB, tab Panel TU.', href: 'pages/spmb.html' });
        const ly = muat('dataLayanan', []).filter(x => x.status === 'Menunggu');
        if (ly.length) n.push({ id: 'ly-w-' + ly.length + '-' + ly[ly.length - 1].id, ikon: 'fa-envelope-open-o',
            judul: ly.length + ' permohonan layanan menunggu', isi: 'Buka halaman Layanan Permohonan.', href: 'pages/layanan.html' });
    }
    muat('dataLayanan', []).filter(x => x.u === a.username && x.status !== 'Menunggu').slice(-3).forEach(x => n.push({
        id: 'ly-' + x.id + '-' + x.status, ikon: 'fa-envelope-open-o', judul: 'Permohonan ' + x.status.toLowerCase(), isi: x.jenis, href: 'pages/layanan.html' }));

    const abs = muat('dataAbsensi', []);
    if (a.jenis !== 'admin' && new Date().getDay() !== 0 && !abs.some(d => d.pengguna === a.username && d.tanggal === tgl)) {
        const [jh, jm] = KONFIG.jamMasuk.split(':').map(Number), now = new Date();
        if (now.getHours() * 60 + now.getMinutes() >= jh * 60 + jm - 30 && now.getHours() < 16)
            n.push({ id: 'abs-' + tgl, ikon: 'fa-clock-o', judul: 'Anda belum absen hari ini', isi: 'Batas jam masuk ' + KONFIG.jamMasuk + '.', href: 'pages/absensi.html' });
    }
    return n;
}
function renderLonceng() {
    const btn = $('#nvLonceng'); if (!btn || !akunAktif) return;
    const baca = new Set(muat('dataNotifBaca', {})[akunAktif.username] || []);
    const baru = kumpulNotif().filter(x => !baca.has(x.id)).length;
    const dot = $('.nv-titik', btn); dot.textContent = baru > 9 ? '9+' : baru; dot.classList.toggle('tampil', baru > 0);
}
function togglePanel(e) {
    e.stopPropagation();
    let p = $('#nvPanel'); if (p) { p.remove(); return; }
    const list = kumpulNotif(), key = akunAktif.username, rd = muat('dataNotifBaca', {}), baca = new Set(rd[key] || []);
    p = document.createElement('div'); p.id = 'nvPanel'; p.className = 'nv-panel';
    p.innerHTML = `<div class="nv-panel-kepala"><b>Pemberitahuan</b><small class="hint">${list.filter(x => !baca.has(x.id)).length} baru</small></div>
        <div class="nv-panel-isi">${list.map(x => { const t = x.href ? 'a' : 'div', h = x.href ? ` href="${BASE + x.href}"` : '';
            return `<${t} class="nv-notif ${baca.has(x.id) ? '' : 'baru'}"${h}><i class="fa ${x.ikon}"></i><div><b>${esc(x.judul)}</b><small>${esc(x.isi)}</small></div></${t}>`; }).join('')
            || '<p class="hint-teks" style="padding:1rem">Tidak ada pemberitahuan.</p>'}</div>`;
    document.body.appendChild(p);
    rd[key] = list.map(x => x.id); simpan('dataNotifBaca', rd); renderLonceng();
    setTimeout(() => document.addEventListener('click', function f(ev) { if (!p.contains(ev.target)) { p.remove(); document.removeEventListener('click', f); } }), 0);
}

/* ---------- 3. Pencarian cepat ---------- */
function bukaCari() {
    if ($('#crInput')) return;
    const m = bukaModal(`<div class="cr-kotak"><i class="fa fa-search"></i><input id="crInput" placeholder="Cari halaman, berita, agenda…" autocomplete="off"></div>
        <div id="crHasil" class="cr-hasil"></div><small class="hint">Enter membuka hasil pertama • Esc menutup</small>`);
    m.classList.add('cr-modal');
    const inp = $('#crInput', m), out = $('#crHasil', m);
    const cari = () => {
        const q = inp.value.trim().toLowerCase(), h = [];
        MENU.filter(menuBoleh).forEach(x => { if (!q || x.label.toLowerCase().includes(q)) h.push({ ik: x.ikon, t: x.label, s: 'Halaman', href: BASE + x.path }); });
        if (q) {
            ambil('berita').forEach(b => { if ((b.judul + ' ' + b.isi).toLowerCase().includes(q)) h.push({ ik: 'fa-newspaper-o', t: b.judul, s: 'Berita • ' + b.tanggal, href: BASE + 'pages/berita.html' }); });
            ambil('agenda').forEach(g => { if (g.judul.toLowerCase().includes(q)) h.push({ ik: 'fa-calendar', t: g.judul, s: 'Agenda • ' + g.tanggal, href: BASE + 'index.html' }); });
            ambil('ekskul').forEach(g => { if (g.nama.toLowerCase().includes(q)) h.push({ ik: g.ikon || 'fa-star', t: g.nama, s: 'Ekstrakurikuler', href: BASE + 'pages/ekskul.html' }); });
        }
        out.innerHTML = h.slice(0, 8).map(x => `<a href="${x.href}"><i class="fa ${esc(x.ik)}"></i><div><b>${esc(x.t)}</b><small>${esc(x.s)}</small></div></a>`).join('') || '<p class="hint-teks">Tidak ada hasil.</p>';
    };
    inp.oninput = cari; cari(); inp.focus();
    inp.onkeydown = e => { if (e.key === 'Escape') m.remove(); if (e.key === 'Enter') { const a = $('a', out); if (a) location.href = a.href; } };
    m.addEventListener('click', e => { if (e.target === m) m.remove(); });
}

/* ---------- 7. Pengingat belum absen ---------- */
function pengingat() {
    const a = akunAktif;
    if (!a || a.jenis === 'admin' || HALAMAN === 'absensi' || sessionStorage.getItem('pengingatTutup')) return;
    const n = new Date(); if (n.getDay() === 0 || n.getHours() >= 16) return;
    if (muat('dataAbsensi', []).some(d => d.pengguna === a.username && d.tanggal === hariIni())) return;
    const el = document.createElement('div'); el.className = 'pengingat';
    el.innerHTML = `<span>⏰ Anda belum absen hari ini (batas jam masuk ${esc(KONFIG.jamMasuk)}).</span><a href="${BASE}pages/absensi.html">Absen sekarang</a><button aria-label="Tutup">&times;</button>`;
    $('button', el).onclick = () => { sessionStorage.setItem('pengingatTutup', '1'); el.remove(); };
    const nav = $('#navbar'); if (nav) nav.insertAdjacentElement('afterend', el);
}

/* ---------- 4. Laporan kehadiran ---------- */
function halamanLaporan() {
    if (!jagaHalaman(['guru', 'admin'])) return;
    segarkan();
    const w = $('#laporan-app'), opsi = opsiPantau();
    if (!opsi.length) { w.innerHTML = '<div class="info-box peringatan"><p>Anda belum ditugaskan ke kelas manapun. Hubungi Super Admin.</p></div>'; return; }
    let k = opsi[0][0], bulan = hariIni().slice(0, 7);
    const gambar = () => {
        segarkan();
        const rows = anggotaKelompok(k).map(u => {
            const c = rekapBulan(u.username, bulan), a = c.alpa + c['tanpa keterangan'], tot = c.hadir + c.sakit + c.izin + a;
            return { u, c, a, tot, p: tot ? Math.round(c.hadir / tot * 100) : 0 };
        });
        const rata = rows.filter(r => r.tot).length ? Math.round(rows.filter(r => r.tot).reduce((s, r) => s + r.p, 0) / rows.filter(r => r.tot).length) : 0;
        const bl = new Date(bulan + '-01T00:00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
        const nk = (opsi.find(o => o[0] === k) || ['', ''])[1];
        w.innerHTML = `<div class="filter-bar" style="align-items:center">
                <select id="lp-k">${opsi.map(o => `<option value="${esc(o[0])}" ${o[0] === k ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>
                <input type="month" id="lp-b" value="${bulan}" style="max-width:190px">
                <button class="btn btn-kecil btn-biru" onclick="window.print()"><i class="fa fa-print"></i> Cetak</button></div>
            <div class="info-box"><div class="lap-kop"><h3>LAPORAN KEHADIRAN</h3><b>SMA SAINS TAHFIZH ISLAMIC CENTER</b><br>${esc(nk)} • ${esc(bl)}</div>
                <div class="stat-grid"><div class="stat"><i class="fa fa-users"></i><b>${rows.length}</b><small>Anggota</small></div>
                    <div class="stat"><i class="fa fa-pie-chart"></i><b>${rata}%</b><small>Rata-rata hadir</small></div>
                    <div class="stat"><i class="fa fa-hourglass-half"></i><b>${rows.reduce((s, r) => s + r.c.terlambat, 0)}</b><small>Total terlambat</small></div>
                    <div class="stat"><i class="fa fa-user-times"></i><b>${rows.reduce((s, r) => s + r.a, 0)}</b><small>Total alpa</small></div></div>
                <div class="tabel-scroll"><table><tr><th>No</th><th>Nama</th><th>Hadir</th><th>Sakit</th><th>Izin</th><th>Alpa</th><th>Terlambat</th><th>% Hadir</th></tr>
                ${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.u.nama)}</td><td>${r.c.hadir}</td><td>${r.c.sakit}</td><td>${r.c.izin}</td><td>${r.a}</td><td>${r.c.terlambat}</td>
                    <td>${r.tot ? r.p + '%' : '-'}<div class="progres kecil"><i style="width:${r.p}%"></i></div></td></tr>`).join('') || '<tr><td colspan="8">Belum ada anggota.</td></tr>'}</table></div>
                <div class="lap-ttd"><div>Mengetahui,<br>Kepala Sekolah<br><br><br>(______________)</div><div>Siak, ${esc(tanggalPanjang())}<br>${esc(rolLabel(akunAktif))}<br><br><br>(${esc(akunAktif.nama)})</div></div></div>`;
        $('#lp-k', w).onchange = e => { k = e.target.value; gambar(); };
        $('#lp-b', w).onchange = e => { bulan = e.target.value || hariIni().slice(0, 7); gambar(); };
    };
    gambar();
}

/* ---------- 5. Pengajuan izin (bisa dihapus) ---------- */
function setujuiIzin(x) {
    const u = akunList.find(k => k.username === x.u); if (!u) return 0;
    let d = new Date(x.dari + 'T00:00:00'); const end = new Date(x.sampai + 'T00:00:00'); let n = 0, g = 0;
    riwayatAbsen = muat('dataAbsensi', []);
    while (d <= end && g++ < 14) {
        const t = d.toLocaleDateString('en-CA');
        if (d.getDay() !== 0 && !absenHariIni(u.username, t)) { simpanRecord(buatRecord(u, x.jenis, 'izin online', x.alasan + ' (disetujui ' + akunAktif.nama + ')', { tanggal: t })); n++; }
        d.setDate(d.getDate() + 1);
    }
    return n;
}
function halamanIzin() {
    if (!jagaHalaman(['murid', 'guru', 'admin'])) return;
    segarkan();
    const w = $('#izin-app'), a = akunAktif;
    const daftar = izinUntuk(a).slice().sort((p, q) => q.id - p.id);
    const adaSelesai = daftar.some(x => x.status !== 'menunggu');
    const bolehHapus = x => a.jenis === 'admin' || x.u === a.username || (a.jenis === 'guru' && guruKelas(a).includes(x.kelas));
    w.innerHTML = `${a.jenis === 'murid' ? '<div class="bar-aksi"><span class="hint-teks">Pengajuan disetujui wali kelas/guru kelas Anda. Setelah disetujui, absensi otomatis tercatat.</span><button class="btn btn-kecil" data-i="baru"><i class="fa fa-plus"></i> Ajukan Izin / Sakit</button></div>'
        : '<p class="hint-teks" style="margin-bottom:1rem">Pengajuan murid dari kelas yang Anda ampu muncul di sini.</p>'}
        ${adaSelesai ? '<div class="bar-aksi"><span></span><button class="btn btn-kecil btn-abu" data-i="bersih"><i class="fa fa-trash"></i> Bersihkan yang sudah diproses</button></div>' : ''}
        <div class="izin-grid">${daftar.map(x => `<div class="izin-kartu ${esc(x.status)}"><div class="bar-aksi" style="margin:0"><b>${esc(x.nama)}</b>
            <span class="badge ${x.status === 'disetujui' ? 'aktif' : x.status === 'ditolak' ? 'nonaktif' : 'menunggu'}">${esc(x.status)}</span></div>
            <small class="hint">${esc(x.kelas)} • diajukan ${esc(x.tgl)}</small>
            <p><b>${esc(x.jenis.toUpperCase())}</b> • ${esc(x.dari)}${x.sampai !== x.dari ? ' s/d ' + esc(x.sampai) : ''}</p>
            <p style="white-space:pre-line">${esc(x.alasan)}</p>${x.catatan ? `<p><em>Catatan: ${esc(x.catatan)}</em></p>` : ''}
            ${x.status === 'menunggu' && a.jenis !== 'murid' ? `<button class="btn btn-kecil" data-i="setuju" data-id="${x.id}">Setujui</button><button class="btn btn-kecil btn-merah" data-i="tolak" data-id="${x.id}">Tolak</button>` : ''}
            ${bolehHapus(x) ? `<button class="btn btn-kecil btn-abu" data-i="hapus" data-id="${x.id}"><i class="fa fa-trash"></i> Hapus</button>` : ''}</div>`).join('') || '<p class="hint-teks">Belum ada pengajuan.</p>'}</div>`;
    w.onclick = async e => {
        const b = e.target.closest('[data-i]'); if (!b) return;
        const i = b.dataset.i, id = Number(b.dataset.id); let data = ambil('izin'); const x = data.find(k => k.id === id);
        const berwenang = x && (a.jenis === 'admin' || (a.jenis === 'guru' && guruKelas(a).includes(x.kelas)));
        if (i === 'baru') {
            const v = await formModal('Pengajuan Izin / Sakit', [
                { k: 'jenis', label: 'Jenis', tipe: 'select', opsi: [['izin', 'Izin'], ['sakit', 'Sakit']] },
                { k: 'dari', label: 'Mulai tanggal', tipe: 'date' }, { k: 'sampai', label: 'Sampai tanggal', tipe: 'date' },
                { k: 'alasan', label: 'Alasan', tipe: 'textarea' }], { jenis: 'izin', dari: hariIni(), sampai: hariIni() });
            if (!v) return;
            if (v.sampai < v.dari) { toast('Tanggal selesai tidak boleh sebelum tanggal mulai', 'galat'); return; }
            if ((new Date(v.sampai) - new Date(v.dari)) / 864e5 > 13) { toast('Maksimal 14 hari per pengajuan', 'galat'); return; }
            if (!v.alasan.trim()) { toast('Alasan wajib diisi', 'galat'); return; }
            data.push({ id: Date.now(), u: a.username, nama: a.nama, kelas: a.bidang, jenis: v.jenis, dari: v.dari, sampai: v.sampai, alasan: v.alasan.trim(), status: 'menunggu', tgl: hariIni(), catatan: '' });
            taruh('izin', data); toast('✅ Pengajuan terkirim', 'sukses');
        }
        else if (i === 'hapus') {
            if (!x || !(berwenang || x.u === a.username)) { toast('Anda tidak berwenang menghapus pengajuan ini', 'galat'); return; }
            const info = x.status === 'disetujui' ? '\nCatatan: absensi yang sudah tercatat dari izin ini tidak ikut terhapus.' : '';
            if (!(await konfirmasi('Hapus pengajuan izin ini?' + info, 'Hapus'))) return;
            taruh('izin', data.filter(k => k.id !== id)); toast('Pengajuan dihapus', 'sukses');
        }
        else if (i === 'bersih') {
            const ids = new Set(daftar.filter(k => k.status !== 'menunggu' && bolehHapus(k)).map(k => k.id));
            if (!ids.size) return;
            if (!(await konfirmasi('Hapus ' + ids.size + ' pengajuan yang sudah diproses?\nAbsensi yang sudah tercatat tidak ikut terhapus.', 'Hapus semua'))) return;
            taruh('izin', data.filter(k => !ids.has(k.id))); toast('🗑️ ' + ids.size + ' pengajuan dihapus', 'sukses');
        }
        else if (x && berwenang && a.jenis !== 'murid' && x.status === 'menunggu') {
            if (i === 'setuju') { x.status = 'disetujui'; x.oleh = a.nama; const n = setujuiIzin(x); taruh('izin', data); toast('✅ Disetujui, ' + n + ' hari tercatat di absensi', 'sukses'); }
            else if (i === 'tolak') { const c = await tanya('Tolak pengajuan', 'Alasan penolakan (opsional)'); if (c === null) return; x.status = 'ditolak'; x.catatan = c.trim(); x.oleh = a.nama; taruh('izin', data); toast('Pengajuan ditolak', 'sukses'); }
        }
        halamanIzin(); renderLonceng();
    };
}

/* ---------- 6. Kotak saran & kontak ---------- */
function halamanPesan() {
    const w = $('#pesan-app'), adm = akunAktif && akunAktif.jenis === 'admin';
    const form = `<div class="info-box"><h3><i class="fa fa-pencil"></i> Kirim Pesan</h3>
        <div class="grid-2"><div class="form-group"><label>Nama</label><input id="ps-nama" value="${esc(akunAktif ? akunAktif.nama : '')}"></div>
            <div class="form-group"><label>Kontak (opsional)</label><input id="ps-kontak" placeholder="Email / WhatsApp"></div></div>
        <div class="form-group"><label>Jenis</label><select id="ps-jenis"><option>Saran</option><option>Pertanyaan</option><option>Pengaduan</option><option>Lainnya</option></select></div>
        <div class="form-group"><label>Pesan</label><textarea id="ps-isi" rows="5" maxlength="1000"></textarea></div>
        <button class="btn" id="ps-kirim">Kirim Pesan</button></div>`;
    const daftar = () => {
        if (!adm) return '';
        const d = ambil('pesan').slice().reverse();
        return `<h2 style="margin-top:2rem"><i class="fa fa-inbox"></i> Pesan Masuk (${d.length})</h2>
            <div class="bar-aksi"><span class="hint-teks">Hanya pesan yang dikirim dari browser ini yang tampil.</span><button class="btn btn-kecil btn-biru" id="ps-csv"><i class="fa fa-download"></i> CSV</button></div>
            <div class="pesan-grid">${d.map(x => `<div class="info-box pesan-kartu ${x.dibaca ? '' : 'baru'}"><span class="lencana">${esc(x.jenis)} • ${esc(x.tgl)}</span>
                <h3>${esc(x.nama)}</h3><small class="hint">${esc(x.kontak || 'tanpa kontak')}</small><p style="white-space:pre-line">${esc(x.isi)}</p>
                ${x.dibaca ? '' : `<button class="btn btn-kecil" data-p="baca" data-id="${x.id}">Tandai dibaca</button>`}<button class="btn btn-kecil btn-merah" data-p="hapus" data-id="${x.id}">Hapus</button></div>`).join('') || '<p class="hint-teks">Belum ada pesan.</p>'}</div>`;
    };
    const gambar = () => { w.innerHTML = form + daftar(); pasang(); };
    function pasang() {
        $('#ps-kirim', w).onclick = () => {
            const nama = $('#ps-nama', w).value.trim(), isi = $('#ps-isi', w).value.trim();
            if (!nama || !isi) { toast('Nama dan pesan wajib diisi', 'galat'); return; }
            if (Date.now() - Number(localStorage.getItem('pesanTerakhir') || 0) < 30000) { toast('Tunggu 30 detik sebelum mengirim pesan lagi', 'peringatan'); return; }
            const d = ambil('pesan'); d.push({ id: Date.now(), nama, kontak: $('#ps-kontak', w).value.trim(), jenis: $('#ps-jenis', w).value, isi, tgl: hariIni(), dibaca: false });
            if (taruh('pesan', d)) { localStorage.setItem('pesanTerakhir', String(Date.now())); toast('✅ Pesan terkirim. Terima kasih!', 'sukses'); gambar(); }
        };
        w.onclick = async e => {
            const b = e.target.closest('[data-p],#ps-csv'); if (!b) return;
            if (b.id === 'ps-csv') { unduhCSV('pesan.csv', [['Tanggal', 'Nama', 'Kontak', 'Jenis', 'Pesan'], ...ambil('pesan').map(x => [x.tgl, x.nama, x.kontak, x.jenis, x.isi])]); return; }
            const id = Number(b.dataset.id); let d = ambil('pesan');
            if (b.dataset.p === 'baca') d.find(x => x.id === id).dibaca = true;
            else if (b.dataset.p === 'hapus') { if (!(await konfirmasi('Hapus pesan ini?', 'Hapus'))) return; d = d.filter(x => x.id !== id); }
            taruh('pesan', d); gambar(); renderLonceng();
        };
    }
    gambar();
}

/* ---------- Jalankan ---------- */
(function () {
    const cari = $('#nvCari'); if (cari) cari.onclick = bukaCari;
    const lon = $('#nvLonceng'); if (lon) lon.onclick = togglePanel;
    addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); bukaCari(); } });
    if (akunAktif) { renderLonceng(); setInterval(renderLonceng, 60000); pengingat(); ucapanUlangTahun(); }
    addEventListener('storage', () => { if (akunAktif) renderLonceng(); });
    if ($('#dashboard-app')) ultahDashboard();
    if ($('#laporan-app')) halamanLaporan();
    if ($('#izin-app')) halamanIzin();
    if ($('#pesan-app')) halamanPesan();
    const s = document.createElement('script'); s.src = BASE + 'fitur3.js'; document.body.appendChild(s);
})();