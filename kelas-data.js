/* =====================================================
   DATA KELAS — hanya file ini yang perlu Anda ubah.
   Setelah mengubah, simpan lalu kirim ke GitHub (git add, commit, push).
   Tanda  //  di awal baris berarti baris itu diabaikan.
   ===================================================== */
const KELAS = {

    /* ---------- Identitas kelas ---------- */
    nama: "XII AL-BIRUNI",
    slogan: "Belajar bersama, tumbuh bersama.",
    tahunAjaran: "2026/2027",
    sekolah: "SMA Sains Tahfizh Islamic Center Siak",

    /* ---------- Informasi kelas (boleh tambah, ubah, atau hapus kotaknya) ----------
       ikon: nama ikon Font Awesome 4, contoh: fa-user, fa-calendar, fa-map-marker, fa-clock-o, fa-bullhorn */
    info: [
        { ikon: "fa-user",       judul: "Wali Kelas",   isi: "Mila sari usman S.si" },
        { ikon: "fa-star",       judul: "Ketua Kelas",  isi: "Yardan putra pratama" },
        { ikon: "fa-users",      judul: "Jumlah Siswa", isi: "34 siswa" },
        { ikon: "fa-map-marker", judul: "Ruang Kelas",  isi: "Tepat di depan kelas AL-JAHIZ dekat tangga sebelah kanan dan bersebelahan dgn LABOR TIK" },
        { ikon: "fa-calendar",   judul: "Jadwal Piket", isi: "Senin: ...\nSelasa: ...\nRabu: ...\nKamis: ...\nJumat: ..." },
        { ikon: "fa-bullhorn",   judul: "Pengumuman Kelas", isi: "Tulis pengumuman terbaru di sini." }
    ],

    /* ---------- Anggota kelas (opsional, boleh dikosongkan: anggota: [] ) ----------
       foto: alamat foto, contoh "item/kelas/anggota/budi.jpg". Kosongkan "" bila tidak ada foto. */
    anggota: [
        // { nama: "Nama Teman", peran: "Ketua Kelas", motto: "Motto singkat", foto: "" },
    ],

    /* ---------- Foto kelas ----------
       file      : letak foto, diawali "item/kelas/"
       judul     : judul singkat
       keterangan: cerita singkat (boleh dikosongkan)
       tanggal   : bebas, misalnya "17 Agustus 2026"
       album     : kelompok foto, misalnya "Kegiatan", "Kebersamaan", "Perpisahan"
       Foto yang paling BAWAH di daftar ini tampil paling ATAS di halaman. */
    foto: [
        // { file: "item/kelas/foto1.jpeg", judul: "Hari pertama kelas XII", keterangan: "Foto bersama di depan kelas", tanggal: "Juli 2026", album: "Kebersamaan" },
        // { file: "item/kelas/foto2.jpeg", judul: "Lomba 17 Agustus", keterangan: "", tanggal: "17 Agustus 2026", album: "Kegiatan" },
    ]
};