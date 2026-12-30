// Panduan untuk pemakai pertama. Langkahnya maju sendiri mengikuti apa yang dilakukan pemakai.

let panduanAktif = false;

function langkahPanduan({ p, halaman }) {
  if (halaman === "daftar") return { ke: 1, teks: "Pilih pasien yang perlu diperhatikan.", sorot: ".kartu:first-child" };
  if (halaman === "ringkasan") return { ke: 2, teks: "Lihat hasilnya, lalu buka latihan.", sorot: ".kesimpulan, .lanjut" };
  if (halaman === "sensor") return { ke: 2, teks: "Rincian tiap sensor.", sorot: ".lanjut" };
  if (halaman === "latihan" && isian) return { ke: 3, teks: "Ubah, lalu simpan.", sorot: ".keputusan" };
  if (halaman === "latihan" && !USULAN[p.id].disetujui) return { ke: 3, teks: "Setujui atau ubah latihan.", sorot: ".keputusan" };
  if (halaman === "latihan") return { ke: 4, teks: "Lanjut ke pasien berikutnya.", sorot: ".lanjut" };
  return null;
}

function tampilkanPanduan(alamat) {
  const kotak = document.getElementById("panduan");
  const langkah = panduanAktif && langkahPanduan(alamat);
  kotak.hidden = !langkah;
  document.body.classList.toggle("dipandu", Boolean(langkah));
  if (!langkah) return;
  document.querySelectorAll(langkah.sorot).forEach(el => el.classList.add("sorot"));
  kotak.innerHTML = `
    <div>
      <span class="kemajuan" aria-hidden="true">${[1, 2, 3, 4].map(n => `<i${n <= langkah.ke ? ' class="sudah"' : ""}></i>`).join("")}</span>
      <p><b>Langkah ${langkah.ke} dari 4.</b> ${langkah.teks}</p>
    </div>
    <button data-tutup-panduan>Tutup</button>`;
}

document.addEventListener("click", e => {
  if (e.target.closest("[data-mulai-panduan]")) panduanAktif = true; // tautannya sendiri membuka daftar pasien
  if (e.target.closest("[data-panduan]")) {
    panduanAktif = !panduanAktif;
    segarkanPanduan();
  }
  if (e.target.closest("[data-tutup-panduan]")) {
    panduanAktif = false;
    segarkanPanduan();
  }
});

function segarkanPanduan() {
  document.querySelectorAll(".sorot").forEach(el => el.classList.remove("sorot"));
  tampilkanPanduan(bacaAlamat());
}
