// Semua isi file ini adalah DATA CONTOH. Bukan data pasien sungguhan.

// Nilai normal dari proposal, Bab 2 (Mobbs et al., 2025; Ropper et al., 2023).
const NORMAL = {
  kecepatan: [1.16, 1.35], // m/s
  langkah: [0.60, 0.73],   // m
  menumpu: 60              // persen, "sekitar 60%"
};

// Contoh usulan latihan tiap tahap. HARUS diperiksa fisioterapis sebelum dipakai.
// Tahap mengikuti tahap Brunnstrom peserta di penelitiannya. Semuanya dilatih 5 hari seminggu.
//   Chang dkk., 2026. PLoS ONE.            doi.org/10.1371/journal.pone.0348765  (peserta tahap 3)
//   Li dkk., 2026. Healthcare 14, 985.     doi.org/10.3390/healthcare14080985    (peserta tahap 4 ke atas)
//   Son dkk., 2014. J. Phys. Ther. Sci.    doi.org/10.1589/jpts.26.1267          (peserta tahap 3 ke atas)
//   Lee & Seo, 2014. J. Phys. Ther. Sci.   doi.org/10.1589/jpts.26.517           (rata-rata tahap 4,8 dan 5,1)
const LATIHAN = {
  3: [
    { nama: "Berdiri dengan lutut sedikit ditekuk", takaran: "2–3 set, 1,5–3 menit", sumber: "Chang dkk., 2026" },
    { nama: "Melangkah ke samping", takaran: "2–3 set, 5–8 langkah", sumber: "Chang dkk., 2026" },
    { nama: "Melangkah maju dan mundur", takaran: "2–3 set, 5 langkah", sumber: "Chang dkk., 2026" }
  ],
  4: [
    { nama: "Dorong beban dengan kaki lemah (duduk)", takaran: "3 set, 8–10 kali", sumber: "Son dkk., 2014" },
    { nama: "Satu kaki di papan keseimbangan", takaran: "30 menit", sumber: "Li dkk., 2026" }
  ],
  5: [
    { nama: "Naik turun tangga rendah (10 cm)", takaran: "30 menit", sumber: "Lee & Seo, 2014" },
    { nama: "Satu kaki di papan keseimbangan", takaran: "30 menit", sumber: "Li dkk., 2026" }
  ]
};

