/* =====================================================
   PENANGKAP ERROR (tampil hanya saat pengembangan di komputer sendiri)
   ===================================================== */
const MODE_DEV = ['localhost', '127.0.0.1', '::1', ''].includes(location.hostname) || location.protocol === 'file:';
function laporError(pesan) {
    try { console.error('[SMASTIC]', pesan); } catch (e) {}
    if (!MODE_DEV || !document.body) return;
    let b = document.getElementById('errBanner');
    if (!b) {
        b = document.createElement('div'); b.id = 'errBanner';
        b.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:9999;max-height:40vh;overflow:auto;background:#7a1f12;color:#fff;font:13px/1.5 monospace;padding:.6rem 1rem;box-shadow:0 -4px 20px rgba(0,0,0,.4)';
        b.innerHTML = '<b>Log Error Pengembangan (localhost):</b>';
        document.body.appendChild(b);
    }
    const p = document.createElement('div'); p.textContent = '- ' + pesan; b.appendChild(p);
}
addEventListener('error', e => { if (e.message) laporError(e.message + ' [' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ']'); });
addEventListener('unhandledrejection', e => laporError('Error async: ' + ((e.reason && e.reason.message) || e.reason)));

/* =====================================================
   KONFIGURASI DEFAULT (bisa diubah Super Admin di Panel Admin)
   ===================================================== */
const DEFAULT_KONFIG = {
    namaSingkat: "SMA SAINS TAHFIZH IC",
    footer: "© 2026 SMA SAINS TAHFIZH ISLAMIC CENTER - Siak, Riau",
    pengumuman: "PORTAL SISTEM PEMBELAJARAN SEKOLAH  •  SMA SAINS TAHFIZH ISLAMIC CENTER KABUPATEN SIAK",
    jamMasuk: "07:00",
    durasiToken: 15,
    wajahAktif: true,
    ambangWajah: 0.5,
    antiFoto: false,
    maksPercobaanToken: 5,
    kelas: ["X KHADIJAH", "X ABU BAKAR", "XI AL-FARABI", "XI AZ-ZAHRAWI", "XII AL-JAHIZ", "XII AL-BIRUNI"],
    mapel: ["tahfidz", "matematika", "informatika", "fisika", "kimia", "biologi", "PPKN", "sosiologi",
            "geografi", "ekonomi", "sejarah", "BMR", "PAI", "bahasa Indonesia", "bahasa inggris", "bahasa arab"],
    bagianStaff: ["administrasi", "keuangan", "cleaning service"]
};

const HARI_KERJA = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const MENU = [
    { id: "beranda",    path: "index.html",            ikon: "fa-home",             label: "Beranda",           g: "utama" },
    { id: "berita",     path: "pages/berita.html",     ikon: "fa-newspaper-o",      label: "Berita",            g: "utama" },
    { id: "galeri",     path: "pages/galeri.html",     ikon: "fa-picture-o",        label: "Galeri",            g: "utama" },
    { id: "program",    path: "pages/program.html",    ikon: "fa-book",             label: "Program Unggulan",  g: "sekolah" },
    { id: "ekskul",     path: "pages/ekskul.html",     ikon: "fa-futbol-o",         label: "Ekstrakurikuler",   g: "sekolah" },
    { id: "informasi",  path: "pages/informasi.html",  ikon: "fa-info-circle",      label: "Informasi Sekolah", g: "sekolah" },
    { id: "prestasi",   path: "pages/prestasi.html",   ikon: "fa-trophy",           label: "Prestasi Siswa",    g: "sekolah" },
    { id: "organisasi", path: "pages/organisasi.html", ikon: "fa-users",            label: "Organisasi",        g: "sekolah" },
    { id: "asrama",     path: "pages/asrama.html",     ikon: "fa-bed",              label: "Asrama IC",         g: "sekolah" },
    { id: "spmb",       path: "pages/spmb.html",       ikon: "fa-building",         label: "SPMB 2026",         g: "sekolah" },
    { id: "pesan",      path: "pages/pesan.html",      ikon: "fa-envelope-o",       label: "Kontak & Saran",    g: "sekolah" },
    { id: "dashboard",  path: "pages/dashboard.html",  ikon: "fa-dashboard",        label: "Dashboard",         g: "portal", login: true },
    { id: "absensi",    path: "pages/absensi.html",    ikon: "fa-calendar-check-o", label: "Absensi",           g: "portal", login: true },
    { id: "izin",       path: "pages/izin.html",       ikon: "fa-file-text-o",      label: "Pengajuan Izin",    g: "portal", roles: ["murid", "guru", "admin"] },
    { id: "jadwal",     path: "pages/jadwal.html",     ikon: "fa-clock-o",          label: "Jadwal Pelajaran",  g: "portal", login: true },
    { id: "tahfidz",    path: "pages/tahfidz.html",    ikon: "fa-book",             label: "Setoran Tahfidz",   g: "portal", roles: ["murid", "guru", "admin"] },
    { id: "laporan",    path: "pages/laporan.html",    ikon: "fa-bar-chart",        label: "Laporan Kehadiran", g: "portal", roles: ["guru", "admin"] },
    { id: "tugas",      path: "pages/tugas.html",      ikon: "fa-tasks",            label: "Tugas Saya",        g: "portal", roles: ["staff"] },
    { id: "admin",      path: "pages/admin.html",      ikon: "fa-cogs",             label: "Panel Admin",       g: "portal", roles: ["admin"] },
    { id: "akun",       path: "pages/akun.html",       ikon: "fa-user-circle",      label: "Akun",              g: "akun" }
];

const DEFAULT_DATA = {
    berita: [
        { id: 1, tanggal: "20 Juni 2026", judul: "Lomba Tahfidz Se-Provinsi Riau", isi: "Siswa kami meraih Juara 1 dan Juara 2 kategori 20 Juz. Prestasi ini mengharumkan nama sekolah dan diapresiasi oleh ketua yayasan, Bpk. Nizamul Muluk, M.A." },
        { id: 2, tanggal: "21/22 Juni 2026", judul: "Pembagian Raport Semester Ganjil", isi: "Kegiatan pembagian raport dilaksanakan di Aula/Lobby Utama. Kepala Sekolah Drs. H. Nursya ikut serta menyambut orang tua siswa." },
        { id: 3, tanggal: "28 Juni 2026", judul: "Kunjungan Studi Banding", isi: "SMA STICMU dikunjungi Ponpes Ulin Nuha dari Kota Palembang untuk berbagi pengalaman kurikulum sains dan pengetahuan Islam di era digital, serta mempererat silaturahmi sesama lembaga pendidikan." }
    ],
    agenda: [
        { id: 1, tanggal: "21/22 Jun", judul: "Ujian akhir genap berakhir bagi seluruh siswa/i" },
        { id: 2, tanggal: "23 Jun", judul: "Seluruh siswa/i, tenaga kependidikan, dan staff TU diliburkan" },
        { id: 3, tanggal: "02 Jul", judul: "Peringatan Tahun Baru Islam 1448 H" },
        { id: 4, tanggal: "15 Ags", judul: "Peringatan Hari Kemerdekaan RI" },
        { id: 5, tanggal: "01 Sep", judul: "Pembukaan Organisasi Siswa Baru" }
    ],
    prestasi: [
        { id: 1, judul: "Juara 1 Lomba Sains Nasional", deskripsi: "Diraih oleh Tim Fisika Tahun 2026", pemilik: "umum" },
        { id: 2, judul: "Juara 2 Tahfidz 30 Juz", deskripsi: "Diraih oleh Ahmad Ali Kelas XII", pemilik: "ahmadali" }
    ],
    tugas: [],
    tahfidz: [],
    pengumuman: [],
    jadwal: [],
    izin: [],
    pesan: [],
    ekskul: [
        { id: 1, nama: "Futsal", ikon: "fa-futbol-o", deskripsi: "Latihan futsal rutin dan persiapan turnamen antar sekolah.", pembina: "", hari: "Jumat", jam: "15:30 - 17:00", tempat: "Lapangan sekolah", kuota: 0 },
        { id: 2, nama: "Kaligrafi", ikon: "fa-paint-brush", deskripsi: "Belajar seni menulis indah huruf Arab dan persiapan lomba kaligrafi.", pembina: "", hari: "Kamis", jam: "15:30 - 17:00", tempat: "Ruang seni", kuota: 20 },
        { id: 3, nama: "Klub Sains & Penelitian", ikon: "fa-flask", deskripsi: "Eksperimen, penelitian sederhana, dan persiapan olimpiade sains.", pembina: "", hari: "Rabu", jam: "15:30 - 17:00", tempat: "Laboratorium", kuota: 25 },
        { id: 4, nama: "Klub Bahasa", ikon: "fa-language", deskripsi: "Latihan debat, pidato, dan percakapan bahasa Inggris dan Arab.", pembina: "", hari: "Selasa", jam: "15:30 - 17:00", tempat: "Ruang bahasa", kuota: 25 }
    ],
    ekskulAnggota: [],
    ekskulAbsen: [],
    galeri: [
        { id: 1, judul: "Setoran Hafalan Pagi", keterangan: "Kegiatan tahfidz harian", url: "" },
        { id: 2, judul: "Praktikum Sains", keterangan: "Kegiatan di laboratorium", url: "" },
        { id: 3, judul: "Apel & Upacara", keterangan: "Pembinaan kedisiplinan", url: "" },
        { id: 4, judul: "Lomba Tahfidz", keterangan: "Prestasi tingkat provinsi", url: "" },
        { id: 5, judul: "Kegiatan Asrama", keterangan: "Pembinaan santri", url: "" },
        { id: 6, judul: "Pentas Seni Melayu", keterangan: "Budaya Melayu Riau", url: "" }
    ]
};
const KOLEKSI = { berita: 'dataBerita', agenda: 'dataAgenda', prestasi: 'dataPrestasi', tugas: 'dataTugas', tahfidz: 'dataTahfidz', galeri: 'dataGaleri',
    pengumuman: 'dataPengumuman', jadwal: 'dataJadwal', ekskul: 'dataEkskul', ekskulAnggota: 'dataEkskulAnggota', ekskulAbsen: 'dataEkskulAbsen',
    izin: 'dataIzin', pesan: 'dataPesan' };
const KUNCI_DATA = ['dataAkunSMA', 'dataAbsensi', 'dataToken', 'dataTugas', 'dataBerita', 'dataAgenda', 'dataPrestasi', 'dataKonfig', 'dataTahfidz',
    'dataGaleri', 'dataPengumuman', 'dataJadwal', 'dataJadwalPribadi', 'dataEkskul', 'dataEkskulAnggota', 'dataEkskulAbsen', 'dataIzin', 'dataPesan', 'dataNotifBaca'];

// Kolom teks yang wajib ada pada tiap data (agar data rusak tidak membuat halaman kosong)
const SKEMA = {
    berita: ['tanggal', 'judul', 'isi'], agenda: ['tanggal', 'judul'], prestasi: ['judul', 'deskripsi', 'pemilik'],
    galeri: ['judul', 'keterangan', 'url'], pengumuman: ['tanggal', 'judul', 'isi', 'untuk'],
    ekskul: ['nama', 'deskripsi', 'hari', 'jam'], jadwal: ['kelas', 'hari', 'jam', 'mapel']
};

/* =====================================================
   UTILITAS
   ===================================================== */
const BASE = document.body.dataset.base || "";
const HALAMAN = document.body.dataset.halaman || "";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const LINK_CSS = document.createElement('link');
LINK_CSS.rel = 'stylesheet'; LINK_CSS.href = BASE + 'tambahan.css';
document.head.appendChild(LINK_CSS);

