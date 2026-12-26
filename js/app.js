// ===== Penyimpanan di browser (try: kadang diblokir dalam iframe) =====
const ambil = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const taruh = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

let D = ambil('sg_data', null);      // data publik (dari kunjungan lalu, langsung tampil)
let A = null, token = '', tab = 'Laporan', hal = 'beranda';
let cart = ambil('sg_cart', {});     // { idProduk: jumlah }
let cari = '', fKat = '', fMerek = [], ada = false;

const $ = s => document.querySelector(s);
// Amankan teks agar tidak dibaca sebagai kode HTML
const x = t => String(t || '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const toast = t => { $('#toast').textContent = t; $('#toast').style.display = 'block'; setTimeout(() => $('#toast').style.display = 'none', 3000); };
// Panggil fungsi server: server('namaFungsi', data1, data2)
const nama = (sheet, id, kolom) => ((D[sheet] || []).find(r => r.id === id) || {})[kolom] || '';
const opsi = (list, kolom, pilih) => list.map(r => `<option value="${x(r.id)}" ${r.id === pilih ? 'selected' : ''}>${x(r[kolom])}</option>`).join('');
const foto = p => p.url_foto ? `<img src="${x(p.url_foto)}" alt="${x(p.nama_produk)}" loading="lazy">` : '<div class="kosong">💧</div>';

// Ikon garis (SVG)
const ikon = n => `<svg viewBox="0 0 24 24">${{
  air: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>',
  dus: '<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"/>',
  gas: '<path d="M8 7h8a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3zM9 7V3h6v4"/>',
  truk: '<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  cek: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
  pin: '<path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.500"/>',
  jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sampah: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
  laporan: '<path d="M5 20V12M12 20V4M19 20v-6"/>',
  tag: '<path d="M3 3h8l10 10-8 8L3 11zM7 7h.01"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  pensil: '<path d="M4 20l4-1L20 7l-3-3L5 16z"/>',
  chat: '<path d="M21 12a9 9 0 0 1-13 8l-5 1 1-5a9 9 0 1 1 17-4z"/>'
}[n]}</svg>`;

// PERBAIKAN 4: hitung keranjang hanya dari produk yang masih ada di D.Produk
// (produk yang dihapus/disembunyikan tidak ada di daftar ini, jadi tidak ikut dihitung)
const hitungKeranjang = () => ((D && D.Produk) || []).reduce((jml, p) => jml + (cart[p.id] || 0), 0);

// ===== Halaman pelanggan =====
const HARGA = '<em>Hubungi admin untuk harga terbaru</em>';
// Kartu produk
const kartu = p => { const h = p.status_stok === 'Habis'; return `<div class="kartu produk ${h ? 'habis' : ''}">
  <div data-detail="${x(p.id)}"><div class="bingkai">${foto(p)}${h ? '<b class="cap">HABIS</b>' : ''}</div>
  <small class="merek">${x(nama('Merek', p.id_merek, 'nama_merek'))}</small><h3>${x(p.nama_produk)}</h3><small>${x(p.varian_ukuran)}</small>${HARGA}</div>
  <button data-tambah="${x(p.id)}" ${h ? 'disabled' : ''}>${h ? 'Stok Habis' : '+ Keranjang'}</button></div>`; };
// Saring produk di katalog
function saring() {
  const hasil = D.Produk.filter(p =>
    (p.nama_produk + nama('Merek', p.id_merek, 'nama_merek')).toLowerCase().includes(cari.toLowerCase()) &&
    (!fKat || p.id_kategori === fKat) && (!fMerek.length || fMerek.includes(p.id_merek)) && (!ada || p.status_stok !== 'Habis'));
  $('#hasil').innerHTML = hasil.map(kartu).join('') || '<p>Produk tidak ditemukan.</p>';
}
const info = (i, judul, isi) => `<div class="kartu info"><span class="ikon">${ikon(i)}</span><div><h3>${judul}</h3><small>${isi}</small></div></div>`;
const wa = s => `<a class="tombol wa" target="_blank" rel="noopener" href="https://wa.me/${x(s.nomor_whatsapp_admin)}">${ikon('chat')} Chat WhatsApp</a>`;
const peta = s => `<iframe class="peta" title="Peta toko" loading="lazy" src="https://maps.google.com/maps?q=${encodeURIComponent(s.alamat_toko || 'Keputih Surabaya')}&output=embed"></iframe>`;
const maps = s => `<a class="tombol garis" target="_blank" rel="noopener" href="${x(s.link_google_maps)}">${ikon('pin')} Buka di Google Maps</a>`;
const kaki = s => `<footer><div><h3>${x(s.nama_toko)}</h3>Toko air galon, air mineral dus, dan gas LPG.</div>
  <div><h3>Menu</h3>${[['beranda','Beranda'],['katalog','Katalog Produk'],['keranjang','Keranjang'],['lokasi','Lokasi & Kontak'],['admin','Admin']].map(m => `<button data-hal="${m[0]}">${m[1]}</button>`).join('')}</div>
  <div><h3>Area Pengantaran</h3>${x(s.daftar_area_layanan)}<br><small>Buka ${x(s.jam_operasional)}</small></div></footer>`;

const HALAMAN = {
  beranda: s => `<section class="hero"><div><span class="label">📍 Toko Keputih, Surabaya</span>
      <h1>${x(s.judul_hero || 'Air Galon & Gas LPG, Diantar ke Rumah Anda')}</h1>
      <p>${x(s.teks_hero || 'Pilih produk, masukkan keranjang, lalu kirim lewat WhatsApp.')}</p>
      <div class="baris"><button data-hal="katalog">Lihat Katalog</button>${wa(s)}</div></div>
      <div class="gambar">${s.gambar_hero ? `<img src="${x(s.gambar_hero)}" alt="Produk toko">` : ''}</div></section>
    <h2 class="judul">Kategori Produk Utama</h2><p class="sub">Kebutuhan air minum dan gas untuk rumah, kos, dan kantor.</p>
    <div class="tiga">${D.Kategori.map(k => `<button class="kartu kategori" data-kat="${x(k.id)}"><span class="ikon">${ikon(/gas/i.test(k.nama_kategori) ? 'gas' : /dus/i.test(k.nama_kategori) ? 'dus' : 'air')}</span><h3>${x(k.nama_kategori)}</h3><small>Lihat Produk →</small></button>`).join('')}</div>
    <h2 class="judul">Produk Pilihan</h2><div class="grid">${(D.Produk.some(p => p.unggulan === 'Ya') ? D.Produk.filter(p => p.unggulan === 'Ya') : D.Produk.slice(0, 4)).map(kartu).join('')}</div>
    <h2 class="judul">Mengapa Memilih ${x(s.nama_toko)}?</h2>
    <div class="grid">${[['truk','Antar Cepat','Fokus area dekat toko.'],['cek','Produk Asli','Segel utuh dan terpercaya.'],['chat','Pesan via WA','Tanpa perlu membuat akun.'],['dus','Harga Terbaru','Dikonfirmasi langsung admin.']].map(a => `<div class="kartu"><span class="ikon">${ikon(a[0])}</span><h3>${a[1]}</h3><small>${a[2]}</small></div>`).join('')}</div>
    <h2 class="judul">Cara Pemesanan</h2><div class="tiga">${[['Pilih Produk','Tambahkan ke keranjang.'],['Isi Nama & Alamat','Pilih area pengantaran.'],['Kirim ke WhatsApp','Pesanan tertulis otomatis.']].map((a, i) => `<div class="tengah"><b class="nomor">${i + 1}</b><h3>${a[0]}</h3><small>${a[1]}</small></div>`).join('')}</div>
    <div id="testi">${D.Testimoni.length ? `<h2 class="judul">Kata Pelanggan Kami</h2><div class="tiga">${D.Testimoni.map(t => `<div class="kartu"><span class="bintang">★★★★★</span><p>"${x(t.isi_testimoni)}"</p><b>${x(t.nama_samaran)}</b></div>`).join('')}</div>` : ''}</div>
    <div class="kartu dua lokasi">${peta(s)}<div><h2>Lokasi ${x(s.nama_toko)}</h2><p>${x(s.alamat_toko)}<br>${x(s.jam_operasional)}</p>${maps(s)}</div></div>`,
  katalog: () => `<h1>Katalog Produk</h1><input id="cari" placeholder="Cari Aqua, Club, atau Gas LPG..." value="${x(cari)}">
    <div class="katalog"><details class="kartu" ${innerWidth > 700 ? 'open' : ''}><summary><b>Filter Produk</b></summary>
    <h3>Kategori</h3>${[{ id: '', nama_kategori: 'Semua Kategori' }, ...D.Kategori].map(k => `<label><input type="radio" name="kat" value="${x(k.id)}" ${fKat === k.id ? 'checked' : ''}> ${x(k.nama_kategori)}</label>`).join('')}
    <h3>Merek</h3>${D.Merek.map(m => `<label><input type="checkbox" name="merek" value="${x(m.id)}" ${fMerek.includes(m.id) ? 'checked' : ''}> ${x(m.nama_merek)}</label>`).join('')}
    <h3>Ketersediaan</h3><label><input type="checkbox" name="ada" ${ada ? 'checked' : ''}> Hanya yang tersedia</label></details><div id="hasil" class="grid"></div></div>`,
  keranjang: s => {
    const item = D.Produk.filter(p => cart[p.id]);
    if (!item.length) return '<div class="tengah"><h1>Keranjang masih kosong</h1><button data-hal="katalog">Lihat Katalog</button></div>';
    return `<h1>Keranjang Pesanan</h1><div class="dua"><div>${item.map(p => `<div class="kartu item baris">${foto(p)}<div class="isi"><h3>${x(p.nama_produk)}</h3><small>${x(p.varian_ukuran)}</small></div>
      <button class="garis" data-ubah="${x(p.id)}" data-n="-1">−</button><b>${cart[p.id]}</b><button class="garis" data-ubah="${x(p.id)}" data-n="1">+</button>
      <button class="garis" data-ubah="${x(p.id)}" data-n="-999" aria-label="Hapus">${ikon('sampah')}</button></div>`).join('')}</div>
      <div class="kartu"><h2>Data Pengantaran</h2><label>Nama Pemesan<input id="nm" placeholder="Contoh: Rina Wijaya"></label>
      <label>Area Pengantaran<select id="area">${(s.daftar_area_layanan || '').split(',').concat('Lainnya').map(a => `<option>${x(a.trim())}</option>`).join('')}</select></label>
      <p id="awas" class="awas" hidden>⚠️ Layanan antar hanya untuk area sekitar toko. Anda tetap boleh bertanya.</p>
      <label>Alamat Lengkap<textarea id="almt" rows="3" placeholder="Nama jalan, nomor rumah, patokan, lantai atau nomor kamar"></textarea></label>
      <button class="wa penuh" id="kirim">${ikon('chat')} Kirim Pesanan via WhatsApp</button></div></div>`;
  },
  lokasi: s => `<h1>Lokasi & Kontak</h1><div class="dua"><div class="kartu">${peta(s)}${maps(s)}</div>
    <div>${info('pin', 'Alamat Toko', x(s.alamat_toko))}${info('jam', 'Jam Operasional', x(s.jam_operasional))}${info('truk', 'Area Layanan Antar', x(s.daftar_area_layanan))}<div class="penuh">${wa(s)}</div></div></div>`,
  admin: () => token ? admin() : `<div class="kartu masuk"><span class="ikon">${ikon('air')}</span><h3>Sandi Galon</h3><h1>Masuk Admin</h1><p><small>Kelola katalog, stok, dan pengaturan toko.</small></p>
    <label>Username<input id="user"></label><label>Kata Sandi<input id="sandi" type="password"></label><label class="lihat"><input type="checkbox" id="mata"> Tampilkan sandi</label>
    <button class="penuh" id="masuk">Masuk</button><p id="galat" class="pil no" hidden></p><button class="polos" data-hal="beranda">← Kembali ke Website</button></div>`
};

// ===== Halaman admin =====
let edit = null, qty = 1; // edit = id produk yang sedang diubah
const MENU = [['Laporan','laporan'],['Produk','dus','Kelola Produk'],['Kategori','tag','Kategori & Merek'],['Testimoni','chat'],['Pengaturan','gear','Pengaturan Toko']];
function admin() {
  if (!A) return '<p class="tengah">Memuat data admin...</p>';
  const m = MENU.find(a => a[0] === tab);
  const isi = tab === 'Laporan' ? laporan() : tab === 'Produk' ? (edit === null ? produkAdmin() : `<button class="garis" data-batal>← Kembali</button><h1>Tambah / Edit Produk</h1>${formHTML('Produk', edit)}`)
    : tab === 'Kategori' ? `<div class="dua">${tabel('Kategori','nama_kategori','id_kategori')}${tabel('Merek','nama_merek','id_merek')}</div>`
    : tab === 'Testimoni' ? testi() : formHTML('Pengaturan', A.Pengaturan[0].id);
  return `<div class="adm"><aside><b>💧 Sandi Galon</b>${MENU.map(a => `<button class="${a[0] === tab ? 'aktif' : ''}" data-tab="${a[0]}">${ikon(a[1])} ${a[2] || a[0]}</button>`).join('')}
    <button class="bawah" data-hal="beranda">↗ Lihat Website</button><button id="keluar">⇥ Logout</button></aside>
    <section><div class="atas"><h2>${m[2] || m[0]}</h2><span><b class="ikon">AD</b> Admin</span></div><div class="badan">${isi}</div></section></div>`;
}
const aksi = (n, id) => `<td class="kanan"><button class="polos" data-edit="${x(id)}" data-sheet="${n}" aria-label="Ubah">${ikon('pensil')}</button><button class="polos merah" data-hapus="${x(id)}" data-sheet="${n}" aria-label="Hapus">${ikon('sampah')}</button></td>`;
const kotak = (kepala, baris) => `<div class="kartu gulir"><table><tr>${kepala.map(k => `<th>${k}</th>`).join('')}</tr>${baris}</table></div>`;
const pil = (ok, teks) => `<span class="pil ${ok ? 'ok' : 'no'}">${x(teks)}</span>`;
function laporan() {
  const P = A.Produk, habis = P.filter(p => p.status_stok === 'Habis'), ok = P.length - habis.length, persen = Math.round(100 * ok / (P.length || 1));
  const grafik = (judul, list, id, kol, warna) => `<div class="kartu"><h3>${judul}</h3><div class="grafik">${list.map(r => { const n = P.filter(p => p[id] === r.id).length;
    return `<div><b>${n}</b><i style="height:${130 * n / (P.length || 1)}px;background:${warna}"></i><small>${x(r[kol])}</small></div>`; }).join('')}</div></div>`;
  return `<div class="statistik">${[['dus','Total Produk',P.length],['cek','Tersedia',ok],['gas','Habis',habis.length],['tag','Kategori',A.Kategori.length],['air','Merek',A.Merek.length]].map(a => `<div class="kartu baris"><span class="ikon">${ikon(a[0])}</span><div><small>${a[1]}</small><h2>${a[2]}</h2></div></div>`).join('')}</div>
    <div class="tiga">${grafik('Produk per Kategori', A.Kategori, 'id_kategori', 'nama_kategori', 'var(--biru)')}
    <div class="kartu tengah"><h3>Status Ketersediaan</h3><div class="donat" style="background:conic-gradient(var(--biru) ${persen}%,#CBD5E1 0)"><span>${persen}%</span></div><small>Tersedia ${ok} · Habis ${habis.length}</small></div>
    ${grafik('Produk per Merek', A.Merek, 'id_merek', 'nama_merek', '#22B8E6')}</div>
    <div class="dua"><div><h3>Perlu Perhatian: Produk Habis</h3>${kotak(['Produk','Status','Aksi'], habis.map(p => `<tr><td>${x(p.nama_produk)}</td><td>${pil(false, 'Habis')}</td><td><button class="garis" data-stok="${x(p.id)}">Tandai Tersedia</button></td></tr>`).join(''))}</div>
    <div><h3>Produk Terbaru Diperbarui</h3>${kotak(['Produk','Diperbarui'], [...P].sort((a, b) => b.diperbarui_pada.localeCompare(a.diperbarui_pada)).slice(0, 5).map(p => `<tr><td>${x(p.nama_produk)}</td><td>${x(p.diperbarui_pada)}</td></tr>`).join(''))}</div></div>`;
}
function produkAdmin() {
  const pilih = (k, judul, list, kol) => `<select class="flt" data-f="${k}"><option value="">${judul}</option>${opsi(list, kol)}</select>`;
  return `<div class="kanan"><button data-edit="" data-sheet="Produk">+ Tambah Produk</button></div>
    <div class="kartu filter"><input class="flt" data-f="q" placeholder="Cari nama produk...">${pilih('k','Semua Kategori',A.Kategori,'nama_kategori')}${pilih('m','Semua Merek',A.Merek,'nama_merek')}${pilih('s','Semua Status',[{id:'Tersedia',n:'Tersedia'},{id:'Habis',n:'Habis'}],'n')}</div>
    ${kotak(['Produk','Merek','Ketersediaan','Tampil','Pilihan','Aksi'], A.Produk.map(p => `<tr class="item" data-k="${x(p.id_kategori)}" data-m="${x(p.id_merek)}" data-s="${x(p.status_stok)}">
      <td><div class="baris">${foto(p)}<div><b>${x(p.nama_produk)}</b><br><small>${x(p.varian_ukuran)}</small></div></div></td><td>${x((A.Merek.find(m => m.id === p.id_merek) || {}).nama_merek)}</td>
      <td><button class="saklar ${p.status_stok === 'Habis' ? '' : 'nyala'}" data-stok="${x(p.id)}" aria-label="Ubah stok"></button> ${pil(p.status_stok !== 'Habis', p.status_stok)}</td><td>${pil(p.tampil === 'Ya', p.tampil)}</td>
      <td><button class="polos bintang" data-unggul="${x(p.id)}" aria-label="Produk pilihan">${p.unggulan === 'Ya' ? '★' : '☆'}</button></td>${aksi('Produk', p.id)}</tr>`).join(''))}`;
}
const tabel = (n, kol, rel) => `<div><div class="baris antara"><h3>Daftar ${n}</h3><button data-edit="" data-sheet="${n}">+ Tambah</button></div>${kotak(['Nama','Produk','Aksi'], A[n].map(r => `<tr><td>${x(r[kol])}</td><td>${A.Produk.filter(p => p[rel] === r.id).length}</td>${aksi(n, r.id)}</tr>`).join(''))}</div>`;
const testi = () => `<div class="kanan"><button data-edit="" data-sheet="Testimoni">+ Tambah Testimoni</button></div>${kotak(['Nama Samaran','Kutipan','Tanggal','Tampil','Aksi'], A.Testimoni.map(t => `<tr><td><b>${x(t.nama_samaran)}</b></td><td>${x(t.isi_testimoni)}</td><td>${x(t.tanggal)}</td><td>${pil(t.tampil === 'Ya', t.tampil)}</td>${aksi('Testimoni', t.id)}</tr>`).join(''))}`;
// Form otomatis: dibuat dari nama kolom data
function formHTML(n, id) {
  const kolom = { Produk: 'nama_produk id_kategori id_merek varian_ukuran deskripsi url_foto status_stok tampil unggulan', Kategori: 'nama_kategori urutan', Merek: 'nama_merek logo_url', Testimoni: 'nama_samaran isi_testimoni tampil tanggal', Pengaturan: 'nama_toko alamat_toko link_google_maps jam_operasional nomor_whatsapp_admin daftar_area_layanan teks_pengumuman_area judul_hero teks_hero gambar_hero logo warna_utama' }[n].split(' ');
  const r = A[n].find(a => a.id === id) || {};
  const pilihan = { status_stok: ['Tersedia','Habis'], tampil: ['Ya','Tidak'], unggulan: ['Tidak','Ya'] };
  const label = { id_kategori: 'Kategori', id_merek: 'Merek', unggulan: 'Jadikan Produk Pilihan' };
  return `<form class="${n === 'Produk' || n === 'Pengaturan' ? 'kartu lebar' : ''}" data-sheet="${n}" data-id="${x(id)}">${kolom.map(k => `<label>${label[k] || k.replace(/_/g, ' ')}${
    k === 'id_kategori' ? `<select name="${k}">${opsi(A.Kategori, 'nama_kategori', r[k])}</select>` :
    k === 'id_merek' ? `<select name="${k}">${opsi(A.Merek, 'nama_merek', r[k])}</select>` :
    /^(url_foto|gambar_hero|logo)/.test(k) ? `${r[k] ? `<img class="pratinjau" src="${x(r[k])}" alt="">` : ''}<input type="file" accept="image/*" data-gambar="${k}">` :
    k === 'warna_utama' ? `<input type="color" name="${k}" value="${x(r[k] || '#0B6BCB')}">` :
    pilihan[k] ? `<select name="${k}">${pilihan[k].map(o => `<option ${o === r[k] ? 'selected' : ''}>${o}</option>`).join('')}</select>` :
    /deskripsi|isi_|alamat/.test(k) ? `<textarea name="${k}" rows="3">${x(r[k])}</textarea>` :
    `<input name="${k}" value="${x(r[k])}" ${k.startsWith('nama') ? 'required' : ''}>`}</label>`).join('')}
    <div class="kanan"><button type="button" class="garis" ${n === 'Produk' ? 'data-batal' : 'data-tutup'} ${n === 'Pengaturan' ? 'hidden' : ''}>Batal</button> <button>Simpan</button></div></form>`;
}
// Jendela detail produk
function detail(id) {
  const p = D.Produk.find(a => a.id === id), h = p.status_stok === 'Habis'; qty = 1;
  $('#modal').className = 'detail';
  $('#modal').innerHTML = `<div class="bingkai">${foto(p)}</div><div class="isi"><button class="polos tutup" data-tutup aria-label="Tutup">✕</button>
    <small class="merek">${x(nama('Merek', p.id_merek, 'nama_merek'))}</small> ${pil(!h, p.status_stok)}<h2>${x(p.nama_produk)}</h2><span class="pil">${x(p.varian_ukuran)}</span>
    <p>${x(p.deskripsi)}</p><p class="catatan">ⓘ Harga dikonfirmasi via WhatsApp</p>
    <div class="baris"><b>Jumlah</b><button class="garis" data-q="-1">−</button><b id="qty">1</b><button class="garis" data-q="1">+</button></div>
    <button class="penuh" id="tambah" data-tambah="${x(p.id)}" data-n="1" ${h ? 'disabled' : ''}>${h ? 'Stok Habis' : 'Tambah ke Keranjang'}</button>
    <a class="tombol polos penuh" target="_blank" rel="noopener" href="https://wa.me/${x(D.Pengaturan[0].nomor_whatsapp_admin)}?text=${encodeURIComponent('Halo, saya mau tanya ' + p.nama_produk)}">${ikon('chat')} Tanya admin via WhatsApp</a></div>`;
  $('#modal').showModal();
}
// Optimistic UI: layar berubah dulu, server menyusul. Gagal = dikembalikan.
function optimis(ubah, kirim) {
  const lama = JSON.stringify(A);
  ubah(); gambar();
  kirim().then(muatPublik).catch(e => { A = JSON.parse(lama); gambar(); toast(e.message); });
}

// ===== Gambar ulang layar (tanpa reload) =====
function gambar() {
  if (!D) return;
  const s = D.Pengaturan[0] || {};
  document.documentElement.style.setProperty('--biru', s.warna_utama || '#0B6BCB');
  $('.logo').innerHTML = (s.logo ? `<img src="${x(s.logo)}" alt="">` : '💧 ') + x(s.nama_toko || 'Sandi Galon');
  $('#pengumuman').textContent = s.teks_pengumuman_area || '';
  $('#jml').textContent = hitungKeranjang();
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('aktif', b.dataset.hal === hal));
  document.body.classList.toggle('mode-admin', hal === 'admin' && !!token);
  $('#isi').innerHTML = HALAMAN[hal](s) + (hal === 'admin' ? '' : kaki(s));
  if (hal === 'katalog') saring();
}
function muatPublik() {
  return server('getPublik').then(d => {
    D = d; taruh('sg_data', d);
    $('#jml').textContent = hitungKeranjang(); // angka keranjang selalu ikut data terbaru
    if (hal !== 'keranjang' && hal !== 'admin') gambar(); // jangan hapus isian yang sedang diketik
  });
}

