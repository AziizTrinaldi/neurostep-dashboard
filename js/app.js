// Menentukan halaman yang tampil dari alamat, dan mengatur perpindahannya.
// index.html             daftar pasien
// index.html#pasien/1    halaman satu pasien, bisa ditambah /latihan atau /sensor

const URUTAN = ["daftar", "ringkasan", "latihan", "sensor"];

function bacaAlamat() {
  const [bagian, id, sub] = location.hash.slice(1).split("/");
  const p = bagian === "pasien" && PASIEN.find(orang => orang.id === Number(id));
  if (!p) return { halaman: "daftar" };
  return { p, halaman: sub === "latihan" || sub === "sensor" ? sub : "ringkasan" };
}

function tampilkan() {
  const { p, halaman } = bacaAlamat();
  const isi = {
    daftar: () => halamanDaftar(),
    ringkasan: () => halamanPasien(p),
    latihan: () => halamanLatihan(p),
    sensor: () => halamanSensor(p)
  };
  document.getElementById("halaman").innerHTML = isi[halaman]();
  document.title = `${p ? p.nama : "Daftar pasien"}, NEUROSTEP`;
}

// Mengganti tampilan dengan transisi singkat. arah: "maju", "mundur", atau "diam".
// Browser lama, atau komputer yang animasinya dimatikan, langsung berganti tanpa transisi.
function gantiTampilan(arah, ganti) {
  const tanpaGerak = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || tanpaGerak) return ganti();
  document.documentElement.dataset.arah = arah;
  // Kalau transisi terpotong oleh klik berikutnya, halaman tetap berganti seperti biasa.
  document.startViewTransition(ganti).ready.catch(() => {});
}

// Nama di daftar "berpindah" menjadi judul halaman pasien, dan sebaliknya.
function tandaiNama(p) {
  document.querySelectorAll(".daftar a").forEach(a => {
    const cocok = p && a.hash === `#pasien/${p.id}`;
    a.firstElementChild.style.viewTransitionName = cocok ? "nama" : ""; // hanya satu nama pada satu waktu
  });
}

let sekarang = bacaAlamat();

addEventListener("hashchange", () => {
  const sebelum = sekarang;
  sekarang = bacaAlamat();
  isian = null; // pindah halaman membatalkan perubahan yang belum disimpan
  tandaiNama(sekarang.p);
  const maju = URUTAN.indexOf(sekarang.halaman) >= URUTAN.indexOf(sebelum.halaman);
  gantiTampilan(maju ? "maju" : "mundur", () => {
    tampilkan();
    tandaiNama(sebelum.p);
    scrollTo(0, 0);
  });
});

tampilkan();