(function () {
    const st = document.createElement('style');
    st.textContent = '.kh-waktu{position:absolute;left:0;bottom:0;height:3px;width:100%;background:var(--emas);transform-origin:left;animation:khWaktu 7s linear forwards;border-radius:0 0 18px 18px}@keyframes khWaktu{to{transform:scaleX(0)}}';
    document.head.appendChild(st);
})();

function muat(k, cadangan) {
    try {
        const v = JSON.parse(localStorage.getItem(k));
        return v === null || v === undefined ? JSON.parse(JSON.stringify(cadangan)) : v;
    } catch (e) { return JSON.parse(JSON.stringify(cadangan)); }
}
function simpan(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) {
        toast('Penyimpanan browser penuh. Hapus beberapa foto/data lalu coba lagi.', 'galat');
        return false;
    }
}
function ambil(k) {
    const d = muat(KOLEKSI[k], DEFAULT_DATA[k]);
    if (!Array.isArray(DEFAULT_DATA[k])) return d;
    if (!Array.isArray(d)) return JSON.parse(JSON.stringify(DEFAULT_DATA[k]));
    const kolom = SKEMA[k] || [];
    return d.filter(x => x && typeof x === 'object').map((x, i) => {
        kolom.forEach(c => {
            if (x[c] === undefined || x[c] === null) x[c] = '';
            else if (typeof x[c] !== 'string') x[c] = String(x[c]);
        });
        if (x.id === undefined) x.id = i + 1;
        return x;
    });
}
const taruh = (k, v) => simpan(KOLEKSI[k], v);

function esc(t) {
    return String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const hariIni = () => new Date().toLocaleDateString('en-CA');
const tanggalPanjang = () => new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

function unduhCSV(nama, baris) {
    const csv = '\uFEFF' + baris.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = nama; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function kecilkanGambar(file, maks = 1280, mutu = 0.75) {
    return new Promise((res, rej) => {
        if (!file || !file.type.startsWith('image/')) return rej(new Error('File bukan gambar'));
        const fr = new FileReader();
        fr.onerror = () => rej(new Error('Gagal membaca file'));
        fr.onload = () => {
            const img = new Image();
            img.onerror = () => rej(new Error('Gambar rusak'));
            img.onload = () => {
                const s = Math.min(1, maks / Math.max(img.width, img.height));
                const c = document.createElement('canvas');
                c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
                const x = c.getContext('2d');
                x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
                x.drawImage(img, 0, 0, c.width, c.height);
                res(c.toDataURL('image/jpeg', mutu));
            };
            img.src = fr.result;
        };
        fr.readAsDataURL(file);
    });
}

/* ---------- Password ---------- */
async function sha(teks) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(teks));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}
async function hashPassword(pass, user) {
    if (!(window.crypto && crypto.subtle)) return pass;
    return sha('smastic::' + String(user).toLowerCase() + '::' + pass);
}
async function cocokPassword(a, pass) {
    if (a.password === pass) return true;
    if (a.password === await hashPassword(pass, a.username)) return true;
    if (window.crypto && crypto.subtle && a.password === await sha(pass)) return true;
    return false;
}

/* =====================================================
   DATA (localStorage)
   ===================================================== */
let KONFIG = Object.assign({}, DEFAULT_KONFIG, muat('dataKonfig', {}));
let akunList = muat('dataAkunSMA', []);
let riwayatAbsen = muat('dataAbsensi', []);
let dataToken = muat('dataToken', []).filter(t => t.kunci && t.berlaku > Date.now() - 86400000);
if (!Array.isArray(akunList)) akunList = [];
if (!Array.isArray(riwayatAbsen)) riwayatAbsen = [];
if (!Array.isArray(dataToken)) dataToken = [];

function migrasi() {
    let ubah = false;
    akunList.forEach(a => {
        if (a.jenis === 'siswa') { a.jenis = 'murid'; ubah = true; }
        if (a.gender === undefined) { a.gender = ''; ubah = true; }
        if (!a.status) { a.status = 'aktif'; ubah = true; }
        if (!a.kelasAmpu) { a.kelasAmpu = []; ubah = true; }
        if (a.waliKelas === undefined) { a.waliKelas = ''; ubah = true; }
        if (a.wajah === undefined) { a.wajah = null; ubah = true; }
        if (a.tglLahir === undefined) { a.tglLahir = ''; ubah = true; }
        if (a.nisn === undefined) { a.nisn = ''; ubah = true; }
    });
    if (!akunList.some(a => a.jenis === 'admin')) {
        akunList.push({ username: 'admin', nama: 'Super Admin', password: 'admin123', jenis: 'admin', gender: 'L',
            bidang: 'Pengelola Website', status: 'aktif', waliKelas: '', kelasAmpu: [], wajah: null, tglLahir: '', nisn: '', wajibGanti: true, dibuat: Date.now() });
        ubah = true;
    }
    if (!localStorage.getItem('smasticSeedV2')) {
        const tambahAkun = (u) => { if (!akunList.some(x => x.username === u.username)) { akunList.push(u); ubah = true; } };
        tambahAkun({ username: 'milasari', nama: 'Mila Sari Usman, S.Si', password: 'guru123', jenis: 'guru', gender: 'P',
            bidang: 'matematika', status: 'aktif', waliKelas: 'XII AL-BIRUNI', kelasAmpu: ['XII AL-BIRUNI', 'XII AL-JAHIZ'],
            wajah: null, tglLahir: '1991-05-14', nisn: '199105142018012001', dibuat: Date.now() });
        tambahAkun({ username: 'ajisanjaya', nama: 'Aji Sanjaya', password: 'murid123', jenis: 'murid', gender: 'L',
            bidang: 'XII AL-BIRUNI', status: 'aktif', waliKelas: '', kelasAmpu: [],
            wajah: null, tglLahir: '2008-08-17', nisn: '0084129310', dibuat: Date.now() });
        tambahAkun({ username: 'isrianto', nama: 'Isrianto', password: 'staff123', jenis: 'staff', gender: 'L',
            bidang: 'administrasi', status: 'aktif', waliKelas: '', kelasAmpu: [],
            wajah: null, tglLahir: '1988-03-11', nisn: '198803112015011002', dibuat: Date.now() });

        const hi = hariIni();
        if (!localStorage.getItem('dataPengumuman')) {
            simpan('dataPengumuman', [
                { id: 101, tanggal: hi, judul: 'Persiapan Ujian Sanad Tahfidz Semester Genap', isi: 'Seluruh siswa diharapkan menuntaskan setoran murajaah minimal 1 minggu sebelum jadwal tasmi terbuka.', untuk: 'semua' },
                { id: 102, tanggal: hi, judul: 'Rapat Evaluasi Wali Kelas & Guru Mapel', isi: 'Dilaksanakan hari Jumat pukul 13.30 WIB di ruang majelis guru.', untuk: 'guru' }
            ]);
        }
        if (!localStorage.getItem('dataJadwal')) {
            simpan('dataJadwal', [
                { id: 201, kelas: 'XII AL-BIRUNI', hari: 'Senin', jam: '07:15 - 08:35', mapel: 'tahfidz', guru: 'Wendi Maulana, Lc, M.Ag' },
                { id: 202, kelas: 'XII AL-BIRUNI', hari: 'Senin', jam: '08:35 - 09:55', mapel: 'matematika', guru: 'Mila Sari Usman, S.Si' },
                { id: 203, kelas: 'XII AL-BIRUNI', hari: 'Senin', jam: '10:15 - 11:35', mapel: 'fisika', guru: 'Riyanto, S.Pd' },
                { id: 204, kelas: 'XII AL-BIRUNI', hari: 'Selasa', jam: '07:15 - 08:35', mapel: 'bahasa arab', guru: 'Peri Irawan, S.Pd' },
                { id: 205, kelas: 'XII AL-BIRUNI', hari: 'Selasa', jam: '08:35 - 09:55', mapel: 'informatika', guru: 'Al-Aziz Agnes, S.Kom' },
                { id: 206, kelas: 'XII AL-BIRUNI', hari: 'Rabu', jam: '07:15 - 08:35', mapel: 'kimia', guru: 'Sadi Saputra, S.Pd' },
                { id: 207, kelas: 'XII AL-BIRUNI', hari: 'Rabu', jam: '08:35 - 09:55', mapel: 'bahasa inggris', guru: 'Rusdi Darussman, S.Pd' },
                { id: 208, kelas: 'XII AL-BIRUNI', hari: 'Kamis', jam: '07:15 - 08:35', mapel: 'biologi', guru: 'Nadia Manik Pertiwi, S.Si' },
                { id: 209, kelas: 'XII AL-BIRUNI', hari: 'Kamis', jam: '08:35 - 09:55', mapel: 'bahasa Indonesia', guru: 'Yenisma Safitri, S.Pd' },
                { id: 210, kelas: 'XII AL-BIRUNI', hari: 'Jumat', jam: '07:15 - 08:35', mapel: 'PAI', guru: 'Untung Slamet Mulyono, S.Ag' },
                { id: 211, kelas: 'XII AL-BIRUNI', hari: 'Jumat', jam: '08:35 - 09:55', mapel: 'BMR', guru: 'Frenki Putra Farma, S.Pd.I' },
                { id: 212, kelas: 'XII AL-BIRUNI', hari: 'Sabtu', jam: '07:30 - 09:00', mapel: 'tahfidz', guru: 'Dian Lailatul Mukarromah, S.Ag' }
            ]);
        }
        if (!localStorage.getItem('dataTahfidz')) {
            simpan('dataTahfidz', [
                { id: 301, u: 'ajisanjaya', nama: 'Aji Sanjaya', kelas: 'XII AL-BIRUNI', tgl: hi, juz: 30, surah: 'An-Naba 1 - 40', halaman: 'Hal. 582-583', predikat: 'Mumtaz', catatan: 'Tajwid dan kelancaran sangat baik', guru: 'Wendi Maulana, Lc, M.Ag' },
                { id: 302, u: 'ajisanjaya', nama: 'Aji Sanjaya', kelas: 'XII AL-BIRUNI', tgl: hi, juz: 29, surah: 'Al-Mulk 1 - 30', halaman: 'Hal. 562-564', predikat: 'Jayyid Jiddan', catatan: 'Pertahankan makhraj huruf', guru: 'Wendi Maulana, Lc, M.Ag' }
            ]);
        }
        if (!localStorage.getItem('dataNilai')) {
            simpan('dataNilai', [
                { id: 401, u: 'ajisanjaya', nama: 'Aji Sanjaya', kelas: 'XII AL-BIRUNI', mapel: 'matematika', jenis: 'Ulangan Harian', nilai: 90, tgl: hi, guru: 'Mila Sari Usman, S.Si' },
                { id: 402, u: 'ajisanjaya', nama: 'Aji Sanjaya', kelas: 'XII AL-BIRUNI', mapel: 'informatika', jenis: 'Praktik', nilai: 94, tgl: hi, guru: 'Al-Aziz Agnes, S.Kom' },
                { id: 403, u: 'ajisanjaya', nama: 'Aji Sanjaya', kelas: 'XII AL-BIRUNI', mapel: 'fisika', jenis: 'Tugas', nilai: 88, tgl: hi, guru: 'Riyanto, S.Pd' }
            ]);
        }
        if (!localStorage.getItem('dataKalender')) {
            const ym = hi.slice(0, 7);
            simpan('dataKalender', [
                { id: 501, judul: 'Tasmi & Evaluasi Tahfidz', jenis: 'kegiatan', tgl: ym + '-12', sampai: '' },
                { id: 502, judul: 'Rapat Dewan Guru & Wali Kelas', jenis: 'rapat', tgl: ym + '-18', sampai: '' },
                { id: 503, judul: 'Penilaian Tengah Semester', jenis: 'ujian', tgl: ym + '-22', sampai: ym + '-26' }
            ]);
        }
        try { localStorage.setItem('smasticSeedV2', '1'); } catch (e) {}
    }
    if (ubah) simpan('dataAkunSMA', akunList);
    let ubahAbs = false;
    riwayatAbsen.forEach(d => {
        if (!d.status) {
            d.status = d.keterangan; d.tanggal = new Date(d.id).toLocaleDateString('en-CA');
            d.jenis = d.jenis === 'siswa' ? 'murid' : d.jenis; d.metode = 'manual'; d.jam = ''; d.ts = d.id; ubahAbs = true;
        }
    });
    if (ubahAbs) simpan('dataAbsensi', riwayatAbsen);
}
migrasi();

