// Halaman daftar pasien. Yang perlu diperhatikan tampil paling atas dan paling besar.

const IKON = {
  turun: "M6 1.5v9M2 6.5l4 4 4-4",
  naik: "M6 10.5v-9M2 5.5l4-4 4 4",
  buka: "M4 1.5 8.500 6 4 10.5",
  kembali: "M8 1.5 3.500 6 8 10.5",
  centang: "M1.500 6.500 4.500 9.500 10.500 3"
};

function ikon(nama) {
  return `<svg class="ikon" viewBox="0 0 12 12" aria-hidden="true"><path d="${IKON[nama]}"/></svg>`;
}

// Selisih kecepatan sesi terakhir dengan sesi sebelumnya, dalam m/s. Kosong kalau baru satu sesi.
function perubahan(p) {
  if (p.kecepatan.length < 2) return null;
  const [sebelum, terakhir] = p.kecepatan.slice(-2);
  return Math.round((terakhir - sebelum) * 100) / 100;
}

// Aturan "perlu diperhatikan": hasil sesi terakhir menurun.
function perluDiperhatikan(p) {
  return perubahan(p) !== null && perubahan(p) < 0;
}

// Urutan pasien di daftar. Dipakai juga oleh tombol pindah pasien.
function urutanPasien() {
  return [...PASIEN.filter(perluDiperhatikan), ...PASIEN.filter(p => !perluDiperhatikan(p))];
}

// Pasien berikutnya yang usulan latihannya belum disetujui.
function pasienBerikutnya(p) {
  const urutan = urutanPasien();
  const i = urutan.indexOf(p);
  return [...urutan.slice(i + 1), ...urutan.slice(0, i)].find(q => !USULAN[q.id].disetujui);
}

function teksPerubahan(selisih) {
  if (selisih === null) return "Sesi pertama";
  if (selisih === 0) return "Tetap";
  return selisih < 0 ? `${ikon("turun")}Turun ${angka(-selisih)}` : `${ikon("naik")}Naik ${angka(selisih)}`;
}

function teksStatus(p) {
  return USULAN[p.id].disetujui ? `${ikon("centang")}Disetujui` : "Belum disetujui";
}

function kartuPasien(p) {
  return `
    <a class="kartu" href="#pasien/${p.id}">
      <div>
        <span class="nama">${p.nama}</span>
        <span class="redup">${p.umur} tahun, lemah di sisi ${p.sisiLemah}</span>
        <span class="hasil">${angka(p.kecepatan[p.kecepatan.length - 1])} m/s</span>
        <span class="turun">${teksPerubahan(perubahan(p))} dari sesi lalu</span>
        <span class="redup">Latihan: ${teksStatus(p).replace(/^Belum/, "belum")}</span>
      </div>
      ${panggung(p.beban.kiri, { kelas: "kecil" })}
    </a>`;
}

function barisPasien(p) {
  return `
    <tr>
      <th scope="row"><a href="#pasien/${p.id}"><span class="nama">${p.nama}</span></a></th>
      <td>${p.sisiLemah === "kiri" ? "Kiri" : "Kanan"}</td>
      <td>${p.tanggal}</td>
      <td><span class="batang">${p.beban.kiri}<i><i style="width:${p.beban.kiri}%"></i></i>${p.beban.kanan}</span></td>
      <td>${angka(p.kecepatan[p.kecepatan.length - 1])} m/s</td>
      <td>${teksPerubahan(perubahan(p))}</td>
      <td>${teksStatus(p)}${ikon("buka")}</td>
    </tr>`;
}

function halamanDaftar() {
  const perlu = PASIEN.filter(perluDiperhatikan);
  const lain = PASIEN.filter(p => !perluDiperhatikan(p));
  return `
    <main class="halaman-daftar"><div class="dalam">
      <h1>${perlu.length ? `${perlu.length} pasien perlu diperhatikan` : "Tidak ada pasien yang menurun"}</h1>
      ${perlu.length ? "<p class=\"redup\">Kecepatan jalannya turun dari sesi sebelumnya.</p>" : ""}
      <div class="prioritas">${perlu.map(kartuPasien).join("")}</div>
      <h2>Pasien lain</h2>
      <table class="daftar">
        <thead><tr>
          <th scope="col">Nama</th><th scope="col">Sisi lemah</th><th scope="col">Sesi terakhir</th><th scope="col">Beban kiri dan kanan (%)</th>
          <th scope="col">Kecepatan</th><th scope="col">Dari sesi lalu</th><th scope="col">Latihan</th>
        </tr></thead>
        <tbody>${lain.map(barisPasien).join("")}</tbody>
      </table>
    </div></main>`;
}

function pasangDaftar() {
  document.querySelectorAll(".kartu .panggung").forEach(el => pasangPanggung(el, 50));
}
