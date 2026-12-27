// Halaman latihan: perkiraan tahap, usulan latihan, tombol Setujui dan Ubah.
// Persetujuan hanya disimpan selama halaman terbuka, karena belum ada database.

// Usulan tiap pasien. Awalnya diambil dari daftar latihan sesuai perkiraan tahapnya.
const USULAN = {};
PASIEN.forEach(p => {
  USULAN[p.id] = { tahap: p.tahap, latihan: salinLatihan(p.tahap), disetujui: false };
});

// Isian yang sedang diubah. Kosong (null) kalau tidak sedang mengubah.
let isian = null;

function salinLatihan(tahap) {
  return LATIHAN[tahap].map(l => ({ nama: l.nama, takaran: l.takaran }));
}

// Teks yang diketik pengguna harus dibersihkan sebelum ditampilkan.
function aman(teks) {
  return teks.replace(/[&<>"]/g, h => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[h]));
}

function bagianTahap(p, tahap, bisaDiubah) {
  const pilihan = [3, 4, 5].map(n => bisaDiubah
    ? `<label><input type="radio" name="tahap" value="${n}"${n === tahap ? " checked" : ""}><span>${n}</span></label>`
    : `<span${n === tahap ? ' class="terpilih"' : ""}>${n}</span>`).join("");
  return `
    <section class="bagian-tahap">
      <div>
        <h2>Perkiraan tahap</h2>
        <p class="redup">${tahap === p.tahap ? "Brunnstrom, dari data sensor" : `Diubah dari perkiraan tahap ${p.tahap}`}</p>
      </div>
      <div class="tahap" ${bisaDiubah ? 'role="radiogroup" aria-label="Tahap Brunnstrom"' : `role="img" aria-label="Brunnstrom tahap ${tahap}"`}>${pilihan}</div>
    </section>`;
}

function daftarLatihan(u) {
  return `
    <ul class="latihan">
      ${u.latihan.map(l => `<li><b>${aman(l.nama)}</b><span>${aman(l.takaran)}</span></li>`).join("")}
    </ul>
    <div class="tombol keputusan">
      ${u.disetujui ? "" : '<button class="utama" data-aksi="setujui">Setujui</button>'}
      <button data-aksi="ubah">Ubah</button>
    </div>`;
}

function formLatihan() {
  return `
    <ul class="latihan ubah">
      ${isian.latihan.map((l, i) => `
        <li>
          <input name="nama" value="${aman(l.nama)}" aria-label="Nama latihan ${i + 1}" placeholder="Nama latihan">
          <input name="takaran" value="${aman(l.takaran)}" aria-label="Takaran latihan ${i + 1}" placeholder="Takaran">
          <button data-aksi="hapus" data-ke="${i}" aria-label="Hapus latihan ${i + 1}">Hapus</button>
        </li>`).join("")}
    </ul>
    <button class="tambah" data-aksi="tambah">Tambah latihan</button>
    <div class="tombol keputusan">
      <button class="utama" data-aksi="simpan">Simpan dan setujui</button>
      <button data-aksi="batal">Batal</button>
      <span class="pesan" role="alert"></span>
    </div>`;
}

function halamanLatihan(p) {
  const u = USULAN[p.id];
  const judul = isian ? "Ubah usulan latihan"
    : u.disetujui ? "Usulan latihan sudah disetujui." : "Usulan latihan belum disetujui.";
  const berikutnya = pasienBerikutnya(p);
  const lanjut = !u.disetujui || isian ? null
    : berikutnya ? [`#pasien/${berikutnya.id}`, `Pasien berikutnya: ${berikutnya.nama}`]
    : ["#daftar", "Semua selesai, kembali ke daftar"];
  return kerangkaPasien(p, "latihan", `
    <p class="kesimpulan" tabindex="-1">${u.disetujui && !isian ? '<svg class="cap" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16"/><path d="m9.500 16.500 4.500 4.500L23 11.500"/></svg>' : ""}${judul}</p>
    <div data-pasien="${p.id}">
      ${bagianTahap(p, isian ? isian.tahap : u.tahap, Boolean(isian))}
      <h2>Usulan latihan</h2>
      <p class="redup">5 hari seminggu, didampingi fisioterapis</p>
      ${isian ? formLatihan() : daftarLatihan(u)}
    </div>`, { lanjut });
}

// Simpan dulu yang sudah diketik sebelum halaman digambar ulang.
function bacaIsian() {
  isian.latihan = [...document.querySelectorAll(".latihan.ubah li")].map(li => ({
    nama: li.querySelector("[name=nama]").value.trim(),
    takaran: li.querySelector("[name=takaran]").value.trim()
  }));
}

document.addEventListener("click", e => {
  const tombol = e.target.closest("[data-aksi]");
  if (!tombol) return;
  const id = tombol.closest("[data-pasien]").dataset.pasien;
  const u = USULAN[id];
  const aksi = tombol.dataset.aksi;
  let fokus = ".kesimpulan";

  if (aksi === "setujui") u.disetujui = true;
  if (aksi === "ubah") isian = { tahap: u.tahap, latihan: u.latihan.map(l => ({ ...l })) };
  if (aksi === "batal") isian = null;
  if (aksi === "tambah") {
    bacaIsian();
    isian.latihan.push({ nama: "", takaran: "" });
    fokus = ".latihan li:last-child input";
  }
  if (aksi === "hapus") {
    bacaIsian();
    isian.latihan.splice(Number(tombol.dataset.ke), 1);
    fokus = ".tambah";
  }
  if (aksi === "simpan") {
    bacaIsian();
    const terisi = isian.latihan.filter(l => l.nama);
    if (terisi.length === 0) {
      document.querySelector(".pesan").textContent = "Isi minimal satu latihan.";
      return;
    }
    USULAN[id] = { tahap: isian.tahap, latihan: terisi, disetujui: true };
    isian = null;
  }
  const ganti = () => {
    tampilkan();
    document.querySelector(fokus).focus();
  };
  if (aksi === "tambah" || aksi === "hapus") ganti();
  else gantiTampilan("diam", ganti);
});

// Mengganti tahap ikut mengganti usulan latihannya.
document.addEventListener("change", e => {
  if (e.target.name !== "tahap") return;
  isian.tahap = Number(e.target.value);
  isian.latihan = salinLatihan(isian.tahap);
  tampilkan();
  document.querySelector("[name=tahap]:checked").focus();
});