function muatAkunAktif() {
    const mentah = localStorage.getItem('akunSedangAktif');
    if (!mentah) return null;
    let u = mentah;
    try { const p = JSON.parse(mentah); u = (p && typeof p === 'object' && p.username) ? p.username : String(p); } catch (e) {}
    const a = akunList.find(x => x.username === u);
    return a && a.status === 'aktif' ? a : null;
}
let akunAktif = muatAkunAktif();

function segarkan() {
    KONFIG = Object.assign({}, DEFAULT_KONFIG, muat('dataKonfig', {}));
    akunList = muat('dataAkunSMA', []);
    riwayatAbsen = muat('dataAbsensi', []);
    dataToken = muat('dataToken', []).filter(t => t.kunci && t.berlaku > Date.now() - 86400000);
    if (!Array.isArray(akunList)) akunList = [];
    if (!Array.isArray(riwayatAbsen)) riwayatAbsen = [];
    if (!Array.isArray(dataToken)) dataToken = [];
    akunAktif = muatAkunAktif();
}

const rolLabel = a => a.jenis === 'murid' ? (a.gender === 'P' ? 'SISWI' : 'SISWA')
    : a.jenis === 'guru' ? (a.waliKelas ? 'GURU • WALI KELAS' : 'GURU')
    : a.jenis === 'staff' ? 'STAFF TU' : 'SUPER ADMIN';
const genderLabel = g => g === 'L' ? 'Laki-laki' : g === 'P' ? 'Perempuan' : '-';
const guruKelas = a => [...new Set([a.waliKelas, ...(a.kelasAmpu || [])].filter(Boolean))];
function daftarBidang(jenis) {
    return jenis === 'guru' ? KONFIG.mapel : jenis === 'staff' ? KONFIG.bagianStaff : jenis === 'murid' ? KONFIG.kelas : ['Pengelola Website'];
}

