import { useEffect, useSyncExternalStore } from "react";

const translations: Record<string, string> = {
  "Fix highlighted input constraints before adding a point.":
    "Periksa kolom yang ditandai sebelum menambah titik.",
  "Synthetic Educational Curve (Not Measured)": "Kurva sintetis (bukan hasil pengukuran)",
  "Loaded synthetic educational dataset (unverified demo numbers).":
    "Contoh sintetis dimuat. Angkanya hanya untuk latihan.",
  "Cleared current workbench experiment table.": "Tabel pengukuran dikosongkan.",
  "Add at least one measurement before exporting CSV.":
    "Tambahkan pengukuran sebelum mengekspor CSV.",
  "Add at least one point before saving a run.": "Tambahkan titik sebelum menyimpan percobaan.",
  "Untitled Tensile Run": "Uji tarik tanpa judul",
  "MODULE 01 · UNIAXIAL TENSILE WORKBENCH": "MODUL 01 · UJI TARIK UNIAKSIAL",
  "Engineering Stress & Strain Workbench": "Tegangan dan regangan teknik",
  "Compute nominal stress σ = F / A₀ and nominal strain ε = ΔL / L₀ from original cross-section and gauge geometry. Complements Tensile Desk for undergraduate mechanics coursework.":
    "Hitung tegangan σ = F / A₀ dan regangan ε = ΔL / L₀ menggunakan luas penampang dan panjang ukur awal spesimen.",
  "Load Synthetic Sample Curve": "Muat kurva sintetis",
  "Reset Table": "Kosongkan tabel",
  "Storage Notice:": "Catatan penyimpanan:",
  "1. Entered Specimen Inputs": "1. Data spesimen",
  "INPUT PARAMETERS": "MASUKAN",
  "Axial Load": "Gaya aksial",
  "(require F ≥ 0)": "(F ≥ 0)",
  "Load unit": "Satuan gaya",
  "Original Cross-Sectional Area": "Luas penampang awal",
  "(require A₀ > 0)": "(A₀ > 0)",
  "Area unit": "Satuan luas",
  "Gauge Length": "Panjang ukur",
  Extension: "Pertambahan panjang",
  "Compute optional secant ratio": "Hitung modulus sekan",
  "(when ε > 0)": "(jika ε > 0)",
  "Single-point secant estimate, meaningful only in approximately linear elastic region; not verified material modulus.":
    "Kemiringan dari titik asal ke satu titik pengukuran. Gunakan hanya pada daerah elastis yang mendekati linear. Nilai ini belum membuktikan modulus Young.",
  "Add Measurement to Experiment Table": "Tambahkan ke tabel",
  "2. Derived Instant Readout": "2. Hasil perhitungan",
  "DERIVED OUTPUT": "HASIL",
  "Engineering Stress σ": "Tegangan teknik σ",
  "Engineering Strain ε": "Regangan teknik ε",
  "Percent elongation:": "Pertambahan panjang relatif:",
  "Optional Ratio E = σ / ε": "Modulus sekan E = σ / ε",
  "UNVERIFIED ESTIMATE": "ESTIMASI",
  "Undefined at ε = 0 (requires extension ΔL > 0 mm).":
    "Tidak terdefinisi saat ε = 0. Masukkan ΔL > 0 mm.",
  "Enter valid finite specimen numbers (F ≥ 0, A₀ > 0, L₀ > 0, ΔL ≥ 0) to view derived stress and strain.":
    "Periksa masukan. Gunakan F ≥ 0, A₀ > 0, L₀ > 0 dan ΔL ≥ 0.",
  "XY Engineering Stress–Strain Plot": "Grafik tegangan dan regangan teknik",
  "Plots derived σ (MPa) vs. derived ε (%) across": "Hubungan σ (MPa) dan ε (%) untuk",
  logged: "titik",
  point: "tercatat",
  points: "tercatat",
  "SYNTHETIC DEMO DATA — NOT MEASURED": "DATA SINTETIS, BUKAN HASIL PENGUKURAN",
  "Governing Definitions & Unit Conversions": "Definisi dan konversi satuan",
  "1 kN = 10³ N; 1 m² = 10⁶ mm². Dividing N by mm² yields N/mm² = 1 MPa (10⁶ Pa) directly.":
    "1 kN = 10³ N dan 1 m² = 10⁶ mm². Gaya dalam N dibagi luas dalam mm² menghasilkan MPa (1 N/mm² = 10⁶ Pa).",
  "Dimensionless ratio (mm/mm) referencing original gauge length L₀; ε(%) = 100 · ε.":
    "Regangan adalah rasio tanpa dimensi terhadap panjang ukur awal. ε(%) = 100 · ε.",
  "Origin-to-point secant slope (1 GPa = 10³ MPa). Invalid once yielding, seating compliance, or necking occurs.":
    "Kemiringan garis dari titik asal (1 GPa = 10³ MPa). Jangan gunakan untuk menaksir modulus Young jika terjadi luluh, kelonggaran penjepit, atau penyempitan setempat.",
  "Experiment Run Identifier & Export Base Name": "Nama percobaan dan berkas",
  "e.g., Lab 02 Al-Specimen Trial 1": "Misalnya, Praktikum 02 Aluminium 1",
  "CSV output file:": "Berkas CSV:",
  "(includes explicit unit columns)": "(termasuk kolom satuan)",
  "Save Run to Browser": "Simpan di peramban",
  "Export CSV (": "Ekspor CSV (",
  "View Saved Runs →": "Lihat arsip →",
  "Experiment Measurement Log (": "Tabel pengukuran (",
  "Entered Input Columns: F, A₀, L₀, ΔL": "Masukan: F, A₀, L₀, ΔL",
  "Derived Result Columns: σ, ε, ε(%), E_sec": "Hasil: σ, ε, ε(%), E_sec",
  "No points logged yet. Enter specimen measurements above and select":
    "Belum ada titik. Isi data spesimen lalu pilih",
  ", or load the synthetic sample dataset to inspect curve behavior.":
    ", atau muat contoh sintetis untuk melihat bentuk kurva.",
  Origin: "Asal",
  "Input F": "Masukan F",
  "Input A₀": "Masukan A₀",
  "Input L₀ (mm)": "Masukan L₀ (mm)",
  "Input ΔL (mm)": "Masukan ΔL (mm)",
  "Derived σ (MPa)": "Hasil σ (MPa)",
  "Derived ε (mm/mm)": "Hasil ε (mm/mm)",
  "Derived ε (%)": "Hasil ε (%)",
  "Secant E (GPa)*": "E sekan (GPa)*",
  Action: "Tindakan",
  Synthetic: "Sintetis",
  Entered: "Manual",
  "*Secant E column: single-point secant estimate, meaningful only in approximately linear elastic region; not verified material modulus.":
    "*E sekan dihitung dari satu titik. Gunakan hanya di daerah elastis mendekati linear. Nilai ini belum membuktikan modulus Young.",
  "Must be empty or a finite number > 0.": "Kosongkan atau isi angka positif.",
  "Material name is required.": "Nama material wajib diisi.",
  "Removed material record from browser storage.": "Data material dihapus dari peramban.",
  "Density ρ": "Massa jenis ρ",
  "Young's Modulus E": "Modulus Young E",
  "Yield Strength σ_y": "Kekuatan luluh σ_y",
  "MODULE 03 · SPECIMEN PROPERTY WORKSHEET": "MODUL 03 · SIFAT SPESIMEN",
  "USER-ENTERED / UNVERIFIED": "DATA PENGGUNA BELUM DIVERIFIKASI",
  "Material Compare": "Bandingkan material",
  "MechLabs never pre-populates or fabricates reference material properties. Enter values from your own textbook, lab handout, or manufacturer datasheet along with source provenance, then compare two records side by side.":
    "Masukkan sifat material dari buku, lembar praktikum, atau lembar data produsen. Catat sumbernya, lalu pilih dua spesimen untuk dibandingkan.",
  "User Material Records (": "Data material (",
  "New Blank Record": "Tambah material",
  "All records cleared. Create a new record below or reload starter empty placeholders.":
    "Belum ada material. Isi formulir di bawah untuk menambahkan data.",
  "user-entered / unverified": "belum diverifikasi",
  "No numeric properties entered yet": "Belum ada nilai",
  "Edit Selected Record": "Edit data terpilih",
  "Create New User Record": "Tambah data material",
  "Material / Specimen Name (required)": "Nama material atau spesimen (wajib)",
  "e.g., Cold-drawn specimen (Course Handout Table 2)": "Misalnya, Baja tarik dingin (Tabel 2)",
  "Density (kg/m³, opt.)": "Massa jenis (kg/m³, opsional)",
  Optional: "Opsional",
  "Young's E (GPa, opt.)": "Modulus Young (GPa, opsional)",
  "Yield σ_y (MPa, opt.)": "Kekuatan luluh (MPa, opsional)",
  "Provenance / Citation Note (optional)": "Sumber atau kutipan (opsional)",
  "e.g., Beer & Johnston 8th ed. p. 742, or Lab Sheet #3":
    "Misalnya, Beer dan Johnston edisi 8 hlm. 742",
  "Save Changes to Record": "Simpan perubahan",
  "Add User Material Record": "Simpan material",
  "Side-by-Side Specimen Comparison": "Perbandingan spesimen",
  "Bar charts render strictly for properties that have user-entered numbers in both selected records.":
    "Grafik hanya menampilkan sifat yang memiliki nilai pada kedua spesimen.",
  "Selection A": "Pilihan A",
  "Selection B": "Pilihan B",
  "SPECIMEN A": "SPESIMEN A",
  "SPECIMEN B": "SPESIMEN B",
  "No record selected": "Belum dipilih",
  "Density:": "Massa jenis:",
  "Not entered": "Belum diisi",
  "Young's E:": "Modulus Young:",
  "Yield σ_y:": "Kekuatan luluh:",
  "Provenance:": "Sumber:",
  "None recorded": "Belum dicatat",
  "No Shared Numeric Fields Entered Yet": "Belum ada sifat yang bisa dibandingkan",
  "Enter at least one matching numeric property (density, Young's modulus, or yield strength) on both Selection A and Selection B to render comparative bar charts.":
    "Isi sifat yang sama pada kedua spesimen, misalnya massa jenis, modulus Young, atau kekuatan luluh.",
  "Comparative Bar Charts (": "Grafik perbandingan (",
  shared: "jenis",
  property: "sifat",
  properties: "sifat",
  "— user-entered / unverified)": "dari data yang belum diverifikasi)",
  "Newton (SI derived)": "Newton (turunan SI)",
  "Pound-force (avoirdupois)": "Pon gaya (avoirdupois)",
  "Pounds per square inch (lbf/in²)": "Pon gaya per inci persegi (lbf/in²)",
  "Centimeter (10⁻² m)": "Sentimeter (10⁻² m)",
  "Meter (SI base)": "Meter (satuan pokok SI)",
  "International inch (25.4 mm exact)": "Inci internasional (tepat 25,4 mm)",
  "MODULE 02 · DIMENSIONAL CONVERSION LAB": "MODUL 02 · KONVERSI SATUAN",
  "Engineering Unit Lab": "Konversi satuan teknik",
  "Real-time bidirectional conversions for axial force, mechanical stress, and specimen length using exact international definitions.":
    "Konversikan gaya aksial, tegangan, dan panjang spesimen berdasarkan definisi satuan internasional.",
  "Significant Figures": "Angka penting",
  "Significant figures": "Angka penting",
  sf: "AP",
  "Force (N ↔ kN ↔ lbf)": "Gaya (N ↔ kN ↔ lbf)",
  "AXIAL LOAD": "GAYA AKSIAL",
  "Input Force Magnitude": "Besar gaya",
  "Force input unit": "Satuan gaya",
  "Enter a finite numeric force value.": "Masukkan nilai gaya yang valid.",
  "Exact factor: 1 lbf = 0.45359237 kg × 9.80665 m/s² =":
    "Faktor eksak 1 lbf = 0,45359237 kg × 9,80665 m/s² =",
  "Stress (MPa ↔ Pa ↔ GPa ↔ psi)": "Tegangan (MPa ↔ Pa ↔ GPa ↔ psi)",
  "PRESSURE / STRESS": "TEKANAN / TEGANGAN",
  "Input Stress Magnitude": "Besar tegangan",
  "Stress input unit": "Satuan tegangan",
  "Enter a finite numeric stress value.": "Masukkan nilai tegangan yang valid.",
  "Exact factor: 1 psi = 1 lbf / (0.0254 m)² ≈": "Konversi 1 psi = 1 lbf / (0,0254 m)² ≈",
  "Length (mm ↔ cm ↔ m ↔ in)": "Panjang (mm ↔ cm ↔ m ↔ in)",
  GEOMETRY: "GEOMETRI",
  "Input Length Magnitude": "Nilai panjang",
  "Length input unit": "Satuan panjang",
  "Enter a finite numeric length value.": "Masukkan nilai panjang yang valid.",
  "Exact factor: 1 in =": "Faktor eksak 1 in =",
  "mm (1959 international yard and pound agreement)":
    "mm (kesepakatan internasional yard dan pon 1959)",
  "Run name cannot be empty.": "Nama percobaan wajib diisi.",
  "MODULE 04 · BROWSER-LOCAL EXPERIMENT ARCHIVE": "MODUL 04 · ARSIP LOKAL",
  "Saved Runs": "Arsip percobaan",
  "Review, rename, export to CSV, or delete saved tensile experiments. Runs survive page refreshes on this browser profile without any cloud account or server transmission.":
    "Buka, ganti nama, ekspor, atau hapus percobaan. Data tersimpan di profil peramban ini tanpa akun.",
  "Privacy & Durability Note:": "Privasi dan penyimpanan:",
  "All runs are stored exclusively in this browser's":
    "Percobaan hanya tersimpan di peramban ini melalui",
  "0 NETWORK CALLS": "DATA LOKAL",
  "Storage Error:": "Penyimpanan bermasalah:",
  "Reading browser localStorage…": "Membaca arsip…",
  "Archive Empty": "Arsip kosong",
  "No saved runs in this browser": "Belum ada percobaan tersimpan",
  "Log tensile measurements in the Engineering Workbench and select":
    "Catat pengukuran di halaman uji tarik lalu pilih",
  "to persist experiments across reloads.":
    "agar data tetap tersedia setelah halaman dimuat ulang.",
  "Open Engineering Workbench": "Buka uji tarik",
  "New run name": "Nama percobaan baru",
  Save: "Simpan",
  Cancel: "Batal",
  "Contains Synthetic Demo Data": "Memuat data sintetis",
  "User-Entered Run": "Data pengguna",
  Saved: "Disimpan",
  "· Peak σ =": "· Puncak σ =",
  "MPa · Max ε =": "MPa · Maks. ε =",
  "Load in Workbench": "Buka di uji tarik",
  Rename: "Ganti nama",
  Delete: "Hapus",
  "Delete saved experiment run?": "Hapus percobaan ini?",
  "This permanently removes": "Anda akan menghapus",
  "points) from your browser's localStorage. Export a CSV first if you still need the numbers.":
    "titik) dari peramban secara permanen. Ekspor CSV terlebih dahulu bila datanya masih diperlukan.",
  "Confirm Delete": "Ya, hapus",
  "DOCUMENTATION · PROVENANCE & LIMITATIONS": "DOKUMENTASI · SUMBER DAN BATASAN",
  "EDUCATIONAL BUILD · UNCERTIFIED": "UNTUK BELAJAR · TANPA SERTIFIKASI",
  "About MechLabs": "Tentang MechLabs",
  "Independent engineering-learning web toolkit built for":
    "Aplikasi belajar teknik mesin yang dikembangkan untuk",
  "(undergraduate mechanical engineering study) as a calm, rigorous companion to the":
    "sebagai pendamping",
  "Tensile Desk": "Tensile Desk",
  "project.": ".",
  "Important Scope & Safety Notice": "Ruang lingkup dan keselamatan",
  "MechLabs is an": "MechLabs merupakan",
  "independent student educational project": "proyek belajar mandiri",
  not: "tidak",
  "affiliated with an accredited testing laboratory, university certification body, or standards organization, and it does":
    "berafiliasi dengan laboratorium terakreditasi, lembaga sertifikasi universitas, atau organisasi standar. MechLabs juga",
  "claim compliance with ASTM, ISO, DIN, or JIS testing protocols. Do not use outputs from this application for safety-critical design, structural sign-off, commercial quality assurance, or certified material qualification.":
    "mengklaim kepatuhan terhadap ASTM, ISO, DIN, atau JIS. Jangan gunakan hasilnya untuk desain kritis, pengesahan struktur, jaminan mutu komersial, atau sertifikasi material.",
  "Governing Equations": "Persamaan dasar",
  "Engineering Stress: σ = F / A₀": "Tegangan teknik σ = F / A₀",
  "Axial force": "Gaya aksial",
  "converted to Newtons divided by original undeformed cross-sectional area":
    "dalam newton dibagi luas penampang awal",
  ", yielding": ", menghasilkan",
  "Engineering Strain: ε = ΔL / L₀": "Regangan teknik ε = ΔL / L₀",
  "Axial gauge extension": "Pertambahan panjang",
  "(mm) divided by original gauge length": "dalam mm dibagi panjang ukur awal",
  "(mm). Reported both as dimensionless ratio and percentage":
    "(mm). Hasil disajikan sebagai rasio dan persentase",
  "Single-Point Secant Estimate: E_sec = σ / ε (for ε > 0)":
    "Estimasi sekan satu titik E_sec = σ / ε (ε > 0)",
  "Computes the straight-line slope from the origin": "Kemiringan garis dari titik asal",
  "to a single point. Meaningful only inside an approximately linear-elastic region after toe/slack compensation; never a verified Young's modulus.":
    "ke satu titik pengukuran. Hanya bermakna pada daerah elastis mendekati linear setelah koreksi kelonggaran awal. Nilai ini belum membuktikan modulus Young.",
  "Unit Conversion Traceability": "Dasar konversi satuan",
  "Length:": "Panjang:",
  "exact (1959 international yard and pound definition),":
    "eksak (definisi internasional tahun 1959),",
  "Force:": "Gaya:",
  "exact.": "eksak.",
  "Stress:": "Tegangan:",
  "Physical & Numerical Limitations": "Batasan fisik dan numerik",
  "Nominal vs. True Stress/Strain:": "Besaran teknik dan sejati:",
  "Calculations use initial geometry (": "Perhitungan memakai geometri awal (",
  ") rather than instantaneous cross-section or logarithmic true strain":
    "), tanpa menghitung luas sesaat atau regangan sejati logaritmik",
  "Machine Compliance & Grip Slip:": "Kelenturan mesin dan selip penjepit:",
  "Crosshead displacement includes load-train stiffness unless measured directly on the gauge section with an extensometer.":
    "Perpindahan kepala mesin dapat mencakup deformasi sistem pembebanan. Gunakan ekstensometer pada panjang ukur untuk mengukur pertambahan panjang spesimen.",
  "Zero Built-in Material Database:": "Sumber sifat material:",
  "Material Compare intentionally ships empty placeholders so students cite real handbooks or lab sheets rather than trusting unverified web constants.":
    "Masukkan nilai dari buku rujukan atau lembar praktikum dan catat sumbernya. Contoh spesimen tidak memuat nilai acuan.",
  "Browser-Only Persistence:": "Penyimpanan lokal:",
  "Experiments live only in": "Data hanya tersimpan di",
  "on your current device and browser profile, with no cloud sync or account login.":
    "pada perangkat dan profil peramban ini, tanpa akun atau sinkronisasi daring.",
  "Author & Source Profile": "Pengembang dan kode sumber",
  "Built for Hamka (": "Dibuat untuk Hamka (",
  ") — undergraduate mechanical engineering portfolio & learning tools.":
    ") sebagai bagian dari portofolio dan sarana belajar teknik mesin.",
  "Page not found": "Halaman tidak ditemukan",
  "The page you're looking for doesn't exist or has been moved.":
    "Halaman ini sudah dipindahkan atau tidak tersedia.",
  "Go home": "Ke beranda",
  "This page didn't load": "Halaman gagal dimuat",
  "Something went wrong on our end. You can try refreshing or head back home.":
    "Coba muat ulang halaman atau kembali ke beranda.",
  "Try again": "Coba lagi",
  Workbench: "Uji tarik",
  "Engineering σ–ε & secant check": "Tegangan, regangan dan sekan",
  "Unit Lab": "Konversi",
  "Force, stress & length factors": "Gaya, tegangan dan panjang",
  "User-defined specimen records": "Data spesimen pengguna",
  "Browser localStorage archive": "Arsip lokal peramban",
  About: "Panduan",
  "Formulas, scope & provenance": "Rumus, batasan dan sumber",
  "Skip to main workspace": "Lewati ke area kerja",
  "by haammkaki": "oleh haammkaki",
  "Primary navigation": "Navigasi utama",
  "EDUCATIONAL TOOLKIT · LOCAL ONLY": "UNTUK BELAJAR · LOKAL",
  "Mobile navigation": "Navigasi seluler",
  "Engineering tool rail": "Daftar alat teknik",
  "Instrument Modules": "Modul",
  "Core Relations": "Rumus utama",
  "Scope & Traceability": "Ruang lingkup dan sumber",
  "Independent undergraduate study companion to Tensile Desk. Uncertified calculations; data stays in this browser’s localStorage.":
    "Pendamping belajar Tensile Desk. Hasil belum tersertifikasi. Data tersimpan di peramban ini.",
  "XY Plot Canvas · Idle": "Grafik XY kosong",
  "Add one or more measurements—or load the marked synthetic curve—to plot derived engineering stress σ (MPa) against derived engineering strain ε (%).":
    "Tambahkan pengukuran atau muat contoh sintetis untuk melihat hubungan tegangan teknik σ (MPa) dengan regangan teknik ε (%).",
  "Derived Engineering Strain ε (%)": "Regangan teknik ε (%)",
  "Derived Stress σ (MPa)": "Tegangan σ (MPa)",
  "Point #": "Titik #",
  "Synthetic Demo": "Contoh sintetis",
  "User Input": "Data pengguna",
  "Entered: F=": "Masukan F=",
  "Geometry: A₀=": "Geometri A₀=",
  "Derived σ:": "Hasil σ:",
  "Derived ε:": "Hasil ε:",
  "Engineering σ vs. ε (contains synthetic demo points)":
    "Tegangan dan regangan (memuat titik sintetis)",
  "Engineering σ (MPa) vs. ε (%) — sorted by strain":
    "Tegangan σ (MPa) dan regangan ε (%) diurutkan menurut regangan",
  "Specimen A (Placeholder — add your own textbook/datasheet values)":
    "Spesimen A (isi dari buku atau lembar data)",
  "Specimen B (Placeholder — add your own textbook/datasheet values)":
    "Spesimen B (isi dari buku atau lembar data)",
  "Specimen C (Placeholder — add your own textbook/datasheet values)":
    "Spesimen C (isi dari buku atau lembar data)",
  "Browser localStorage is full. Delete older saved runs or export your CSV before continuing.":
    "Penyimpanan penuh. Ekspor CSV sebelum menghapus arsip lama.",
  "Browser localStorage access is blocked (private window or site storage permissions). Changes apply only in memory for this tab.":
    "Penyimpanan diblokir. Perubahan hanya berlaku pada tab ini.",
  "Could not access browser localStorage. Your data could not be persisted on this device.":
    "Penyimpanan tidak dapat diakses. Perubahan belum tersimpan.",
  "Storage is only available in the browser.": "Penyimpanan hanya tersedia di peramban.",
  "Enter a finite number for load F.": "Masukkan angka untuk gaya F.",
  "Load F must be ≥ 0.": "Gaya F harus ≥ 0.",
  "Enter a finite number for original area A0.": "Masukkan angka untuk luas awal A₀.",
  "Original area A0 must be > 0.": "Luas awal A₀ harus > 0.",
  "Enter a finite number for gauge length L0.": "Masukkan angka untuk panjang ukur L₀.",
  "Original gauge length L0 must be > 0 mm.": "Panjang ukur L₀ harus > 0 mm.",
  "Enter a finite number for extension ΔL.": "Masukkan angka untuk pertambahan panjang ΔL.",
  "Extension ΔL must be ≥ 0 mm.": "Pertambahan panjang ΔL harus ≥ 0 mm.",
  ". It is": " . Proyek ini",
  ". Clearing site data or using private browsing removes local records—export CSV copies for lab reports you need to keep permanently.":
    ". Menghapus data situs atau menutup sesi privat dapat menghilangkan arsip. Ekspor CSV untuk menyimpan salinan.",
  "Stored data is invalid. Original preserved.":
    "Data tersimpan tidak valid. Salinan asli tetap utuh.",
  "Storage changed in another tab. Export changes and reload.":
    "Data berubah di tab lain. Ekspor perubahan lalu muat ulang.",
  "Outside numeric range.": "Di luar rentang angka.",
};
const key = "mechlabs.lang";
let current = false;
if (typeof window !== "undefined") {
  try {
    current = localStorage.getItem(key) === "id";
  } catch {
    /* session only */
  }
}
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function change(next: boolean) {
  current = next;
  try {
    localStorage.setItem(key, next ? "id" : "en");
  } catch {
    /* session only */
  }
  listeners.forEach((listener) => listener());
}
export function useLanguage() {
  const id = useSyncExternalStore(
    subscribe,
    () => current,
    () => false,
  );
  useEffect(() => {
    document.documentElement.lang = id ? "id" : "en";
  }, [id]);
  return { id, change, t: (en: string) => (id ? (translations[en] ?? en) : en) };
}
