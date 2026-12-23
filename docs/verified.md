# Verifikasi MechLabs · 23 Desember 2026

[Demo EN/ID](https://mechlabs-workbench.vercel.app/) · [Identitas versi](https://mechlabs-workbench.vercel.app/revision.json) · [CI dan tangkapan layar](https://github.com/trustNOpeps/Mechlabs/actions/runs/51217653851) · [Panduan](workbench.md) · [Metode dan pemulihan](release.md)

Revisi aplikasi 7b8354e2ff653014c171af0e09f770855dfd5bca. Pengujian pada Ubuntu 24.04 berakhir sekitar 09.25 WITA. Deploy produksi Vercel dpl_E8ezoWoHdv3GTqhkVAvrNyt6iPhP melalui unggahan sumber dan build Nitro setelah Git gagal diimpor. Konfigurasi host menambahkan header keamanan dan revision.json. Tidak ada sinkronisasi otomatis. Salinan Lovable tetap terpisah. Periksa identitas rilis sebelum menggunakan hasil ini untuk versi lain.

| Pemeriksaan | Hasil | Bukti dan cakupan |
| --- | --- | --- |
| ENG-01 dan DATA-01 | PASS | 11 dari 11 tes Vitest, termasuk kasus 130 MPa, 0,16%, 81,25 GPa, CSV dan kesalahan penyimpanan |
| VIEW-01 | PASS | 840 dari 840 kombinasi tanpa luapan dokumen. 21 ukuran × 5 halaman × 2 bahasa × 4 peramban. Lihat matrix.json dan PNG setiap peramban |
| FLOW-01 | PASS | 8 dari 8 alur EN dan ID. Input salah, pergantian bahasa, draf, pengukuran, data sintetis, simpan ganda, CSV, buka, ubah nama, hapus, konversi dan grafik material |
| A11Y-01 | PASS otomatis | 40 pemindaian axe tanpa pelanggaran terdeteksi. Tab dan Spasi pada formulir. Uji sentuh dan rotasi melalui emulasi Chromium |
| OPS-01 | PASS dengan catatan | Instalasi terkunci, build, TypeScript dan lint. Enam peringatan Fast Refresh pada komponen UI bersama. Tidak ada galat lint |
| LIVE-01 | PASS | Lima rute, ikon dan identitas versi merespons HTTP 200. Uji interaktif di 1280 dan 360 piksel, ganti EN/ID, tampilkan sekan, muat delapan titik sintetis dan muat ulang. Tidak ada galat konsol yang terlihat |
| FIELD-01 | NOT TESTED | Safari iOS, Android fisik, pembaca layar, seluruh kombinasi pembesaran dan kinerja pengguna nyata |
| BIZ-01 | PENDING | Belum ada wawancara pembeli, transaksi, atau pembuktian harga |

Chrome 158.0.8127.88, Edge 159.0.4402.72, Firefox 142.0.1 dan WebKit 26.0 masing-masing lulus 105 pemeriksaan per bahasa. Viewport mencakup enam ponsel potret, lima lanskap, empat tablet, empat laptop dan dua desktop. Inspeksi visual memakai ringkasan tangkapan layar Chrome pada lima ukuran per bahasa. Pemeriksaan lebar tidak menjamin setiap elemen bebas tumpang tindih. Tidak dilakukan tinjauan independen pihak ketiga.

Lighthouse 12.8.2 di CI pada halaman awal dengan Worker lokal memberi skor performa 97 di simulasi ponsel dan 99 di desktop. LCP 2,14 dan 0,74 detik, CLS 0 pada keduanya. Aksesibilitas, praktik terbaik dan SEO masing-masing 100. Pada [iterasi sebelumnya](https://github.com/trustNOpeps/Mechlabs/actions/runs/51216034617), kinerja ponsel 79, aksesibilitas 96 dan praktik terbaik 96. Grafik kini dimuat saat diperlukan, ikon disertakan dan target tombol satuan diperbesar. Nilai lab dapat berubah antarpercobaan dan tidak mengukur INP lapangan.

## Rilis berikutnya

Jalankan ulang pemeriksaan di [release.md](release.md), gunakan Bun dengan lockfile dan NITRO_PRESET=vercel saat build Vercel. Perbarui revision.json sesuai SHA aplikasi, periksa URL pratinjau, lalu promosikan setelah lulus. Pertahankan X-Content-Type-Options nosniff, X-Frame-Options DENY dan Referrer-Policy strict-origin-when-cross-origin. Jika perlu, pulihkan deployment ini pada domain yang sama. Untuk kembali ke versi awal repositori, gunakan acuan db82cec tanpa menghapus data peramban.
