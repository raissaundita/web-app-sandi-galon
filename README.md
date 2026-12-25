# Sandi Galon

Website katalog dan pemesanan air galon, air mineral dus, dan gas LPG untuk area Keputih, Surabaya. Pesanan dikirim langsung ke WhatsApp admin.

🌐 **Kunjungi website:** https://raissaundita.github.io/web-app-sandi-galon/

![Halaman beranda](gambar/beranda.png)

## Fitur

**Pelanggan (tanpa login)**
- Katalog produk dengan pencarian dan filter
- Detail produk dan keranjang belanja
- Kirim pesanan lewat WhatsApp
- Info lokasi, jam buka, area antar, dan testimoni

**Admin (dengan login)**
- Kelola produk, kategori, merek, dan testimoni
- Ubah status Tersedia/Habis dengan satu klik
- Pengaturan toko dan laporan ringkas

## Tampilan

| Katalog | Keranjang |
|---|---|
| ![Katalog](gambar/katalog.png) | ![Keranjang](gambar/keranjang.png) |

## Teknologi

| Bagian | Yang dipakai |
|---|---|
| Frontend | HTML, CSS, JavaScript (GitHub Pages) |
| Backend | Google Apps Script sebagai API |
| Database | Google Sheets |

```
Browser  →  GitHub Pages (tampilan)  →  Apps Script (API)  →  Google Sheets
```

## Struktur File

```
├── index.html       # Kerangka halaman
├── css/style.css    # Tampilan
└── js/
    ├── config.js    # Alamat API
    ├── api.js       # Penghubung ke Apps Script
    └── app.js       # Logika aplikasi
```

Kode backend (`Kode.gs` dan `Api.gs`) disimpan di Google Apps Script, bukan di repository ini.

## Catatan

Harga tidak ditampilkan karena sering berubah. Harga dan ketersediaan dikonfirmasi lewat WhatsApp.