// ===== Semua klik ditangani di satu tempat =====
document.addEventListener('click', e => {
  const t = e.target.closest('button,[data-detail]');
  if (!t || !D) return;
  const d = t.dataset;
  if (d.ke) { hal = 'beranda'; gambar(); $('#testi')?.scrollIntoView(); }
  if (d.hal) { hal = d.hal; gambar(); scrollTo(0, 0); }
  if (d.kat) { fKat = d.kat; hal = 'katalog'; gambar(); }
  if (d.tambah || d.ubah) {
    const id = d.tambah || d.ubah;
    cart[id] = (cart[id] || 0) + Number(d.n || 1);
    if (cart[id] <= 0) delete cart[id];
    taruh('sg_cart', cart);
    if (d.tambah) { $('#modal').close(); $('#jml').textContent = hitungKeranjang(); toast('Masuk keranjang'); }
    else { const isian = ['nm', 'area', 'almt'].map(i => $('#' + i)?.value); gambar(); ['nm', 'area', 'almt'].forEach((i, n) => { if ($('#' + i)) $('#' + i).value = isian[n]; }); }
  }
  if (d.detail) detail(d.detail);
  if (d.q) { qty = Math.max(1, qty + Number(d.q)); $('#qty').textContent = qty; $('#tambah').dataset.n = qty; }
  if ('batal' in d) { edit = null; gambar(); }
  if (d.unggul) {
    const p = { ...A.Produk.find(a => a.id === d.unggul) };
    p.unggulan = p.unggulan === 'Ya' ? 'Tidak' : 'Ya';
    optimis(() => A.Produk = A.Produk.map(a => a.id === p.id ? p : a), () => server('simpan', token, 'Produk', p));
  }
  if ('tutup' in d) $('#modal').close();
  if (t.id === 'kirim') {
    const nm = $('#nm').value.trim(), al = $('#almt').value.trim();
    if (!nm || !al) return toast('Isi nama dan alamat dulu');
    const list = D.Produk.filter(p => cart[p.id] && p.status_stok !== 'Habis').map((p, i) => `${i + 1}. ${p.nama_produk} ${p.varian_ukuran} - ${cart[p.id]}`).join('\n');
    if (!list) return toast('Semua produk di keranjang sedang habis');
    const pesan = `Halo Sandi Galon, saya ingin memesan:\n\n${list}\n\nNama: ${nm}\nArea: ${$('#area').value}\nAlamat: ${al}\nMohon konfirmasi harga dan ketersediaan. Terima kasih.`;
    window.open('https://wa.me/' + D.Pengaturan[0].nomor_whatsapp_admin + '?text=' + encodeURIComponent(pesan), '_blank');
  }
  if (t.id === 'masuk') {
    t.disabled = true; t.textContent = 'Memeriksa...';
    // PERBAIKAN 2: kirim juga "kunci HP" (tanda bahwa HP/laptop ini pernah berhasil login)
    server('login', $('#user').value, $('#sandi').value, ambil('sg_hp', ''))
      .then(k => { token = k.token; taruh('sg_hp', k.kunciHp); gambar(); return server('getAdmin', token); })
      .then(a => { A = a; gambar(); })
      .catch(err => { if ($('#galat')) { $('#galat').textContent = err.message; $('#galat').hidden = false; } t.disabled = false; t.textContent = 'Masuk'; });
  }
  // PERBAIKAN 1: saat logout, minta server menghapus sesi juga
  if (t.id === 'keluar') {
    const tokenLama = token;           // simpan dulu sebelum dikosongkan
    token = ''; A = null; gambar();    // layar langsung keluar
    server('logout', tokenLama).catch(() => toast('Sesi di server belum terhapus. Cek internetmu.'));
  }
  if (d.tab) { tab = d.tab; edit = null; gambar(); }
  if (d.edit !== undefined) {
    if (d.sheet === 'Produk') { edit = d.edit; gambar(); scrollTo(0, 0); }
    else { $('#modal').className = ''; $('#modal').innerHTML = formHTML(d.sheet, d.edit); $('#modal').showModal(); }
  }
  if (d.stok) {
    const p = { ...A.Produk.find(a => a.id === d.stok) };
    p.status_stok = p.status_stok === 'Habis' ? 'Tersedia' : 'Habis';
    optimis(() => A.Produk = A.Produk.map(a => a.id === p.id ? p : a), () => server('simpan', token, 'Produk', p));
  }
  if (d.hapus && confirm('Yakin hapus data ini?')) {
    const n = d.sheet;
    optimis(() => A[n] = A[n].filter(a => a.id !== d.hapus), () => server('hapus', token, n, d.hapus));
  }
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'cari') { cari = t.value; saring(); }
  if (t.name === 'kat') { fKat = t.value; saring(); }
  if (t.name === 'merek') { fMerek = [...document.querySelectorAll('[name=merek]:checked')].map(c => c.value); saring(); }
  if (t.name === 'ada') { ada = t.checked; saring(); }
  if (t.id === 'area') $('#awas').hidden = t.value !== 'Lainnya';
  if (t.id === 'mata') $('#sandi').type = t.checked ? 'text' : 'password';
  if (t.classList.contains('flt')) { // saring tabel produk
    const v = Object.fromEntries([...document.querySelectorAll('.flt')].map(e => [e.dataset.f, e.value]));
    document.querySelectorAll('.item').forEach(r => r.hidden = !(r.textContent.toLowerCase().includes(v.q.toLowerCase()) && ['k','m','s'].every(k => !v[k] || r.dataset[k] === v[k])));
  }
});

