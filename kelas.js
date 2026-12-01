/* =====================================================
   kelas.js — menampilkan data dari kelas-data.js
   ===================================================== */
(function () {
    'use strict';
    const app = document.getElementById('kelas-app');
    if (!app) return;
    if (typeof KELAS === 'undefined') {
        app.innerHTML = '<div class="info-box peringatan"><p>Data kelas tidak ditemukan. Pastikan file <b>kelas-data.js</b> ada di folder utama.</p></div>';
        return;
    }

    const e = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const alamat = f => /^(https?:|data:|\/)/.test(f) ? f : BASE + f;
    const semuaFoto = (Array.isArray(KELAS.foto) ? KELAS.foto : []).filter(f => f && f.file).slice().reverse();
    const anggota = Array.isArray(KELAS.anggota) ? KELAS.anggota : [];
    const info = Array.isArray(KELAS.info) ? KELAS.info : [];
    const album = [...new Set(semuaFoto.map(f => f.album).filter(Boolean))];
    let aktif = '', daftar = semuaFoto, idx = 0;

    /* ---------- Gaya ---------- */
    const st = document.createElement('style');
    st.textContent = `
    .kl-hero{text-align:center;padding:2.2rem 1rem;border-radius:22px;color:#fff;margin-bottom:1.6rem;position:relative;overflow:hidden;border-bottom:3px solid var(--emas);
        background:radial-gradient(500px 250px at 90% 0,rgba(197,161,90,.28),transparent 60%),linear-gradient(160deg,#0B3B2D,#06231A)}
    .kl-hero::before{content:"";position:absolute;inset:0;background:var(--pola);background-size:70px;opacity:.7}
    .kl-hero>*{position:relative}
    .kl-hero h1{font-size:clamp(1.8rem,5vw,2.8rem);margin:.4rem 0}
    .kl-hero p{opacity:.88;margin:0}
    .kl-info{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem}
    .kl-info .kartu-i{background:var(--putih-bersih);border:1px solid var(--abu-gelap);border-radius:16px;padding:1.2rem;box-shadow:var(--bayangan)}
    .kl-info .kartu-i i{width:42px;height:42px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;background:var(--abu-lembut);border:1px solid var(--abu-gelap);color:var(--emas-tua);margin-bottom:.5rem}
    .kl-info .kartu-i h3{margin-bottom:.2rem}
    .kl-info .kartu-i p{white-space:pre-line;color:var(--teks-redup);margin:0;font-size:.93rem}
    .kl-anggota{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:1rem}
    .kl-ang{text-align:center;background:var(--putih-bersih);border:1px solid var(--abu-gelap);border-radius:16px;padding:1rem .6rem;box-shadow:var(--bayangan)}
    .kl-ang .av{width:84px;height:84px;margin:0 auto .5rem;border-radius:50%;overflow:hidden;border:2px solid var(--emas);display:flex;align-items:center;justify-content:center;background:var(--navbar);color:var(--emas);font-family:var(--font-judul);font-size:2rem}
    .kl-ang .av img{width:100%;height:100%;object-fit:cover}
    .kl-ang b{display:block;line-height:1.25}.kl-ang small{color:var(--teks-redup)}
    .kl-chips{display:flex;gap:.4rem;flex-wrap:wrap;margin-bottom:1rem}
    .kl-chip{border:1px solid var(--abu-gelap);background:var(--putih-bersih);color:var(--teks-gelap);border-radius:999px;padding:.3rem 1rem;cursor:pointer;font-family:inherit;font-size:.88rem;transition:all .2s}
    .kl-chip:hover{border-color:var(--emas)}
    .kl-chip.aktif{background:var(--navbar);color:var(--emas-terang);border-color:var(--emas)}
    .kl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:1rem}
    .kl-foto{position:relative;margin:0;padding:0;border:1px solid var(--abu-gelap);border-radius:16px;overflow:hidden;aspect-ratio:4/3;cursor:zoom-in;background:var(--navbar);display:block;width:100%;animation:slideUp .5s var(--ease) backwards}
    .kl-foto img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .7s var(--ease)}
    .kl-foto:hover img{transform:scale(1.07)}
    .kl-foto .cap{position:absolute;left:0;right:0;bottom:0;padding:1.6rem .8rem .6rem;color:#fff;text-align:left;font-size:.85rem;line-height:1.3;background:linear-gradient(transparent,rgba(5,20,14,.92))}
    .kl-foto .cap small{display:block;opacity:.75}
    .kl-rusak{width:100%;height:100%;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:.3rem;color:var(--emas);font-size:.8rem;text-align:center;padding:.5rem}
    .kl-rusak i{font-size:2rem}
    .kl-kosong{text-align:center;padding:2rem 1rem}
    .kl-kosong code{background:var(--abu-lembut);border:1px solid var(--abu-gelap);border-radius:6px;padding:.1rem .4rem}
    /* Pratinjau */
    .lb{position:fixed;inset:0;z-index:6000;background:rgba(3,10,7,.94);display:none;flex-direction:column;align-items:center;justify-content:center;padding:1rem}
    .lb.buka{display:flex;animation:fadeIn .25s}
    .lb-img{max-width:min(94vw,1100px);max-height:72vh;object-fit:contain;border-radius:10px;box-shadow:0 20px 60px rgba(0,0,0,.6);user-select:none;-webkit-user-drag:none}
    .lb-info{color:#EAF1ED;text-align:center;max-width:min(94vw,700px);margin-top:.9rem}
    .lb-info b{font-family:var(--font-judul);font-size:1.15rem;display:block}
    .lb-info p{margin:.2rem 0 0;color:#B9C9C0;font-size:.92rem}
    .lb-info small{color:var(--emas-terang)}
    .lb button{position:absolute;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;width:46px;height:46px;border-radius:50%;cursor:pointer;font-size:1.1rem;transition:background .2s,transform .2s}
    .lb button:hover{background:var(--emas);color:#1a1405}
    .lb-x{top:14px;right:14px}.lb-p{left:14px;top:50%;transform:translateY(-50%)}.lb-n{right:14px;top:50%;transform:translateY(-50%)}
    @media(max-width:600px){.lb-p,.lb-n{top:auto;bottom:18px;transform:none}.lb-p{left:22%}.lb-n{right:22%}.lb-img{max-height:62vh}}
    `;
    document.head.appendChild(st);

    /* ---------- Isi halaman ---------- */
    function kartuFoto(f, i) {
        return `<button class="kl-foto" data-i="${i}" style="animation-delay:${Math.min(i, 12) * 40}ms" aria-label="Buka foto ${e(f.judul || '')}">
            <img loading="lazy" src="${e(alamat(f.file))}" alt="${e(f.judul || 'Foto kelas')}" data-rusak="1">
            <span class="cap"><b>${e(f.judul || '')}</b>${f.tanggal ? '<small>' + e(f.tanggal) + '</small>' : ''}</span></button>`;
    }
    function gambarGaleri() {
        daftar = aktif ? semuaFoto.filter(f => f.album === aktif) : semuaFoto;
        const g = document.getElementById('klGrid');
        g.innerHTML = daftar.map(kartuFoto).join('');
        document.getElementById('klJml').textContent = daftar.length;
        document.querySelectorAll('.kl-chip').forEach(c => c.classList.toggle('aktif', c.dataset.a === aktif));
    }

    app.innerHTML = `
        <div class="kl-hero"><span class="hero-lencana"><i class="fa fa-users"></i> Kelas Kami</span>
            <h1>${e(KELAS.nama)}</h1><p>${e(KELAS.slogan || '')}</p>
            <p style="margin-top:.5rem;font-size:.88rem">${e(KELAS.sekolah || '')}${KELAS.tahunAjaran ? ' • Tahun ajaran ' + e(KELAS.tahunAjaran) : ''}</p></div>

        ${info.length ? `<h2><i class="fa fa-info-circle"></i> Informasi Kelas</h2>
            <div class="kl-info">${info.map(x => `<div class="kartu-i"><i class="fa ${e(x.ikon || 'fa-info')}"></i><h3>${e(x.judul)}</h3><p>${e(x.isi)}</p></div>`).join('')}</div>` : ''}

        ${anggota.length ? `<h2 style="margin-top:2.4rem"><i class="fa fa-users"></i> Anggota Kelas (${anggota.length})</h2>
            <div class="kl-anggota">${anggota.map(a => `<div class="kl-ang"><div class="av">${a.foto ? `<img loading="lazy" src="${e(alamat(a.foto))}" alt="${e(a.nama)}" onerror="this.parentNode.textContent='${e(String(a.nama || '?').charAt(0).toUpperCase())}'">` : e(String(a.nama || '?').charAt(0).toUpperCase())}</div>
                <b>${e(a.nama)}</b>${a.peran ? `<small>${e(a.peran)}</small>` : ''}${a.motto ? `<br><small><em>“${e(a.motto)}”</em></small>` : ''}</div>`).join('')}</div>` : ''}

        <h2 style="margin-top:2.4rem"><i class="fa fa-picture-o"></i> Galeri Foto Kelas (<span id="klJml">0</span>)</h2>
        ${semuaFoto.length ? `${album.length ? `<div class="kl-chips"><button class="kl-chip aktif" data-a="">Semua</button>${album.map(a => `<button class="kl-chip" data-a="${e(a)}">${e(a)}</button>`).join('')}</div>` : ''}
            <div class="kl-grid" id="klGrid"></div>`
        : `<div class="info-box kl-kosong"><i class="fa fa-camera" style="font-size:2.4rem;color:var(--emas-tua)"></i>
            <h3>Belum ada foto</h3><p class="hint-teks">Taruh foto di folder <code>item/kelas/</code>, lalu daftarkan di file <code>kelas-data.js</code> pada bagian <code>foto</code>.</p></div><div id="klGrid"></div>`}`;

    /* ---------- Pratinjau foto ---------- */
    const lb = document.createElement('div');
    lb.className = 'lb';
    lb.innerHTML = `<button class="lb-x" aria-label="Tutup"><i class="fa fa-times"></i></button>
        <button class="lb-p" aria-label="Sebelumnya"><i class="fa fa-chevron-left"></i></button>
        <button class="lb-n" aria-label="Berikutnya"><i class="fa fa-chevron-right"></i></button>
        <img class="lb-img" alt=""><div class="lb-info"><b></b><p></p><small></small></div>`;
    document.body.appendChild(lb);
    const img = lb.querySelector('.lb-img'), jd = lb.querySelector('.lb-info b'), kt = lb.querySelector('.lb-info p'), cn = lb.querySelector('.lb-info small');

    function tampil() {
        const f = daftar[idx]; if (!f) return;
        img.style.opacity = '.3'; img.onload = () => { img.style.opacity = '1'; };
        img.onerror = () => { img.style.opacity = '1'; img.alt = 'Foto tidak ditemukan'; };
        img.src = alamat(f.file); img.alt = f.judul || '';
        jd.textContent = f.judul || ''; kt.textContent = f.keterangan || '';
        cn.textContent = (idx + 1) + ' / ' + daftar.length + (f.tanggal ? '  •  ' + f.tanggal : '');
        [1, -1].forEach(d => { const n = daftar[(idx + d + daftar.length) % daftar.length]; if (n) { const p = new Image(); p.src = alamat(n.file); } });
    }
    const buka = i => { idx = i; tampil(); lb.classList.add('buka'); document.body.style.overflow = 'hidden'; };
    const tutup = () => { lb.classList.remove('buka'); document.body.style.overflow = ''; };
    const geser = d => { if (!daftar.length) return; idx = (idx + d + daftar.length) % daftar.length; tampil(); };

    lb.querySelector('.lb-x').onclick = tutup;
    lb.querySelector('.lb-p').onclick = () => geser(-1);
    lb.querySelector('.lb-n').onclick = () => geser(1);
    lb.addEventListener('click', ev => { if (ev.target === lb) tutup(); });
    addEventListener('keydown', ev => {
        if (!lb.classList.contains('buka')) return;
        if (ev.key === 'Escape') tutup(); else if (ev.key === 'ArrowLeft') geser(-1); else if (ev.key === 'ArrowRight') geser(1);
    });
    let x0 = null;
    lb.addEventListener('touchstart', ev => { x0 = ev.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', ev => { if (x0 === null) return; const dx = ev.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) geser(dx < 0 ? 1 : -1); x0 = null; });

    app.addEventListener('click', ev => {
        const c = ev.target.closest('.kl-chip'); if (c) { aktif = c.dataset.a; gambarGaleri(); return; }
        const f = ev.target.closest('.kl-foto'); if (f) buka(Number(f.dataset.i));
    });
    // Foto yang tidak ditemukan diganti ikon (error tidak menggelembung, jadi dipasang di fase capture)
    app.addEventListener('error', ev => {
        const t = ev.target;
        if (t && t.tagName === 'IMG' && t.dataset.rusak) {
            const p = t.parentNode; t.remove();
            p.insertAdjacentHTML('afterbegin', '<div class="kl-rusak"><i class="fa fa-picture-o"></i>Foto tidak ditemukan<br>cek nama file</div>');
        }
    }, true);

    if (semuaFoto.length) gambarGaleri();

    /* ---------- Tautan di menu geser ---------- */
    try {
        if (typeof MENU !== 'undefined' && !MENU.some(m => m.id === 'kelas')) MENU.push({ id: 'kelas', path: 'pages/kelas.html', ikon: 'fa-users', label: 'Kelas Kami', g: 'sekolah' });
        const isi = document.querySelector('.nv-d-isi');
        if (isi && !isi.querySelector('a[href$="pages/kelas.html"]')) {
            const grup = Array.from(isi.querySelectorAll('.nv-grup')).find(g => (g.querySelector('.nv-judul') || {}).textContent === 'Sekolah') || isi.querySelector('.nv-grup');
            if (grup) {
                const a = document.createElement('a');
                a.href = BASE + 'pages/kelas.html'; a.className = 'nv-item aktif';
                a.style.setProperty('--i', isi.querySelectorAll('.nv-item').length);
                a.innerHTML = '<i class="fa fa-users"></i><span>Kelas Kami</span>';
                grup.appendChild(a);
            }
        }
    } catch (x) {}
})();