// kecepatan: hasil tiap sesi, dari sesi pertama sampai sesi terakhir.
// tahap:     perkiraan tahap Brunnstrom (3, 4, atau 5).
// beban:     persen = jumlah pembacaan 8 FSR satu kaki / jumlah pembacaan 16 FSR x 100.
// tekanan:   pembacaan tiap FSR, dalam persen yang sama. Jumlah 8 titik harus sama dengan beban.
//            Urutan: ibu jari, pangkal jari dari dalam ke luar (4), tengah sisi luar, tumit (2).
// gerak:     [kecepatan sudut dalam °/s, percepatan dalam m/s²], nilai tertinggi di sesi terakhir.
//            Angka contohnya tanpa pengaruh gravitasi. Sensor LSM6DS3 mengirim percepatan dalam g (1 g = 9,81 m/s²).
const PASIEN = [
  {
    id: 1,
    nama: "Ibu Sulastri",
    umur: 58,
    sisiLemah: "kiri",
    tahap: 4,
    tanggal: "21 Desember 2026",
    kesimpulan: "Membaik, beban dominan di kaki kanan",
    beban: { kiri: 38, kanan: 62 },
    kecepatan: [0.38, 0.41, 0.40, 0.46, 0.50, 0.53, 0.58, 0.62],
    langkah: 0.41,
    menumpu: { kiri: 56, kanan: 67 },
    tekanan: { kiri: [2, 4, 5, 5, 6, 6, 5, 5], kanan: [7, 8, 8, 7, 6, 4, 11, 11] },
    gerak: {
      pinggang: [42, 2.4],
      paha: { kiri: [88, 4.2], kanan: [124, 5.6] },
      betis: { kiri: [176, 8.1], kanan: [252, 10.9] },
      punggungKaki: { kiri: [231, 12.4], kanan: [338, 16.8] }
    }
  },
  {
    id: 2,
    nama: "Pak Hendra",
    umur: 64,
    sisiLemah: "kanan",
    tahap: 3,
    tanggal: "22 Desember 2026",
    kesimpulan: "Menurun sejak sesi 2, beban dominan di kaki kiri",
    beban: { kiri: 64, kanan: 36 },
    kecepatan: [0.55, 0.57, 0.56, 0.54, 0.51],
    langkah: 0.37,
    menumpu: { kiri: 69, kanan: 55 },
    tekanan: { kiri: [7, 8, 9, 7, 6, 5, 11, 11], kanan: [2, 4, 4, 5, 6, 6, 4, 5] },
    gerak: {
      pinggang: [38, 2.1],
      paha: { kiri: [112, 5.1], kanan: [74, 3.7] },
      betis: { kiri: [228, 9.8], kanan: [149, 7.0] },
      punggungKaki: { kiri: [305, 15.1], kanan: [196, 10.6] }
    }
  },
  {
    id: 3,
    nama: "Ibu Maryam",
    umur: 61,
    sisiLemah: "kanan",
    tahap: 4,
    tanggal: "23 Desember 2026",
    kesimpulan: "Membaik, beban dominan di kaki kiri",
    beban: { kiri: 57, kanan: 43 },
    kecepatan: [0.44, 0.48, 0.52, 0.55, 0.61, 0.66],
    langkah: 0.44,
    menumpu: { kiri: 65, kanan: 58 },
    tekanan: { kiri: [6, 8, 7, 6, 5, 4, 10, 11], kanan: [3, 5, 6, 5, 5, 5, 7, 7] },
    gerak: {
      pinggang: [44, 2.5],
      paha: { kiri: [128, 5.8], kanan: [101, 4.7] },
      betis: { kiri: [259, 11.2], kanan: [204, 9.0] },
      punggungKaki: { kiri: [347, 17.3], kanan: [268, 13.7] }
    }
  },
  {
    id: 4,
    nama: "Pak Yohanes",
    umur: 55,
    sisiLemah: "kiri",
    tahap: 5,
    tanggal: "22 Desember 2026",
    kesimpulan: "Membaik, beban hampir seimbang",
    beban: { kiri: 46, kanan: 54 },
    kecepatan: [0.70, 0.74, 0.79, 0.83, 0.86],
    langkah: 0.52,
    menumpu: { kiri: 60, kanan: 63 },
    tekanan: { kiri: [4, 6, 6, 5, 5, 4, 8, 8], kanan: [6, 7, 7, 6, 5, 4, 9, 10] },
    gerak: {
      pinggang: [47, 3.0],
      paha: { kiri: [134, 6.3], kanan: [149, 6.9] },
      betis: { kiri: [277, 12.1], kanan: [304, 13.2] },
      punggungKaki: { kiri: [371, 18.6], kanan: [409, 20.1] }
    }
  },
  {
    id: 5,
    nama: "Pak Rusli",
    umur: 67,
    sisiLemah: "kiri",
    tahap: 3,
    tanggal: "23 Desember 2026",
    kesimpulan: "Menurun, beban dominan di kaki kanan",
    beban: { kiri: 34, kanan: 66 },
    kecepatan: [0.35, 0.38, 0.42, 0.39],
    langkah: 0.31,
    menumpu: { kiri: 54, kanan: 72 },
    tekanan: { kiri: [1, 3, 4, 5, 6, 7, 4, 4], kanan: [7, 9, 9, 7, 6, 5, 12, 11] },
    gerak: {
      pinggang: [35, 1.8],
      paha: { kiri: [58, 3.0], kanan: [97, 4.5] },
      betis: { kiri: [117, 5.6], kanan: [198, 8.4] },
      punggungKaki: { kiri: [152, 8.7], kanan: [264, 13.0] }
    }
  },
  {
    id: 6,
    nama: "Ibu Ratna",
    umur: 60,
    sisiLemah: "kanan",
    tahap: 4,
    tanggal: "21 Desember 2026",
    kesimpulan: "Tetap, beban dominan di kaki kiri",
    beban: { kiri: 59, kanan: 41 },
    kecepatan: [0.47, 0.50, 0.53, 0.53],
    langkah: 0.39,
    menumpu: { kiri: 66, kanan: 57 },
    tekanan: { kiri: [6, 8, 8, 6, 5, 4, 11, 11], kanan: [3, 4, 5, 5, 6, 5, 6, 7] },
    gerak: {
      pinggang: [39, 2.2],
      paha: { kiri: [115, 5.2], kanan: [80, 3.9] },
      betis: { kiri: [233, 10.0], kanan: [161, 7.4] },
      punggungKaki: { kiri: [311, 15.4], kanan: [212, 11.3] }
    }
  }
];
