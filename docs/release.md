# MechLabs · catatan kandidat rilis

Acuan GitHub db82cec545c7e001b75ec664ab74d87e9d31f8fd. Demo Lovable terpisah dari repositori. Header demo menyebut trustNOpeps, sedangkan versi GitHub menyebut haammkaki. Jangan menimpa proyek Lovable sebelum membandingkan sumber terbaru. Pertahankan tautan portofolio ke demo lama sampai URL baru terverifikasi.

## Arsitektur dan batas data

React dan TanStack Start menampilkan lima rute. Perhitungan deterministik berada di src/lib/engineering.ts. Penyimpanan lokal memakai kunci v1 yang sama, dengan kolom draf tambahan opsional. Tidak ada API penyimpanan, akun, atau migrasi server. Font eksternal masih dapat menghasilkan permintaan jaringan. Jangan gunakan profil bersama untuk data sensitif. Tidak ada jaminan transaksi atomik di antara beberapa tab.

## Protokol penerimaan

| ID | Prioritas | Pemeriksaan dan bukti yang diperlukan |
| --- | --- | --- |
| ENG-01 | P1 | Jalankan bun run test. Periksa 6500 N / 50 mm² = 130 MPa, 0,08 / 50 = 0,0016 dan 130 / 0,0016 = 81.250 MPa. Periksa pula regangan nol dan satuan alternatif. |
| DATA-01 | P1 | Uji JSON rusak, struktur salah, tab kedua, CSV dan data sintetis di src/lib/release.test.ts. Data lama harus tetap utuh bila penulisan ditolak. |
| VIEW-01 | P1 | Jalankan qa/check.py melalui Tests. Periksa matrix.json pada artefak workbench-layout. Tiap baris memuat rute, bahasa, lebar, tinggi, dan lebar dokumen. Nilai terakhir tidak boleh melampaui lebar layar. |
| FLOW-01 | P1 | Di Chrome, ubah data, ganti bahasa, muat ulang, simpan dua kali, ekspor, buka arsip, periksa konversi dan material. Bandingkan hasil EN dan ID. |
| A11Y-01 | P1 | Periksa keluaran axe, navigasi keyboard, fokus, kontras dan pengumuman pesan. Hasil otomatis saja tidak membuktikan kepatuhan WCAG. |
| OPS-01 | P1 | Jalankan bun install --frozen-lockfile, bun run build, bunx tsc --noEmit dan bunx eslint src. Periksa SHA alur kerja, tautan langsung serta versi publik sebelum mengalihkan portofolio. |

[Baseline sebelum terjemahan](https://github.com/trustNOpeps/Mechlabs/actions/runs/51214366188) mencakup 105 ukuran halaman EN tanpa luapan dokumen. [Hasil per revisi](https://github.com/trustNOpeps/Mechlabs/actions/workflows/tests.yml) tersedia di GitHub Actions. Gambar layar menggunakan data latihan. Angka performa pengguna nyata memerlukan pengukuran terpisah.

## Pemulihan

Sebelum rilis, ekspor percobaan pada domain asal dan simpan versi produksi sebelumnya. Jika angka berubah tanpa alasan, data hilang, atau salah satu rute gagal, tahan pengalihan. Setelah rilis, pulihkan artefak sebelumnya pada host yang sama dan gunakan git revert atas commit penggabungan jika diperlukan. Jangan bersihkan localStorage. Uji kembali dengan salinan data terpisah.

## Kelayakan

Sasaran pertama adalah mahasiswa dan asisten praktikum yang perlu menelusuri satuan dari pengukuran ke CSV. Instron Bluehill menjadi pembanding untuk ekspor data mentah dan hasil. MechLabs tidak mengendalikan mesin uji. Pertahankan fitur dasar gratis. Hipotesis berbayar berupa templat laporan kelas dan panduan pengajar. Uji dua harga per kelas per semester, Rp150.000 dan Rp300.000, tanpa transaksi. Harga ini asumsi eksperimen. Rekrut lima pengajar dengan izin. Lanjutkan jika empat dapat menyelesaikan tugas tanpa bantuan dan dua bersedia menjadwalkan uji coba berbayar. Jika tidak, revisi alur atau hentikan paket. Belum ada bukti permintaan, biaya dukungan, atau margin aktual.

## Referensi

- [Definisi tegangan dan regangan teknik](https://eng.libretexts.org/Bookshelves/Materials_Science/TLP_Library_II/5%3A_Mechanical_Testing_of_Metals/5.3%3A_True_and_Nominal_Stresses_and_Strains)
- [NIST SP 811, Appendix B.8](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8)
- [Instron Bluehill Universal](https://www.instron.com/en/products/materials-testing-software/Bluehill-Universal/)