// Perkecil gambar di browser. besar = true untuk gambar beranda (kualitas lebih tinggi)
async function kecilkan(file, besar) {
  const img = await createImageBitmap(file);
  const batas = besar ? 190000 : 48000;           // jumlah huruf maksimal
  let lebar = Math.min(besar ? 1600 : 900, img.width), mutu = 0.92, hasil;
  do {
    const c = document.createElement('canvas');
    c.width = lebar; c.height = img.height * lebar / img.width;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, c.width, c.height);
    hasil = c.toDataURL('image/webp', mutu);      // WebP: tajam, kecil, bisa transparan
    if (!hasil.startsWith('data:image/webp')) {   // browser lama: pakai JPG berlatar putih
      g.globalCompositeOperation = 'destination-over';
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      hasil = c.toDataURL('image/jpeg', mutu);
    }
    if (mutu > 0.75) mutu -= 0.05; else lebar *= 0.9; // turunkan mutu dulu, baru ukuran
  } while (hasil.length > batas);
  return hasil;
}

// Simpan form admin
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, n = f.dataset.sheet;
  // PERBAIKAN 3: tombol Simpan dimatikan selama proses
  const tombol = f.querySelector('button:not([type="button"])');
  if (tombol.disabled) return;         // sedang menyimpan, abaikan klik berikutnya
  tombol.disabled = true;
  // Data baru diberi ID sekali saja, jadi kalau terkirim ulang tidak jadi baris baru
  if (!f.dataset.id) f.dataset.id = 'D' + crypto.randomUUID().replace(/-/g, '').slice(0, 8);
  const obj = { ...(A[n].find(a => a.id === f.dataset.id) || {}), ...Object.fromEntries(new FormData(f)), id: f.dataset.id };
  try {
    for (const input of f.querySelectorAll('[data-gambar]'))
      if (input.files[0]) obj[input.dataset.gambar] = await kecilkan(input.files[0], input.dataset.gambar === 'gambar_hero');
    toast('Menyimpan...');
    const hasil = await server('simpan', token, n, obj);
    A[n] = A[n].filter(a => a.id !== hasil.id).concat(hasil);
    $('#modal').close(); edit = null; gambar(); toast('Tersimpan'); muatPublik();
  } catch (err) { toast(err.message); }
  finally { tombol.disabled = false; } // nyalakan lagi (berhasil maupun gagal)
});

gambar();       // tampilkan data lama dulu (instan)
muatPublik().catch(() => toast('Gagal memuat data')); // lalu perbarui
