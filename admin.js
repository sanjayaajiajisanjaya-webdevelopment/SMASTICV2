/* =====================================================
   PANEL SUPER ADMIN
   ===================================================== */
(function () {
    if (!jagaHalaman(['admin'])) return;

    const app = $('#admin-app');
    const src = u => /^(https?:|data:|\/)/.test(u) ? u : BASE + u;
    let tabAktif = 'ringkasan';
    let fAkun = { q: '', role: '', status: '' };
    const tabs = [
        ['ringkasan', 'fa-dashboard', 'Ringkasan'], ['akun', 'fa-users', 'Kelola Akun'], ['berita', 'fa-newspaper-o', 'Berita'],
        ['agenda', 'fa-calendar', 'Agenda'], ['pengumuman', 'fa-bullhorn', 'Pengumuman'], ['prestasi', 'fa-trophy', 'Prestasi'],
        ['galeri', 'fa-picture-o', 'Galeri'], ['jadwal', 'fa-clock-o', 'Jadwal'], ['tugas', 'fa-tasks', 'Tugas Staff'],
        ['absensi', 'fa-calendar-check-o', 'Absensi & Token'], ['pengaturan', 'fa-cog', 'Pengaturan']
    ];

    function render() {
        app.innerHTML = `<div class="tab-nav">${tabs.map(t => `<button data-t="${t[0]}" class="${t[0] === tabAktif ? 'aktif' : ''}"><i class="fa ${t[1]}"></i> ${t[2]}</button>`).join('')}</div><div id="tab-isi" class="slide-up"></div>`;
        $$('.tab-nav button', app).forEach(b => b.onclick = () => { tabAktif = b.dataset.t; render(); });
        const w = $('#tab-isi');
        ({ ringkasan: tabRingkasan, akun: tabAkun,
            berita: w2 => tabCrud(w2, 'berita', CFG.berita), agenda: w2 => tabCrud(w2, 'agenda', CFG.agenda),
            pengumuman: w2 => tabCrud(w2, 'pengumuman', CFG.pengumuman), prestasi: w2 => tabCrud(w2, 'prestasi', CFG.prestasi),
            galeri: tabGaleri, jadwal: w2 => tabCrud(w2, 'jadwal', CFG.jadwal),
            tugas: tabTugas, absensi: tabAbsensi, pengaturan: tabPengaturan })[tabAktif](w);
    }

    /* ---------- Ringkasan ---------- */
    function tabRingkasan(w) {
        const aktif = akunList.filter(a => a.status === 'aktif'), c = j => aktif.filter(a => a.jenis === j).length;
        const menunggu = akunList.filter(a => a.status === 'menunggu').length;
        const hari = riwayatAbsen.filter(d => d.tanggal === hariIni());
        const stat = [['Murid aktif', c('murid'), 'fa-graduation-cap'], ['Guru aktif', c('guru'), 'fa-user'], ['Staff TU aktif', c('staff'), 'fa-briefcase'],
            ['Menunggu persetujuan', menunggu, 'fa-clock-o'], ['Hadir hari ini', hari.filter(d => d.status === 'hadir').length, 'fa-check-circle'],
            ['Terlambat hari ini', hari.filter(d => d.terlambat).length, 'fa-exclamation-circle'], ['Tugas belum selesai', ambil('tugas').filter(t => t.status !== 'selesai').length, 'fa-tasks']];
        w.innerHTML = `${akunAktif.wajibGanti ? `<div class="info-box peringatan"><p><i class="fa fa-warning"></i> Password Super Admin masih bawaan (<b>admin123</b>). Segera ubah di menu <a href="akun.html">Akun</a>.</p></div>` : ''}
            ${menunggu ? `<div class="info-box peringatan"><p><i class="fa fa-user-plus"></i> Ada <b>${menunggu}</b> akun menunggu persetujuan. Buka tab <b>Kelola Akun</b>.</p></div>` : ''}
            <div class="stat-grid">${stat.map(s => `<div class="stat"><i class="fa ${s[2]}"></i><b>${s[1]}</b><small>${s[0]}</small></div>`).join('')}</div>`;
    }

    /* ---------- Kelola Akun ---------- */
    function tabAkun(w) {
        const q = fAkun.q.toLowerCase();
        const data = akunList.filter(a => (!q || (a.nama + a.username).toLowerCase().includes(q)) && (!fAkun.role || a.jenis === fAkun.role) && (!fAkun.status || a.status === fAkun.status));
        const opt = (arr, v) => arr.map(o => `<option value="${o[0]}" ${o[0] === v ? 'selected' : ''}>${o[1]}</option>`).join('');
        w.innerHTML = `<div class="bar-aksi"><h3>Kelola Akun (${data.length})</h3><button class="btn btn-kecil" data-a="tambah"><i class="fa fa-plus"></i> Tambah Akun</button></div>
        <div class="filter-bar"><input id="fq" placeholder="Cari nama / username lalu tekan Enter" value="${esc(fAkun.q)}">
            <select id="fr">${opt([['', 'Semua role'], ['murid', 'Murid'], ['guru', 'Guru'], ['staff', 'Staff TU'], ['admin', 'Super Admin']], fAkun.role)}</select>
            <select id="fs">${opt([['', 'Semua status'], ['aktif', 'Aktif'], ['menunggu', 'Menunggu'], ['nonaktif', 'Nonaktif']], fAkun.status)}</select></div>
        <div class="tabel-scroll"><table><tr><th>Nama</th><th>Username</th><th>Role</th><th>JK</th><th>Kelas / Bidang</th><th>Status</th><th>Wajah</th><th>Aksi</th></tr>
        ${data.map(a => `<tr><td>${esc(a.nama)}</td><td>${esc(a.username)}</td><td><span class="badge ${a.jenis === 'admin' ? 'admin' : 'role'}">${esc(rolLabel(a))}</span></td>
            <td>${esc(genderLabel(a.gender))}</td>
            <td>${esc(a.bidang)}${a.jenis === 'guru' ? `<br><small class="hint">Wali: ${esc(a.waliKelas || '-')} • Ampu: ${esc((a.kelasAmpu || []).join(', ') || '-')}</small>` : ''}</td>
            <td><span class="badge ${a.status}">${esc(a.status)}</span></td><td>${a.wajah && a.wajah.length ? '✅' : '—'}</td>
            <td>${a.status === 'menunggu' ? `<button class="btn btn-kecil" data-a="setuju" data-u="${esc(a.username)}">Setujui</button>` : ''}
                <button class="btn btn-kecil btn-biru" data-a="edit" data-u="${esc(a.username)}">Edit</button>
                <button class="btn btn-kecil btn-kuning" data-a="toggle" data-u="${esc(a.username)}">${a.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}</button>
                <button class="btn btn-kecil btn-abu" data-a="sandi" data-u="${esc(a.username)}">Reset Sandi</button>
                <button class="btn btn-kecil btn-abu" data-a="wajah" data-u="${esc(a.username)}">Reset Wajah</button>
                <button class="btn btn-kecil btn-abu" data-a="sesi" data-u="${esc(a.username)}" title="Lepas sesi login akun ini di perangkat lain">Lepas Sesi</button>
                <button class="btn btn-kecil btn-merah" data-a="hapus" data-u="${esc(a.username)}">Hapus</button></td></tr>`).join('') || '<tr><td colspan="8">Tidak ada data</td></tr>'}</table></div>`;

        $('#fq', w).onchange = e => { fAkun.q = e.target.value; render(); };
        $('#fr', w).onchange = e => { fAkun.role = e.target.value; render(); };
        $('#fs', w).onchange = e => { fAkun.status = e.target.value; render(); };
        w.onclick = async e => {
            const b = e.target.closest('button[data-a]'); if (!b) return;
            const aksi = b.dataset.a, a = akunList.find(x => x.username === b.dataset.u);
            if (aksi === 'sesi') { if (window.sbAkun) await window.sbAkun.lepasSesi(a.username); return; }
            else if (aksi === 'tambah') await modalAkun(null);
            else if (aksi === 'setuju') a.status = 'aktif';
            else if (aksi === 'toggle') {
                if (a.username === akunAktif.username) { toast('Tidak bisa menonaktifkan akun sendiri', 'galat'); return; }
                a.status = a.status === 'aktif' ? 'nonaktif' : 'aktif';
            }
            else if (aksi === 'edit') await modalAkun(a);
            else if (aksi === 'sandi') {
                const p = await tanya('Reset password: ' + a.nama, 'Password baru', 'password');
                if (!p) return;
                if (p.length < 6) { toast('Password minimal 6 karakter', 'galat'); return; }
                a.password = await hashPassword(p, a.username); a.wajibGanti = false;
            }
            else if (aksi === 'wajah') { if (!(await konfirmasi('Hapus data wajah ' + a.nama + '? Pengguna harus mendaftarkan ulang.', 'Reset'))) return; a.wajah = null; }
            else if (aksi === 'hapus') {
                if (a.username === akunAktif.username) { toast('Tidak bisa menghapus akun sendiri', 'galat'); return; }
                if (!(await konfirmasi('Hapus akun ' + a.nama + ' secara permanen?', 'Hapus'))) return;
                akunList = akunList.filter(x => x.username !== a.username);
            }
            simpan('dataAkunSMA', akunList); render();
        };
    }

    async function modalAkun(a) {
        let jenis;
        if (a) jenis = a.jenis;
        else {
            const p = await formModal('Tambah Akun', [{ k: 'jenis', label: 'Role', tipe: 'select', opsi: [['murid', 'Murid'], ['guru', 'Guru'], ['staff', 'Staff TU'], ['admin', 'Super Admin']] }]);
            if (!p) return; jenis = p.jenis;
        }
        const bidangOpsi = daftarBidang(jenis).slice();
        if (a && !bidangOpsi.includes(a.bidang)) bidangOpsi.unshift(a.bidang);
        const fields = [
            { k: 'nama', label: 'Nama Lengkap' },
            { k: 'username', label: 'Username', ro: !!a },
            { k: 'gender', label: 'Jenis Kelamin', tipe: 'select', opsi: [['L', 'Laki-laki'], ['P', 'Perempuan']] },
            { k: 'bidang', label: jenis === 'murid' ? 'Kelas' : jenis === 'guru' ? 'Mata Pelajaran' : 'Bagian', tipe: 'select', opsi: bidangOpsi }
        ];
        if (!a) fields.splice(2, 0, { k: 'password', label: 'Password', tipe: 'password' });
        if (jenis === 'guru') {
            const kelasOpsi = KONFIG.kelas.slice();
            if (a && a.waliKelas && !kelasOpsi.includes(a.waliKelas)) kelasOpsi.unshift(a.waliKelas);
            fields.push({ k: 'waliKelas', label: 'Wali Kelas (opsional)', tipe: 'select', opsi: [['', '— Bukan wali kelas —'], ...kelasOpsi] },
                { k: 'kelasAmpu', label: 'Kelas yang diampu (dipantau & dibuatkan token)', tipe: 'multi', opsi: KONFIG.kelas });
        }
        const v = await formModal(a ? 'Edit Akun' : 'Tambah Akun ' + jenis.toUpperCase(), fields, a || { gender: 'L' });
        if (!v) return;
        v.nama = v.nama.trim();
        if (!v.nama) { toast('Nama wajib diisi', 'galat'); return; }
        if (a) {
            Object.assign(a, { nama: v.nama, gender: v.gender, bidang: v.bidang });
            if (jenis === 'guru') { a.waliKelas = v.waliKelas; a.kelasAmpu = v.kelasAmpu; }
        } else {
            v.username = v.username.trim();
            if (!v.username || !v.password) { toast('Username dan password tidak boleh kosong', 'galat'); return; }
            if (v.password.length < 6) { toast('Password minimal 6 karakter', 'galat'); return; }
            if (akunList.some(x => x.username.toLowerCase() === v.username.toLowerCase())) { toast('Username sudah dipakai', 'galat'); return; }
            akunList.push({ username: v.username, nama: v.nama, gender: v.gender, jenis, bidang: v.bidang,
                password: await hashPassword(v.password, v.username), status: 'aktif',
                waliKelas: v.waliKelas || '', kelasAmpu: v.kelasAmpu || [], wajah: null, dibuat: Date.now() });
        }
        simpan('dataAkunSMA', akunList);
        toast('✅ Akun tersimpan', 'sukses');
    }

    /* ---------- CRUD umum ---------- */
    const CFG = {
        berita: { judul: 'Berita Sekolah', kolom: [['tanggal', 'Tanggal'], ['judul', 'Judul']],
            fields: [{ k: 'tanggal', label: 'Tanggal (teks bebas)', ph: '21 Juni 2026' }, { k: 'judul', label: 'Judul' }, { k: 'isi', label: 'Isi berita', tipe: 'textarea' }] },
        agenda: { judul: 'Agenda & Event', kolom: [['tanggal', 'Tanggal'], ['judul', 'Kegiatan']],
            fields: [{ k: 'tanggal', label: 'Tanggal (teks singkat)', ph: '15 Ags' }, { k: 'judul', label: 'Kegiatan' }] },
        pengumuman: { judul: 'Pengumuman', kolom: [['tanggal', 'Tanggal'], ['judul', 'Judul'], ['untuk', 'Untuk']],
            awal: () => ({ tanggal: hariIni(), untuk: 'semua' }),
            fields: [{ k: 'judul', label: 'Judul pengumuman' }, { k: 'isi', label: 'Isi pengumuman', tipe: 'textarea' },
                { k: 'untuk', label: 'Ditujukan kepada', tipe: 'select', opsi: [['semua', 'Semua akun'], ['murid', 'Murid saja'], ['guru', 'Guru saja'], ['staff', 'Staff TU saja']] },
                { k: 'tanggal', label: 'Tanggal', tipe: 'date' }] },
        prestasi: { judul: 'Prestasi', kolom: [['judul', 'Judul'], ['pemilik', 'Pemilik']],
            fields: [{ k: 'judul', label: 'Judul prestasi' }, { k: 'deskripsi', label: 'Deskripsi', tipe: 'textarea' },
                { k: 'pemilik', label: 'Pemilik', ph: 'tulis "umum" atau username murid' }] },
        jadwal: { judul: 'Jadwal Pelajaran', kolom: [['kelas', 'Kelas'], ['hari', 'Hari'], ['jam', 'Jam'], ['mapel', 'Mapel'], ['guru', 'Guru']],
            urut: (a, b) => a.kelas.localeCompare(b.kelas) || HARI_KERJA.indexOf(a.hari) - HARI_KERJA.indexOf(b.hari) || String(a.jam).localeCompare(String(b.jam)),
            fields: () => [{ k: 'kelas', label: 'Kelas', tipe: 'select', opsi: KONFIG.kelas },
                { k: 'hari', label: 'Hari', tipe: 'select', opsi: HARI_KERJA },
                { k: 'jam', label: 'Jam pelajaran', ph: '07:30 - 08:15' },
                { k: 'mapel', label: 'Mata pelajaran' },
                { k: 'guru', label: 'Guru pengajar', tipe: 'select', opsi: [['', '— belum diisi —'], ...akunList.filter(x => x.jenis === 'guru').map(x => x.nama)] }] }
    };
    function tabCrud(w, k, cfg) {
        const arr = ambil(k);
        const daftar = cfg.urut ? arr.slice().sort(cfg.urut) : arr.slice().reverse();
        const fl = () => typeof cfg.fields === 'function' ? cfg.fields() : cfg.fields;
        w.innerHTML = `<div class="bar-aksi"><h3>${cfg.judul} (${arr.length})</h3><button class="btn btn-kecil" data-a="tambah"><i class="fa fa-plus"></i> Tambah</button></div>
            <div class="tabel-scroll"><table><tr>${cfg.kolom.map(c => `<th>${c[1]}</th>`).join('')}<th>Aksi</th></tr>
            ${daftar.map(x => `<tr>${cfg.kolom.map(c => `<td>${esc(x[c[0]])}</td>`).join('')}
                <td><button class="btn btn-kecil btn-biru" data-a="edit" data-id="${x.id}">Edit</button>
                <button class="btn btn-kecil btn-merah" data-a="hapus" data-id="${x.id}">Hapus</button></td></tr>`).join('') || `<tr><td colspan="${cfg.kolom.length + 1}">Belum ada data</td></tr>`}</table></div>`;
        w.onclick = async e => {
            const b = e.target.closest('button[data-a]'); if (!b) return;
            const aksi = b.dataset.a, id = Number(b.dataset.id);
            let data = ambil(k);
            if (aksi === 'tambah') { const v = await formModal('Tambah ' + cfg.judul, fl(), cfg.awal ? cfg.awal() : {}); if (!v) return; v.id = Date.now(); data.push(v); }
            else if (aksi === 'edit') { const x = data.find(d => d.id === id); const v = await formModal('Edit ' + cfg.judul, fl(), x); if (!v) return; Object.assign(x, v); }
            else if (aksi === 'hapus') { if (!(await konfirmasi('Hapus data ini?', 'Hapus'))) return; data = data.filter(d => d.id !== id); }
            taruh(k, data); toast('Tersimpan', 'sukses'); render();
        };
    }

    /* ---------- Galeri (upload foto dari komputer) ---------- */
    function tabGaleri(w) {
        const arr = ambil('galeri');
        let pakai = 0;
        try { pakai = Object.keys(localStorage).reduce((s, k) => s + k.length + (localStorage.getItem(k) || '').length, 0); } catch (e) {}
        const persen = Math.min(100, Math.round(pakai / 5000000 * 100));
        let gantiId = null;

        w.innerHTML = `<div class="bar-aksi"><h3>Galeri Foto (${arr.length})</h3>
            <button class="btn btn-kecil" id="g-tambah"><i class="fa fa-upload"></i> Tambah Foto dari Komputer</button></div>
            <input type="file" id="g-file" accept="image/*" multiple class="hidden">
            <input type="file" id="g-ganti" accept="image/*" class="hidden">
            <div class="info-box"><small class="hint">Penyimpanan browser terpakai ± ${persen}%. Foto otomatis dikecilkan agar hemat tempat.</small>
                <div class="progres"><i style="width:${persen}%"></i></div></div>
            <div class="admin-galeri">${arr.map(g => `<div class="ag-item">
                <div class="ag-foto">${g.url ? `<img src="${esc(src(g.url))}" alt="">` : '<div class="galeri-kosong"><i class="fa fa-picture-o"></i></div>'}</div>
                <b>${esc(g.judul)}</b><small class="hint">${esc(g.keterangan || '')}</small>
                <div><button class="btn btn-kecil btn-biru" data-g="ganti" data-id="${g.id}">${g.url ? 'Ganti Foto' : 'Pilih Foto'}</button>
                <button class="btn btn-kecil btn-abu" data-g="edit" data-id="${g.id}">Edit Teks</button>
                <button class="btn btn-kecil btn-merah" data-g="hapus" data-id="${g.id}">Hapus</button></div></div>`).join('') || '<p>Belum ada foto. Klik "Tambah Foto dari Komputer".</p>'}</div>`;

        $('#g-file', w).onchange = async e => {
            const files = Array.from(e.target.files);
            if (!files.length) return;
            toast('Memproses ' + files.length + ' foto...', 'info');
            const data = ambil('galeri');
            let ok = 0;
            for (const f of files) {
                try {
                    const url = await kecilkanGambar(f);
                    data.push({ id: Date.now() + ok, judul: f.name.replace(/\.[^.]+$/, ''), keterangan: '', url });
                    ok++;
                } catch (err) { toast('Gagal memproses ' + f.name + ': ' + err.message, 'galat'); }
            }
            if (ok && taruh('galeri', data)) toast('✅ ' + ok + ' foto ditambahkan', 'sukses');
            render();
        };
        $('#g-ganti', w).onchange = async e => {
            const f = e.target.files[0];
            if (!f || gantiId === null) return;
            try {
                const url = await kecilkanGambar(f);
                const data = ambil('galeri'), g = data.find(x => x.id === gantiId);
                if (g) { g.url = url; if (taruh('galeri', data)) toast('✅ Foto diganti', 'sukses'); }
            } catch (err) { toast('Gagal: ' + err.message, 'galat'); }
            render();
        };
        w.onclick = async e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.id === 'g-tambah') { $('#g-file', w).click(); return; }
            const id = Number(b.dataset.id);
            if (b.dataset.g === 'ganti') { gantiId = id; $('#g-ganti', w).value = ''; $('#g-ganti', w).click(); }
            else if (b.dataset.g === 'edit') {
                const data = ambil('galeri'), g = data.find(x => x.id === id); if (!g) return;
                const v = await formModal('Edit Teks Foto', [{ k: 'judul', label: 'Judul' }, { k: 'keterangan', label: 'Keterangan', opt: true }], g);
                if (!v) return;
                Object.assign(g, v); taruh('galeri', data); toast('Tersimpan', 'sukses'); render();
            }
            else if (b.dataset.g === 'hapus') {
                if (!(await konfirmasi('Hapus foto ini dari galeri?', 'Hapus'))) return;
                taruh('galeri', ambil('galeri').filter(x => x.id !== id)); toast('Dihapus', 'sukses'); render();
            }
        };
    }

    /* ---------- Tugas Staff ---------- */
    function tabTugas(w) {
        const arr = ambil('tugas');
        const label = { belum: 'Belum', proses: 'Dikerjakan', selesai: 'Selesai' };
        w.innerHTML = `<div class="bar-aksi"><h3>Tugas Staff Tata Usaha</h3><button class="btn btn-kecil" data-a="tambah"><i class="fa fa-plus"></i> Beri Tugas</button></div>
            <div class="tabel-scroll"><table><tr><th>Tugas</th><th>Untuk</th><th>Prioritas</th><th>Tenggat</th><th>Status</th><th>Catatan Staff</th><th>Aksi</th></tr>
            ${arr.slice().reverse().map(t => `<tr><td><b>${esc(t.judul)}</b><br><small class="hint">${esc(t.deskripsi)}</small></td><td>${esc(t.untukNama)}</td><td>${esc(t.prioritas)}</td>
                <td>${esc(t.deadline || '-')}</td><td>${label[t.status]}</td><td>${esc(t.catatan || '-')}</td>
                <td><button class="btn btn-kecil btn-merah" data-a="hapus" data-id="${t.id}">Hapus</button></td></tr>`).join('') || '<tr><td colspan="7">Belum ada tugas</td></tr>'}</table></div>`;
        w.onclick = async e => {
            const b = e.target.closest('button[data-a]'); if (!b) return;
            let data = ambil('tugas');
            if (b.dataset.a === 'hapus') {
                if (!(await konfirmasi('Hapus tugas ini?', 'Hapus'))) return;
                data = data.filter(t => t.id !== Number(b.dataset.id));
            } else {
                const staff = akunList.filter(a => a.jenis === 'staff' && a.status === 'aktif');
                if (!staff.length) { toast('Belum ada akun Staff TU yang aktif', 'galat'); return; }
                const v = await formModal('Beri Tugas', [
                    { k: 'judul', label: 'Judul tugas' }, { k: 'deskripsi', label: 'Deskripsi', tipe: 'textarea' },
                    { k: 'untuk', label: 'Ditugaskan kepada', tipe: 'select', opsi: [['*', 'Semua Staff TU'], ...staff.map(s => [s.username, s.nama + ' — ' + s.bidang])] },
                    { k: 'prioritas', label: 'Prioritas', tipe: 'select', opsi: [['rendah', 'Rendah'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']] },
                    { k: 'deadline', label: 'Tenggat waktu', tipe: 'date' }], { prioritas: 'sedang' });
                if (!v) return;
                const penerima = v.untuk === '*' ? staff : staff.filter(s => s.username === v.untuk);
                penerima.forEach((s, i) => data.push({ id: Date.now() + i, judul: v.judul, deskripsi: v.deskripsi, untuk: s.username, untukNama: s.nama,
                    prioritas: v.prioritas, deadline: v.deadline, status: 'belum', catatan: '', oleh: akunAktif.nama, dibuat: Date.now() }));
            }
            taruh('tugas', data); toast('Tersimpan', 'sukses'); render();
        };
    }

    /* ---------- Absensi & Token ---------- */
    function tabAbsensi(w) {
        const hari = riwayatAbsen.filter(d => d.tanggal === hariIni());
        const hitung = s => hari.filter(d => d.status === s).length;
        w.innerHTML = `<div class="info-box"><h3><i class="fa fa-calendar-check-o"></i> Absensi Hari Ini</h3>
            <p>Hadir: <b>${hitung('hadir')}</b> • Sakit: <b>${hitung('sakit')}</b> • Izin: <b>${hitung('izin')}</b> • Alpa/Tanpa keterangan: <b>${hitung('alpa') + hitung('tanpa keterangan')}</b></p>
            <p class="hint-teks">Absensi wajah guru/staff, pembuatan token, dan penandaan alpa ada di halaman Absensi (bagian "Pemantauan Absensi").</p>
            <a class="btn btn-kecil" href="absensi.html">Buka halaman Absensi</a>
            <button class="btn btn-kecil btn-biru" id="csv-semua"><i class="fa fa-download"></i> Unduh semua absensi (CSV)</button></div>`;
        $('#csv-semua', w).onclick = () => {
            const baris = [['Tanggal', 'Nama', 'Role', 'Jenis Kelamin', 'Kelas/Bidang', 'Status', 'Metode', 'Jam', 'Terlambat', 'Keterangan']];
            riwayatAbsen.slice().sort((a, b) => a.tanggal.localeCompare(b.tanggal)).forEach(d =>
                baris.push([d.tanggal, d.nama, d.jenis, genderLabel(d.gender), d.kelasBagian, d.status, d.metode, d.jam, d.terlambat ? 'Ya' : '', d.alasan]));
            unduhCSV('absensi-semua.csv', baris);
        };
    }

    /* ---------- Pengaturan + Backup ---------- */
    function tabPengaturan(w) {
        const baris = a => a.join('\n');
        w.innerHTML = `<div class="info-box"><h3><i class="fa fa-cog"></i> Pengaturan Website</h3>
            <div class="form-group"><label>Teks pengumuman berjalan</label><input id="pg-info" value="${esc(KONFIG.pengumuman)}"></div>
            <div class="grid-2"><div class="form-group"><label>Batas jam masuk</label><input type="time" id="pg-jam" value="${esc(KONFIG.jamMasuk)}"></div>
            <div class="form-group"><label>Durasi default token (menit)</label><input type="number" id="pg-dur" min="1" max="240" value="${KONFIG.durasiToken}"></div></div>
            <div class="form-group"><label>Daftar kelas (satu per baris)</label><textarea id="pg-kelas" rows="6">${esc(baris(KONFIG.kelas))}</textarea></div>
            <div class="form-group"><label>Daftar mata pelajaran (satu per baris)</label><textarea id="pg-mapel" rows="6">${esc(baris(KONFIG.mapel))}</textarea></div>
            <div class="form-group"><label>Bagian kerja staff TU (satu per baris)</label><textarea id="pg-bagian" rows="4">${esc(baris(KONFIG.bagianStaff))}</textarea></div>
            <button class="btn" id="pg-simpan">Simpan Pengaturan</button></div>
        <div class="info-box"><h3><i class="fa fa-database"></i> Cadangan Data</h3>
            <p class="hint-teks">Data tersimpan di browser ini. Unduh cadangan secara berkala.</p>
            <button class="btn btn-kecil btn-biru" id="bk-unduh"><i class="fa fa-download"></i> Unduh Cadangan (JSON)</button>
            <button class="btn btn-kecil btn-kuning" id="bk-pulih"><i class="fa fa-upload"></i> Pulihkan dari File</button>
            <button class="btn btn-kecil btn-merah" id="bk-reset"><i class="fa fa-trash"></i> Reset Semua Data</button>
            <input type="file" id="bk-file" accept=".json" class="hidden"></div>`;

        const lines = id => $(id, w).value.split('\n').map(s => s.trim()).filter(Boolean);
        $('#pg-simpan', w).onclick = () => {
            const kelas = lines('#pg-kelas'), mapel = lines('#pg-mapel'), bagian = lines('#pg-bagian');
            if (!kelas.length || !mapel.length || !bagian.length) { toast('Daftar tidak boleh kosong', 'galat'); return; }
            KONFIG = Object.assign(KONFIG, { pengumuman: $('#pg-info', w).value.trim(), jamMasuk: $('#pg-jam', w).value || '07:00',
                durasiToken: parseInt($('#pg-dur', w).value) || 15, kelas, mapel, bagianStaff: bagian });
            simpan('dataKonfig', KONFIG);
            toast('✅ Pengaturan disimpan. Muat ulang halaman untuk melihat pengumuman baru.', 'sukses');
        };
        $('#bk-unduh', w).onclick = () => {
            const data = {};
            KUNCI_DATA.filter(k => k !== 'dataAkunSMA').forEach(k => { const v = localStorage.getItem(k); if (v) data[k] = JSON.parse(v); });   // akun sekarang online, tidak ikut cadangan lokal
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([JSON.stringify({ versi: 1, dibuat: new Date().toISOString(), data }, null, 2)], { type: 'application/json' }));
            a.download = 'cadangan-sekolah-' + hariIni() + '.json'; a.click();
        };
        $('#bk-pulih', w).onclick = () => $('#bk-file', w).click();
        $('#bk-file', w).onchange = e => {
            const f = e.target.files[0]; if (!f) return;
            const rd = new FileReader();
            rd.onload = async () => {
                try {
                    const o = JSON.parse(rd.result);
                    if (!o.data || typeof o.data !== 'object') throw new Error('format salah');
                    if (!(await konfirmasi('Data saat ini akan ditimpa oleh isi cadangan. Lanjutkan?', 'Pulihkan'))) return;
                    KUNCI_DATA.filter(k => k !== 'dataAkunSMA').forEach(k => { if (o.data[k] !== undefined) localStorage.setItem(k, JSON.stringify(o.data[k])); });   // akun online tidak ditimpa
                    toast('✅ Data dipulihkan', 'sukses'); setTimeout(() => location.reload(), 800);
                } catch (err) { toast('❌ File cadangan tidak valid', 'galat'); }
            };
            rd.readAsText(f);
        };
        $('#bk-reset', w).onclick = async () => {
            if (!(await konfirmasi('Semua data LOKAL di browser ini (absensi, berita, tugas, dll.) akan dihapus. Akun & login online TIDAK ikut terhapus. Yakin?', 'Reset'))) return;
            KUNCI_DATA.filter(k => k !== 'dataAkunSMA').forEach(k => localStorage.removeItem(k));
            location.href = '../index.html';
        };
    }

    render();
})();
