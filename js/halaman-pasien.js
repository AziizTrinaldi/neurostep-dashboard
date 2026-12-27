// Halaman satu pasien: kesimpulan, beban kaki, cara berjalan, dan kemajuan.

// Bentuk telapak kaki kiri. Kaki kanan digambar dengan mencerminkannya.
const TELAPAK = `
  <path d="M60 276C84 276 93 254 91 231 89 207 83 191 87 166 91 142 107 126 109 101 111 77 98 67 80 65 58 62 34 69 22 89 12 107 16 131 22 156 28 182 26 206 28 233 30 259 40 276 60 276Z"/>
  <ellipse cx="93" cy="37" rx="15" ry="20"/>
  <ellipse cx="66" cy="37" rx="9.5" ry="13"/>
  <ellipse cx="45.5" cy="45" rx="8.5" ry="11.5"/>
  <ellipse cx="28" cy="57" rx="7.5" ry="10"/>
  <ellipse cx="13" cy="73" rx="6.5" ry="8.5"/>
`;

// 0.62 menjadi "0,62"
function angka(nilai) {
  return nilai.toFixed(2).replace(".", ",");
}

// Nama pasien dan tab. Dipakai oleh semua halaman milik satu pasien.
function kepalaPasien(p, aktif) {
  const tab = [
    ["ringkasan", "Ringkasan", `#pasien/${p.id}`],
    ["latihan", "Latihan", `#pasien/${p.id}/latihan`],
    ["sensor", "Data sensor", `#pasien/${p.id}/sensor`]
  ];
  return `
    <div class="pasien">
      <div>
        <a class="kembali" href="#daftar">
          <svg width="8" height="12" viewBox="0 0 8 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 1 1.5 6l5 5"/></svg>
          Daftar pasien
        </a>
        <h1>${p.nama}</h1>
        <p class="keterangan">${p.umur} tahun, lemah di sisi ${p.sisiLemah}. Sesi ke-${p.kecepatan.length}, ${p.tanggal}</p>
      </div>
      <nav class="tab" aria-label="Halaman pasien">
        ${tab.map(([kode, nama, tautan]) =>
          `<a href="${tautan}"${kode === aktif ? ' aria-current="page"' : ""}>${nama}</a>`).join("")}
      </nav>
    </div>`;
}

function bagianBeban(beban) {
  return `
    <section>
      <h2>Beban kaki</h2>
      <div class="kaki">
        <div>
          <svg viewBox="0 0 122 280" fill="var(--kiri)" aria-hidden="true">
            ${TELAPAK}
          </svg>
          <b>${beban.kiri}%</b><span>Kiri</span>
        </div>
        <div>
          <svg viewBox="0 0 122 280" fill="var(--kanan)" aria-hidden="true"><g transform="translate(122 0) scale(-1 1)">${TELAPAK}</g></svg>
          <b>${beban.kanan}%</b><span>Kanan</span>
        </div>
      </div>
      <div class="bagi" aria-hidden="true"><i style="width:${beban.kiri}%"></i><i></i></div>
    </section>`;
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
        <i class="titik ${kaki}" style="left:${persen(nilai)}%"></i>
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
    <table class="cara">
      <thead><tr>
        <th scope="col">Cara berjalan</th><th scope="col">Hasil</th><td></td>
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
  const y = nilai => 150 - nilai * 100;
  const jarak = 574 / (data.length - 1);
  const x = i => 52 + i * jarak;
  const akhir = data.length - 1;

  const sesi = data.map((nilai, i) => `
    <g class="sesi ${i === 0 ? "awal" : i === akhir ? "akhir" : ""}">
      <rect class="area" x="${x(i) - jarak / 2}" y="36" width="${jarak}" height="146"/>
      <circle cx="${x(i)}" cy="${y(nilai)}" r="6"/>
      <text class="angka" x="${x(i)}" y="${y(nilai) - 12}" text-anchor="middle">${angka(nilai)}</text>
      <text x="${x(i)}" y="174" text-anchor="middle">${i === 0 || i === akhir ? "Sesi " : ""}${i + 1}</text>
    </g>`).join("");

  return `
    <div class="grafik">
      <h2>Kemajuan kecepatan (m/s)</h2>
      <svg viewBox="0 0 680 184" role="img" aria-label="Kecepatan tiap sesi dalam m/s: ${data.map(angka).join("; ")}. Normal ${angka(NORMAL.kecepatan[0])} sampai ${angka(NORMAL.kecepatan[1])}.">
        <rect class="pita" x="36" y="${y(NORMAL.kecepatan[1])}" width="644" height="${y(NORMAL.kecepatan[0]) - y(NORMAL.kecepatan[1])}"/>
        <text class="nama-pita" x="46" y="29.5">Normal</text>
        <path class="bantu" d="M36 50.5H680M36 100.5H680"/>
        <path class="dasar" d="M36 150.5H680"/>
        <text x="26" y="55" text-anchor="end">1,0</text>
        <text x="26" y="105" text-anchor="end">0,5</text>
        <text x="26" y="155" text-anchor="end">0</text>
        <polyline class="garis" points="${data.map((n, i) => `${x(i)},${y(n)}`).join(" ")}"/>
        ${sesi}
      </svg>
    </div>`;
}

function halamanPasien(p) {
  return `
    ${kepalaPasien(p, "ringkasan")}
    <main class="lembar"><div class="dalam">
      <p class="kesimpulan">${p.kesimpulan}</p>
      <div class="isi">
        ${bagianBeban(p.beban)}
        <section>
          ${bagianCaraBerjalan(p)}
          ${bagianKemajuan(p.kecepatan)}
        </section>
      </div>
    </div></main>`;
}
