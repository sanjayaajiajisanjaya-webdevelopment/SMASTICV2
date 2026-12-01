/* =====================================================
   ekskul.js — Program Ekstrakurikuler
   ===================================================== */
(function () {
    const w = $('#ekskul-app');
    if (!w) return;

    const st = document.createElement('style');
    st.textContent = `
    .ekskul-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:1.4rem}
    .ekskul-ikon{width:54px;height:54px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:1.5rem;color:var(--emas-tua);background:var(--abu-lembut);border:1px solid var(--abu-gelap);margin-bottom:.7rem}
    .ekskul-meta{list-style:none;margin:.6rem 0;font-size:.88rem;color:var(--teks-redup)}
    .ekskul-meta li{display:flex;gap:.5rem;align-items:baseline}
    .ekskul-meta i{width:1rem;color:var(--emas-tua);text-align:center}
    .ekskul-aksi{margin-top:.8rem;display:flex;flex-wrap:wrap;gap:.3rem;align-items:center}
    `;
    document.head.appendChild(st);

    const MAKS_EKSKUL = 3;
    const IKON = [['fa-futbol-o', 'Olahraga'], ['fa-book', 'Keagamaan'], ['fa-flask', 'Sains'], ['fa-language', 'Bahasa'],
        ['fa-shield', 'Kepalangmerahan / Pramuka'], ['fa-music', 'Musik'], ['fa-paint-brush', 'Seni & Kaligrafi'], ['fa-laptop', 'Teknologi'], ['fa-star', 'Lainnya']];
    let dipilih = null, tab = 'anggota', tglAbsen = hariIni();

    const dEks = () => ambil('ekskul'), dAng = () => ambil('ekskulAnggota'), dAbs = () => ambil('ekskulAbsen');
    const bolehKelola = e => !!akunAktif && (akunAktif.jenis === 'admin' || (akunAktif.jenis === 'guru' && e.pembina === akunAktif.username));
    const namaPembina = e => { const g = akunList.find(x => x.username === e.pembina); return g ? g.nama : 'Belum ditentukan'; };

    const formEkskul = () => [
        { k: 'nama', label: 'Nama ekstrakurikuler' },
        { k: 'ikon', label: 'Ikon', tipe: 'select', opsi: IKON },
        { k: 'deskripsi', label: 'Deskripsi', tipe: 'textarea' },
        { k: 'pembina', label: 'Guru pembina', tipe: 'select', opsi: [['', '— belum ditentukan —'], ...akunList.filter(x => x.jenis === 'guru' && x.status === 'aktif').map(x => [x.username, x.nama])] },
        { k: 'hari', label: 'Hari kegiatan', tipe: 'select', opsi: [...HARI_KERJA, 'Minggu'] },
        { k: 'jam', label: 'Jam kegiatan', ph: '15:30 - 17:00' },
        { k: 'tempat', label: 'Tempat', opt: true },
        { k: 'kuota', label: 'Kuota anggota (0 = tanpa batas)', tipe: 'number' }
    ];

    function kartu(e, ang, murid) {
        const diterima = ang.filter(x => x.eid === e.id && x.status === 'diterima').length;
        const menunggu = ang.filter(x => x.eid === e.id && x.status === 'menunggu').length;
        const penuh = e.kuota > 0 && diterima >= e.kuota;
        const s = murid ? ang.find(x => x.eid === e.id && x.u === akunAktif.username) : null;
        let aksi = '';
        if (murid) {
            if (!s) aksi += `<button class="btn btn-kecil" data-a="gabung" data-id="${e.id}" ${penuh ? 'disabled' : ''}>${penuh ? 'Kuota penuh' : 'Daftar'}</button>`;
            else if (s.status === 'menunggu') aksi += `<span class="lencana">Menunggu persetujuan</span><button class="btn btn-kecil btn-abu" data-a="keluar" data-id="${e.id}">Batalkan</button>`;
            else aksi += `<span class="lencana">✓ Anggota</span><button class="btn btn-kecil btn-abu" data-a="keluar" data-id="${e.id}">Keluar</button>`;
        } else if (!akunAktif) aksi += `<a class="btn btn-kecil" href="akun.html">Masuk untuk mendaftar</a>`;
        if (bolehKelola(e)) aksi += `<button class="btn btn-kecil btn-biru" data-a="kelola" data-id="${e.id}">Kelola${menunggu ? ' (' + menunggu + ' baru)' : ''}</button>`;
        if (akunAktif && akunAktif.jenis === 'admin') aksi += `<button class="btn btn-kecil btn-abu" data-a="edit" data-id="${e.id}">Ubah</button><button class="btn btn-kecil btn-merah" data-a="hapus" data-id="${e.id}">Hapus</button>`;
        return `<div class="program-card ekskul-kartu slide-up">
            <div class="ekskul-ikon"><i class="fa ${esc(e.ikon || 'fa-star')}"></i></div>
            <h3>${esc(e.nama)}</h3><p>${esc(e.deskripsi)}</p>
            <ul class="ekskul-meta">
                <li><i class="fa fa-user"></i> Pembina: ${esc(namaPembina(e))}</li>
                <li><i class="fa fa-calendar"></i> ${esc(e.hari)}, ${esc(e.jam)}</li>
                ${e.tempat ? `<li><i class="fa fa-map-marker"></i> ${esc(e.tempat)}</li>` : ''}
                <li><i class="fa fa-users"></i> ${diterima}${e.kuota > 0 ? ' / ' + e.kuota : ''} anggota</li>
            </ul><div class="ekskul-aksi">${aksi}</div></div>`;
    }

    function ekskulSaya(eks, ang) {
        if (!(akunAktif && akunAktif.jenis === 'murid')) return '';
        const mine = ang.filter(x => x.u === akunAktif.username);
        if (!mine.length) return '';
        const abs = dAbs().filter(x => x.u === akunAktif.username);
        return `<div class="info-box"><h3><i class="fa fa-star"></i> Ekskul Saya</h3><div class="tabel-scroll"><table>
            <tr><th>Ekskul</th><th>Status</th><th>Jadwal</th><th>Hadir</th><th>Total pertemuan</th></tr>
            ${mine.map(x => {
                const e = eks.find(k => k.id === x.eid); if (!e) return '';
                const a = abs.filter(k => k.eid === e.id);
                return `<tr><td>${esc(e.nama)}</td><td><span class="badge ${x.status === 'diterima' ? 'aktif' : 'menunggu'}">${esc(x.status)}</span></td>
                    <td>${esc(e.hari)}, ${esc(e.jam)}</td><td>${a.filter(k => k.status === 'hadir').length}</td><td>${a.length}</td></tr>`;
            }).join('')}</table></div></div>`;
    }

    function panelKelola(e, ang) {
        const tabs = [['anggota', 'Anggota'], ['absensi', 'Absensi'], ['rekap', 'Rekap']];
        const semua = ang.filter(x => x.eid === e.id).sort((p, q) => (p.status === 'menunggu' ? 0 : 1) - (q.status === 'menunggu' ? 0 : 1) || p.nama.localeCompare(q.nama));
        const diterima = semua.filter(x => x.status === 'diterima');
        let isi = '';

        if (tab === 'anggota') {
            isi = `<div class="bar-aksi"><h3>${semua.length} pendaftar</h3><button class="btn btn-kecil" data-a="tambahmanual"><i class="fa fa-plus"></i> Tambah anggota manual</button></div>
                <div class="tabel-scroll"><table><tr><th>Nama</th><th>Kelas</th><th>JK</th><th>Daftar</th><th>Status</th><th>Aksi</th></tr>
                ${semua.map(x => `<tr><td>${esc(x.nama)}</td><td>${esc(x.kelas)}</td><td>${esc(genderLabel(x.gender))}</td><td>${esc(x.tgl)}</td>
                    <td><span class="badge ${x.status === 'diterima' ? 'aktif' : 'menunggu'}">${esc(x.status)}</span></td>
                    <td>${x.status === 'menunggu' ? `<button class="btn btn-kecil" data-a="terima" data-mid="${x.id}">Terima</button><button class="btn btn-kecil btn-merah" data-a="hapusanggota" data-mid="${x.id}">Tolak</button>`
                        : `<button class="btn btn-kecil btn-merah" data-a="hapusanggota" data-mid="${x.id}">Keluarkan</button>`}</td></tr>`).join('') || '<tr><td colspan="6">Belum ada pendaftar.</td></tr>'}</table></div>`;
        } else if (tab === 'absensi') {
            const hari = dAbs().filter(x => x.eid === e.id && x.tanggal === tglAbsen);
            isi = `<div class="filter-bar" style="align-items:center"><input type="date" id="ea-tgl" value="${tglAbsen}" max="${hariIni()}" style="max-width:190px">
                <button class="btn btn-kecil btn-kuning" data-a="semuahadir">Semua hadir</button>
                <button class="btn btn-kecil" data-a="simpanabs"><i class="fa fa-save"></i> Simpan Absensi</button></div>
                <div class="tabel-scroll"><table><tr><th>Nama</th><th>Kelas</th><th>Status ${esc(tglAbsen)}</th></tr>
                ${diterima.map(x => {
                    const r = hari.find(k => k.u === x.u);
                    return `<tr><td>${esc(x.nama)}</td><td>${esc(x.kelas)}</td><td><select class="es-status" data-u="${esc(x.u)}">
                        <option value="">— belum diisi —</option>${['hadir', 'sakit', 'izin', 'alpa'].map(s => `<option value="${s}" ${r && r.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`;
                }).join('') || '<tr><td colspan="3">Belum ada anggota yang diterima.</td></tr>'}</table></div>`;
        } else {
            const abs = dAbs().filter(x => x.eid === e.id);
            isi = `<div class="bar-aksi"><h3>Rekap kehadiran</h3><button class="btn btn-kecil btn-biru" data-a="csv"><i class="fa fa-download"></i> Unduh CSV</button></div>
                <div class="tabel-scroll"><table><tr><th>Nama</th><th>Hadir</th><th>Sakit</th><th>Izin</th><th>Alpa</th><th>Pertemuan</th><th>% Hadir</th></tr>
                ${diterima.map(x => {
                    const a = abs.filter(k => k.u === x.u), c = s => a.filter(k => k.status === s).length;
                    return `<tr><td>${esc(x.nama)}</td><td>${c('hadir')}</td><td>${c('sakit')}</td><td>${c('izin')}</td><td>${c('alpa')}</td><td>${a.length}</td><td>${a.length ? Math.round(c('hadir') / a.length * 100) + '%' : '-'}</td></tr>`;
                }).join('') || '<tr><td colspan="7">Belum ada anggota.</td></tr>'}</table></div>`;
        }
        return `<div class="info-box" id="ekskul-kelola"><h3><i class="fa fa-cog"></i> Kelola: ${esc(e.nama)}</h3>
            <div class="tab-nav">${tabs.map(t => `<button data-a="tab" data-t="${t[0]}" class="${t[0] === tab ? 'aktif' : ''}">${t[1]}</button>`).join('')}
            <button data-a="tutup" style="margin-left:auto">✕ Tutup</button></div>${isi}</div>`;
    }

    function render() {
        segarkan();
        const eks = dEks(), ang = dAng(), murid = !!akunAktif && akunAktif.jenis === 'murid';
        const e = dipilih ? eks.find(x => x.id === dipilih) : null;
        w.innerHTML = `
            ${akunAktif && akunAktif.jenis === 'admin' ? '<div class="bar-aksi"><span class="hint-teks">Sebagai admin Anda dapat menambah, mengubah, dan menghapus ekskul.</span><button class="btn btn-kecil" data-a="tambah"><i class="fa fa-plus"></i> Tambah Ekstrakurikuler</button></div>' : ''}
            ${murid ? `<p class="hint-teks" style="margin-bottom:1rem">Anda dapat mengikuti maksimal ${MAKS_EKSKUL} ekskul. Pendaftaran perlu disetujui guru pembina.</p>` : ''}
            ${ekskulSaya(eks, ang)}
            <div class="ekskul-grid">${eks.map(x => kartu(x, ang, murid)).join('') || '<p>Belum ada ekstrakurikuler.</p>'}</div>
            ${e && bolehKelola(e) ? panelKelola(e, ang) : ''}`;
    }

    w.onchange = ev => { if (ev.target.id === 'ea-tgl') { tglAbsen = ev.target.value || hariIni(); render(); $('#ekskul-kelola').scrollIntoView({ block: 'start' }); } };

    w.onclick = async ev => {
        const b = ev.target.closest('[data-a]'); if (!b) return;
        const a = b.dataset.a, id = Number(b.dataset.id), mid = Number(b.dataset.mid);
        const eks = dEks(), e = eks.find(x => x.id === (id || dipilih));

        if (a === 'tambah') {
            if (!akunAktif || akunAktif.jenis !== 'admin') return;
            const v = await formEkskul && await formModal('Tambah Ekstrakurikuler', formEkskul(), { ikon: 'fa-star', hari: 'Jumat', kuota: 0 });
            if (!v) return; v.id = Date.now(); v.kuota = Math.max(0, parseInt(v.kuota) || 0);
            eks.push(v); taruh('ekskul', eks); toast('✅ Ekskul ditambahkan', 'sukses'); render();
        }
        else if (a === 'edit') {
            if (!akunAktif || akunAktif.jenis !== 'admin' || !e) return;
            const v = await formModal('Ubah Ekstrakurikuler', formEkskul(), e);
            if (!v) return; v.kuota = Math.max(0, parseInt(v.kuota) || 0);
            Object.assign(e, v); taruh('ekskul', eks); toast('Tersimpan', 'sukses'); render();
        }
        else if (a === 'hapus') {
            if (!akunAktif || akunAktif.jenis !== 'admin' || !e) return;
            if (!(await konfirmasi('Hapus ekskul "' + e.nama + '" beserta data anggota dan absensinya?', 'Hapus'))) return;
            taruh('ekskul', eks.filter(x => x.id !== e.id));
            taruh('ekskulAnggota', dAng().filter(x => x.eid !== e.id));
            taruh('ekskulAbsen', dAbs().filter(x => x.eid !== e.id));
            if (dipilih === e.id) dipilih = null;
            toast('Dihapus', 'sukses'); render();
        }
        else if (a === 'gabung') {
            if (!akunAktif || akunAktif.jenis !== 'murid' || !e) return;
            const ang = dAng(), mine = ang.filter(x => x.u === akunAktif.username);
            if (mine.length >= MAKS_EKSKUL) { toast('Maksimal ' + MAKS_EKSKUL + ' ekskul per murid', 'galat'); return; }
            if (e.kuota > 0 && ang.filter(x => x.eid === e.id && x.status === 'diterima').length >= e.kuota) { toast('Kuota sudah penuh', 'galat'); return; }
            ang.push({ id: Date.now(), eid: e.id, u: akunAktif.username, nama: akunAktif.nama, kelas: akunAktif.bidang, gender: akunAktif.gender, tgl: hariIni(), status: 'menunggu' });
            taruh('ekskulAnggota', ang); toast('✅ Pendaftaran terkirim, menunggu persetujuan pembina', 'sukses'); render();
        }
        else if (a === 'keluar') {
            if (!akunAktif || !e) return;
            if (!(await konfirmasi('Keluar / batalkan pendaftaran di ' + e.nama + '?', 'Ya'))) return;
            taruh('ekskulAnggota', dAng().filter(x => !(x.eid === e.id && x.u === akunAktif.username)));
            toast('Tersimpan', 'sukses'); render();
        }
        else if (a === 'kelola') {
            if (!e || !bolehKelola(e)) return;
            dipilih = e.id; tab = 'anggota'; tglAbsen = hariIni(); render();
            $('#ekskul-kelola').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        else if (a === 'tutup') { dipilih = null; render(); }
        else if (a === 'tab') { tab = b.dataset.t; render(); }
        // ---- aksi pembina ----
        else {
            const ek = eks.find(x => x.id === dipilih);
            if (!ek || !bolehKelola(ek)) return;
            if (a === 'terima') {
                const ang = dAng(), x = ang.find(k => k.id === mid); if (!x) return;
                if (ek.kuota > 0 && ang.filter(k => k.eid === ek.id && k.status === 'diterima').length >= ek.kuota) { toast('Kuota sudah penuh', 'galat'); return; }
                x.status = 'diterima'; taruh('ekskulAnggota', ang); toast('Diterima', 'sukses'); render();
            }
            else if (a === 'hapusanggota') {
                if (!(await konfirmasi('Hapus anggota/pendaftar ini?', 'Hapus'))) return;
                const x = dAng().find(k => k.id === mid);
                taruh('ekskulAnggota', dAng().filter(k => k.id !== mid));
                if (x) taruh('ekskulAbsen', dAbs().filter(k => !(k.eid === ek.id && k.u === x.u)));
                toast('Dihapus', 'sukses'); render();
            }
            else if (a === 'tambahmanual') {
                const ang = dAng();
                const ada = new Set(ang.filter(x => x.eid === ek.id).map(x => x.u));
                const calon = akunList.filter(x => x.jenis === 'murid' && x.status === 'aktif' && !ada.has(x.username));
                if (!calon.length) { toast('Tidak ada murid lain yang bisa ditambahkan', 'info'); return; }
                const v = await formModal('Tambah Anggota Manual', [{ k: 'u', label: 'Pilih murid', tipe: 'select', opsi: calon.map(x => [x.username, x.nama + ' — ' + x.bidang]) }]);
                if (!v) return;
                const m = akunList.find(x => x.username === v.u); if (!m) return;
                ang.push({ id: Date.now(), eid: ek.id, u: m.username, nama: m.nama, kelas: m.bidang, gender: m.gender, tgl: hariIni(), status: 'diterima' });
                taruh('ekskulAnggota', ang); toast('Anggota ditambahkan', 'sukses'); render();
            }
            else if (a === 'semuahadir') { $$('.es-status', w).forEach(s => s.value = 'hadir'); }
            else if (a === 'simpanabs') {
                if (tglAbsen > hariIni()) { toast('Tanggal belum tiba', 'galat'); return; }
                let data = dAbs().filter(x => !(x.eid === ek.id && x.tanggal === tglAbsen)), n = 0;
                $$('.es-status', w).forEach(s => { if (s.value) { data.push({ id: Date.now() + n, eid: ek.id, tanggal: tglAbsen, u: s.dataset.u, status: s.value }); n++; } });
                taruh('ekskulAbsen', data); toast('✅ Absensi ' + tglAbsen + ' disimpan (' + n + ' orang)', 'sukses'); render();
            }
            else if (a === 'csv') {
                const abs = dAbs().filter(x => x.eid === ek.id);
                const baris = [['Nama', 'Kelas', 'Hadir', 'Sakit', 'Izin', 'Alpa', 'Pertemuan', '% Hadir']];
                dAng().filter(x => x.eid === ek.id && x.status === 'diterima').forEach(x => {
                    const k = abs.filter(r => r.u === x.u), c = s => k.filter(r => r.status === s).length;
                    baris.push([x.nama, x.kelas, c('hadir'), c('sakit'), c('izin'), c('alpa'), k.length, k.length ? Math.round(c('hadir') / k.length * 100) + '%' : '-']);
                });
                unduhCSV('rekap-ekskul-' + ek.nama.replace(/\s+/g, '-') + '.csv', baris);
            }
        }
    };

    render();
})();