// Menentukan halaman yang tampil dari alamat, dan mengatur perpindahannya.
// index.html             halaman pembuka
// index.html#daftar      daftar pasien
// index.html#pasien/1    halaman satu pasien, bisa ditambah /latihan atau /sensor
// index.html#sesi        rekam sesi baru, bisa ditambah nomor pasien (#sesi/1)

const HALAMAN = {
  beranda: { isi: halamanBeranda, pasang: pasangBeranda },
  daftar: { isi: halamanDaftar, pasang: pasangDaftar },
  ringkasan: { isi: halamanPasien, pasang: pasangPasien },
  latihan: { isi: halamanLatihan, pasang: pasangPasien },
  sensor: { isi: halamanSensor, pasang: pasangPasien },
  sesi: { isi: halamanSesi, pasang: pasangSesi }
};

function bacaAlamat() {
  const [bagian, id, sub] = location.hash.slice(1).split("/");
  const pasien = PASIEN.find(orang => orang.id === Number(id));
  if (bagian === "sesi") return { halaman: "sesi", pasien };
  const p = bagian === "pasien" && pasien;
  if (p) return { p, halaman: sub === "latihan" || sub === "sensor" ? sub : "ringkasan" };
  return { halaman: bagian === "daftar" ? "daftar" : "beranda" };
}

function tampilkan() {
  const alamat = bacaAlamat();
  const { p, halaman } = alamat;
  document.body.dataset.halaman = halaman;
  document.getElementById("halaman").innerHTML = bilahAtas(alamat) + HALAMAN[halaman].isi(p);
  HALAMAN[halaman].pasang(p);
  tampilkanPanduan(alamat);
  const judul = { daftar: "Daftar pasien, ", sesi: "Sesi baru, " };
  document.title = `${p ? `${p.nama}, ` : judul[halaman] || ""}NEUROSTEP`;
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

// Nama dan panggung di daftar "berpindah" ke halaman pasien, dan sebaliknya.
// Dari halaman pembuka, panggungnya berpindah ke kartu pertama.
function tandai({ p, halaman }) {
  document.querySelectorAll(".prioritas .panggung, .halaman-daftar .nama").forEach(el => { el.style.viewTransitionName = ""; });
  const tautan = p ? document.querySelector(`.halaman-daftar a[href="#pasien/${p.id}"]`)
    : halaman === "beranda" ? document.querySelector(".kartu") : null;
  if (!tautan) return;
  if (p) tautan.querySelector(".nama").style.viewTransitionName = "nama";
  const kecil = tautan.querySelector(".panggung");
  if (kecil) kecil.style.viewTransitionName = "panggung";
}

const URUTAN = ["beranda", "daftar", "sesi", "ringkasan", "latihan", "sensor"];
let sekarang = bacaAlamat();
mulaiSesi(sekarang);

addEventListener("hashchange", () => {
  const sebelum = sekarang;
  sekarang = bacaAlamat();
  isian = null; // pindah halaman membatalkan perubahan yang belum disimpan
  mulaiSesi(sekarang);
  const beda = URUTAN.indexOf(sekarang.halaman) - URUTAN.indexOf(sebelum.halaman)
    || urutanPasien().indexOf(sekarang.p) - urutanPasien().indexOf(sebelum.p);
  tandai(sekarang);
  gantiTampilan(beda < 0 ? "mundur" : "maju", () => {
    tampilkan();
    tandai(sebelum);
    scrollTo(0, 0);
  });
});

tampilkan();
