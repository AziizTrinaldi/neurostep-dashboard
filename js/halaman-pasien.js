// Halaman satu pasien: kesimpulan, cara berjalan, dan kemajuan. Beban kaki ada di panggung kanan.

// 0.62 menjadi "0,62"
function angka(nilai) {
  return nilai.toFixed(2).replace(".", ",");
}

// Kerangka semua halaman milik satu pasien: nama dan tab di kiri, panggung beban di kanan.
// lanjut: tautan langkah berikutnya, selalu di bawah panggung. Bisa kosong.
function kerangkaPasien(p, aktif, isi, { titik, lanjut } = {}) {
  const urutan = urutanPasien();
  const i = urutan.indexOf(p);
  const n = urutan.length;
  const sebelum = urutan[(i + n - 1) % n];
  const sesudah = urutan[(i + 1) % n];
  const akhiran = aktif === "ringkasan" ? "" : `/${aktif}`;
  const tab = [["ringkasan", "Ringkasan", ""], ["latihan", "Latihan", "/latihan"], ["sensor", "Data sensor", "/sensor"]];
  return `
    <div class="belah">
      <div class="kolom">
        <div class="pasien">
          <a class="kembali" href="#daftar">${ikon("kembali")}Daftar pasien</a>
          <div class="judul">
            <h1>${p.nama}</h1>
            <p class="redup">${p.umur} tahun, lemah di sisi ${p.sisiLemah}<br>Sesi ke-${p.kecepatan.length}, ${p.tanggal}</p>
            <a class="pindah" data-pindah="-1" href="#pasien/${sebelum.id}${akhiran}" aria-label="Pasien sebelumnya: ${sebelum.nama}" title="${sebelum.nama}">${ikon("kembali")}</a>
            <a class="pindah" data-pindah="1" href="#pasien/${sesudah.id}${akhiran}" aria-label="Pasien berikutnya: ${sesudah.nama}" title="${sesudah.nama}">${ikon("buka")}</a>
          </div>
          <nav class="tab" aria-label="Halaman pasien">
            ${tab.map(([kode, nama, sub]) => `<a href="#pasien/${p.id}${sub}"${kode === aktif ? ' aria-current="page"' : ""}>${nama}</a>`).join("")}
          </nav>
        </div>
        <main class="dalam">${isi}</main>
      </div>
      ${panggung(p.beban.kiri, { titik, kelas: "besar", isi: lanjut ? `<a class="lanjut" href="${lanjut[0]}">${lanjut[1]}${ikon("buka")}</a>` : "" })}
    </div>`;
}

let bebanLalu = 50; // batas panggung bergerak dari pasien yang dibuka sebelumnya

function pasangPasien(p) {
  pasangPanggung(document.querySelector(".belah > .panggung"), bebanLalu);
  bebanLalu = p.beban.kiri;
}

// Satu baris tabel. batas = ujung kiri dan kanan jalur, normal = rentang hijau.
function baris(nama, hasil, teksNormal, nilai, normal, batas, kaki = "") {
  const persen = n => (n - batas[0]) / (batas[1] - batas[0]) * 100;
  return `
    <tr>
      <th scope="row">${nama}</th>
      <td>${hasil}</td>
      <td><div class="skala" aria-hidden="true">
        <i class="rentang" style="left:${persen(normal[0])}%;width:${persen(normal[1]) - persen(normal[0])}%"></i>
        <i class="penanda ${kaki}" style="left:${persen(nilai)}%"></i>
      </div></td>
      <td>${teksNormal}</td>
    </tr>`;
}

function bagianCaraBerjalan(p) {
  const kecepatan = p.kecepatan[p.kecepatan.length - 1];
  const rentang = ([a, b], satuan) => `${angka(a)}–${angka(b)} ${satuan}`;
  // "Sekitar 60%" digambar sebagai penanda tipis di angka 60.
  const menumpu = kaki => baris(`Fase menumpu ${kaki}`, `${p.menumpu[kaki]}%`, `sekitar ${NORMAL.menumpu}%`,
    p.menumpu[kaki], [NORMAL.menumpu - 1, NORMAL.menumpu + 1], [40, 80], kaki);
  return `
    <table class="cara-berjalan">
      <thead><tr>
        <th scope="col">Parameter berjalan</th><th scope="col">Hasil</th><td></td>
        <th scope="col"><i class="kunci"></i>Normal</th>
      </tr></thead>
      <tbody>
        ${baris("Kecepatan", `${angka(kecepatan)} m/s`, rentang(NORMAL.kecepatan, "m/s"), kecepatan, NORMAL.kecepatan, [0, 1.6])}
        ${baris("Panjang langkah", `${angka(p.langkah)} m`, rentang(NORMAL.langkah, "m"), p.langkah, NORMAL.langkah, [0, 0.85])}
        ${menumpu("kiri")}
        ${menumpu("kanan")}
      </tbody>
    </table>`;
}

function bagianKemajuan(data) {
  const y = nilai => 128 - nilai * 88;
  const jarak = 640 / Math.max(1, data.length - 1);
  const x = i => 58 + i * jarak;
  const akhir = data.length - 1;

  const sesi = data.map((nilai, i) => `
    <g class="sesi ${i === 0 ? "awal" : ""} ${i === akhir ? "akhir" : ""}">
      <rect class="area" x="${x(i) - jarak / 2}" y="28" width="${Math.min(jarak, 735 - x(i) + jarak / 2)}" height="126"/>
      <circle cx="${x(i)}" cy="${y(nilai)}" r="6"/>
      <text class="angka" x="${x(i)}" y="${y(nilai) - 12}" text-anchor="middle">${angka(nilai)}</text>
      <text x="${x(i)}" y="150" text-anchor="middle">${i === 0 || i === akhir ? "Sesi " : ""}${i + 1}</text>
    </g>`).join("");

  return `
    <div class="grafik">
      <h2>Kecepatan per sesi (m/s)</h2>
      <svg viewBox="0 0 735 156" role="img" aria-label="Kecepatan tiap sesi dalam m/s: ${data.map(angka).join("; ")}. Normal ${angka(NORMAL.kecepatan[0])} sampai ${angka(NORMAL.kecepatan[1])}.">
        <rect class="pita" x="36" y="${y(NORMAL.kecepatan[1])}" width="699" height="${y(NORMAL.kecepatan[0]) - y(NORMAL.kecepatan[1])}" rx="3"/>
        <text class="nama-pita" x="46" y="22.5">Normal</text>
        <path class="bantu" d="M36 ${y(1)}H735M36 ${y(0.5)}H735"/>
        <path class="dasar" d="M36 ${y(0)}H735"/>
        <text x="26" y="${y(1) + 5}" text-anchor="end">1,0</text>
        <text x="26" y="${y(0.5) + 5}" text-anchor="end">0,5</text>
        <text x="26" y="${y(0) + 5}" text-anchor="end">0</text>
        <polyline class="garis" pathLength="1" points="${data.map((n, i) => `${x(i)},${y(n)}`).join(" ")}"/>
        ${sesi}
      </svg>
    </div>`;
}

function halamanPasien(p) {
  return kerangkaPasien(p, "ringkasan", `
    <p class="kesimpulan">${p.kesimpulan}</p>
    ${bagianCaraBerjalan(p)}
    ${bagianKemajuan(p.kecepatan)}`, { lanjut: [`#pasien/${p.id}/latihan`, "Lihat latihan"] });
}
