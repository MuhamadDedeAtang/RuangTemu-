# RuangTemu - Website Booking Ruang Meeting

| Item | Keterangan |
|---|---|
| Nama | Muhamad Dede Atang |
| NIM | 241091700024 |
| Nomor absensi / tema | 13 / Website Booking Ruang Meeting |
| Mata kuliah | Pemrograman Web 1 (3 SKS), Semester 5 |
| Program studi | Sistem Informasi, Universitas Pamulang Kampus Serang |

## Deskripsi dan Tujuan
RuangTemu adalah website satu halaman untuk memesan ruang meeting. Pemesanan lewat lisan atau chat sering menyebabkan jadwal bentrok dan pemesan tidak tahu kapasitas serta fasilitas ruangan. Website ini membantu pengguna melihat ruang dan fasilitasnya, mengecek jadwal per tanggal, memesan tanpa bentrok, dan membatalkan pesanan. Dibuat untuk Ujian Akhir Semester Pemrograman Web 1 (Paket G).

## Fitur Utama
- **Beranda dan navigasi**: navbar kapsul kaca melayang, menu aktif mengikuti scroll, menu tombol di layar <= 860px.
- **Daftar ruang (AJAX)**: data dari `data/ruang.json` lewat `$.ajax()`, dengan pesan memuat, berhasil, gagal, dan tombol "Coba lagi".
- **Filter dan pencarian**: kapasitas minimal serta pencarian nama atau fasilitas.
- **Jadwal penggunaan**: slot per jam 08.00 sampai 20.00 berstatus Tersedia atau Terisi (teks dan warna), diperbarui otomatis.
- **Formulir pemesanan**: 10 kolom, validasi lengkap dengan pesan kesalahan di bawah kolom, penghitung karakter, info kapasitas.
- **Cek bentrok** jadwal dengan `cariBentrok()` (perulangan dengan `continue` dan `break`); jam bersambungan diterima.
- **Daftar pesanan**: tabel, tombol Detail, tombol Hapus dengan konfirmasi, tampilan kosong.
- **localStorage** (`ruangtemu_pesanan`): data tetap ada setelah halaman dimuat ulang.
- **Efek visual**: glassmorphism, grain, parallax (mati jika `prefers-reduced-motion`), responsif dari 320 sampai 1280 px.

## Teknologi
- **HTML5** semantik (`header`, `nav`, `main`, `section`, `article`, `address`, `footer`)
- **CSS3** (variabel CSS, grid, flexbox, `backdrop-filter`, media query)
- **JavaScript** (variabel, tipe data, percabangan, fungsi, array, perulangan, DOM, `addEventListener`)
- **jQuery 3.7.1** via CDN (selector, `.text()`, `.html()`, `.val()`, `.append()`, `.remove()`, `.click()`, `.keyup()`, `.focus()`, `.blur()`, `.mouseenter()`, `.mouseleave()`, `.on()` delegasi, `.fadeIn()`, `.fadeOut()`, `.slideDown()`, `.slideToggle()`)
- **AJAX** dan **JSON** (`$.ajax()` ke `data/ruang.json`)

## Struktur Folder
```
booking-ruang-meeting/
├── index.html
├── README.md
├── css/style.css
├── js/script.js
├── data/ruang.json
├── assets/
│   ├── img/            
│   └── screenshots/    
└── docs/
    ├── prd.md
    └── design.md
```

## Cara Menjalankan
AJAX tidak berjalan jika `index.html` dibuka dengan klik ganda (`file://`). Gunakan salah satu cara berikut:
1. **VS Code Live Server**: buka folder proyek, klik kanan `index.html`, pilih *Open with Live Server*.
2. **Python**: jalankan `python -m http.server 8000` di folder proyek, lalu buka `http://localhost:8000`.
3. **GitHub Pages**: *Settings > Pages > Deploy from a branch > main / root*.

Butuh koneksi internet untuk memuat jQuery dan font Google Fonts.

## Tautan
- Repository GitHub: `https://github.com/USERNAME/booking-ruang-meeting` *(ganti dengan tautan Anda)*
- Website (GitHub Pages): `https://USERNAME.github.io/booking-ruang-meeting/` *(ganti dengan tautan Anda)*
- Video tutorial: https://youtu.be/0LcIg79M8pQ

## Screenshot
| Desktop | Smartphone |
|---|---|
| ![Desktop](assets/screenshots/desktop.png) | ![Smartphone](assets/screenshots/mobile.png) |

*(Simpan screenshot ke `assets/screenshots/` dengan nama di atas.)*

## Skenario Uji
| Skenario | Hasil |
|---|---|
| Submit formulir kosong | Pesan kesalahan di setiap kolom wajib |
| Email `dede@` | Ditolak |
| Telepon `12345` | Ditolak |
| Peserta 10 di Cempaka | Ditolak, melebihi kapasitas |
| Jam bentrok | Ditolak, jadwal penabrak disebutkan |
| Jam bersambungan (11.00 setelah 09.00-11.00) | Diterima |
| Hapus pesanan | Baris hilang, slot tersedia lagi |
| Muat ulang halaman | Data tetap ada |
| Nama file JSON salah | Pesan gagal dan tombol "Coba lagi" muncul |

