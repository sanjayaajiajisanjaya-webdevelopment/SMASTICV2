/* =====================================================
   spmb.js — Sistem Penerimaan Murid Baru (SPMB) online
   Pendaftar: formulir 7 langkah. TU Administrasi: Panel TU.
   ===================================================== */
(function () {
    const app = $('#spmb-app'); if (!app) return;

    const K_DATA = 'dataSPMB', K_KONF = 'dataSPMBKonf', K_DRAFT = 'spmbDraft';
    const STATUS = ['Menunggu verifikasi', 'Berkas diverifikasi', 'Perlu perbaikan', 'Diterima', 'Cadangan', 'Ditolak'];
    const BADGE = { 'Menunggu verifikasi': 'menunggu', 'Berkas diverifikasi': 'role', 'Perlu perbaikan': 'admin', 'Diterima': 'aktif', 'Cadangan': 'role', 'Ditolak': 'nonaktif' };
    const AGAMA = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu', 'Lainnya'];
    const PENDIDIKAN = ['Tidak sekolah', 'SD/MI', 'SMP/MTs', 'SMA/MA/SMK', 'D1-D3', 'S1/D4', 'S2', 'S3'];
    const PENGHASILAN = ['Kurang dari Rp 1.000.000', 'Rp 1.000.000 - 2.000.000', 'Rp 2.000.000 - 5.000.000', 'Rp 5.000.000 - 10.000.000', 'Lebih dari Rp 10.000.000'];
    const BERKAS = [['b_kk', 'Kartu Keluarga (fotokopi)'], ['b_akta', 'Akta kelahiran (fotokopi)'], ['b_ijazah', 'Ijazah / SKL SMP-MTs (fotokopi)'],
        ['b_rapor', 'Rapor semester 1 - 5 (fotokopi)'], ['b_foto', 'Pas foto 3x4 (4 lembar)'], ['b_ktp', 'KTP orang tua / wali (fotokopi)'],
        ['b_kip', 'KIP / PKH / KKS (jika ada)'], ['b_sertifikat', 'Sertifikat prestasi / hafalan (jika ada)']];

    const f = (k, label, o) => Object.assign({ k, label }, o || {});
    const ortu = (p, jd) => [
        f(p + '_nama', 'Nama lengkap ' + jd, { req: true }),
        f(p + '_status', 'Status ' + jd, { tipe: 'select', opsi: ['Hidup', 'Meninggal', 'Tidak diketahui'], req: true }),
        f(p + '_nik', 'NIK ' + jd, { req: 'hidup', digit: 16, ph: '16 digit' }),
        f(p + '_tempat', 'Tempat lahir ' + jd),
        f(p + '_lahir', 'Tanggal lahir ' + jd, { tipe: 'date' }),
        f(p + '_pendidikan', 'Pendidikan terakhir ' + jd, { tipe: 'select', opsi: PENDIDIKAN }),
        f(p + '_pekerjaan', 'Pekerjaan ' + jd, { req: 'hidup' }),
        f(p + '_penghasilan', 'Penghasilan per bulan ' + jd, { tipe: 'select', opsi: PENGHASILAN }),
        f(p + '_hp', 'No. HP / WhatsApp ' + jd, { req: 'hidup', tipe: 'tel', pjg: 9 })
    ];
    const STEPS = [
        { judul: 'Data Calon Siswa', ikon: 'fa-user', fields: [
            f('jalur', 'Jalur pendaftaran', { tipe: 'select', opsi: ['Reguler', 'Prestasi', 'Hafalan Tahfidz', 'Afirmasi', 'Mutasi / pindah tugas orang tua'], req: true }),
            f('asrama', 'Program tinggal', { tipe: 'select', opsi: ['Asrama (mondok)', 'Non-asrama (pulang pergi)'], req: true }),
            f('nama', 'Nama lengkap (sesuai ijazah / akta)', { req: true }),
            f('jk', 'Jenis kelamin', { tipe: 'select', opsi: [['L', 'Laki-laki'], ['P', 'Perempuan']], req: true }),
            f('nisn', 'NISN', { req: true, digit: 10, ph: '10 digit' }),
            f('nik', 'NIK', { req: true, digit: 16, ph: '16 digit' }),
            f('nokk', 'No. Kartu Keluarga', { req: true, digit: 16, ph: '16 digit' }),
            f('tempat', 'Tempat lahir', { req: true }),
            f('lahir', 'Tanggal lahir', { tipe: 'date', req: true }),
            f('agama', 'Agama', { tipe: 'select', opsi: AGAMA, req: true }),
            f('warga', 'Kewarganegaraan', { tipe: 'select', opsi: ['WNI', 'WNA'], req: true }),
            f('anakke', 'Anak ke-', { tipe: 'number', min: 1, maks: 30 }),
            f('saudara', 'Jumlah saudara kandung', { tipe: 'number', min: 0, maks: 30 }),
            f('hp', 'No. HP / WhatsApp calon siswa', { tipe: 'tel', req: true, pjg: 9 }),
            f('email', 'Email', { tipe: 'email' }),
            f('hobi', 'Hobi'),
            f('cita', 'Cita-cita')
        ] },
        { judul: 'Alamat & Kondisi', ikon: 'fa-home', fields: [
            f('alamat', 'Alamat (jalan / dusun)', { req: true, lebar: true }),
            f('rt', 'RT'), f('rw', 'RW'),
            f('desa', 'Desa / Kelurahan', { req: true }),
            f('kec', 'Kecamatan', { req: true }),
            f('kab', 'Kabupaten / Kota', { req: true }),
            f('prov', 'Provinsi', { req: true }),
            f('pos', 'Kode pos'),
            f('tinggal', 'Tinggal bersama', { tipe: 'select', opsi: ['Orang tua', 'Wali', 'Kos', 'Asrama', 'Panti asuhan', 'Lainnya'], req: true }),
            f('transport', 'Transportasi ke sekolah', { tipe: 'select', opsi: ['Jalan kaki', 'Sepeda', 'Sepeda motor', 'Mobil pribadi', 'Angkutan umum', 'Antar jemput'] }),
            f('jarak', 'Jarak rumah ke sekolah (km)', { tipe: 'number', min: 0, maks: 500 }),
            f('tinggi', 'Tinggi badan (cm)', { tipe: 'number', min: 80, maks: 250 }),
            f('berat', 'Berat badan (kg)', { tipe: 'number', min: 20, maks: 200 }),
            f('goldar', 'Golongan darah', { tipe: 'select', opsi: ['A', 'B', 'AB', 'O', 'Tidak tahu'] }),
            f('khusus', 'Berkebutuhan khusus', { tipe: 'select', opsi: ['Tidak', 'Ya'] }),
            f('penyakit', 'Riwayat penyakit / alergi', { tipe: 'textarea', lebar: true })
        ] },
        { judul: 'Sekolah Asal & Prestasi', ikon: 'fa-graduation-cap', fields: [
            f('asal', 'Nama sekolah asal (SMP/MTs)', { req: true }),
            f('npsn', 'NPSN sekolah asal', { digit: 8, ph: '8 digit' }),
            f('asal_alamat', 'Alamat sekolah asal', { lebar: true }),
            f('tahun_lulus', 'Tahun lulus', { tipe: 'number', req: true, min: 2015, maks: 2035 }),
            f('ijazah', 'No. ijazah / SKL'),
            f('rapor', 'Rata-rata nilai rapor (0 - 100)', { tipe: 'number', req: true, min: 0, maks: 100 }),
            f('juz', 'Hafalan Al-Qur\'an (jumlah juz)', { tipe: 'number', min: 0, maks: 30 }),
            f('kip', 'Penerima bantuan', { tipe: 'select', opsi: ['Tidak ada', 'KIP', 'PKH', 'KKS / KPS', 'Lainnya'] }),
            f('kip_no', 'Nomor kartu bantuan'),
            f('prestasi', 'Prestasi yang pernah diraih', { tipe: 'textarea', lebar: true })
        ] },
        { judul: 'Data Ayah', ikon: 'fa-male', fields: ortu('ayah', 'Ayah') },
        { judul: 'Data Ibu', ikon: 'fa-female', fields: ortu('ibu', 'Ibu') },
        { judul: 'Data Wali (opsional)', ikon: 'fa-users', fields: [
            f('wali_nama', 'Nama wali'),
            f('wali_hub', 'Hubungan dengan calon siswa', { tipe: 'select', opsi: ['Kakek / Nenek', 'Paman / Bibi', 'Kakak', 'Lainnya'] }),
            f('wali_pekerjaan', 'Pekerjaan wali'),
            f('wali_hp', 'No. HP / WhatsApp wali', { tipe: 'tel', pjg: 9 }),
            f('wali_alamat', 'Alamat wali', { tipe: 'textarea', lebar: true })
        ] }
    ];
    const SEMUA = STEPS.flatMap(s => s.fields);
    const AWAL = { agama: 'Islam', warga: 'WNI', ayah_status: 'Hidup', ibu_status: 'Hidup' };

    let F = Object.assign({}, AWAL, muat(K_DRAFT, {}));
    let tab = 'info', langkah = 0, hasil = null, hasilCek = null, ck = { no: '', lahir: '' }, fil = { q: '', st: '', jalur: '' };

    /* ---------- Gaya ---------- */
    const st = document.createElement('style');
    st.textContent = `
    .sp-status{display:flex;flex-direction:column;gap:.1rem;border-left:4px solid #3E7A5F;background:var(--abu-lembut);border-radius:10px;padding:.7rem 1rem;margin:.8rem 0}
    .sp-status.tutup{border-left-color:#A8412F}.sp-status span{font-size:.88rem;color:var(--teks-redup)}
    .sp-list{padding-left:1.2rem;color:var(--teks-redup);font-size:.93rem}.sp-list li{margin:.2rem 0}
    .sp-stepper{display:flex;gap:.4rem;flex-wrap:wrap;margin-bottom:1.2rem}
    .sp-step{display:flex;align-items:center;gap:.5rem;background:var(--putih-bersih);border:1px solid var(--abu-gelap);border-radius:999px;padding:.3rem .8rem .3rem .3rem;cursor:pointer;color:var(--teks-redup);font-size:.8rem}
    .sp-step span{width:26px;height:26px;border-radius:50%;background:var(--abu-lembut);display:inline-flex;align-items:center;justify-content:center;font-weight:700}
    .sp-step.aktif{border-color:var(--emas);color:var(--teks-gelap);font-weight:600}.sp-step.aktif span{background:var(--emas);color:#1a1405}
    .sp-step.selesai span{background:#3E7A5F;color:#fff}
    .sp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:0 1.2rem}
    .sp-grid .penuh{grid-column:1/-1}
    .sp-bintang{color:#A8412F}
    .sp-salah{border-color:#A8412F!important;box-shadow:0 0 0 3px rgba(168,65,47,.18)!important}
    .sp-nav{display:flex;justify-content:space-between;gap:.6rem;flex-wrap:wrap;margin-top:1rem}
    .sp-ringkas{margin-bottom:1rem}.sp-ringkas h4{display:flex;justify-content:space-between;align-items:center;font-size:.95rem;margin-bottom:.3rem}
    .sp-cek{display:flex;align-items:center;gap:.5rem;margin:.35rem 0}.sp-cek input{width:auto}.sp-cek label{margin:0;font-weight:500}
    .sp-nomor{font-family:ui-monospace,Consolas,monospace;font-size:clamp(1.5rem,6vw,2.4rem);font-weight:800;letter-spacing:.08em;color:var(--aksen)}
    .sp-sukses{text-align:center}
    .fm-kop{text-align:center;margin-bottom:.8rem}
    .fm-kop h2{display:block;border:none;padding:0;margin:0 0 .2rem;font-size:1.2rem}.fm-kop h2::after{display:none}
    .fm-meta,.fm-tabel{width:100%;margin:.3rem 0 .8rem;font-size:.85rem}
    .fm-meta td{padding:.3rem .5rem}
    .fm-tabel th{width:42%;text-align:left;background:var(--abu-lembut);color:var(--teks-gelap);text-transform:none;letter-spacing:0;font-size:.82rem;font-weight:600;white-space:normal}
    .fm-tabel th,.fm-tabel td{padding:.35rem .6rem}
    .fm-judul{margin:.8rem 0 .2rem;font-size:1rem}
    .fm-ttd{display:flex;justify-content:space-between;gap:1rem;margin-top:1.4rem;text-align:center;font-size:.85rem}
    #cetakArea{display:none}
    @media(max-width:600px){.sp-step small{display:none}.sp-step.aktif small{display:inline}}
    @media print{
        body.cetak-spmb{background:#fff!important}
        body.cetak-spmb > :not(#cetakArea){display:none!important}
        body.cetak-spmb #cetakArea{display:block!important;background:#fff;color:#000;padding:0}
        body.cetak-spmb #cetakArea *{color:#000!important;background:transparent!important}
        body.cetak-spmb #cetakArea th{background:#eee!important}
        .fm-tabel,.fm-meta{border:1px solid #999}.fm-tabel th,.fm-tabel td{border-bottom:1px solid #ccc}
    }`;
    document.head.appendChild(st);

    /* ---------- Util ---------- */
    const fmtTgl = t => t ? new Date(t + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-';
    const konf = () => Object.assign({ buka: true, tahun: '2026/2027', gelombang: 'Gelombang 1', mulai: '', selesai: '', kuota: 0 }, muat(K_KONF, {}));
    const dataAll = () => muat(K_DATA, []);
    const bolehTU = () => !!akunAktif && (akunAktif.jenis === 'admin' || (akunAktif.jenis === 'staff' && String(akunAktif.bidang).toLowerCase() === 'administrasi'));
    function statusBuka() {
        const k = konf(), t = hariIni();
        if (!k.buka) return { buka: false, alasan: 'Pendaftaran sedang ditutup.' };
        if (k.mulai && t < k.mulai) return { buka: false, alasan: 'Pendaftaran dibuka mulai ' + fmtTgl(k.mulai) + '.' };
        if (k.selesai && t > k.selesai) return { buka: false, alasan: 'Pendaftaran ditutup pada ' + fmtTgl(k.selesai) + '.' };
        return { buka: true };
    }
    const isReq = fl => fl.req === true || (fl.req === 'hidup' && F[fl.k.split('_')[0] + '_status'] !== 'Meninggal');
    function tampil(fl, d) {
        const v = d[fl.k];
        if (v === undefined || v === null || v === '') return '-';
        if (fl.tipe === 'date') return fmtTgl(v);
        if (fl.tipe === 'select') { const o = fl.opsi.find(x => Array.isArray(x) && x[0] === v); return o ? o[1] : v; }
        return v;
    }
    function nomorBaru() {
        const pre = 'SPMB-' + String(konf().tahun).slice(0, 4) + '-'; let mx = 0;
        dataAll().forEach(x => { if (String(x.nomor).startsWith(pre)) mx = Math.max(mx, parseInt(String(x.nomor).slice(pre.length)) || 0); });
        return pre + String(mx + 1).padStart(4, '0');
    }
    function unduhJSON(nama, obj) {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }));
        a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
    const unduhRec = r => unduhJSON('pendaftaran-' + r.nomor + '.json', { format: 'spmb-smastic', versi: 1, data: [r] });
    const simpanDraft = () => localStorage.setItem(K_DRAFT, JSON.stringify(F));
    const naik = () => app.scrollIntoView({ behavior: 'smooth', block: 'start' });

    /* ---------- Validasi ---------- */
    function validasi(fields) {
        const err = [];
        fields.forEach(fl => {
            const v = String(F[fl.k] ?? '').trim();
            if (!v) { if (isReq(fl)) err.push([fl.k, fl.label + ' wajib diisi']); return; }
            if (fl.digit && !new RegExp('^\\d{' + fl.digit + '}$').test(v)) err.push([fl.k, fl.label + ' harus ' + fl.digit + ' digit angka']);
            if (fl.pjg && v.replace(/\D/g, '').length < fl.pjg) err.push([fl.k, fl.label + ' tidak valid']);
            if (fl.tipe === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) err.push([fl.k, 'Format email tidak valid']);
            if (fl.tipe === 'number') {
                const n = Number(v);
                if (isNaN(n) || (fl.min !== undefined && n < fl.min) || (fl.maks !== undefined && n > fl.maks)) err.push([fl.k, fl.label + ' di luar rentang yang wajar']);
            }
            if (fl.k === 'lahir' && v > hariIni()) err.push([fl.k, 'Tanggal lahir tidak boleh di masa depan']);
        });
        return err;
    }
    function tandai(err) {
        err.forEach(([k]) => { const el = $('#f_' + k); if (el) el.classList.add('sp-salah'); });
        toast('❌ ' + err[0][1], 'galat');
        const el = $('#f_' + err[0][0]); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus(); }
    }

    /* ---------- Formulir cetak / detail ---------- */
    function htmlFormulir(r) {
        const d = r.data;
        return `<div class="fm-kop"><h2>FORMULIR PENDAFTARAN SPMB ${esc(r.tahun)}</h2><b>SMA SAINS TAHFIZH ISLAMIC CENTER</b><br><small>Jl. Guntung No.18, Kampung Rempak, Siak, Riau</small></div>
        <table class="fm-meta"><tr><td>No. Pendaftaran</td><td><b>${esc(r.nomor)}</b></td><td>Tanggal daftar</td><td>${esc(fmtTgl(String(r.tgl).slice(0, 10)))}</td></tr>
            <tr><td>Gelombang</td><td>${esc(r.gelombang)}</td><td>Status</td><td>${esc(r.status)}</td></tr></table>
        ${STEPS.map(s => `<h3 class="fm-judul">${esc(s.judul)}</h3><table class="fm-tabel">${s.fields.map(fl => `<tr><th>${esc(fl.label)}</th><td>${esc(tampil(fl, d))}</td></tr>`).join('')}</table>`).join('')}
        <h3 class="fm-judul">Kelengkapan Berkas (dibawa saat verifikasi)</h3>
        <table class="fm-tabel">${BERKAS.map(b => `<tr><th>${esc(b[1])}</th><td>${d[b[0]] ? '✔ Ada' : '—'}</td></tr>`).join('')}</table>
        <div class="fm-ttd"><div>Orang tua / wali,<br><br><br><br>(______________)</div><div>Calon siswa,<br><br><br><br>(${esc(d.nama)})</div><div>Petugas TU,<br><br><br><br>(______________)</div></div>`;
    }
    function cetak(r) {
        const lama = $('#cetakArea'); if (lama) lama.remove();
        const c = document.createElement('div'); c.id = 'cetakArea'; c.innerHTML = htmlFormulir(r);
        document.body.appendChild(c); document.body.classList.add('cetak-spmb');
        setTimeout(() => window.print(), 150);
    }
    addEventListener('afterprint', () => { document.body.classList.remove('cetak-spmb'); const c = $('#cetakArea'); if (c) c.remove(); });

    /* ---------- Tampilan ---------- */
    function render() {
        segarkan();
        const tabs = [['info', 'fa-info-circle', 'Informasi'], ['daftar', 'fa-pencil-square-o', 'Daftar'], ['cek', 'fa-search', 'Cek Status']];
        if (bolehTU()) tabs.push(['tu', 'fa-briefcase', 'Panel TU']);
        if (tab === 'tu' && !bolehTU()) tab = 'info';
        app.innerHTML = `<div class="tab-nav">${tabs.map(t => `<button data-t="${t[0]}" class="${t[0] === tab ? 'aktif' : ''}"><i class="fa ${t[1]}"></i> ${t[2]}</button>`).join('')}</div>
            <div class="slide-up">${tab === 'info' ? tabInfo() : tab === 'daftar' ? tabDaftar() : tab === 'cek' ? tabCek() : tabTU()}</div>`;
    }

    function tabInfo() {
        const k = konf(), sb = statusBuka();
        return `<div class="info-box"><h3><i class="fa fa-bullhorn"></i> Penerimaan Murid Baru (SPMB) ${esc(k.tahun)}</h3>
            <p>Selamat datang calon siswa/siswi SMA Sains Tahfizh Islamic Center. Isi formulir secara online. Data Anda akan diproses oleh Tata Usaha bagian administrasi.</p>
            <div class="sp-status ${sb.buka ? 'buka' : 'tutup'}"><b>${sb.buka ? '● PENDAFTARAN DIBUKA' : '● PENDAFTARAN DITUTUP'}</b>
                <span>${esc(k.gelombang)}${k.mulai ? ' • ' + esc(fmtTgl(k.mulai)) + (k.selesai ? ' s/d ' + esc(fmtTgl(k.selesai)) : '') : ''}${sb.buka ? '' : ' — ' + esc(sb.alasan)}</span></div>
            <button class="btn btn-kecil" data-t="daftar" ${sb.buka ? '' : 'disabled'}>Mulai Mendaftar →</button></div>
            <div class="langkah-grid">
                <div class="langkah"><span class="no">1</span><h3>Isi Formulir</h3><p>Data calon siswa, alamat, sekolah asal, orang tua, dan wali.</p></div>
                <div class="langkah"><span class="no">2</span><h3>Kirim & Simpan Nomor</h3><p>Anda mendapat nomor pendaftaran dan bukti cetak.</p></div>
                <div class="langkah"><span class="no">3</span><h3>Verifikasi TU</h3><p>Tata Usaha administrasi memeriksa data dan berkas Anda.</p></div>
                <div class="langkah"><span class="no">4</span><h3>Cek Status</h3><p>Pantau hasil dengan nomor pendaftaran dan tanggal lahir.</p></div></div>
            <div class="info-box" style="margin-top:1.4rem"><h3><i class="fa fa-list-ul"></i> Siapkan data berikut</h3><ul class="sp-list">
                <li>NISN, NIK, dan nomor Kartu Keluarga calon siswa</li><li>Data sekolah asal dan rata-rata nilai rapor</li>
                <li>NIK, pekerjaan, dan nomor HP ayah serta ibu</li>
                <li>Berkas fisik untuk verifikasi: ${BERKAS.map(b => esc(b[1].replace(/ \(.*\)/, ''))).join(', ')}</li></ul></div>`;
    }

    function inp(fl) {
        const v = F[fl.k] ?? '', r = isReq(fl);
        let el;
        if (fl.tipe === 'select') el = `<select name="${fl.k}" id="f_${fl.k}"><option value="">— pilih —</option>${fl.opsi.map(o => { const [a, b] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(a)}" ${String(a) === String(v) ? 'selected' : ''}>${esc(b)}</option>`; }).join('')}</select>`;
        else if (fl.tipe === 'textarea') el = `<textarea name="${fl.k}" id="f_${fl.k}" rows="3">${esc(v)}</textarea>`;
        else el = `<input type="${fl.tipe || 'text'}" name="${fl.k}" id="f_${fl.k}" value="${esc(v)}" placeholder="${esc(fl.ph || '')}" ${fl.tipe === 'number' ? `min="${fl.min ?? 0}"${fl.maks !== undefined ? ` max="${fl.maks}"` : ''}` : ''} ${fl.tipe === 'date' ? `max="${hariIni()}"` : ''} autocomplete="off">`;
        return `<div class="form-group${fl.lebar ? ' penuh' : ''}"><label for="f_${fl.k}">${esc(fl.label)}${r ? ' <span class="sp-bintang">*</span>' : ''}</label>${el}</div>`;
    }

    function tabDaftar() {
        if (hasil) return layarSukses(hasil);
        const sb = statusBuka();
        if (!sb.buka) return `<div class="info-box peringatan"><p><i class="fa fa-lock"></i> ${esc(sb.alasan)}</p></div>`;
        const judul = [...STEPS.map(s => s.judul), 'Periksa & Kirim'];
        const stepper = `<div class="sp-stepper">${judul.map((j, i) => `<button type="button" class="sp-step ${i === langkah ? 'aktif' : ''} ${i < langkah ? 'selesai' : ''}" data-go="${i}"><span>${i < langkah ? '✓' : i + 1}</span><small>${esc(j)}</small></button>`).join('')}</div>`;
        let isi;
        if (langkah < STEPS.length) {
            const s = STEPS[langkah];
            isi = `<div class="info-box"><h3><i class="fa ${s.ikon}"></i> ${esc(s.judul)}</h3>
                ${langkah === 5 ? '<p class="hint-teks">Diisi bila calon siswa tinggal bersama wali atau orang tua tidak ada. Boleh dikosongkan.</p>' : '<p class="hint-teks">Tanda <span class="sp-bintang">*</span> wajib diisi.</p>'}
                <div class="sp-grid" id="sp-form">${s.fields.map(inp).join('')}</div></div>
                <div class="sp-nav"><button class="btn btn-kecil btn-abu" data-a="kembali" ${langkah === 0 ? 'disabled' : ''}>← Kembali</button>
                    <div><button class="btn btn-kecil btn-abu" data-a="hapusdraft">Hapus draft</button><button class="btn btn-kecil" data-a="lanjut">Lanjut →</button></div></div>
                <p class="hint-teks" style="margin-top:.6rem">Isian tersimpan otomatis di browser ini sebagai draft, dan dihapus setelah formulir dikirim.</p>`;
        } else {
            isi = `<div class="info-box"><h3><i class="fa fa-check-square-o"></i> Periksa Data Anda</h3>
                ${STEPS.map((s, i) => `<div class="sp-ringkas"><h4>${esc(s.judul)} <button class="btn btn-kecil btn-abu" data-go="${i}">Ubah</button></h4>
                    <table class="fm-tabel">${s.fields.filter(fl => F[fl.k]).map(fl => `<tr><th>${esc(fl.label)}</th><td>${esc(tampil(fl, F))}</td></tr>`).join('') || '<tr><td>Tidak diisi</td></tr>'}</table></div>`).join('')}</div>
                <div class="info-box" id="sp-form"><h3><i class="fa fa-folder-open-o"></i> Kelengkapan Berkas</h3>
                    <p class="hint-teks">Centang berkas yang sudah Anda siapkan. Berkas fisik dibawa saat verifikasi di sekolah.</p>
                    ${BERKAS.map(b => `<div class="sp-cek"><input type="checkbox" id="f_${b[0]}" name="${b[0]}" ${F[b[0]] ? 'checked' : ''}><label for="f_${b[0]}">${esc(b[1])}</label></div>`).join('')}
                    <hr style="margin:1rem 0">
                    <div class="sp-cek"><input type="checkbox" id="f_setuju" name="setuju" ${F.setuju ? 'checked' : ''}><label for="f_setuju">Saya menyatakan bahwa data yang diisi benar dan dapat dipertanggungjawabkan.</label></div></div>
                <div class="sp-nav"><button class="btn btn-kecil btn-abu" data-a="kembali">← Kembali</button><button class="btn btn-kecil" data-a="kirim"><i class="fa fa-paper-plane"></i> Kirim Pendaftaran</button></div>`;
        }
        return stepper + isi;
    }

    function layarSukses(r) {
        return `<div class="info-box sp-sukses"><i class="fa fa-check-circle" style="font-size:3rem;color:#3E7A5F"></i>
            <h3>Pendaftaran berhasil dikirim</h3><p class="hint-teks">Simpan nomor pendaftaran Anda:</p>
            <div class="sp-nomor">${esc(r.nomor)}</div><p><b>${esc(r.data.nama)}</b> • ${esc(r.data.jalur)}</p>
            <div class="sp-status" style="text-align:left"><b>Langkah selanjutnya</b>
                <span>1. Cetak bukti pendaftaran, lalu bawa bersama berkas asli dan fotokopi ke sekolah.</span>
                <span>2. Agar data sampai ke TU bagian administrasi, unduh <b>Berkas Pendaftaran</b> lalu kirim ke TU lewat WhatsApp atau email. TU memasukkannya lewat Panel TU.</span>
                <span>3. Pantau status di tab <b>Cek Status</b> dengan nomor pendaftaran dan tanggal lahir.</span></div>
            <div><button class="btn btn-kecil" data-a="cetak-hasil"><i class="fa fa-print"></i> Cetak Bukti</button>
                <button class="btn btn-kecil btn-biru" data-a="unduh-hasil"><i class="fa fa-download"></i> Unduh Berkas Pendaftaran</button>
                <button class="btn btn-kecil btn-abu" data-a="cek-hasil">Cek Status</button>
                <button class="btn btn-kecil btn-abu" data-a="baru">Daftarkan calon siswa lain</button></div></div>`;
    }

    function cariRec() {
        const r = dataAll().find(x => String(x.nomor).toUpperCase() === ck.no && x.data.lahir === ck.lahir);
        return r || 'none';
    }
    function tabCek() {
        let out = '';
        if (hasilCek === 'none') out = '<div class="info-box peringatan"><p><i class="fa fa-exclamation-triangle"></i> Data tidak ditemukan di perangkat ini. Periksa nomor dan tanggal lahir, atau hubungi TU sekolah.</p></div>';
        else if (hasilCek) {
            const r = hasilCek;
            out = `<div class="info-box"><div class="bar-aksi"><h3>${esc(r.data.nama)}</h3><span class="badge ${BADGE[r.status] || 'menunggu'}">${esc(r.status)}</span></div>
                <p><b>${esc(r.nomor)}</b> • ${esc(r.data.jalur)} • daftar ${esc(fmtTgl(String(r.tgl).slice(0, 10)))}</p>
                ${r.catatan ? `<div class="sp-status"><b>Catatan dari TU</b><span>${esc(r.catatan)}</span></div>` : ''}
                <h4 style="margin:.8rem 0 .3rem">Riwayat proses</h4>
                ${(r.riwayat || []).map(h => `<p class="hint-teks">• ${esc(new Date(h.tgl).toLocaleString('id-ID'))} — ${esc(h.status)}</p>`).join('')}
                <button class="btn btn-kecil" data-a="cetak-cek"><i class="fa fa-print"></i> Cetak Bukti</button></div>`;
        }
        return `<div class="info-box"><h3><i class="fa fa-search"></i> Cek Status Pendaftaran</h3>
            <div class="grid-2"><div class="form-group"><label>Nomor pendaftaran</label><input id="ck-no" value="${esc(ck.no)}" placeholder="SPMB-2026-0001"></div>
                <div class="form-group"><label>Tanggal lahir calon siswa</label><input type="date" id="ck-lahir" value="${esc(ck.lahir)}"></div></div>
            <button class="btn btn-kecil" data-a="cek">Cek Status</button>
            <p class="hint-teks" style="margin-top:.6rem">Pencarian membaca data yang tersimpan di browser ini.</p></div>${out}`;
    }

    function tabTU() {
        const all = dataAll(), k = konf(), q = fil.q.toLowerCase();
        const list = all.filter(x => (!fil.st || x.status === fil.st) && (!fil.jalur || x.data.jalur === fil.jalur) &&
            (!q || (x.nomor + ' ' + x.data.nama + ' ' + x.data.nisn + ' ' + (x.data.asal || '')).toLowerCase().includes(q))).sort((a, b) => b.id - a.id);
        const c = s => all.filter(x => x.status === s).length;
        const ik = (i, n, l) => `<div class="stat"><i class="fa ${i}"></i><b>${n}</b><small>${l}</small></div>`;
        const dit = c('Diterima');
        return `<div class="bar-aksi"><h3><i class="fa fa-briefcase"></i> Panel Tata Usaha — Administrasi</h3>
            <div><button class="btn btn-kecil btn-biru" data-a="pengaturan"><i class="fa fa-cog"></i> Pengaturan</button>
                <button class="btn btn-kecil btn-biru" data-a="csv"><i class="fa fa-download"></i> Rekap CSV</button>
                <button class="btn btn-kecil btn-kuning" data-a="impor"><i class="fa fa-upload"></i> Impor dari File</button>
                <button class="btn btn-kecil btn-abu" data-a="cadangan"><i class="fa fa-database"></i> Cadangan</button></div></div>
            <div class="sp-status ${statusBuka().buka ? 'buka' : 'tutup'}"><b>${statusBuka().buka ? '● Pendaftaran dibuka' : '● Pendaftaran ditutup'} • ${esc(k.tahun)} • ${esc(k.gelombang)}</b>
                <span>${k.kuota > 0 ? 'Kuota ' + k.kuota + ' • diterima ' + dit : 'Kuota belum diatur'}</span></div>
            <div class="stat-grid">${ik('fa-users', all.length, 'Total pendaftar')}${ik('fa-clock-o', c('Menunggu verifikasi'), 'Menunggu verifikasi')}
                ${ik('fa-check', c('Berkas diverifikasi'), 'Diverifikasi')}${ik('fa-wrench', c('Perlu perbaikan'), 'Perlu perbaikan')}
                ${ik('fa-thumbs-up', dit, 'Diterima')}${ik('fa-pause', c('Cadangan'), 'Cadangan')}${ik('fa-times', c('Ditolak'), 'Ditolak')}</div>
            <div class="info-box"><div class="filter-bar">
                <input id="sp-q" placeholder="Cari nama / NISN / nomor (Enter)" value="${esc(fil.q)}">
                <select id="sp-st"><option value="">Semua status</option>${STATUS.map(s => `<option ${fil.st === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
                <select id="sp-jl"><option value="">Semua jalur</option>${STEPS[0].fields[0].opsi.map(s => `<option ${fil.jalur === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
                <div class="tabel-scroll"><table><tr><th>No. Daftar</th><th>Nama</th><th>NISN</th><th>JK</th><th>Asal sekolah</th><th>Jalur</th><th>Tgl daftar</th><th>Status</th><th>Aksi</th></tr>
                ${list.map(x => `<tr><td>${esc(x.nomor)}</td><td>${esc(x.data.nama)}</td><td>${esc(x.data.nisn)}</td><td>${esc(x.data.jk)}</td><td>${esc(x.data.asal || '-')}</td><td>${esc(x.data.jalur)}</td>
                    <td>${esc(String(x.tgl).slice(0, 10))}</td><td><span class="badge ${BADGE[x.status] || 'menunggu'}">${esc(x.status)}</span></td>
                    <td><button class="btn btn-kecil btn-biru" data-a="detail" data-id="${x.id}">Detail</button>
                        <button class="btn btn-kecil btn-kuning" data-a="status" data-id="${x.id}">Status</button>
                        <button class="btn btn-kecil btn-abu" data-a="cetak" data-id="${x.id}"><i class="fa fa-print"></i></button>
                        <button class="btn btn-kecil btn-merah" data-a="hapus" data-id="${x.id}"><i class="fa fa-trash"></i></button></td></tr>`).join('') || '<tr><td colspan="9">Belum ada pendaftar.</td></tr>'}</table></div></div>
            <input type="file" id="sp-file" accept=".json,application/json" class="hidden">`;
    }

    /* ---------- Aksi TU ---------- */
    function detail(rec) {
        const m = bukaModal(`${htmlFormulir(rec)}
            <h3 class="fm-judul">Riwayat Proses</h3>
            <table class="fm-tabel">${(rec.riwayat || []).map(h => `<tr><th>${esc(new Date(h.tgl).toLocaleString('id-ID'))}</th><td>${esc(h.status)}${h.catatan ? ' — ' + esc(h.catatan) : ''} <small class="hint">(${esc(h.oleh)})</small></td></tr>`).join('')}</table>
            ${rec.catatan ? `<p><b>Catatan TU:</b> ${esc(rec.catatan)}</p>` : ''}
            <div class="modal-aksi"><button class="btn btn-kecil btn-abu" data-d="x">Tutup</button><button class="btn btn-kecil btn-biru" data-d="unduh">Unduh berkas</button>
                <button class="btn btn-kecil" data-d="cetak">Cetak</button><button class="btn btn-kecil btn-kuning" data-d="status">Ubah status</button></div>`);
        m.firstElementChild.classList.add('lebar');
        m.addEventListener('click', e => {
            const d = e.target.dataset.d;
            if (e.target === m || d === 'x') m.remove();
            else if (d === 'unduh') unduhRec(rec);
            else if (d === 'cetak') { m.remove(); cetak(rec); }
            else if (d === 'status') { m.remove(); ubahStatus(rec); }
        });
    }
    async function ubahStatus(rec) {
        const v = await formModal('Ubah Status — ' + rec.data.nama, [
            { k: 'status', label: 'Status', tipe: 'select', opsi: STATUS },
            { k: 'catatan', label: 'Catatan untuk pendaftar (opsional, terlihat saat cek status)', tipe: 'textarea', opt: true }
        ], { status: rec.status, catatan: rec.catatan || '' });
        if (!v) return;
        const all = dataAll(), r = all.find(x => x.id === rec.id); if (!r) return;
        r.status = v.status; r.catatan = v.catatan.trim();
        r.riwayat = (r.riwayat || []).concat({ tgl: new Date().toISOString(), status: v.status, catatan: r.catatan, oleh: akunAktif.nama });
        if (simpan(K_DATA, all)) toast('✅ Status diperbarui', 'sukses');
        render();
    }
    function csvSemua(list) {
        const head = ['No. Pendaftaran', 'Tanggal Daftar', 'Status', 'Catatan TU', ...SEMUA.map(x => x.label), ...BERKAS.map(b => b[1])];
        const rows = list.map(r => [r.nomor, String(r.tgl).slice(0, 10), r.status, r.catatan || '', ...SEMUA.map(x => tampil(x, r.data)).map(x => x === '-' ? '' : x), ...BERKAS.map(b => r.data[b[0]] ? 'Ada' : '')]);
        unduhCSV('rekap-spmb-' + hariIni() + '.csv', [head, ...rows]);
    }
    function impor(file) {
        const rd = new FileReader();
        rd.onload = () => {
            try {
                const o = JSON.parse(rd.result);
                const arr = Array.isArray(o.data) ? o.data : [];
                if (o.format !== 'spmb-smastic' || !arr.length) throw new Error('format');
                const all = dataAll(); let n = 0, lewat = 0;
                arr.forEach(x => {
                    if (!x || !x.data || !x.data.nisn || !x.data.nama || !x.nomor) { lewat++; return; }
                    if (all.some(k => k.data.nisn === x.data.nisn)) { lewat++; return; }
                    if (all.some(k => k.nomor === x.nomor)) x.nomor = nomorBaru();
                    if (!x.id || all.some(k => k.id === x.id)) x.id = Date.now() + n + Math.floor(Math.random() * 1000);
                    if (!STATUS.includes(x.status)) x.status = 'Menunggu verifikasi';
                    x.riwayat = (x.riwayat || []).concat({ tgl: new Date().toISOString(), status: 'Diimpor ke Panel TU', oleh: akunAktif.nama });
                    all.push(x); n++;
                });
                if (n && simpan(K_DATA, all)) toast('✅ ' + n + ' pendaftar diimpor' + (lewat ? ', ' + lewat + ' dilewati (NISN sudah ada / data tidak lengkap)' : ''), 'sukses');
                else toast('Tidak ada data baru. ' + lewat + ' dilewati.', 'peringatan');
                render();
            } catch (e) { toast('❌ File tidak valid. Gunakan Berkas Pendaftaran dari halaman SPMB.', 'galat'); }
        };
        rd.readAsText(file);
    }

    /* ---------- Kirim formulir ---------- */
    async function kirim() {
        for (let i = 0; i < STEPS.length; i++) {
            const e = validasi(STEPS[i].fields);
            if (e.length) { langkah = i; render(); tandai(e); toast('❌ Lengkapi data pada langkah "' + STEPS[i].judul + '"', 'galat'); return; }
        }
        if (!F.setuju) { toast('Centang pernyataan kebenaran data terlebih dahulu', 'galat'); return; }
        const sb = statusBuka(); if (!sb.buka) { toast(sb.alasan, 'galat'); return; }
        const all = dataAll(), dup = all.find(x => x.data.nisn === F.nisn);
        if (dup) { toast('NISN ini sudah terdaftar dengan nomor ' + dup.nomor, 'peringatan'); return; }
        const k = konf(), data = Object.assign({}, F); delete data.setuju;
        const rec = { id: Date.now(), nomor: nomorBaru(), tgl: new Date().toISOString(), status: 'Menunggu verifikasi', tahun: k.tahun, gelombang: k.gelombang,
            data, catatan: '', riwayat: [{ tgl: new Date().toISOString(), status: 'Pendaftaran dikirim', oleh: 'Pendaftar' }] };
        all.push(rec);
        if (!simpan(K_DATA, all)) return;
        localStorage.removeItem(K_DRAFT); F = Object.assign({}, AWAL); langkah = 0; hasil = rec;
        toast('✅ Pendaftaran terkirim: ' + rec.nomor, 'sukses');
        render(); naik();
    }

    /* ---------- Event ---------- */
    app.addEventListener('input', e => {
        const el = e.target; if (!el.name || !el.closest('#sp-form')) return;
        F[el.name] = el.type === 'checkbox' ? (el.checked ? '1' : '') : el.value;
        simpanDraft(); el.classList.remove('sp-salah');
    });
    app.addEventListener('change', async e => {
        const el = e.target;
        if (el.name && el.closest('#sp-form')) {
            F[el.name] = el.type === 'checkbox' ? (el.checked ? '1' : '') : el.value; simpanDraft();
            if (el.name.endsWith('_status')) render();
            return;
        }
        if (el.id === 'sp-q') { fil.q = el.value; render(); }
        else if (el.id === 'sp-st') { fil.st = el.value; render(); }
        else if (el.id === 'sp-jl') { fil.jalur = el.value; render(); }
        else if (el.id === 'sp-file' && el.files[0]) { impor(el.files[0]); el.value = ''; }
    });
    app.addEventListener('click', async e => {
        const t = e.target.closest('[data-t]');
        if (t && !t.disabled) { tab = t.dataset.t; render(); return; }
        const g = e.target.closest('[data-go]');
        if (g) { const i = Number(g.dataset.go); if (i <= langkah) { langkah = i; render(); naik(); } return; }
        const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
        const a = b.dataset.a, id = Number(b.dataset.id), rec = dataAll().find(x => x.id === id);

        if (a === 'lanjut') { const err = validasi(STEPS[langkah].fields); if (err.length) { tandai(err); return; } langkah++; render(); naik(); }
        else if (a === 'kembali') { langkah = Math.max(0, langkah - 1); render(); naik(); }
        else if (a === 'kirim') kirim();
        else if (a === 'hapusdraft') {
            if (!(await konfirmasi('Hapus semua isian draft dan mulai dari awal?', 'Hapus draft'))) return;
            F = Object.assign({}, AWAL); localStorage.removeItem(K_DRAFT); langkah = 0; render(); naik();
        }
        else if (a === 'baru') { hasil = null; langkah = 0; render(); naik(); }
        else if (a === 'cetak-hasil') cetak(hasil);
        else if (a === 'unduh-hasil') unduhRec(hasil);
        else if (a === 'cek-hasil') { ck = { no: hasil.nomor, lahir: hasil.data.lahir }; hasilCek = cariRec(); tab = 'cek'; render(); }
        else if (a === 'cek') { ck.no = $('#ck-no').value.trim().toUpperCase(); ck.lahir = $('#ck-lahir').value; hasilCek = cariRec(); render(); }
        else if (a === 'cetak-cek') cetak(hasilCek);
        // ---- Panel TU ----
        else if (!bolehTU()) return;
        else if (a === 'detail' && rec) detail(rec);
        else if (a === 'status' && rec) ubahStatus(rec);
        else if (a === 'cetak' && rec) cetak(rec);
        else if (a === 'hapus' && rec) {
            if (!(await konfirmasi('Hapus pendaftar "' + rec.data.nama + '" (' + rec.nomor + ') secara permanen?', 'Hapus'))) return;
            simpan(K_DATA, dataAll().filter(x => x.id !== id)); toast('Dihapus', 'sukses'); render();
        }
        else if (a === 'csv') csvSemua(dataAll());
        else if (a === 'impor') $('#sp-file').click();
        else if (a === 'cadangan') unduhJSON('spmb-semua-' + hariIni() + '.json', { format: 'spmb-smastic', versi: 1, data: dataAll() });
        else if (a === 'pengaturan') {
            const k = konf();
            const v = await formModal('Pengaturan Pendaftaran', [
                { k: 'buka', label: 'Status pendaftaran', tipe: 'select', opsi: [['1', 'Dibuka'], ['0', 'Ditutup']] },
                { k: 'tahun', label: 'Tahun ajaran', ph: '2026/2027' },
                { k: 'gelombang', label: 'Gelombang', ph: 'Gelombang 1' },
                { k: 'mulai', label: 'Mulai tanggal (opsional)', tipe: 'date', opt: true },
                { k: 'selesai', label: 'Sampai tanggal (opsional)', tipe: 'date', opt: true },
                { k: 'kuota', label: 'Kuota penerimaan (0 = belum diatur)', tipe: 'number', opt: true }
            ], { buka: k.buka ? '1' : '0', tahun: k.tahun, gelombang: k.gelombang, mulai: k.mulai, selesai: k.selesai, kuota: k.kuota });
            if (!v) return;
            if (v.mulai && v.selesai && v.selesai < v.mulai) { toast('Tanggal selesai tidak boleh sebelum tanggal mulai', 'galat'); return; }
            simpan(K_KONF, { buka: v.buka === '1', tahun: v.tahun.trim(), gelombang: v.gelombang.trim(), mulai: v.mulai, selesai: v.selesai, kuota: Math.max(0, parseInt(v.kuota) || 0) });
            toast('✅ Pengaturan disimpan', 'sukses'); render();
        }
    });

    render();
})();