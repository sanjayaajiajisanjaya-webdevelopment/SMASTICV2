/* =====================================================
   AUTH-SUPABASE — Tahap 1: login, role & persetujuan akun
   Dimuat otomatis dari akhir script.js (lihat panduan).
   Mengganti: daftarAkun, loginAkun, logoutAkun, hapusAkunSaya, ubahPasswordSaya
   dan menyinkronkan perubahan akun (oleh admin/guru/diri sendiri) ke Supabase.
   ===================================================== */
(function () {
    'use strict';
    const SUPABASE_URL = 'https://tcfknpjovwrrfrmonqqb.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_1cO5mRJpVKZ1XB6w_HKVJg_kbZ9OXmb';
    const DOMAIN = '@gmail.com';             // username → email internal (budi01@gmail.com). Tidak ada email yang dikirim. JANGAN diganti setelah ada akun.
    const KS = 'sbSesi', KSNAP = 'sbSnap';
    const BATAS_MENIT = 15;                  // harus sama dengan interval di supabase-satu-perangkat.sql
    let dalam = false;                       // true = tulisan dari kode ini sendiri (tidak disinkronkan balik)

    const baca = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
    const tulis = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    const emailDari = u => String(u).trim().toLowerCase().replace(/[^a-z0-9.-]/g, c => '_' + c.charCodeAt(0).toString(16)) + DOMAIN;

    async function http(path, o) {
        o = o || {};
        const h = Object.assign({ apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, o.token ? { Authorization: 'Bearer ' + o.token } : {}, o.headers || {});
        const r = await fetch(SUPABASE_URL + path, { method: o.method || 'GET', keepalive: !!o.keepalive, headers: h, body: o.body === undefined ? undefined : JSON.stringify(o.body) });
        const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { d = t; }
        if (!r.ok) {
            const e = new Error((d && (d.msg || d.message || d.error_description || d.error)) || String(r.status));
            e.status = r.status; e.kode = d && (d.error_code || d.code); throw e;
        }
        return d;
    }

    /* ---------- sesi ---------- */
    function simpanSesi(d) {
        const lama = baca(KS) || {};
        tulis(KS, { at: d.access_token, rt: d.refresh_token, exp: Date.now() + (d.expires_in - 30) * 1000, uid: (d.user && d.user.id) || lama.uid });
    }
    async function token() {
        const s = baca(KS); if (!s) return null;
        if (Date.now() < s.exp) return s.at;
        try { const d = await http('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.rt } }); simpanSesi(d); return d.access_token; }
        catch (e) { if (e.status === 400 || e.status === 401 || e.status === 403) localStorage.removeItem(KS); return null; }
    }
    function bersihkan() {
        ['sbSesi', KSNAP, 'akunSedangAktif', 'dataAkunSMA'].forEach(k => localStorage.removeItem(k));
    }

    /* ---------- 1 akun = 1 perangkat ---------- */
    const perangkatId = () => {
        let v = localStorage.getItem('perangkatId');
        if (!v) { v = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'p' + Date.now() + Math.random().toString(36).slice(2); localStorage.setItem('perangkatId', v); }
        return v;
    };
    const tunggu = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
    async function keluarServer() {                 // scope=local: hanya mengakhiri sesi INI, tidak menyentuh perangkat lain
        const t = await token(); if (!t) return;
        try { await tunggu(http('/auth/v1/logout?scope=local', { method: 'POST', token: t, keepalive: true }), 2000); } catch (e) {}
    }
    async function pingSesi() {                     // true = sah, false = digantikan perangkat lain, null = tidak bisa dipastikan
        try { const t = await token(); if (!t) return null; return (await http('/rest/v1/rpc/ping_sesi', { method: 'POST', token: t, body: { p_perangkat: perangkatId() } })) === true; }
        catch (e) { return null; }
    }
    function paksaKeluar() {
        bersihkan(); toast('🔒 Akun ini sedang dipakai di perangkat lain. Anda otomatis keluar.', 'peringatan');
        setTimeout(() => { location.href = BASE + 'pages/akun.html'; }, 1800);
    }

    /* ---------- profil Supabase <-> format lama script.js ---------- */
    const PETA = { nama: 'nama', gender: 'gender', jenis: 'jenis', bidang: 'bidang', tglLahir: 'tgl_lahir', nisn: 'nisn',
        status: 'status', waliKelas: 'wali_kelas', kelasAmpu: 'kelas_ampu', wajah: 'wajah', wajibGanti: 'wajib_ganti' };
    const keLama = p => ({ username: p.username, nama: p.nama, gender: p.gender || 'L', jenis: p.jenis, bidang: p.bidang || '',
        tglLahir: p.tgl_lahir || '', nisn: p.nisn || '', status: p.status, waliKelas: p.wali_kelas || '', kelasAmpu: p.kelas_ampu || [],
        wajah: p.wajah || null, wajibGanti: !!p.wajib_ganti, password: '', dibuat: new Date(p.dibuat).getTime() });

    async function ambilProfil() {
        const t = await token(); if (!t) return null;
        return http('/rest/v1/profil?select=*&order=nama.asc', { token: t });
    }
    function terapkan(rows, saya) {
        const daftar = rows.map(keLama);
        dalam = true; try { localStorage.setItem('dataAkunSMA', JSON.stringify(daftar)); } finally { dalam = false; }
        tulis(KSNAP, daftar);
        localStorage.setItem('akunSedangAktif', saya.username);
    }
    async function patch(username, kolom) {
        const t = await token(); if (!t) throw new Error('belum login');
        const r = await http('/rest/v1/profil?username=eq.' + encodeURIComponent(username), { method: 'PATCH', token: t, body: kolom, headers: { Prefer: 'return=representation' } });
        if (!r || !r.length) throw new Error('ditolak server');
        return r;
    }
    async function rpc(fn, body) { return http('/rest/v1/rpc/' + fn, { method: 'POST', token: await token(), body: body || {} }); }

    /* ---------- sinkron cache dengan server (tiap halaman dibuka & tiap 60 dtk) ---------- */
    async function segarCache(bolehReload) {
        const s = baca(KS), aktifLokal = localStorage.getItem('akunSedangAktif');
        if (!s) { if (aktifLokal) { bersihkan(); if (bolehReload) location.reload(); } return; }   // tidak ada sesi sah → keluarkan
        if ((await pingSesi()) === false) { paksaKeluar(); return; }                                // digantikan perangkat lain
        let rows; try { rows = await ambilProfil(); } catch (e) { return; }                          // offline → biarkan
        if (!rows) { bersihkan(); if (bolehReload && aktifLokal) location.reload(); return; }
        const saya = rows.find(r => r.id === s.uid);
        if (!saya || saya.status !== 'aktif') { bersihkan(); if (bolehReload) location.reload(); return; }
        const sebelum = (baca('dataAkunSMA') || []).find(a => a.username === saya.username), baru = keLama(saya);
        const beda = aktifLokal !== saya.username || !sebelum || ['jenis', 'status', 'bidang', 'waliKelas'].some(k => sebelum[k] !== baru[k]) ||
            JSON.stringify(sebelum.kelasAmpu || []) !== JSON.stringify(baru.kelasAmpu);
        terapkan(rows, saya);
        if (beda && bolehReload) {                       // maksimal 1x reload per 15 detik (anti-loop)
            let t = 0; try { t = +sessionStorage.getItem('sbReload') || 0; } catch (e) {}
            if (Date.now() - t > 15000) { try { sessionStorage.setItem('sbReload', Date.now()); } catch (e) {} location.reload(); }
        }
    }

    /* ---------- fungsi akun pengganti ---------- */
    window.daftarAkun = async function (d) {
        d.nama = (d.nama || '').trim(); d.username = (d.username || '').trim();
        if (!d.nama || !d.username || !d.password) { toast('⚠️ Nama, username, dan password tidak boleh kosong', 'peringatan'); return false; }
        if (!['murid', 'guru', 'staff'].includes(d.jenis)) { toast('❌ Jenis akun tidak valid', 'galat'); return false; }
        if (!['L', 'P'].includes(d.gender)) { toast('❌ Pilih jenis kelamin', 'galat'); return false; }
        if (String(d.password).length < 6) { toast('⚠️ Password minimal 6 karakter', 'peringatan'); return false; }
        try {
            await http('/auth/v1/signup', { method: 'POST', body: { email: emailDari(d.username), password: d.password,
                data: { username: d.username, nama: d.nama, jenis: d.jenis, gender: d.gender, bidang: d.bidang || '', tgl_lahir: d.tglLahir || '', nisn: (d.nisn || '').trim() } } });
        } catch (e) {
            const m = String(e.message).toLowerCase();
            if (e.kode === 'user_already_exists' || m.includes('already')) toast('❌ Username "' + d.username + '" sudah dipakai!', 'galat');
            else if (e.kode === 'signup_disabled' || m.includes('signups not allowed')) toast('❌ Pendaftaran dimatikan di Supabase (aktifkan "Allow new users to sign up").', 'galat');
            else if (e.kode === 'email_address_invalid') toast('❌ Supabase menolak format email internal. Hubungi pengembang.', 'galat');
            else if (e.status === undefined) toast('❌ Tidak bisa terhubung ke server. Periksa internet.', 'galat');
            else if (m.includes('rate') || e.status === 429) toast('⏳ Terlalu banyak percobaan. Coba lagi beberapa menit lagi.', 'peringatan');
            else toast('❌ Gagal membuat akun: ' + e.message, 'galat');
            return false;
        }
        toast('✅ Akun dibuat untuk ' + d.nama + '. Tunggu persetujuan Super Admin sebelum login.', 'sukses');
        if (baca(KS)) segarCache(false);
        return true;
    };

    window.loginAkun = async function (user, pass) {
        let d;
        try { d = await http('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: emailDari(user), password: pass } }); }
        catch (e) {
            const k = e.kode || '';
            toast(k === 'email_not_confirmed' ? '❌ Akun belum dikonfirmasi di Supabase. Jalankan supabase-buat-admin.sql (langkah 0), atau Authentication → Users → Confirm user.'
                : (e.status === 400 || k === 'invalid_credentials') ? '❌ Username atau kata sandi salah. Akun lama di browser tidak berlaku lagi; pakai akun yang ada di Supabase.'
                : e.status === 429 ? '⏳ Terlalu banyak percobaan. Tunggu beberapa menit.'
                : '❌ Tidak bisa terhubung ke server (' + (e.status || 'jaringan') + ')', 'galat');
            return false;
        }
        simpanSesi(d);
        let rows; try { rows = await ambilProfil(); } catch (e) { bersihkan(); toast('❌ Gagal memuat profil akun', 'galat'); return false; }
        let saya = rows && rows.find(r => r.id === d.user.id);
        if (!saya) {                                        // akun ada di Authentication tapi profil belum terbentuk → lengkapi otomatis
            try { await rpc('lengkapi_profil'); rows = await ambilProfil(); saya = rows && rows.find(r => r.id === d.user.id); } catch (e) {}
        }
        if (!saya) { bersihkan(); toast('❌ Profil akun tidak ditemukan. Jalankan supabase-akun.sql lalu supabase-buat-admin.sql', 'galat'); return false; }
        if (saya.status === 'menunggu') { bersihkan(); toast('⏳ Akun Anda masih menunggu persetujuan Super Admin', 'peringatan'); return false; }
        if (saya.status !== 'aktif') { bersihkan(); toast('🚫 Akun Anda dinonaktifkan. Hubungi Super Admin', 'galat'); return false; }
        let klaim = null;
        try { klaim = await http('/rest/v1/rpc/klaim_sesi', { method: 'POST', token: await token(), body: { p_perangkat: perangkatId() } }); }
        catch (e) { if (e.status !== 404) { await keluarServer(); bersihkan(); toast('❌ Gagal memeriksa sesi perangkat. Coba lagi.', 'galat'); return false; } }   // 404 = SQL satu-perangkat belum dijalankan
        if (klaim === 'dipakai') {
            await keluarServer(); bersihkan();
            toast('🚫 Akun ini sedang dipakai di perangkat lain. Logout dulu di perangkat itu (atau tunggu ' + BATAS_MENIT + ' menit tanpa aktivitas).', 'galat');
            return false;
        }
        terapkan(rows, saya);
        toast('✅ Selamat datang, ' + saya.nama + '!', 'sukses');
        setTimeout(() => location.reload(), 700);
        return true;
    };

    window.logoutAkun = async function (diam) {
        const t = await token();
        if (t) await tunggu(Promise.allSettled([
            http('/rest/v1/rpc/lepas_sesi', { method: 'POST', token: t, body: { p_perangkat: perangkatId() }, keepalive: true }),
            http('/auth/v1/logout?scope=local', { method: 'POST', token: t, keepalive: true })]), 2500);
        bersihkan();
        if (!diam) toast('🔓 Berhasil keluar', 'sukses');
        setTimeout(() => { location.href = BASE + 'index.html'; }, 600);
    };

    window.hapusAkunSaya = async function () {
        if (!akunAktif) return;
        if (akunAktif.jenis === 'admin') { toast('Akun Super Admin tidak bisa dihapus sendiri', 'galat'); return; }
        if (!(await konfirmasi('PERINGATAN: akun akan dihapus selamanya.\nYakin melanjutkan?', 'Hapus Akun'))) return;
        try { await rpc('hapus_akun_saya'); } catch (e) { toast('❌ Gagal menghapus akun: ' + e.message, 'galat'); return; }
        toast('🗑️ Akun dihapus', 'sukses'); logoutAkun(true);
    };

    window.ubahPasswordSaya = async function () {
        const v = await formModal('Ubah Password', [
            { k: 'lama', label: 'Password lama', tipe: 'password' },
            { k: 'baru', label: 'Password baru (min. 6 karakter)', tipe: 'password' },
            { k: 'ulang', label: 'Ulangi password baru', tipe: 'password' }]);
        if (!v) return;
        if (v.baru !== v.ulang) { toast('❌ Ulangi password tidak sama', 'galat'); return; }
        if (String(v.baru).length < 6) { toast('⚠️ Password minimal 6 karakter', 'peringatan'); return; }
        try { await http('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: emailDari(akunAktif.username), password: v.lama } }); }
        catch (e) { toast('❌ Password lama salah', 'galat'); return; }
        try {
            await http('/auth/v1/user', { method: 'PUT', token: await token(), body: { password: v.baru } });
            await patch(akunAktif.username, { wajib_ganti: false });
        } catch (e) { toast('❌ Gagal mengubah password: ' + e.message, 'galat'); return; }
        await segarCache(false);
        toast('✅ Password diperbarui', 'sukses');
        if (typeof renderInfoAkun === 'function') renderInfoAkun();
    };

    // jika modul lain (fitur.js, fitur2.js) menimpa fungsi akun setelah ini dimuat, pasang kembali versi online
    const FUNGSI = { daftarAkun: window.daftarAkun, loginAkun: window.loginAkun, logoutAkun: window.logoutAkun, hapusAkunSaya: window.hapusAkunSaya, ubahPasswordSaya: window.ubahPasswordSaya };
    const pasangUlang = () => Object.keys(FUNGSI).forEach(k => { if (window[k] !== FUNGSI[k]) window[k] = FUNGSI[k]; });
    window.addEventListener('load', () => setTimeout(pasangUlang, 1200)); setTimeout(pasangUlang, 2500);

    /* ---------- hook: perubahan akun oleh halaman lain (admin.js, wajah.js, dll) ikut ke server ----------
       Dipasang di level localStorage, jadi berlaku walau kode lain tidak memakai simpan(). */
    const setAsli = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
        const r = setAsli.apply(this, arguments);
        if (k === 'dataAkunSMA' && !dalam && this === localStorage) { try { sinkronAkun(JSON.parse(v)); } catch (e) {} }
        return r;
    };
    // tangkap password asli saat admin mereset password akun lain (hash tidak bisa dibalik)
    const passBaru = {}, hashAsli = window.hashPassword;
    if (typeof hashAsli === 'function') window.hashPassword = function (pass, user) { passBaru[user] = pass; return hashAsli.apply(this, arguments); };

    async function buatAkunAdmin(a, pass) {
        if (String(pass).length < 6) throw new Error('password kurang dari 6 karakter');
        await http('/auth/v1/signup', { method: 'POST', body: { email: emailDari(a.username), password: pass,
            data: { username: a.username, nama: a.nama, jenis: a.jenis, gender: a.gender || 'L', bidang: a.bidang || '', tgl_lahir: a.tglLahir || '', nisn: a.nisn || '' } } });
        await patch(a.username, { status: 'aktif', wali_kelas: a.waliKelas || '', kelas_ampu: a.kelasAmpu || [], wajib_ganti: false });
    }

    function sinkronAkun(list) {
        const snap = baca(KSNAP); if (!Array.isArray(list) || !Array.isArray(snap) || !baca(KS)) return;
        const saya = snap.find(a => a.username === localStorage.getItem('akunSedangAktif')), admin = !!saya && saya.jenis === 'admin';
        const lamaPeta = {}; snap.forEach(a => { lamaPeta[a.username] = a; });
        const kerja = [];
        list.forEach(a => {
            const lama = lamaPeta[a.username];
            if (!lama) {                                                   // akun BARU yang dibuat admin dari Panel Admin
                if (admin && passBaru[a.username]) { const p = passBaru[a.username]; delete passBaru[a.username]; kerja.push(buatAkunAdmin(a, p)); }
                return;
            }
            const ubah = {};
            Object.keys(PETA).forEach(k => { if (a[k] !== undefined && JSON.stringify(a[k]) !== JSON.stringify(lama[k])) ubah[PETA[k]] = a[k]; });
            if (Object.keys(ubah).length) kerja.push(patch(a.username, ubah));
            if (admin && a.password && passBaru[a.username]) { kerja.push(rpc('admin_reset_password', { p_username: a.username, p_password: passBaru[a.username] })); delete passBaru[a.username]; }
        });
        if (admin) {
            const hilang = snap.filter(l => l.jenis !== 'admin' && !list.some(a => a.username === l.username));
            if (hilang.length === 1) kerja.push(rpc('hapus_akun', { p_username: hilang[0].username }));
            else if (hilang.length > 1) { toast('⚠️ Penghapusan banyak akun sekaligus diabaikan demi keamanan', 'peringatan'); kerja.push(Promise.resolve()); }
        }
        if (!kerja.length) return;
        Promise.allSettled(kerja).then(h => {
            if (h.some(x => x.status === 'rejected')) toast('⚠️ Sebagian perubahan ditolak server (tidak punya izin, username sudah ada, atau password < 6 karakter)', 'peringatan');
            return segarCache(false);
        });
    }

    /* ---------- ikon mata: tampilkan/sembunyikan password di SEMUA kolom password (halaman Akun, modal, dll) ---------- */
    (function mataPassword() {
        const st = document.createElement('style');
        st.textContent = '.pw-bungkus{position:relative;display:block}.pw-bungkus>input{padding-right:2.9rem}' +
            '.pw-mata{position:absolute;right:.4rem;top:50%;transform:translateY(-50%);width:2.2rem;height:2.2rem;border:0;border-radius:50%;' +
            'background:transparent;color:inherit;opacity:.6;cursor:pointer;font-size:1.05rem;line-height:1;padding:0}' +
            '.pw-mata:hover{opacity:1}.pw-mata:focus-visible{outline:2px solid var(--emas,#C5A15A)}';
        document.head.appendChild(st);
        function pasang(inp) {
            if (inp.dataset.mata) return; inp.dataset.mata = '1';
            const w = document.createElement('span'); w.className = 'pw-bungkus';
            inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
            const b = document.createElement('button'); b.type = 'button'; b.className = 'pw-mata';
            b.setAttribute('aria-label', 'Tampilkan password'); b.innerHTML = '<i class="fa fa-eye"></i>';
            b.onclick = () => {
                const lihat = inp.type === 'password'; inp.type = lihat ? 'text' : 'password';
                b.innerHTML = '<i class="fa ' + (lihat ? 'fa-eye-slash' : 'fa-eye') + '"></i>';
                b.setAttribute('aria-label', lihat ? 'Sembunyikan password' : 'Tampilkan password'); inp.focus();
            };
            w.appendChild(b);
        }
        const pindai = () => document.querySelectorAll('input[type=password]').forEach(pasang);
        pindai(); new MutationObserver(pindai).observe(document.body, { childList: true, subtree: true });
    })();

    /* ---------- mulai ---------- */
    segarCache(true);
    setInterval(() => { if (!document.hidden) segarCache(true); }, 60000);
    async function lepasSesi(username) {
        try { await rpc('lepas_sesi_admin', { p_username: username }); toast('✅ Sesi ' + username + ' dilepas. Akun itu bisa login di perangkat lain.', 'sukses'); }
        catch (e) { toast('❌ Gagal melepas sesi: ' + e.message, 'galat'); }
    }
    const detak = async () => { if (document.hidden || !baca(KS)) return; if ((await pingSesi()) === false) paksaKeluar(); };
    setInterval(detak, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) detak(); });
    window.sbAkun = { segarCache, emailDari, lepasSesi };
})();
