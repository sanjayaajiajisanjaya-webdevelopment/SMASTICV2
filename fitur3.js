/* =====================================================
   fitur3.js — Kalender Akademik, Nilai Siswa, Poin Kedisiplinan,
   Layanan Permohonan, Pemantau Penyimpanan & Cadangan
   Dimuat otomatis oleh fitur2.js
   ===================================================== */
(function () {
    const tu = () => !!akunAktif && (akunAktif.jenis === 'admin' || (akunAktif.jenis === 'staff' && String(akunAktif.bidang).toLowerCase() === 'administrasi'));
    const pad = n => String(n).padStart(2, '0');
    const fmt = t => new Date(t + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const rata = arr => arr.length ? Math.round(arr.reduce((s, x) => s + Number(x.nilai), 0) / arr.length * 10) / 10 : '-';

    /* ---------- Gaya ---------- */
    const st = document.createElement('style');
    st.textContent = `
    .kal-kepala{display:flex;align-items:center;justify-content:space-between;gap:.8rem;flex-wrap:wrap;margin-bottom:1rem}
    .kal-judul{font-family:var(--font-judul);font-size:1.4rem;font-weight:700}
    .kal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
    .kal-nama{text-align:center;font-size:.72rem;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--teks-redup);padding:.4rem 0}
    .kal-hari{min-height:84px;background:var(--putih-bersih);border:1px solid var(--abu-gelap);border-radius:10px;padding:.3rem .4rem;cursor:pointer;display:flex;flex-direction:column;gap:2px;overflow:hidden;transition:border-color .2s,transform .2s}
    .kal-hari:hover{border-color:var(--emas);transform:translateY(-2px)}
    .kal-hari.kosong{background:transparent;border:none;cursor:default;pointer-events:none}
    .kal-hari.ini{border:2px solid var(--emas)}
    .kal-hari b{font-size:.85rem}.kal-hari.minggu b{color:#A8412F}
    .kal-chip{font-size:.66rem;line-height:1.25;color:#fff;border-radius:4px;padding:1px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .kal-titik{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:.4rem}
    .nl-in{max-width:100px}
    .dp-skor{font-family:var(--font-judul);font-size:2.6rem;font-weight:800;color:var(--aksen);line-height:1}
    .dp-kartu{display:flex;gap:.9rem;align-items:center;background:var(--putih-bersih);border:1px solid var(--abu-gelap);border-left:4px solid #A8412F;border-radius:14px;padding:.7rem 1rem;box-shadow:var(--bayangan)}
    .dp-kartu.b{border-left-color:#3E7A5F}
    .dp-poin{min-width:52px;text-align:center;font-family:var(--font-judul);font-size:1.3rem;font-weight:800;color:#A8412F}
    .dp-kartu.b .dp-poin{color:#3E7A5F}
    .dp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:.9rem}
    @media(max-width:600px){.kal-hari{min-height:58px}.kal-chip{font-size:0;height:6px;padding:0;border-radius:3px}}
    `;
    document.head.appendChild(st);

    /* ---------- Data baru ikut Cadangan Data ---------- */
    ['dataSPMB', 'dataSPMBKonf', 'dataKalender', 'dataNilai', 'dataDisiplin', 'dataLayanan'].forEach(k => { if (!KUNCI_DATA.includes(k)) KUNCI_DATA.push(k); });

    /* ---------- Menu baru (otomatis masuk menu geser & pencarian) ---------- */
    const MENU_BARU = [
        { id: 'kalender', path: 'pages/kalender.html', ikon: 'fa-calendar-o', label: 'Kalender Akademik', g: 'sekolah' },
        { id: 'nilai', path: 'pages/nilai.html', ikon: 'fa-line-chart', label: 'Nilai Siswa', g: 'portal', roles: ['murid', 'guru', 'admin'] },
        { id: 'disiplin', path: 'pages/disiplin.html', ikon: 'fa-balance-scale', label: 'Poin Kedisiplinan', g: 'portal', roles: ['murid', 'guru', 'admin'] },
        { id: 'layanan', path: 'pages/layanan.html', ikon: 'fa-envelope-open-o', label: 'Layanan Permohonan', g: 'portal', login: true }
    ];
    MENU_BARU.forEach(m => { if (!MENU.some(x => x.id === m.id)) MENU.push(m); });
    (function () {
        const isi = $('.nv-d-isi'); if (!isi) return;
        const judul = { utama: 'Utama', sekolah: 'Sekolah', portal: 'Portal' };
        MENU_BARU.filter(menuBoleh).forEach(m => {
            if ($('a[href$="' + m.path + '"]', isi)) return;
            let grup = $$('.nv-grup', isi).find(g => $('.nv-judul', g).textContent === judul[m.g]);
            if (!grup) { grup = document.createElement('div'); grup.className = 'nv-grup'; grup.innerHTML = '<div class="nv-judul">' + judul[m.g] + '</div>'; isi.appendChild(grup); }
            const a = document.createElement('a');
            a.href = BASE + m.path; a.className = 'nv-item' + (m.id === HALAMAN ? ' aktif' : '');
            a.style.setProperty('--i', $$('.nv-item', isi).length);
            a.innerHTML = '<i class="fa ' + m.ikon + '"></i><span>' + m.label + '</span>';
            grup.appendChild(a);
        });
    })();

    /* =====================================================
       1. KALENDER AKADEMIK
       ===================================================== */
    function halamanKalender() {
        const w = $('#kalender-app'); if (!w) return;
        segarkan();
        const kelola = tu();
        const JN = { kegiatan: ['Kegiatan', '#35566B'], ujian: ['Ujian', '#B8923D'], libur: ['Libur', '#A8412F'], rapat: ['Rapat', '#6A5278'] };
        const now = new Date(); let y = now.getFullYear(), m = now.getMonth();
        const ev = () => muat('dataKalender', []);
        const iso = (yy, mm, dd) => yy + '-' + pad(mm + 1) + '-' + pad(dd);
        const pada = t => ev().filter(e => t >= e.tgl && t <= (e.sampai || e.tgl));
        const warna = e => (JN[e.jenis] || JN.kegiatan)[1];
        const form = () => [
            { k: 'judul', label: 'Nama kegiatan' },
            { k: 'jenis', label: 'Jenis', tipe: 'select', opsi: Object.entries(JN).map(([k, v]) => [k, v[0]]) },
            { k: 'tgl', label: 'Tanggal mulai', tipe: 'date' },
            { k: 'sampai', label: 'Tanggal selesai (opsional)', tipe: 'date', opt: true }];

        async function tambah(tglAwal) {
            const v = await formModal('Tambah Kegiatan', form(), { jenis: 'kegiatan', tgl: tglAwal || hariIni() });
            if (!v) return;
            if (v.sampai && v.sampai < v.tgl) { toast('Tanggal selesai tidak boleh sebelum tanggal mulai', 'galat'); return; }
            const d = ev(); d.push({ id: Date.now(), judul: v.judul.trim(), jenis: v.jenis, tgl: v.tgl, sampai: v.sampai || '' });
            if (simpan('dataKalender', d)) toast('✅ Kegiatan ditambahkan', 'sukses');
            gambar();
        }
        function gambar() {
            const awal = (new Date(y, m, 1).getDay() + 6) % 7, jml = new Date(y, m + 1, 0).getDate(), hi = hariIni();
            let sel = '';
            for (let i = 0; i < awal; i++) sel += '<div class="kal-hari kosong"></div>';
            for (let d = 1; d <= jml; d++) {
                const t = iso(y, m, d), l = pada(t), dow = new Date(y, m, d).getDay();
                sel += `<div class="kal-hari ${t === hi ? 'ini' : ''} ${dow === 0 ? 'minggu' : ''}" data-tgl="${t}"><b>${d}</b>
                    ${l.slice(0, 3).map(e => `<span class="kal-chip" style="background:${warna(e)}">${esc(e.judul)}</span>`).join('')}${l.length > 3 ? '<small class="hint">+' + (l.length - 3) + '</small>' : ''}</div>`;
            }
            const bulanIni = ev().filter(e => (e.sampai || e.tgl) >= iso(y, m, 1) && e.tgl <= iso(y, m, jml)).sort((a, b) => a.tgl.localeCompare(b.tgl));
            w.innerHTML = `<div class="kal-kepala"><div class="kal-judul">${new Date(y, m, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</div>
                    <div><button class="btn btn-kecil btn-abu" data-k="prev"><i class="fa fa-chevron-left"></i></button>
                    <button class="btn btn-kecil btn-abu" data-k="ini">Hari ini</button>
                    <button class="btn btn-kecil btn-abu" data-k="next"><i class="fa fa-chevron-right"></i></button>
                    ${kelola ? '<button class="btn btn-kecil" data-k="tambah"><i class="fa fa-plus"></i> Tambah</button>' : ''}</div></div>
                <div class="kal-grid">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(n => `<div class="kal-nama">${n}</div>`).join('')}${sel}</div>
                <div class="info-box" style="margin-top:1.2rem"><h3><i class="fa fa-list"></i> Kegiatan bulan ini</h3>
                    <p class="hint-teks">${Object.values(JN).map(v => `<span class="kal-titik" style="background:${v[1]}"></span>${v[0]}`).join(' &nbsp; ')}</p>
                    ${bulanIni.map(e => `<div class="event-item"><span class="tanggal">${esc(fmt(e.tgl).slice(0, -5))}${e.sampai && e.sampai !== e.tgl ? ' - ' + esc(fmt(e.sampai).slice(0, -5)) : ''}</span>
                        <span><span class="kal-titik" style="background:${warna(e)}"></span>${esc(e.judul)}</span></div>`).join('') || '<p class="hint-teks">Belum ada kegiatan pada bulan ini.</p>'}</div>`;
        }
        w.onclick = async e => {
            const k = e.target.closest('[data-k]');
            if (k) {
                const a = k.dataset.k;
                if (a === 'prev') { m--; if (m < 0) { m = 11; y--; } gambar(); }
                else if (a === 'next') { m++; if (m > 11) { m = 0; y++; } gambar(); }
                else if (a === 'ini') { y = now.getFullYear(); m = now.getMonth(); gambar(); }
                else if (a === 'tambah') tambah();
                return;
            }
            const h = e.target.closest('[data-tgl]'); if (!h) return;
            const t = h.dataset.tgl, l = pada(t);
            const md = bukaModal(`<h3>${esc(fmt(t))}</h3>
                ${l.map(x => `<div class="event-item"><span><span class="kal-titik" style="background:${warna(x)}"></span><b>${esc(x.judul)}</b><br><small class="hint">${esc((JN[x.jenis] || JN.kegiatan)[0])}${x.sampai && x.sampai !== x.tgl ? ' • s/d ' + esc(fmt(x.sampai)) : ''}</small></span>
                    ${kelola ? `<button class="btn btn-kecil btn-merah" data-del="${x.id}">Hapus</button>` : ''}</div>`).join('') || '<p class="hint-teks">Tidak ada kegiatan.</p>'}
                <div class="modal-aksi">${kelola ? '<button class="btn btn-kecil" data-add="1">Tambah di tanggal ini</button>' : ''}<button class="btn btn-kecil btn-abu" data-x="1">Tutup</button></div>`);
            md.addEventListener('click', async ev => {
                const d = ev.target;
                if (d === md || d.dataset.x) md.remove();
                else if (d.dataset.add) { md.remove(); tambah(t); }
                else if (d.dataset.del) {
                    if (!(await konfirmasi('Hapus kegiatan ini?', 'Hapus'))) return;
                    simpan('dataKalender', ev_filter(Number(d.dataset.del))); md.remove(); toast('Dihapus', 'sukses'); gambar();
                }
            });
        };
        const ev_filter = id => ev().filter(x => x.id !== id);
        gambar();
    }

    /* =====================================================
       2. NILAI SISWA
       ===================================================== */
    function halamanNilai() {
        const w = $('#nilai-app'); if (!w) return;
        if (!jagaHalaman(['murid', 'guru', 'admin'])) return;
        segarkan();
        const a = akunAktif, JN = ['Tugas', 'Ulangan Harian', 'UTS', 'UAS', 'Praktik'];
        const nil = () => muat('dataNilai', []);

        if (a.jenis === 'murid') {
            const mine = nil().filter(x => x.u === a.username), per = {};
            mine.forEach(x => (per[x.mapel] = per[x.mapel] || []).push(x));
            const mapels = Object.keys(per).sort();
            const rm = mapels.map(k => rata(per[k])).filter(x => x !== '-');
            const umum = rm.length ? Math.round(rm.reduce((s, x) => s + x, 0) / rm.length * 10) / 10 : '-';
            w.innerHTML = `<div class="stat-grid"><div class="stat"><i class="fa fa-book"></i><b>${mapels.length}</b><small>Mata pelajaran</small></div>
                <div class="stat"><i class="fa fa-pencil"></i><b>${mine.length}</b><small>Nilai tercatat</small></div>
                <div class="stat"><i class="fa fa-line-chart"></i><b>${umum}</b><small>Rata-rata keseluruhan</small></div></div>
                <div class="bar-aksi"><h3>Rekap per mata pelajaran</h3><button class="btn btn-kecil btn-biru" onclick="window.print()"><i class="fa fa-print"></i> Cetak</button></div>
                <div class="info-box"><div class="tabel-scroll"><table><tr><th>Mapel</th>${JN.map(j => `<th>${j}</th>`).join('')}<th>Rata-rata</th></tr>
                ${mapels.map(k => `<tr><td>${esc(k)}</td>${JN.map(j => `<td>${rata(per[k].filter(x => x.jenis === j))}</td>`).join('')}<td><b>${rata(per[k])}</b></td></tr>`).join('') || '<tr><td colspan="7">Belum ada nilai.</td></tr>'}</table></div></div>
                <div class="info-box"><h3>Rincian nilai</h3><div class="tabel-scroll"><table><tr><th>Tanggal</th><th>Mapel</th><th>Jenis</th><th>Nilai</th><th>Guru</th></tr>
                ${mine.slice().sort((p, q) => q.tgl.localeCompare(p.tgl) || q.id - p.id).map(x => `<tr><td>${esc(x.tgl)}</td><td>${esc(x.mapel)}</td><td>${esc(x.jenis)}</td><td><b>${esc(x.nilai)}</b></td><td>${esc(x.guru)}</td></tr>`).join('') || '<tr><td colspan="5">Belum ada nilai.</td></tr>'}</table></div></div>`;
            return;
        }

        const kelasOpsi = a.jenis === 'admin' ? KONFIG.kelas : guruKelas(a);
        if (!kelasOpsi.length) { w.innerHTML = '<div class="info-box peringatan"><p><i class="fa fa-info-circle"></i> Anda belum ditugaskan ke kelas manapun. Hubungi Super Admin.</p></div>'; return; }
        const mapelOpsi = KONFIG.mapel.slice(); if (a.jenis === 'guru' && !mapelOpsi.includes(a.bidang)) mapelOpsi.unshift(a.bidang);
        let kelas = kelasOpsi[0], mapel = a.jenis === 'guru' ? a.bidang : mapelOpsi[0], jenis = JN[0], tgl = hariIni();

        function gambar() {
            segarkan();
            const murid = akunList.filter(x => x.status === 'aktif' && x.jenis === 'murid' && x.bidang === kelas).sort((p, q) => p.nama.localeCompare(q.nama));
            const data = nil(), kini = x => data.find(r => r.u === x.username && r.mapel === mapel && r.jenis === jenis && r.tgl === tgl);
            const opt = (arr, v) => arr.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('');
            const riwayat = data.filter(x => x.kelas === kelas && x.mapel === mapel).sort((p, q) => q.id - p.id).slice(0, 15);
            w.innerHTML = `<div class="info-box"><h3><i class="fa fa-pencil-square-o"></i> Input Nilai</h3>
                <div class="filter-bar"><select id="nl-k">${opt(kelasOpsi, kelas)}</select><select id="nl-m">${opt(mapelOpsi, mapel)}</select>
                    <select id="nl-j">${opt(JN, jenis)}</select><input type="date" id="nl-t" value="${tgl}" max="${hariIni()}"></div>
                <div class="tabel-scroll"><table><tr><th>No</th><th>Nama</th><th>Nilai (0 - 100)</th></tr>
                ${murid.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.nama)}</td><td><input class="nl-in" type="number" min="0" max="100" step="0.1" data-u="${esc(x.username)}" data-n="${esc(x.nama)}" value="${kini(x) ? esc(kini(x).nilai) : ''}"></td></tr>`).join('') || '<tr><td colspan="3">Belum ada murid aktif di kelas ini.</td></tr>'}</table></div>
                <small class="hint">Kosongkan kolom untuk menghapus nilai pada tanggal dan jenis tersebut.</small><br>
                <button class="btn btn-kecil" id="nl-simpan" style="margin-top:.6rem"><i class="fa fa-save"></i> Simpan Nilai</button></div>
                <div class="info-box"><h3><i class="fa fa-table"></i> Rekap ${esc(mapel)} — ${esc(kelas)}</h3><div class="tabel-scroll"><table>
                <tr><th>Nama</th>${JN.map(j => `<th>${j}</th>`).join('')}<th>Rata-rata</th></tr>
                ${murid.map(x => { const r = data.filter(d => d.u === x.username && d.mapel === mapel);
                    return `<tr><td>${esc(x.nama)}</td>${JN.map(j => `<td>${rata(r.filter(d => d.jenis === j))}</td>`).join('')}<td><b>${rata(r)}</b></td></tr>`; }).join('') || '<tr><td colspan="7">-</td></tr>'}</table></div></div>
                <div class="info-box"><h3><i class="fa fa-history"></i> Riwayat input terakhir</h3><div class="tabel-scroll"><table><tr><th>Tanggal</th><th>Murid</th><th>Jenis</th><th>Nilai</th><th></th></tr>
                ${riwayat.map(x => `<tr><td>${esc(x.tgl)}</td><td>${esc(x.nama)}</td><td>${esc(x.jenis)}</td><td>${esc(x.nilai)}</td>
                    <td>${a.jenis === 'admin' || x.guru === a.nama ? `<button class="btn btn-kecil btn-merah" data-del="${x.id}">Hapus</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="5">Belum ada riwayat.</td></tr>'}</table></div></div>`;
        }
        w.onchange = e => {
            const i = e.target.id;
            if (i === 'nl-k') kelas = e.target.value; else if (i === 'nl-m') mapel = e.target.value;
            else if (i === 'nl-j') jenis = e.target.value; else if (i === 'nl-t') tgl = e.target.value || hariIni(); else return;
            gambar();
        };
        w.onclick = async e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.id === 'nl-simpan') {
                const data = nil(), salah = []; let k = 0, n = 0;
                $$('.nl-in', w).forEach(inp => {
                    const u = inp.dataset.u, v = inp.value.trim();
                    const idx = data.findIndex(x => x.u === u && x.mapel === mapel && x.jenis === jenis && x.tgl === tgl);
                    if (v === '') { if (idx >= 0) { data.splice(idx, 1); n++; } return; }
                    const num = Number(v);
                    if (isNaN(num) || num < 0 || num > 100) { salah.push(inp.dataset.n); return; }
                    if (idx >= 0) { data[idx].nilai = num; data[idx].guru = a.nama; }
                    else data.push({ id: Date.now() + k++, u, nama: inp.dataset.n, kelas, mapel, jenis, nilai: num, tgl, guru: a.nama });
                    n++;
                });
                if (salah.length) { toast('❌ Nilai harus 0 - 100: ' + salah.join(', '), 'galat'); return; }
                if (simpan('dataNilai', data)) toast('✅ Nilai tersimpan', 'sukses');
                gambar();
            } else if (b.dataset.del) {
                if (!(await konfirmasi('Hapus nilai ini?', 'Hapus'))) return;
                simpan('dataNilai', nil().filter(x => String(x.id) !== b.dataset.del)); toast('Dihapus', 'sukses'); gambar();
            }
        };
        gambar();
    }

    /* =====================================================
       3. POIN KEDISIPLINAN
       ===================================================== */
    function halamanDisiplin() {
        const w = $('#disiplin-app'); if (!w) return;
        if (!jagaHalaman(['murid', 'guru', 'admin'])) return;
        segarkan();
        const a = akunAktif, dp = () => muat('dataDisiplin', []);
        const PRESET = [['p', 'Terlambat', 5], ['p', 'Atribut tidak lengkap', 5], ['p', 'Tidak mengerjakan tugas', 5], ['p', 'Menggunakan HP tanpa izin', 10],
            ['p', 'Membolos', 20], ['p', 'Perkelahian', 50], ['p', 'Pelanggaran lainnya', 0],
            ['b', 'Juara lomba', 20], ['b', 'Hafalan meningkat', 10], ['b', 'Membantu guru / teman', 5], ['b', 'Kebersihan / kedisiplinan teladan', 5], ['b', 'Kebaikan lainnya', 0]];
        const labelPreset = p => (p[0] === 'p' ? 'Pelanggaran' : 'Kebaikan') + ' — ' + p[1] + (p[2] ? (p[0] === 'p' ? ' (-' : ' (+') + p[2] + ')' : ' (isi poin)');
        const skor = u => dp().filter(x => x.u === u).reduce((s, x) => s + (x.jenis === 'b' ? x.poin : -x.poin), 100);
        const tingkat = s => s >= 90 ? 'Sangat baik' : s >= 75 ? 'Baik' : s >= 50 ? 'Perlu pembinaan' : 'Pembinaan khusus';
        const kartu = x => `<div class="dp-kartu ${x.jenis}"><div class="dp-poin">${x.jenis === 'b' ? '+' : '-'}${x.poin}</div>
            <div><b>${esc(x.kategori)}</b><br><small class="hint">${esc(x.tgl)} • ${esc(x.oleh)}</small>${x.ket ? `<br><small>${esc(x.ket)}</small>` : ''}</div></div>`;

        if (a.jenis === 'murid') {
            const mine = dp().filter(x => x.u === a.username).sort((p, q) => q.tgl.localeCompare(p.tgl) || q.id - p.id), s = skor(a.username);
            w.innerHTML = `<div class="info-box"><h3><i class="fa fa-balance-scale"></i> Skor Kedisiplinan Saya</h3><div class="dp-skor">${s}</div>
                <p><b>${tingkat(s)}</b></p><small class="hint">Skor awal 100, berkurang karena pelanggaran dan bertambah karena kebaikan. Kategori tingkat adalah contoh dan dapat disesuaikan sekolah.</small></div>
                <h2><i class="fa fa-history"></i> Riwayat</h2><div class="dp-grid">${mine.map(kartu).join('') || '<p class="hint-teks">Belum ada catatan.</p>'}</div>`;
            return;
        }
        const kelasOpsi = a.jenis === 'admin' ? KONFIG.kelas : guruKelas(a);
        if (!kelasOpsi.length) { w.innerHTML = '<div class="info-box peringatan"><p>Anda belum ditugaskan ke kelas manapun. Hubungi Super Admin.</p></div>'; return; }
        let kelas = kelasOpsi[0];
        function gambar() {
            segarkan();
            const murid = akunList.filter(x => x.status === 'aktif' && x.jenis === 'murid' && x.bidang === kelas).sort((p, q) => p.nama.localeCompare(q.nama));
            const set = new Set(murid.map(x => x.username)), data = dp();
            const riw = data.filter(x => set.has(x.u)).sort((p, q) => q.id - p.id).slice(0, 20);
            w.innerHTML = `<div class="filter-bar"><select id="dp-k">${kelasOpsi.map(k => `<option ${k === kelas ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select></div>
                <div class="info-box"><div class="tabel-scroll"><table><tr><th>Nama</th><th>Skor</th><th>Tingkat</th><th>Pelanggaran</th><th>Kebaikan</th><th></th></tr>
                ${murid.map(x => { const d = data.filter(r => r.u === x.username), s = skor(x.username);
                    return `<tr><td>${esc(x.nama)}</td><td><b>${s}</b></td><td>${tingkat(s)}</td><td>${d.filter(r => r.jenis === 'p').length}</td><td>${d.filter(r => r.jenis === 'b').length}</td>
                        <td><button class="btn btn-kecil" data-u="${esc(x.username)}">Catat</button></td></tr>`; }).join('') || '<tr><td colspan="6">Belum ada murid aktif di kelas ini.</td></tr>'}</table></div></div>
                <h2><i class="fa fa-history"></i> Catatan terakhir</h2>
                <div class="dp-grid">${riw.map(x => `<div>${kartu(x)}<small class="hint">${esc(x.nama)}</small> ${a.jenis === 'admin' || x.olehU === a.username ? `<button class="btn btn-kecil btn-merah" data-del="${x.id}">Hapus</button>` : ''}</div>`).join('') || '<p class="hint-teks">Belum ada catatan.</p>'}</div>`;
        }
        w.onchange = e => { if (e.target.id === 'dp-k') { kelas = e.target.value; gambar(); } };
        w.onclick = async e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.del) {
                if (!(await konfirmasi('Hapus catatan ini?', 'Hapus'))) return;
                simpan('dataDisiplin', dp().filter(x => String(x.id) !== b.dataset.del)); toast('Dihapus', 'sukses'); gambar();
            } else if (b.dataset.u) {
                const m = akunList.find(x => x.username === b.dataset.u); if (!m) return;
                if (!(a.jenis === 'admin' || guruKelas(a).includes(m.bidang))) { toast('Anda tidak berwenang untuk murid ini', 'galat'); return; }
                const v = await formModal('Catat — ' + m.nama, [
                    { k: 'p', label: 'Kategori', tipe: 'select', opsi: PRESET.map((p, i) => [String(i), labelPreset(p)]) },
                    { k: 'poin', label: 'Poin (kosongkan untuk poin standar)', tipe: 'number', opt: true },
                    { k: 'tgl', label: 'Tanggal', tipe: 'date' },
                    { k: 'ket', label: 'Keterangan (opsional)', tipe: 'textarea', opt: true }], { tgl: hariIni(), p: '0' });
                if (!v) return;
                const p = PRESET[Number(v.p)], poin = v.poin ? parseInt(v.poin) : p[2];
                if (!(poin > 0 && poin <= 100)) { toast('Isi poin antara 1 dan 100', 'galat'); return; }
                const d = dp(); d.push({ id: Date.now(), u: m.username, nama: m.nama, kelas: m.bidang, tgl: v.tgl, jenis: p[0], kategori: p[1], poin, ket: v.ket.trim(), oleh: a.nama, olehU: a.username });
                if (simpan('dataDisiplin', d)) toast('✅ Tersimpan', 'sukses');
                gambar();
            }
        };
        gambar();
    }

    /* =====================================================
       4. LAYANAN PERMOHONAN
       ===================================================== */
    function halamanLayanan() {
        const w = $('#layanan-app'); if (!w) return;
        if (!jagaHalaman()) return;
        segarkan();
        const a = akunAktif, proses = tu();
        const JENIS = a.jenis === 'murid'
            ? ['Surat keterangan aktif belajar', 'Surat izin kegiatan / lomba', 'Salinan / legalisir rapor', 'Perbaikan data pribadi', 'Lainnya']
            : ['Surat tugas', 'Surat keterangan mengajar / bekerja', 'Perbaikan sarana / fasilitas', 'Permintaan alat tulis (ATK)', 'Lainnya'];
        const BADGE = { Menunggu: 'menunggu', Diproses: 'role', Selesai: 'aktif', Ditolak: 'nonaktif' };
        const ly = () => muat('dataLayanan', []);
        let filter = '';
        function gambar() {
            segarkan();
            const d = ly().filter(x => proses || x.u === a.username).filter(x => !filter || x.status === filter).sort((p, q) => q.id - p.id);
            w.innerHTML = `<div class="bar-aksi"><span class="hint-teks">${proses ? 'Anda memproses permohonan dari seluruh pengguna.' : 'Ajukan permohonan ke Tata Usaha. Status dapat dipantau di sini.'}</span>
                <button class="btn btn-kecil" data-l="baru"><i class="fa fa-plus"></i> Ajukan Permohonan</button></div>
                ${proses ? `<div class="filter-bar"><select id="ly-f"><option value="">Semua status</option>${['Menunggu', 'Diproses', 'Selesai', 'Ditolak'].map(s => `<option ${filter === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>` : ''}
                <div class="izin-grid">${d.map(x => `<div class="izin-kartu ${x.status === 'Selesai' ? 'disetujui' : x.status === 'Ditolak' ? 'ditolak' : ''}">
                    <div class="bar-aksi" style="margin:0"><b>${esc(x.jenis)}</b><span class="badge ${BADGE[x.status] || 'menunggu'}">${esc(x.status)}</span></div>
                    <small class="hint">${esc(x.nama)} • ${esc(x.peran)} • ${esc(x.tgl)}</small>
                    <p style="white-space:pre-line">${esc(x.isi)}</p>${x.catatan ? `<p><em>Catatan TU: ${esc(x.catatan)}</em></p>` : ''}
                    ${proses ? `<button class="btn btn-kecil btn-kuning" data-l="ubah" data-id="${x.id}">Proses</button>` : ''}
                    ${(proses || (x.u === a.username && x.status !== 'Diproses')) ? `<button class="btn btn-kecil btn-abu" data-l="hapus" data-id="${x.id}"><i class="fa fa-trash"></i> Hapus</button>` : ''}</div>`).join('') || '<p class="hint-teks">Belum ada permohonan.</p>'}</div>`;
        }
        w.onchange = e => { if (e.target.id === 'ly-f') { filter = e.target.value; gambar(); } };
        w.onclick = async e => {
            const b = e.target.closest('[data-l]'); if (!b) return;
            const i = b.dataset.l, id = Number(b.dataset.id); let d = ly(); const x = d.find(k => k.id === id);
            if (i === 'baru') {
                const v = await formModal('Ajukan Permohonan', [
                    { k: 'jenis', label: 'Jenis permohonan', tipe: 'select', opsi: JENIS },
                    { k: 'isi', label: 'Keterangan / keperluan', tipe: 'textarea' }]);
                if (!v) return;
                if (!v.isi.trim()) { toast('Keterangan wajib diisi', 'galat'); return; }
                d.push({ id: Date.now(), u: a.username, nama: a.nama, peran: rolLabel(a), jenis: v.jenis, isi: v.isi.trim(), tgl: hariIni(), status: 'Menunggu', catatan: '' });
                if (simpan('dataLayanan', d)) toast('✅ Permohonan terkirim ke Tata Usaha', 'sukses');
            } else if (i === 'ubah' && proses && x) {
                const v = await formModal('Proses Permohonan', [
                    { k: 'status', label: 'Status', tipe: 'select', opsi: ['Menunggu', 'Diproses', 'Selesai', 'Ditolak'] },
                    { k: 'catatan', label: 'Catatan untuk pemohon (opsional)', tipe: 'textarea', opt: true }], { status: x.status, catatan: x.catatan || '' });
                if (!v) return;
                x.status = v.status; x.catatan = v.catatan.trim(); x.oleh = a.nama; simpan('dataLayanan', d); toast('Tersimpan', 'sukses');
            } else if (i === 'hapus' && x && (proses || (x.u === a.username && x.status !== 'Diproses'))) {
                if (!(await konfirmasi('Hapus permohonan ini?', 'Hapus'))) return;
                simpan('dataLayanan', d.filter(k => k.id !== id)); toast('Dihapus', 'sukses');
            }
            gambar(); if (typeof renderLonceng === 'function') renderLonceng();
        };
        gambar();
    }

    /* =====================================================
       5. PEMANTAU PENYIMPANAN & CADANGAN (Panel Admin) + kartu SPMB di Dashboard
       ===================================================== */
    document.addEventListener('click', e => { if (e.target.closest('#bk-unduh')) localStorage.setItem('cadanganTerakhir', String(Date.now())); });
    (function () {
        const app = $('#admin-app');
        if (!app || !akunAktif || akunAktif.jenis !== 'admin') return;
        let pakai = 0;
        try { pakai = Object.keys(localStorage).reduce((s, k) => s + k.length + (localStorage.getItem(k) || '').length, 0); } catch (e) {}
        const persen = Math.round(pakai / 5e6 * 100);
        const last = Number(localStorage.getItem('cadanganTerakhir') || 0), hari = last ? Math.floor((Date.now() - last) / 864e5) : null;
        const p = [];
        if (persen >= 70) p.push('Penyimpanan browser sudah ±' + persen + '% terpakai. Hapus foto galeri yang tidak perlu, atau unduh cadangan.');
        if (hari === null) p.push('Anda belum pernah mengunduh cadangan data. Buka tab Pengaturan lalu klik Unduh Cadangan.');
        else if (hari >= 7) p.push('Cadangan data terakhir ' + hari + ' hari lalu. Sebaiknya unduh cadangan baru.');
        if (p.length) app.insertAdjacentHTML('beforebegin', `<div class="info-box peringatan"><h3><i class="fa fa-shield"></i> Pengingat Keamanan Data</h3>${p.map(x => '<p>• ' + esc(x) + '</p>').join('')}</div>`);
    })();
    (function () {
        const d = $('#dashboard-app'); if (!d || !tu()) return;
        const sp = muat('dataSPMB', []), ly = muat('dataLayanan', []);
        d.insertAdjacentHTML('beforeend', `<div class="info-box slide-up"><h3><i class="fa fa-briefcase"></i> Ringkasan Tata Usaha</h3>
            <p><b>${sp.filter(x => x.status === 'Menunggu verifikasi').length}</b> pendaftar SPMB menunggu verifikasi dari <b>${sp.length}</b> pendaftar.
            <b>${ly.filter(x => x.status === 'Menunggu').length}</b> permohonan layanan menunggu.</p>
            <a class="btn btn-kecil" href="${BASE}pages/spmb.html">Buka Panel SPMB</a> <a class="btn btn-kecil btn-biru" href="${BASE}pages/layanan.html">Layanan Permohonan</a></div>`);
    })();

    /* ---------- Jalankan ---------- */
    halamanKalender(); halamanNilai(); halamanDisiplin(); halamanLayanan();
})();