/* ---------- Data diri ---------- */
const nisnDari = a => a.nisn || (a.jenis === 'murid' && /^\d{10}$/.test(a.username) ? a.username : '');
const tglLahirLabel = t => t ? new Date(t + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-';
const labelKelas = a => a.jenis === 'murid' ? ['Kelas', a.bidang]
    : a.jenis === 'guru' ? ['Mengajar', a.bidang + (a.waliKelas ? ' • Wali ' + a.waliKelas : '')]
    : a.jenis === 'staff' ? ['Bagian', a.bidang] : ['Jabatan', a.bidang];

async function ubahDataDiri(username) {
    segarkan();
    const u = akunList.find(x => x.username === username); if (!u) return;
    const boleh = akunAktif && (akunAktif.jenis === 'admin' || akunAktif.username === u.username ||
        (akunAktif.jenis === 'guru' && u.jenis === 'murid' && guruKelas(akunAktif).includes(u.bidang)));
    if (!boleh) { toast('Anda tidak berwenang mengubah data ini', 'galat'); return; }
    const v = await formModal('Data Diri — ' + u.nama, [
        { k: 'tglLahir', label: 'Tanggal lahir', tipe: 'date', opt: true },
        { k: 'nisn', label: u.jenis === 'murid' ? 'NISN' : 'NIP / No. ID (opsional)', opt: true }
    ], { tglLahir: u.tglLahir || '', nisn: nisnDari(u) });
    if (!v) return;
    u.tglLahir = v.tglLahir; u.nisn = v.nisn.trim();
    simpan('dataAkunSMA', akunList);
    toast('Data diri disimpan', 'sukses');
    if (typeof renderInfoAkun === 'function') renderInfoAkun();
    if ($('#panel-pantau')) renderPantau();
}

/* =====================================================
   KOMPONEN UI
   ===================================================== */
function toast(pesan, tipe = 'info') {
    let w = $('#toastWrap');
    if (!w) { w = document.createElement('div'); w.id = 'toastWrap'; w.className = 'toast-wrap'; document.body.appendChild(w); }
    const t = document.createElement('div');
    t.className = 'toast ' + tipe; t.textContent = pesan; w.appendChild(t);
    setTimeout(() => { t.classList.add('keluar'); setTimeout(() => t.remove(), 400); }, 3800);
}
function bukaModal(html) {
    const m = document.createElement('div');
    m.className = 'modal'; m.innerHTML = `<div class="modal-box">${html}</div>`;
    document.body.appendChild(m);
    return m;
}
function konfirmasi(pesan, ya = 'Ya') {
    return new Promise(res => {
        const m = bukaModal(`<p style="white-space:pre-line">${esc(pesan)}</p>
            <div class="modal-aksi"><button class="btn btn-kecil btn-abu" data-r="0">Batal</button>
            <button class="btn btn-kecil btn-merah" data-r="1">${esc(ya)}</button></div>`);
        m.addEventListener('click', e => { const r = e.target.dataset.r; if (r !== undefined) { m.remove(); res(r === '1'); } });
    });
}
function tanya(judul, label, tipe = 'text') {
    return new Promise(res => {
        const m = bukaModal(`<h3>${esc(judul)}</h3><div class="form-group"><label>${esc(label)}</label><input type="${tipe}" id="tanyaInput"></div>
            <div class="modal-aksi"><button class="btn btn-kecil btn-abu" data-r="0">Batal</button><button class="btn btn-kecil" data-r="1">OK</button></div>`);
        const inp = $('#tanyaInput', m); inp.focus();
        const tutup = v => { m.remove(); res(v); };
        m.addEventListener('click', e => { const r = e.target.dataset.r; if (r === '0') tutup(null); if (r === '1') tutup(inp.value); });
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') tutup(inp.value); });
    });
}
function formModal(judul, fields, nilai = {}) {
    return new Promise(res => {
        const h = fields.map(f => {
            const v = nilai[f.k] ?? '';
            let inp;
            if (f.tipe === 'textarea') inp = `<textarea name="${f.k}" rows="4" ${f.opt ? '' : 'required'}>${esc(v)}</textarea>`;
            else if (f.tipe === 'select') inp = `<select name="${f.k}">${f.opsi.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>`;
            else if (f.tipe === 'multi') inp = `<select name="${f.k}" multiple size="4">${f.opsi.map(o => `<option value="${esc(o)}" ${(v || []).includes(o) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select><small class="hint">Tahan Ctrl/Cmd untuk memilih lebih dari satu</small>`;
            else inp = `<input type="${f.tipe || 'text'}" name="${f.k}" value="${esc(v)}" ${f.ro ? 'readonly' : ''} ${f.opt ? '' : 'required'} placeholder="${esc(f.ph || '')}">`;
            return `<div class="form-group"><label>${esc(f.label)}</label>${inp}</div>`;
        }).join('');
        const m = bukaModal(`<h3>${esc(judul)}</h3><form>${h}<div class="modal-aksi">
            <button type="button" class="btn btn-kecil btn-abu" data-b="1">Batal</button><button type="submit" class="btn btn-kecil">Simpan</button></div></form>`);
        const form = $('form', m);
        m.addEventListener('click', e => { if (e.target.dataset.b) { m.remove(); res(null); } });
        form.addEventListener('submit', e => {
            e.preventDefault();
            const o = {};
            fields.forEach(f => { const el = form.elements[f.k]; o[f.k] = f.tipe === 'multi' ? Array.from(el.selectedOptions).map(x => x.value) : el.value; });
            m.remove(); res(o);
        });
    });
}

/* ---------- Kartu notifikasi kehadiran ---------- */
function kartuHadir(u, r) {
    let w = $('#khWrap');
    if (!w) { w = document.createElement('div'); w.id = 'khWrap'; w.className = 'kh-wrap'; document.body.appendChild(w); }
    Array.from(w.children).forEach(c => { if (c.dataset.u === u.username) c.remove(); });
    while (w.children.length >= 3) w.firstElementChild.remove();
    const [lk, vk] = labelKelas(u);
    const tgl = new Date(r.ts || Date.now()).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const el = document.createElement('div');
    el.dataset.u = u.username;
    el.className = 'kh-kartu kh-' + String(r.status).replace(/\s/g, '');
    el.innerHTML = `<button class="kh-x" aria-label="Tutup">&times;</button>
        <div class="kh-kepala"><span class="kh-av">${esc(u.nama.charAt(0).toUpperCase())}</span>
            <div class="kh-nama"><b>${esc(u.nama)}</b><small>${esc(rolLabel(u))}</small></div>
            <span class="kh-ceklis"><i class="fa ${r.status === 'hadir' ? 'fa-check' : 'fa-info'}"></i></span></div>
        <dl class="kh-data">
            <div><dt>${esc(lk)}</dt><dd>${esc(vk)}</dd></div>
            <div><dt>${u.jenis === 'murid' ? 'NISN' : 'NIP / ID'}</dt><dd>${esc(nisnDari(u) || '-')}</dd></div>
            <div><dt>Tanggal lahir</dt><dd>${esc(tglLahirLabel(u.tglLahir))}</dd></div>
            <div><dt>Jam absen</dt><dd>${esc(r.jam)}</dd></div>
        </dl>
        <div class="kh-kaki"><span class="kh-status">${esc(String(r.status).toUpperCase())}${r.terlambat ? ' • TERLAMBAT' : ''}</span>
            <small>${esc(tgl)} • via ${esc(r.metode)}</small></div><i class="kh-waktu"></i>`;
    w.appendChild(el);
    const tutup = () => { el.classList.add('keluar'); setTimeout(() => el.remove(), 350); };
    $('.kh-x', el).onclick = tutup;
    setTimeout(tutup, 7000);
}

/* =====================================================
   LAYOUT: NAVIGASI BARU, FOOTER
   ===================================================== */
function menuBoleh(m) {
    if (m.roles) return !!akunAktif && m.roles.includes(akunAktif.jenis);
    if (m.login) return !!akunAktif;
    return true;
}

function nvToggle(buka) {
    const b = document.body;
    const on = buka === undefined ? !b.classList.contains('nv-buka') : buka;
    b.classList.toggle('nv-buka', on);
    const bt = $('#nvBurger'); if (bt) bt.setAttribute('aria-expanded', String(on));
    const d = $('#nvDrawer'); if (d) d.setAttribute('aria-hidden', String(!on));
}

function renderLayout() {
    const nav = $('#navbar');
    if (nav) {
        nav.style.visibility = 'hidden';
        const tampil = () => { nav.style.visibility = ''; };
        LINK_CSS.addEventListener('load', tampil); LINK_CSS.addEventListener('error', tampil); setTimeout(tampil, 2000);

        const ok = MENU.filter(menuBoleh);
        let n = 0;
        const item = m => `<a href="${BASE + m.path}" class="nv-item ${m.id === HALAMAN ? 'aktif' : ''}" style="--i:${n++}"><i class="fa ${m.ikon}"></i><span>${m.label}</span></a>`;
        const bagian = (g, judul) => {
            const arr = ok.filter(m => m.g === g);
            return arr.length ? `<div class="nv-grup"><div class="nv-judul">${judul}</div>${arr.map(item).join('')}</div>` : '';
        };
        const inline = ok.filter(m => m.g === 'utama' || m.id === 'dashboard')
            .map(m => `<a href="${BASE + m.path}" class="nv-link ${m.id === HALAMAN ? 'aktif' : ''}">${m.label}</a>`).join('');
        const awal = akunAktif ? esc(akunAktif.nama.charAt(0).toUpperCase()) : '';

        nav.innerHTML = `<div class="nv-bar">
            <a class="nv-logo" href="${BASE}index.html"><span class="logo-lambang"><i class="fa fa-graduation-cap"></i></span>
                <span class="logo-teks"><b>${esc(KONFIG.namaSingkat)}</b><small>Kabupaten Siak • Riau</small></span></a>
            <div class="nv-tengah">${inline}</div>
            <div class="nv-alat">
                <button class="nv-ikon" id="nvCari" title="Cari (Ctrl+K)" aria-label="Cari"><i class="fa fa-search"></i></button>
                ${akunAktif ? '<button class="nv-ikon" id="nvLonceng" title="Pemberitahuan" aria-label="Pemberitahuan"><i class="fa fa-bell-o"></i><span class="nv-titik"></span></button>' : ''}
                <button id="modeToggle" class="nv-ikon" title="Ubah Mode Tampilan" aria-label="Mode tampilan"><i class="fa fa-moon-o"></i></button>
                ${akunAktif ? `<a class="nv-chip" href="${BASE}pages/akun.html" title="${esc(akunAktif.nama)}"><span class="avatar-kecil">${awal}</span><span class="nv-chip-teks">${esc(akunAktif.nama.split(' ')[0])}</span></a>`
                    : `<a class="nv-masuk" href="${BASE}pages/akun.html"><i class="fa fa-sign-in"></i><span>Masuk</span></a>`}
                <button class="nv-burger" id="nvBurger" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
            </div></div>`;

        $('#nvOverlay') && $('#nvOverlay').remove(); $('#nvDrawer') && $('#nvDrawer').remove();
        const ov = document.createElement('div'); ov.id = 'nvOverlay'; ov.className = 'nv-overlay';
        const dr = document.createElement('aside'); dr.id = 'nvDrawer'; dr.className = 'nv-drawer'; dr.setAttribute('aria-hidden', 'true');
        dr.innerHTML = `<div class="nv-d-kepala">
                <div class="nv-profil">${akunAktif ? `<span class="nv-av">${awal}</span><div><b>${esc(akunAktif.nama)}</b><small>${esc(rolLabel(akunAktif))}</small></div>`
                    : '<span class="nv-av"><i class="fa fa-user"></i></span><div><b>Selamat datang</b><small>Masuk untuk membuka portal</small></div>'}</div>
                <button class="nv-tutup" id="nvTutup" aria-label="Tutup menu"><i class="fa fa-times"></i></button></div>
            <nav class="nv-d-isi">${bagian('utama', 'Utama')}${bagian('sekolah', 'Sekolah')}${bagian('portal', 'Portal')}</nav>
            <div class="nv-d-kaki">${akunAktif
                ? `<a class="btn btn-kecil btn-biru" href="${BASE}pages/akun.html"><i class="fa fa-user-circle"></i> Akun Saya</a><button class="btn btn-kecil btn-merah" onclick="logoutAkun()"><i class="fa fa-sign-out"></i> Keluar</button>`
                : `<a class="btn btn-kecil" href="${BASE}pages/akun.html"><i class="fa fa-sign-in"></i> Masuk / Daftar</a>`}</div>`;
        document.body.appendChild(ov); document.body.appendChild(dr);

        $('#nvBurger').onclick = () => nvToggle();
        $('#nvTutup').onclick = () => nvToggle(false);
        ov.onclick = () => nvToggle(false);
        addEventListener('keydown', e => { if (e.key === 'Escape') nvToggle(false); });

        if (!$('.hero2') && KONFIG.pengumuman) nav.insertAdjacentHTML('afterend', `<div class="ticker"><span>${esc(KONFIG.pengumuman)}</span></div>`);
    }
    const foot = $('#footer');
    if (foot) {
        const tautan = MENU.filter(m => !m.login && !m.roles && m.id !== 'akun').slice(0, 6).map(m => `<a href="${BASE + m.path}">${m.label}</a>`).join('');
        foot.innerHTML = `<div class="foot-grid">
            <div><div class="foot-logo"><span class="logo-lambang"><i class="fa fa-graduation-cap"></i></span>${esc(KONFIG.namaSingkat)}</div>
                <p>Menggabungkan ilmu sains dengan hafalan Al-Qur'an dan akhlak mulia.</p></div>
            <div><h4>Tautan</h4>${tautan}</div>
            <div><h4>Kontak</h4>
                <p><i class="fa fa-map-marker"></i> Jl. Guntung No.18, Kampung Rempak, Siak, Riau</p>
                <p><i class="fa fa-clock-o"></i> Layanan administrasi: Senin – Jumat, 07.00 – 16.00</p></div>
        </div><div class="foot-bawah">${esc(KONFIG.footer)}</div>`;
    }
}
renderLayout();

const modeToggle = $('#modeToggle');
if (localStorage.getItem('darkMode') === 'aktif') {
    document.body.classList.add('dark-mode');
    if (modeToggle) modeToggle.innerHTML = '<i class="fa fa-sun-o"></i>';
}
if (modeToggle) {
    modeToggle.addEventListener('click', () => {
        const gelap = document.body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', gelap ? 'aktif' : 'mati');
        modeToggle.innerHTML = gelap ? '<i class="fa fa-sun-o"></i>' : '<i class="fa fa-moon-o"></i>';
    });
}

function hitungAngka(el) {
    const n = +el.dataset.hitung, suf = el.dataset.suf || ''; let i = 0;
    const t = setInterval(() => { i += Math.ceil(n / 30); if (i >= n) { i = n; clearInterval(t); } el.textContent = i + suf; }, 35);
}
function efekUI() {
    const nav = $('.navbar');
    let lastY = scrollY;
    const f = () => {
        if (!nav) return;
        nav.classList.toggle('scrolled', scrollY > 10);
        if (!document.body.classList.contains('nv-buka')) nav.classList.toggle('nv-sembunyi', scrollY > lastY && scrollY > 240);
        lastY = scrollY;
    };
    addEventListener('scroll', f, { passive: true }); f();
    const top = document.createElement('button');
    top.className = 'btn-top'; top.title = 'Kembali ke atas'; top.innerHTML = '<i class="fa fa-chevron-up"></i>';
    top.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
    document.body.appendChild(top);
    addEventListener('scroll', () => top.classList.toggle('tampil', scrollY > 400));
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(es => es.forEach(e => {
            if (!e.isIntersecting) return;
            e.target.classList.add('tampil'); io.unobserve(e.target);
            if (e.target.dataset.hitung) hitungAngka(e.target);
        }), { threshold: .15 });
        $$('.muncul,[data-hitung]').forEach(el => io.observe(el));
    } else {
        $$('.muncul').forEach(el => el.classList.add('tampil'));
        $$('[data-hitung]').forEach(hitungAngka);
    }
}

function jagaHalaman(roles) {
    if (akunAktif && (!roles || roles.includes(akunAktif.jenis))) return true;
    const k = $('#konten');
    if (k) k.innerHTML = `<div class="info-box peringatan"><h3><i class="fa fa-lock"></i> Akses dibatasi</h3>
        <p>${akunAktif ? 'Halaman ini tidak tersedia untuk role akun Anda.' : 'Silakan login terlebih dahulu melalui menu <a href="' + BASE + 'pages/akun.html">Akun</a>.'}</p></div>`;
    return false;
}
function updateAksesMenu() {
    const j = akunAktif && akunAktif.jenis;
    const peta = { '.hanya-login': !!akunAktif, '.khusus-murid': j === 'murid', '.khusus-siswa': j === 'murid',
        '.khusus-guru': j === 'guru', '.khusus-staff': j === 'staff', '.khusus-admin': j === 'admin' };
    Object.entries(peta).forEach(([s, v]) => $$(s).forEach(el => el.classList.toggle('terbuka', v)));
}

/* =====================================================
   AKUN (tanpa syarat username & password)
   ===================================================== */
async function daftarAkun(d) {
    d.nama = d.nama.trim();
    if (!d.nama || !d.username || !d.password) { toast('Nama, username, dan password tidak boleh kosong', 'peringatan'); return false; }
    if (!['murid', 'guru', 'staff'].includes(d.jenis)) { toast('Jenis akun tidak valid', 'galat'); return false; }
    if (!['L', 'P'].includes(d.gender)) { toast('Pilih jenis kelamin', 'galat'); return false; }
    segarkan();
    if (akunList.some(a => a.username.toLowerCase() === d.username.toLowerCase())) { toast('Username "' + d.username + '" sudah dipakai', 'galat'); return false; }
    akunList.push({
        username: d.username, nama: d.nama, gender: d.gender, jenis: d.jenis, bidang: d.bidang,
        tglLahir: d.tglLahir || '', nisn: (d.nisn || '').trim(),
        password: await hashPassword(d.password, d.username),
        status: 'menunggu', waliKelas: '', kelasAmpu: [], wajah: null, dibuat: Date.now()
    });
    simpan('dataAkunSMA', akunList);
    toast('Akun dibuat untuk ' + d.nama + '. Tunggu persetujuan Super Admin sebelum login.', 'sukses');
    return true;
}
async function loginAkun(user, pass) {
    segarkan();
    const a = akunList.find(x => x.username === user);
    if (!a || !(await cocokPassword(a, pass))) { toast('Username atau kata sandi salah', 'galat'); return false; }
    if (a.status === 'menunggu') { toast('Akun Anda masih menunggu persetujuan Super Admin', 'peringatan'); return false; }
    if (a.status !== 'aktif') { toast('Akun Anda dinonaktifkan. Hubungi Super Admin', 'galat'); return false; }
    if (a.password === pass) { a.password = await hashPassword(pass, a.username); simpan('dataAkunSMA', akunList); }
    localStorage.setItem('akunSedangAktif', a.username);
    toast('Selamat datang, ' + a.nama, 'sukses');
    setTimeout(() => window.location.reload(), 600);
    return true;
}
function logoutAkun(diam) {
    localStorage.removeItem('akunSedangAktif');
    if (!diam) toast('Berhasil keluar dari akun', 'sukses');
    setTimeout(() => { window.location.href = BASE + 'index.html'; }, 550);
}
async function hapusAkunSaya() {
    if (!akunAktif) return;
    if (akunAktif.jenis === 'admin') { toast('Akun Super Admin tidak bisa dihapus sendiri', 'galat'); return; }
    if (!(await konfirmasi('PERINGATAN: akun akan dihapus selamanya.\nYakin melanjutkan?', 'Hapus Akun'))) return;
    akunList = akunList.filter(a => a.username !== akunAktif.username);
    simpan('dataAkunSMA', akunList);
    toast('Akun dihapus', 'sukses');
    logoutAkun(true);
}
async function ubahPasswordSaya() {
    const v = await formModal('Ubah Password', [
        { k: 'lama', label: 'Password lama', tipe: 'password' },
        { k: 'baru', label: 'Password baru', tipe: 'password' },
        { k: 'ulang', label: 'Ulangi password baru', tipe: 'password' }]);
    if (!v) return;
    if (!(await cocokPassword(akunAktif, v.lama))) { toast('Password lama salah', 'galat'); return; }
    if (v.baru !== v.ulang) { toast('Ulangi password tidak sama', 'galat'); return; }
    akunAktif.password = await hashPassword(v.baru, akunAktif.username);
    akunAktif.wajibGanti = false;
    simpan('dataAkunSMA', akunList);
    toast('Password diperbarui', 'sukses');
    if (typeof renderInfoAkun === 'function') renderInfoAkun();
}

/* =====================================================
   KELOMPOK, OPERATOR, SESI WAJAH
   kunci kelompok: "kelas:X KHADIJAH" | "role:guru" | "role:staff"
   ===================================================== */
const pecahKunci = k => { const i = k.indexOf(':'); return [k.slice(0, i), k.slice(i + 1)]; };
const kunciKelompok = a => a.jenis === 'murid' ? 'kelas:' + a.bidang : (a.jenis === 'guru' || a.jenis === 'staff') ? 'role:' + a.jenis : '';

function bolehOperasi(a, k) {
    if (!a || !k) return false;
    const [t, v] = pecahKunci(k);
    return t === 'kelas' ? (a.jenis === 'guru' && guruKelas(a).includes(v)) : a.jenis === 'admin';
}
const bolehUbah = (a, k) => !!a && (a.jenis === 'admin' || bolehOperasi(a, k));
const operatorLabel = k => pecahKunci(k)[0] === 'kelas' ? 'guru / wali kelas' : 'Super Admin';

function anggotaKelompok(k) {
    const [t, v] = pecahKunci(k);
    return akunList.filter(a => a.status === 'aktif' && (t === 'kelas' ? (a.jenis === 'murid' && a.bidang === v) : a.jenis === v))
        .sort((a, b) => a.nama.localeCompare(b.nama));
}

function sesiAktif(k) { const s = muat('dataSesiWajah', {}); return !!(s[k] && Date.now() - s[k].hb < 15000); }
function setSesi(k, aktif) {
    const s = muat('dataSesiWajah', {});
    if (aktif) s[k] = { oleh: akunAktif ? akunAktif.nama : '', hb: Date.now() }; else delete s[k];
    simpan('dataSesiWajah', s);
}

/* =====================================================
   ABSENSI — inti
   ===================================================== */
const statusUntuk = j => j === 'murid' ? ['hadir', 'sakit', 'izin', 'alpa'] : ['hadir', 'sakit', 'izin', 'tanpa keterangan'];
const kelasStatus = s => 'status-' + s.replace(/\s/g, '');
const absenHariIni = (u, tgl = hariIni()) => riwayatAbsen.find(d => d.pengguna === u && d.tanggal === tgl);

function buatRecord(u, status, metode, alasan, extra) {
    const n = new Date(), [jh, jm] = KONFIG.jamMasuk.split(':').map(Number);
    const tgl = (extra && extra.tanggal) || hariIni();
    const terlambat = status === 'hadir' && tgl === hariIni() && (n.getHours() * 60 + n.getMinutes() > jh * 60 + jm);
    return Object.assign({
        id: Date.now() + Math.floor(Math.random() * 1000), tanggal: hariIni(), pengguna: u.username, nama: u.nama,
        jenis: u.jenis, gender: u.gender, kelasBagian: u.bidang, status, metode, alasan: alasan || '-', terlambat,
        jam: n.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }), ts: n.getTime()
    }, extra || {});
}
function simpanRecord(r) { riwayatAbsen = muat('dataAbsensi', []); riwayatAbsen.push(r); simpan('dataAbsensi', riwayatAbsen); }
function sudahAbsen() {
    segarkan();
    if (absenHariIni(akunAktif.username)) { toast('Anda sudah absen hari ini', 'peringatan'); return true; }
    return false;
}
function catatHadirOleh(u, metode, extra) {
    riwayatAbsen = muat('dataAbsensi', []);
    if (absenHariIni(u.username)) return null;
    const r = buatRecord(u, 'hadir', metode, 'Dicatat oleh ' + akunAktif.nama, Object.assign({ oleh: akunAktif.username }, extra));
    simpanRecord(r);
    return r;
}
function catatHadir(metode, extra) {
    const r = buatRecord(akunAktif, 'hadir', metode, '', extra);
    simpanRecord(r);
    kartuHadir(akunAktif, r);
    halamanAbsensi();
}
async function absenSakitIzin(status) {
    if (sudahAbsen()) return;
    const alasan = await tanya('Status: ' + status.toUpperCase(), 'Alasan / keterangan (wajib)');
    if (alasan === null) return;
    if (!alasan.trim()) { toast('Alasan wajib diisi', 'galat'); return; }
    const r = buatRecord(akunAktif, status, 'manual', alasan.trim());
    simpanRecord(r);
    kartuHadir(akunAktif, r);
    halamanAbsensi();
}

/* ---------- Token ---------- */
function kodeAcak() {
    const h = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let k;
    do { k = ''; const r = new Uint32Array(6); crypto.getRandomValues(r); r.forEach(x => k += h[x % h.length]); }
    while (dataToken.some(t => t.kode === k));
    return k;
}
const pakaiToken = t => riwayatAbsen.filter(d => d.token === t.kode && (d.ts || 0) >= t.dibuat).length;

function sisaKunciToken() {
    const x = muat('tokenGagal', {})[akunAktif.username];
    return x && x.sampai > Date.now() ? Math.ceil((x.sampai - Date.now()) / 1000) : 0;
}
function catatGagalToken() {
    const s = muat('tokenGagal', {}), x = s[akunAktif.username] || { n: 0, sampai: 0 };
    x.n++;
    if (x.n >= (KONFIG.maksPercobaanToken || 5)) { x.sampai = Date.now() + 60000; x.n = 0; }
    s[akunAktif.username] = x; simpan('tokenGagal', s);
}
function resetGagalToken() {
    const s = muat('tokenGagal', {}); delete s[akunAktif.username]; simpan('tokenGagal', s);
}

function validasiToken(kode, akun) {
    kode = kode.trim().toUpperCase();
    if (KONFIG.wajahAktif !== false) return { ok: false, pesan: 'Absensi token hanya berlaku saat Super Admin menonaktifkan absensi wajah.' };
    const t = dataToken.find(x => x.kode === kode);
    if (!t) return { ok: false, salah: true, pesan: 'Kode token tidak ditemukan.' };
    if (Date.now() > t.berlaku) return { ok: false, pesan: 'Token sudah kedaluwarsa.' };
    if (t.kunci !== kunciKelompok(akun)) return { ok: false, salah: true, pesan: 'Token ini bukan untuk kelompok/role Anda.' };
    if (t.maks && pakaiToken(t) >= t.maks) return { ok: false, pesan: 'Token sudah mencapai batas pemakaian.' };
    return { ok: true, token: t };
}
function absenToken(kode) {
    segarkan();
    if (!akunAktif) return;
    if (!kode || !kode.trim()) { toast('Masukkan kode token', 'galat'); return; }
    if (sudahAbsen()) return;
    const kunci = sisaKunciToken();
    if (kunci) { toast(`Terlalu banyak token salah. Coba lagi dalam ${kunci} detik.`, 'galat'); return; }
    const v = validasiToken(kode, akunAktif);
    if (!v.ok) { if (v.salah) catatGagalToken(); toast(v.pesan, 'galat'); return; }
    resetGagalToken();
    catatHadir('token', { token: v.token.kode, tokenDari: v.token.pembuatNama });
}
function buatToken() {
    segarkan();
    const k = pantau.filter;
    if (!bolehOperasi(akunAktif, k)) { toast('Anda tidak berwenang membuat token untuk kelompok ini', 'galat'); return; }
    if (KONFIG.wajahAktif !== false) { toast('Token hanya bisa dibuat setelah Super Admin menonaktifkan absensi wajah.', 'peringatan'); return; }
    const menit = Math.min(240, Math.max(1, parseInt($('#tokMenit').value) || KONFIG.durasiToken));
    const maks = Math.max(0, parseInt($('#tokMaks').value) || 0);
    const t = { kode: kodeAcak(), kunci: k, pembuat: akunAktif.username, pembuatNama: akunAktif.nama,
        dibuat: Date.now(), berlaku: Date.now() + menit * 60000, maks };
    dataToken.push(t); simpan('dataToken', dataToken);
    toast('Token dibuat: ' + t.kode, 'sukses');
    renderPantau();
}
function layarToken(kode) {
    const t = dataToken.find(x => x.kode === kode); if (!t) return;
    const m = bukaModal(`<div style="text-align:center">
        <small class="hint">Masukkan kode ini di halaman Absensi</small>
        <div style="font-family:ui-monospace,Consolas,monospace;font-size:clamp(2.4rem,12vw,5rem);font-weight:800;letter-spacing:.22em;margin:1rem 0;color:var(--aksen)">${esc(t.kode)}</div>
        <div id="tlSisa" class="status-besar"></div><p id="tlPakai" class="hint-teks"></p></div>
        <div class="modal-aksi"><button class="btn btn-kecil" data-x="1">Tutup</button></div>`);
    const upd = () => {
        if (!document.body.contains(m)) { clearInterval(iv); return; }
        riwayatAbsen = muat('dataAbsensi', []);
        const s = Math.max(0, Math.ceil((t.berlaku - Date.now()) / 1000));
        $('#tlSisa', m).textContent = s ? `Berlaku ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Token kedaluwarsa';
        $('#tlPakai', m).textContent = 'Sudah dipakai ' + pakaiToken(t) + (t.maks ? ' dari ' + t.maks : '') + ' orang';
    };
    const iv = setInterval(upd, 1000); upd();
    m.addEventListener('click', e => { if (e.target === m || e.target.dataset.x) { clearInterval(iv); m.remove(); } });
}

/* ---------- Pemantauan ---------- */
let pantau = { filter: '', tanggal: hariIni() };

function opsiPantau() {
    if (akunAktif.jenis === 'admin') {
        return [['role:guru', 'Semua Guru'], ['role:staff', 'Semua Staff TU'],
            ...KONFIG.kelas.map(k => ['kelas:' + k, 'Murid — ' + k + ' (hanya pantau)'])];
    }
    return guruKelas(akunAktif).map(k => ['kelas:' + k, 'Kelas ' + k + (k === akunAktif.waliKelas ? ' (Wali Kelas)' : '')]);
}
const targetPantau = () => anggotaKelompok(pantau.filter);

function rekapBulan(u, bulan) {
    const c = { hadir: 0, sakit: 0, izin: 0, alpa: 0, 'tanpa keterangan': 0, terlambat: 0 };
    riwayatAbsen.forEach(d => { if (d.pengguna === u && d.tanggal.startsWith(bulan)) { c[d.status] = (c[d.status] || 0) + 1; if (d.terlambat) c.terlambat++; } });
    return c;
}
function ubahStatusOleh(username, status) {
    segarkan();
    const u = targetPantau().find(x => x.username === username);
    if (!u || !bolehUbah(akunAktif, pantau.filter)) return;
    riwayatAbsen = riwayatAbsen.filter(d => !(d.pengguna === username && d.tanggal === pantau.tanggal));
    riwayatAbsen.push(buatRecord(u, status, 'manual', 'Dicatat oleh ' + akunAktif.nama, { tanggal: pantau.tanggal }));
    simpan('dataAbsensi', riwayatAbsen);
    toast('Status ' + u.nama + ' -> ' + status.toUpperCase(), 'sukses');
    renderPantau();
}
async function tandaiAlpa() {
    segarkan();
    if (pantau.tanggal > hariIni()) { toast('Tanggal belum tiba', 'galat'); return; }
    const belum = targetPantau().filter(u => !absenHariIni(u.username, pantau.tanggal));
    if (!belum.length) { toast('Semua sudah tercatat', 'info'); return; }
    if (!(await konfirmasi(`Tandai ${belum.length} orang yang belum absen pada ${pantau.tanggal} sebagai ALPA / TANPA KETERANGAN?`, 'Tandai'))) return;
    riwayatAbsen = muat('dataAbsensi', []);
    belum.forEach(u => riwayatAbsen.push(buatRecord(u, u.jenis === 'murid' ? 'alpa' : 'tanpa keterangan', 'manual', 'Dicatat oleh ' + akunAktif.nama, { tanggal: pantau.tanggal })));
    simpan('dataAbsensi', riwayatAbsen);
    toast(belum.length + ' data ditandai', 'sukses');
    renderPantau();
}
function csvPantau() {
    const bulan = pantau.tanggal.slice(0, 7), set = new Set(targetPantau().map(u => u.username));
    const baris = [['Tanggal', 'Nama', 'Role', 'Jenis Kelamin', 'Kelas/Bidang', 'Status', 'Metode', 'Jam', 'Terlambat', 'Keterangan']];
    riwayatAbsen.filter(d => set.has(d.pengguna) && d.tanggal.startsWith(bulan)).sort((a, b) => a.tanggal.localeCompare(b.tanggal))
        .forEach(d => baris.push([d.tanggal, d.nama, d.jenis, genderLabel(d.gender), d.kelasBagian, d.status, d.metode, d.jam, d.terlambat ? 'Ya' : '', d.alasan]));
    unduhCSV('absensi-' + bulan + '.csv', baris);
}

function renderPantau() {
    const w = $('#panel-pantau');
    if (!w) return;
    const a = akunAktif;
    if (a.jenis !== 'guru' && a.jenis !== 'admin') { w.innerHTML = ''; return; }
    const opsi = opsiPantau();
    if (!opsi.length) {
        w.innerHTML = `<div class="info-box peringatan"><p><i class="fa fa-info-circle"></i> Anda belum ditugaskan sebagai wali kelas / pengampu kelas manapun. Hubungi Super Admin untuk pengaturan kelas.</p></div>`;
        return;
    }
    if (!opsi.some(o => o[0] === pantau.filter)) pantau.filter = opsi[0][0];
    const wajahOn = KONFIG.wajahAktif !== false;
    const k = pantau.filter, boleh = bolehOperasi(a, k), ubah = bolehUbah(a, k), sesi = sesiAktif(k), hariI = pantau.tanggal === hariIni();
    const targets = targetPantau(), bulan = pantau.tanggal.slice(0, 7);
    const toks = dataToken.filter(t => t.kunci === k && t.berlaku > Date.now());
    const adaWajah = targets.filter(u => u.wajah && u.wajah.length).length;
    const namaK = pecahKunci(k)[0] === 'kelas' ? 'murid kelas ' + pecahKunci(k)[1] : 'seluruh ' + pecahKunci(k)[1];

    const baris = targets.map((u, i) => {
        const r = riwayatAbsen.find(d => d.pengguna === u.username && d.tanggal === pantau.tanggal);
        const c = rekapBulan(u.username, bulan), punya = u.wajah && u.wajah.length;
        const nis = nisnDari(u);
        return `<tr><td>${i + 1}</td><td>${esc(u.nama)}<br><small class="hint">${u.gender === 'L' ? 'L' : u.gender === 'P' ? 'P' : '-'} • ${esc(rolLabel(u))}${nis ? ' • ' + esc(nis) : ''}</small></td>
            <td>${r ? `<span class="${kelasStatus(r.status)}">${esc(r.status.toUpperCase())}</span>${r.terlambat ? ' <span class="telat">(terlambat)</span>' : ''}` : '<span class="hint">Belum absen</span>'}</td>
            <td>${r ? esc(r.metode) + (r.skorWajah ? ' (' + r.skorWajah + '%)' : '') + (r.anti ? ' <i class="fa fa-eye" title="Anti-foto"></i>' : '') : '-'}</td><td>${r ? esc(r.jam) : '-'}</td><td>${r ? esc(r.alasan) : '-'}</td>
            <td>${punya ? '<span class="badge aktif">Ada</span>' : '<span class="hint">Belum</span>'}${boleh ? ` <button class="btn btn-kecil btn-abu" data-p="wajahu" data-u="${esc(u.username)}">${punya ? 'Ulangi' : 'Daftarkan'}</button>` : ''}</td>
            <td>H${c.hadir} S${c.sakit} I${c.izin} A${c.alpa + c['tanpa keterangan']}${c.terlambat ? ' T' + c.terlambat : ''}</td>
            <td>${ubah ? `<select class="sel-status" data-u="${esc(u.username)}"><option value="">— ubah —</option>${statusUntuk(u.jenis).map(s => `<option>${s}</option>`).join('')}</select>
                <button class="btn btn-kecil btn-abu" data-p="datadiri" data-u="${esc(u.username)}">Data diri</button>` : '-'}</td></tr>`;
    }).join('');

    const kartuAdmin = a.jenis === 'admin' ? `
    <div class="info-box">
        <h3><i class="fa fa-toggle-on"></i> Mode Absensi</h3>
        <div class="mode-absen ${wajahOn ? 'on' : 'off'}">
            <b>${wajahOn ? '● ABSENSI WAJAH AKTIF' : '● ABSENSI WAJAH NONAKTIF — TOKEN AKTIF'}</b>
            <p class="hint-teks">${wajahOn ? 'Kamera operator mencatat kehadiran. Token tidak bisa dibuat maupun dipakai.' : 'Pemindaian wajah dihentikan. Guru dan admin dapat membuat token, dan peserta mengisinya di halaman Absensi.'}</p>
            <button class="btn btn-kecil ${wajahOn ? 'btn-merah' : ''}" data-p="modewajah">${wajahOn ? 'Nonaktifkan Absensi Wajah (aktifkan token)' : 'Aktifkan Kembali Absensi Wajah'}</button>
        </div>
        <hr style="margin:1rem 0">
        <div class="filter-bar" style="align-items:center">
            <select id="pw-ambang" style="max-width:260px">
                <option value="0.6" ${KONFIG.ambangWajah >= 0.55 ? 'selected' : ''}>Longgar (0.6) — mudah dikenali</option>
                <option value="0.5" ${KONFIG.ambangWajah > 0.45 && KONFIG.ambangWajah < 0.55 ? 'selected' : ''}>Normal (0.5) — disarankan</option>
                <option value="0.4" ${KONFIG.ambangWajah <= 0.45 ? 'selected' : ''}>Ketat (0.4) — risiko salah rendah</option>
            </select>
            <label style="margin:0;display:flex;align-items:center;gap:.4rem;font-weight:500"><input type="checkbox" id="pw-anti" style="width:auto" ${KONFIG.antiFoto ? 'checked' : ''}> Mode anti-foto aktif bawaan</label>
            <button class="btn btn-kecil" data-p="simpanwajah">Simpan</button>
        </div>
        <small class="hint">Mode anti-foto meminta peserta berkedip sekali sebelum dicatat.</small>
    </div>` : '';

    const kartuOperasi = boleh ? `
    <div class="grid-2">
        <div class="info-box">
            <h3><i class="fa fa-camera"></i> Absensi Wajah</h3>
            <div class="banner-sesi ${sesi ? 'nyala' : ''}">${!wajahOn ? '○ Dinonaktifkan Super Admin' : sesi ? '● SESI WAJAH SEDANG BERJALAN' : '○ Sesi wajah tidak berjalan'}</div>
            <p class="hint-teks">${adaWajah} dari ${targets.length} ${esc(namaK)} sudah mendaftarkan wajah. Hanya yang sudah terdaftar yang bisa dikenali kamera.</p>
            <button class="btn" data-p="mulai" ${hariI && wajahOn ? '' : 'disabled'}><i class="fa fa-video-camera"></i> Mulai Absensi Wajah</button>
            ${!wajahOn ? '<small class="hint">Absensi wajah sedang dinonaktifkan. Gunakan token.</small>' : hariI ? '' : '<small class="hint">Pemindaian wajah hanya untuk hari ini.</small>'}
        </div>
        <div class="info-box">
            <h3><i class="fa fa-key"></i> Token Absensi</h3>
            <p class="hint-teks">Untuk ${esc(namaK)}. ${wajahOn ? 'Token baru bisa dibuat setelah Super Admin <b>menonaktifkan</b> absensi wajah.' : 'Absensi wajah nonaktif, token aktif.'}</p>
            <div class="filter-bar" style="align-items:center">
                <input type="number" id="tokMenit" min="1" max="240" value="${KONFIG.durasiToken}" style="max-width:90px" title="Durasi (menit)"><span class="hint">menit</span>
                <input type="number" id="tokMaks" min="0" max="500" value="0" style="max-width:90px" title="Batas pemakaian"><span class="hint">maks. pakai (0 = bebas)</span>
                <button class="btn btn-kecil" data-p="token" ${wajahOn ? 'disabled' : ''}><i class="fa fa-plus"></i> Buat Token</button></div>
            ${toks.map(t => `<div class="token-box"><div><div class="token-kode">${t.kode}</div>
                <small class="hint"><span data-exp="${t.berlaku}">sisa ${Math.max(1, Math.ceil((t.berlaku - Date.now()) / 60000))} menit</span> • dipakai ${pakaiToken(t)}${t.maks ? ' / ' + t.maks : ''} orang</small></div>
                <div><button class="btn btn-kecil" data-p="layar" data-k="${t.kode}"><i class="fa fa-expand"></i> Layar Penuh</button>
                <button class="btn btn-kecil btn-biru" data-p="salin" data-k="${t.kode}">Salin</button>
                <button class="btn btn-kecil btn-merah" data-p="hapustok" data-k="${t.kode}">Hapus</button></div></div>`).join('') || '<p class="hint-teks">Belum ada token aktif.</p>'}
        </div>
    </div>` : `<div class="info-box peringatan"><p><i class="fa fa-eye"></i> Anda hanya memantau kelompok ini. Absensi wajah dan token untuk ${esc(namaK)} dijalankan oleh <b>${operatorLabel(k)}</b>.</p></div>`;

    w.innerHTML = `
    <h2 style="margin-top:2rem"><i class="fa fa-eye"></i> Pemantauan Absensi</h2>
    ${kartuAdmin}
    ${kartuOperasi}
    <div class="info-box">
        <div class="filter-bar">
            <select id="pf-filter">${opsi.map(o => `<option value="${esc(o[0])}" ${o[0] === k ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>
            <input type="date" id="pf-tgl" value="${pantau.tanggal}" max="${hariIni()}">
        </div>
        <div class="bar-aksi"><h3>${targets.length} orang • ${pantau.tanggal}</h3>
            <div>${ubah ? '<button class="btn btn-kecil btn-kuning" data-p="alpa">Tandai yang belum absen</button>' : ''}
            <button class="btn btn-kecil btn-biru" data-p="csv"><i class="fa fa-download"></i> CSV bulan ini</button></div></div>
        <div class="tabel-scroll"><table><tr><th>No</th><th>Nama</th><th>Status</th><th>Metode</th><th>Jam</th><th>Keterangan</th><th>Wajah</th><th>Rekap Bulan</th><th>Ubah</th></tr>
        ${baris || '<tr><td colspan="9">Belum ada anggota aktif.</td></tr>'}</table></div>
        <small class="hint">Rekap: H=hadir, S=sakit, I=izin, A=alpa/tanpa keterangan, T=terlambat. Ikon mata menandakan lolos pemeriksaan kedip (anti-foto).</small>
    </div>`;

    w.onchange = e => {
        if (e.target.id === 'pf-filter') { pantau.filter = e.target.value; renderPantau(); }
        else if (e.target.id === 'pf-tgl') { pantau.tanggal = e.target.value || hariIni(); renderPantau(); }
        else if (e.target.classList.contains('sel-status') && e.target.value) ubahStatusOleh(e.target.dataset.u, e.target.value);
    };
    w.onclick = e => {
        const b = e.target.closest('[data-p]'); if (!b) return;
        const p = b.dataset.p;
        if (p === 'token') buatToken();
        else if (p === 'mulai') mulaiPemindaian(pantau.filter, renderPantau);
        else if (p === 'wajahu') { const u = akunList.find(x => x.username === b.dataset.u); if (u) daftarWajahDari(u); }
        else if (p === 'datadiri') ubahDataDiri(b.dataset.u);
        else if (p === 'alpa') tandaiAlpa();
        else if (p === 'csv') csvPantau();
        else if (p === 'layar') layarToken(b.dataset.k);
        else if (p === 'modewajah') {
            KONFIG = Object.assign({}, DEFAULT_KONFIG, muat('dataKonfig', {}));
            KONFIG.wajahAktif = KONFIG.wajahAktif === false;
            simpan('dataKonfig', KONFIG);
            toast(KONFIG.wajahAktif ? 'Absensi wajah diaktifkan, token dinonaktifkan' : 'Absensi wajah dinonaktifkan, token kini aktif', 'sukses');
            renderPantau();
        }
        else if (p === 'simpanwajah') {
            KONFIG.ambangWajah = parseFloat($('#pw-ambang', w).value) || 0.5;
            KONFIG.antiFoto = $('#pw-anti', w).checked;
            simpan('dataKonfig', KONFIG);
            toast('Pengaturan wajah disimpan', 'sukses');
        }
        else if (p === 'salin') { if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.k); toast('Kode disalin', 'sukses'); }
        else if (p === 'hapustok') { dataToken = dataToken.filter(t => t.kode !== b.dataset.k); simpan('dataToken', dataToken); renderPantau(); }
    };
}

/* ---------- Riwayat (tampilan kartu) ---------- */
let riwayatBulan = hariIni().slice(0, 7);
function tampilkanRiwayatAbsen() {
    const w = $('#riwayat-absen');
    if (!w || !akunAktif) return;
    const d = riwayatAbsen.filter(x => x.pengguna === akunAktif.username && (!riwayatBulan || x.tanggal.startsWith(riwayatBulan)))
        .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || (b.ts || b.id) - (a.ts || a.id));
    const c = s => d.filter(x => x.status === s).length;
    const kartu = x => {
        const t = new Date(x.tanggal + 'T00:00:00');
        return `<div class="rw-kartu rw-${esc(x.status.replace(/\s/g, ''))}">
            <div class="rw-tgl"><b>${t.getDate()}</b><small>${t.toLocaleDateString('id-ID', { month: 'short' })}</small></div>
            <div class="rw-isi"><strong class="${kelasStatus(x.status)}">${esc(x.status.toUpperCase())}</strong>${x.terlambat ? ' <span class="telat">• terlambat</span>' : ''}
                <span>${esc(t.toLocaleDateString('id-ID', { weekday: 'long' }))} • ${esc(x.jam || '-')}</span>
                <small>via ${esc(x.metode)}${x.alasan && x.alasan !== '-' ? ' • ' + esc(x.alasan) : ''}</small></div></div>`;
    };
    w.innerHTML = `<div class="filter-bar" style="align-items:center">
            <input type="month" id="rw-bulan" value="${esc(riwayatBulan)}" style="max-width:200px">
            <button class="btn btn-kecil btn-abu" id="rw-semua">Semua waktu</button></div>
        <div class="rw-ringkas"><span class="lencana">Hadir ${c('hadir')}</span><span class="lencana">Sakit ${c('sakit')}</span><span class="lencana">Izin ${c('izin')}</span>
            <span class="lencana">Alpa ${c('alpa') + c('tanpa keterangan')}</span><span class="lencana">Terlambat ${d.filter(x => x.terlambat).length}</span></div>
        <div class="rw-grid">${d.map(kartu).join('') || '<p class="hint-teks">Belum ada riwayat pada periode ini.</p>'}</div>`;
    $('#rw-bulan', w).onchange = e => { riwayatBulan = e.target.value; tampilkanRiwayatAbsen(); };
    $('#rw-semua', w).onclick = () => { riwayatBulan = ''; tampilkanRiwayatAbsen(); };
}

function halamanAbsensi() {
    if (!jagaHalaman()) return;
    const a = akunAktif, area = $('#area-absensi');
    const wajahOn = KONFIG.wajahAktif !== false;
    let h = '';
    if (a.jenis !== 'admin') {
        const r = absenHariIni(a.username), punya = !!(a.wajah && a.wajah.length);
        const k = kunciKelompok(a), op = operatorLabel(k);
        h += `<div class="grid-2">
        <div class="info-box slide-up">
            <h3><i class="fa fa-clock-o"></i> Status Hari Ini</h3>
            <p class="hint-teks">${tanggalPanjang()}</p>
            ${r ? `<div class="status-besar ${kelasStatus(r.status)}">${esc(r.status.toUpperCase())}${r.terlambat ? ' • TERLAMBAT' : ''}</div>
                   <p>via <b>${esc(r.metode)}</b> • ${esc(r.jam)}</p>`
                : `<div class="status-besar belum">BELUM ABSEN</div><p>Batas jam masuk: <b>${esc(KONFIG.jamMasuk)}</b></p>`}
            <hr style="margin:1rem 0">
            <p>Data wajah: ${punya ? '<span class="badge aktif">Terdaftar</span>' : '<span class="badge menunggu">Belum terdaftar</span>'}</p>
            <button class="btn btn-kecil btn-biru" onclick="daftarWajahSaya()"><i class="fa fa-camera"></i> ${punya ? 'Perbarui' : 'Daftarkan'} Wajah</button>
        </div>
        <div class="info-box slide-up">
            <h3><i class="fa fa-hand-pointer-o"></i> Cara Absen</h3>
            <div class="banner-sesi ${wajahOn ? '' : 'nyala'}">${wajahOn ? 'Mode aktif: ABSENSI WAJAH' : 'Mode aktif: ABSENSI TOKEN'}</div>
            <p class="hint-teks">${wajahOn
                ? `<b>Wajah:</b> hadapkan wajah ke kamera ${op}. Jika mode anti-foto aktif, berkedip satu kali.`
                : `<b>Token:</b> masukkan kode dari ${op} di bawah ini.`}</p>
            <div class="token-input"><input id="inputToken" maxlength="8" placeholder="${wajahOn ? 'TOKEN BELUM AKTIF' : 'KODE TOKEN'}" style="text-transform:uppercase" ${wajahOn || r ? 'disabled' : ''}>
                <button class="btn btn-kecil" ${wajahOn || r ? 'disabled' : ''} onclick="absenToken($('#inputToken').value)">Kirim</button></div>
            ${wajahOn ? '<small class="hint">Token hanya bisa dipakai saat Super Admin menonaktifkan absensi wajah.</small>' : ''}
            <div class="opsi-absen">
                <button class="btn btn-kecil btn-kuning" onclick="absenSakitIzin('sakit')"><i class="fa fa-medkit"></i> Sakit</button>
                <button class="btn btn-kecil btn-biru" onclick="absenSakitIzin('izin')"><i class="fa fa-file-text-o"></i> Izin</button>
            </div>
            <p class="hint-teks" style="margin-top:.8rem">Sakit/Izin wajib alasan. Absensi hanya sekali per hari.</p>
        </div></div>`;
    }
    h += '<div id="panel-pantau"></div>';
    if (a.jenis !== 'admin') h += '<h2 style="margin-top:2rem"><i class="fa fa-history"></i> Riwayat Saya</h2><div id="riwayat-absen"></div>';
    area.innerHTML = h;
    renderPantau();
    tampilkanRiwayatAbsen();
}

/* =====================================================
   DASHBOARD
   ===================================================== */
function grafik7(set) {
    const bars = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const t = d.toLocaleDateString('en-CA');
        const h = riwayatAbsen.filter(x => x.tanggal === t && x.status === 'hadir' && set.has(x.pengguna)).length;
        const p = set.size ? Math.round(h / set.size * 100) : 0;
        bars.push(`<div class="bar"><span class="bar-nilai">${p}%</span><div class="bar-batang"><i style="height:${p}%"></i></div><small>${d.toLocaleDateString('id-ID', { weekday: 'short' })}</small></div>`);
    }
    return `<div class="grafik">${bars.join('')}</div>`;
}
function halamanDashboard() {
    if (!jagaHalaman()) return;
    const a = akunAktif, bulan = hariIni().slice(0, 7), r = absenHariIni(a.username), set = new Set();
    const ik = (i, n, l) => `<div class="stat"><i class="fa ${i}"></i><b>${n}</b><small>${l}</small></div>`;
    let kartu = [], judul = 'Kehadiran Saya — 7 Hari Terakhir', aksi = [];

    if (a.jenis === 'admin') {
        const aktif = akunList.filter(x => x.status === 'aktif' && x.jenis !== 'admin'); aktif.forEach(x => set.add(x.username));
        const hari = riwayatAbsen.filter(d => d.tanggal === hariIni());
        kartu = [ik('fa-users', aktif.length, 'Akun aktif'), ik('fa-user-plus', akunList.filter(x => x.status === 'menunggu').length, 'Menunggu persetujuan'),
            ik('fa-check-circle', hari.filter(d => d.status === 'hadir').length, 'Hadir hari ini'), ik('fa-exclamation-circle', hari.filter(d => d.terlambat).length, 'Terlambat hari ini'),
            ik('fa-tasks', ambil('tugas').filter(t => t.status !== 'selesai').length, 'Tugas belum selesai')];
        judul = 'Kehadiran Seluruh Warga Sekolah — 7 Hari';
        aksi = [['pages/admin.html', 'fa-cogs', 'Panel Admin'], ['pages/absensi.html', 'fa-video-camera', 'Absensi'], ['pages/laporan.html', 'fa-bar-chart', 'Laporan']];
    } else {
        const c = rekapBulan(a.username, bulan), tot = c.hadir + c.sakit + c.izin + c.alpa + c['tanpa keterangan'];
        kartu = [ik('fa-clock-o', r ? esc(r.status.toUpperCase()) : 'BELUM', 'Status hari ini'), ik('fa-check', c.hadir, 'Hadir bulan ini'),
            ik('fa-hourglass-half', c.terlambat, 'Terlambat bulan ini'), ik('fa-pie-chart', tot ? Math.round(c.hadir / tot * 100) + '%' : '-', 'Persentase hadir')];
        aksi = [['pages/absensi.html', 'fa-calendar-check-o', 'Absensi'], ['pages/jadwal.html', 'fa-clock-o', 'Jadwal']];
        if (a.jenis === 'guru') {
            const kls = guruKelas(a), murid = akunList.filter(x => x.status === 'aktif' && x.jenis === 'murid' && kls.includes(x.bidang));
            murid.forEach(m => set.add(m.username));
            const sdh = murid.filter(m => absenHariIni(m.username));
            kartu.push(ik('fa-graduation-cap', murid.length, 'Murid dipantau'), ik('fa-check-circle', sdh.filter(m => absenHariIni(m.username).status === 'hadir').length, 'Murid hadir hari ini'),
                ik('fa-user-times', murid.length - sdh.length, 'Murid belum absen'));
            judul = 'Kehadiran Murid Kelas Saya — 7 Hari';
            aksi.push(['pages/izin.html', 'fa-file-text-o', 'Izin Murid'], ['pages/laporan.html', 'fa-bar-chart', 'Laporan']);
        } else {
            set.add(a.username);
            if (a.jenis === 'staff') { kartu.push(ik('fa-tasks', ambil('tugas').filter(t => t.untuk === a.username && t.status !== 'selesai').length, 'Tugas belum selesai')); aksi.push(['pages/tugas.html', 'fa-tasks', 'Tugas Saya']); }
            if (a.jenis === 'murid') aksi.push(['pages/izin.html', 'fa-file-text-o', 'Ajukan Izin'], ['pages/prestasi.html', 'fa-trophy', 'Prestasi Saya'], ['pages/ekskul.html', 'fa-futbol-o', 'Ekskul']);
        }
    }

    const peng = ambil('pengumuman').filter(p => p.untuk === 'semua' || p.untuk === a.jenis || a.jenis === 'admin')
        .sort((x, y) => String(y.tanggal).localeCompare(String(x.tanggal))).slice(0, 5);
    const kotakPeng = `<div class="info-box slide-up"><h3><i class="fa fa-bullhorn"></i> Papan Pengumuman</h3>
        ${peng.map(p => `<div class="pengumuman-item"><b>${esc(p.judul)}</b><br><small class="hint">${esc(p.tanggal)}${a.jenis === 'admin' ? ' • untuk: ' + esc(p.untuk) : ''}</small>
            <p style="white-space:pre-line;margin-top:.2rem">${esc(p.isi)}</p></div>`).join('') || '<p class="hint-teks">Belum ada pengumuman.</p>'}</div>`;

    let kotakJadwal = '';
    if (a.jenis === 'murid' || a.jenis === 'guru') {
        const hr = NAMA_HARI[new Date().getDay()];
        const jd = ambil('jadwal').filter(j => j.hari === hr && (a.jenis === 'murid' ? j.kelas === a.bidang : j.guru === a.nama))
            .sort((x, y) => String(x.jam).localeCompare(String(y.jam)));
        kotakJadwal = `<div class="info-box slide-up"><h3><i class="fa fa-clock-o"></i> Jadwal Hari Ini (${hr})</h3>
            ${jd.length ? `<div class="tabel-scroll"><table><tr><th>Jam</th><th>Mapel</th><th>${a.jenis === 'murid' ? 'Guru' : 'Kelas'}</th></tr>
            ${jd.map(j => `<tr><td>${esc(j.jam)}</td><td>${esc(j.mapel)}</td><td>${esc(a.jenis === 'murid' ? (j.guru || '-') : j.kelas)}</td></tr>`).join('')}</table></div>`
            : '<p class="hint-teks">Tidak ada jadwal untuk hari ini.</p>'}</div>`;
    }

    const jam = new Date().getHours(), sapa = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 18 ? 'Selamat sore' : 'Selamat malam';
    $('#dashboard-app').innerHTML = `
        <div class="dash-sapa slide-up"><div><small>${tanggalPanjang()}</small><h2 style="border:none;margin:.2rem 0;padding:0">${sapa}, ${esc(a.nama.split(' ')[0])}</h2>
            <span class="badge ${a.jenis === 'admin' ? 'admin' : 'role'}">${esc(rolLabel(a))}</span></div>
            <div>${aksi.map(x => `<a class="btn btn-kecil" href="${BASE + x[0]}"><i class="fa ${x[1]}"></i> ${x[2]}</a>`).join('')}</div></div>
        <div class="stat-grid slide-up">${kartu.join('')}</div>
        <div class="grid-2">
            <div class="info-box slide-up"><h3><i class="fa fa-bar-chart"></i> ${judul}</h3>${grafik7(set)}<small class="hint">Persentase yang berstatus hadir per hari.</small></div>
            ${kotakPeng}
        </div>
        <div class="grid-2">
            ${kotakJadwal}
            <div class="info-box slide-up"><h3><i class="fa fa-calendar"></i> Agenda Terdekat</h3>
                ${ambil('agenda').slice(0, 4).map(x => `<div class="event-item"><span class="tanggal">${esc(x.tanggal)}</span><span>${esc(x.judul)}</span></div>`).join('') || '<p>Belum ada agenda.</p>'}</div>
        </div>`;
}

/* =====================================================
   BERANDA, PRESTASI, TUGAS STAFF
   ===================================================== */
function tampilkanBeranda() {
    const bg = $('#berita-grid');
    if (bg) {
        const arr = ambil('berita').slice().reverse().slice(0, 3);
        bg.innerHTML = arr.map(b => `<div class="berita-card slide-up"><span class="lencana">📅 ${esc(b.tanggal)}</span><h3>${esc(b.judul)}</h3><p>${esc(b.isi)}</p></div>`).join('') || '<p>Belum ada berita.</p>';
    }
    const ag = $('#agenda-list');
    if (ag) ag.innerHTML = ambil('agenda').map(x => `<div class="event-item"><span class="tanggal">${esc(x.tanggal)}</span><span class="judul">${esc(x.judul)}</span></div>`).join('') || '<p>Belum ada agenda.</p>';
}
function tampilkanPrestasi() {
    const dataPrestasi = ambil('prestasi');
    const wadahUmum = $('#prestasi-umum'), wadahPribadi = $('#prestasi-pribadi');
    if (wadahUmum) wadahUmum.innerHTML = dataPrestasi.filter(p => p.pemilik === 'umum').map(p => `
        <div class="prestasi-card zoom-in"><h3><i class="fa fa-trophy" style="color:#FBC02D"></i> ${esc(p.judul)}</h3><p>${esc(p.deskripsi)}</p></div>`).join('') || '<p>Belum ada data.</p>';
    if (wadahPribadi && akunAktif && akunAktif.jenis === 'murid') {
        const saya = dataPrestasi.filter(p => p.pemilik === akunAktif.username);
        wadahPribadi.innerHTML = saya.length === 0 ? '<p>Belum ada prestasi yang tercatat atas nama Anda.</p>' : saya.map(p => `
            <div class="prestasi-card zoom-in"><h3><i class="fa fa-star" style="color:#F57F17"></i> ${esc(p.judul)}</h3><p>${esc(p.deskripsi)}</p></div>`).join('');
    }
}
function halamanTugas() {
    if (!jagaHalaman(['staff'])) return;
    const w = $('#tugas-app');
    const mine = ambil('tugas').filter(t => t.untuk === akunAktif.username);
    const kol = [['belum', 'Belum Dikerjakan', 'fa-circle-o'], ['proses', 'Sedang Dikerjakan', 'fa-spinner'], ['selesai', 'Selesai', 'fa-check-circle']];
    const kartu = t => {
        const telat = t.deadline && t.deadline < hariIni() && t.status !== 'selesai';
        const tombol = t.status === 'belum' ? `<button class="btn btn-kecil btn-biru" data-a="proses" data-id="${t.id}">Mulai</button>`
            : t.status === 'proses' ? `<button class="btn btn-kecil" data-a="selesai" data-id="${t.id}">Selesai</button>`
            : `<button class="btn btn-kecil btn-abu" data-a="belum" data-id="${t.id}">Buka kembali</button>`;
        return `<div class="tugas-kartu ${esc(t.prioritas)}"><strong>${esc(t.judul)}</strong><p>${esc(t.deskripsi)}</p>
            <small class="hint">Prioritas: ${esc(t.prioritas)} • Diberi oleh ${esc(t.oleh)}</small><br>
            <small class="${telat ? 'telat' : 'hint'}">Tenggat: ${esc(t.deadline || '-')}${telat ? ' (terlambat!)' : ''}</small>
            ${t.catatan ? `<p><em>Catatan: ${esc(t.catatan)}</em></p>` : ''}
            <div>${tombol}<button class="btn btn-kecil btn-kuning" data-a="catatan" data-id="${t.id}">Catatan</button></div></div>`;
    };
    w.innerHTML = `<div class="tugas-papan">${kol.map(([s, jd, ik]) => {
        const l = mine.filter(t => t.status === s);
        return `<div class="tugas-kolom"><h3><i class="fa ${ik}"></i> ${jd} <span class="lencana">${l.length}</span></h3>${l.map(kartu).join('') || '<p class="hint-teks">Kosong</p>'}</div>`;
    }).join('')}</div>${mine.length ? '' : '<p class="hint-teks" style="margin-top:1rem">Belum ada tugas dari Super Admin.</p>'}`;
    w.onclick = async e => {
        const b = e.target.closest('button[data-a]'); if (!b) return;
        const data = ambil('tugas'), t = data.find(x => x.id === Number(b.dataset.id)); if (!t) return;
        if (b.dataset.a === 'catatan') { const c = await tanya('Catatan tugas', 'Tulis catatan / progres'); if (c === null) return; t.catatan = c.trim(); }
        else { t.status = b.dataset.a; t.selesaiPada = t.status === 'selesai' ? Date.now() : null; }
        taruh('tugas', data); toast('Tersimpan', 'sukses'); halamanTugas();
    };
}

/* =====================================================
   JALANKAN
   ===================================================== */
addEventListener('storage', e => {
    if (e.key && !e.key.startsWith('data') && e.key !== 'akunSedangAktif') return;
    segarkan();
    const f = document.activeElement;
    if ($('#area-absensi') && akunAktif && !(f && f.id === 'inputToken')) halamanAbsensi();
});

setInterval(() => {
    $$('[data-exp]').forEach(el => {
        const s = Math.ceil((Number(el.dataset.exp) - Date.now()) / 60000);
        if (s <= 0) { if ($('#panel-pantau') && akunAktif) renderPantau(); }
        else el.textContent = 'sisa ' + s + ' menit';
    });
}, 15000);

updateAksesMenu();
tampilkanBeranda();
tampilkanPrestasi();
if ($('#area-absensi')) halamanAbsensi();
if ($('#tugas-app')) halamanTugas();
if ($('#dashboard-app')) halamanDashboard();
efekUI();

/* ---------- Memuat modul pendukung secara berurutan + diagnosa ---------- */
const STATUS_MODUL = {};
function muatModul(f) {
    return new Promise(res => {
        const s = document.createElement('script');
        s.src = BASE + f;
        s.onload = () => { STATUS_MODUL[f] = 'OK'; res(); };
        s.onerror = () => {
            STATUS_MODUL[f] = 'GAGAL dimuat';
            laporError('Berkas "' + f + '" tidak ditemukan. Pastikan berada di folder utama, sejajar dengan script.js (alamat dicari: ' + s.src + ')');
            res();
        };
        document.body.appendChild(s);
    });
}
function tampilDiagnosa() {
    const baris = ['Alamat situs  : ' + location.origin, 'Halaman       : ' + location.pathname, 'BASE          : "' + BASE + '"', ''];
    Object.entries(STATUS_MODUL).forEach(([k, v]) => baris.push('Modul ' + k.padEnd(10) + ': ' + v));
    baris.push('Modul fitur3.js : ' + (MENU.some(m => m.id === 'kalender') ? 'OK' : 'BELUM/GAGAL dimuat'));
    baris.push('', 'Data tersimpan di browser dengan alamat ini:');
    ['berita', 'agenda', 'prestasi', 'galeri', 'pengumuman', 'jadwal', 'ekskul'].forEach(k => baris.push('  ' + k.padEnd(11) + ': ' + ambil(k).length));
    baris.push('  akun       : ' + akunList.length, '  absensi    : ' + riwayatAbsen.length, '',
        'Catatan: data hanya terbaca bila alamat di atas SAMA dengan alamat', 'tempat admin mengisi data (127.0.0.1 dan localhost dianggap berbeda).');
    const b = document.createElement('div');
    b.style.cssText = 'position:fixed;top:70px;right:10px;z-index:9998;max-width:min(94vw,520px);background:#10201A;color:#d9f2e6;border:1px solid #C5A15A;border-radius:12px;padding:.8rem 1rem;font:12px/1.5 monospace;white-space:pre-wrap;box-shadow:0 10px 40px rgba(0,0,0,.5)';
    b.textContent = '🩺 DIAGNOSA\n' + baris.join('\n');
    const x = document.createElement('button'); x.textContent = '×';
    x.style.cssText = 'position:absolute;top:2px;right:8px;background:none;border:none;color:#fff;font-size:20px;cursor:pointer';
    x.onclick = () => b.remove(); b.appendChild(x);
    document.body.appendChild(b);
}
(async () => {
    for (const f of ['fitur.js', 'fitur2.js']) await muatModul(f);
    if (/[?&]diag\b/.test(location.search)) setTimeout(tampilDiagnosa, 800);
})();

/* === Supabase: muat sistem akun online (jangan dihapus) === */
(function () { const s = document.createElement("script"); s.src = BASE + "auth-supabase.js?v=20261209"; document.body.appendChild(s); })();
