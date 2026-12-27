// Halaman data sensor: 16 sensor tekanan di telapak dan 7 sensor gerak.

// Letak 8 sensor di gambar telapak kiri. Telapak kanan adalah cerminannya.
const TITIK_TEKANAN = [
  ["Ibu jari", 93, 38],
  ["Pangkal jari 1", 94, 93],
  ["Pangkal jari 2", 71, 86],
  ["Pangkal jari 3", 49, 92],
  ["Pangkal jari 4", 31, 107],
  ["Tengah sisi luar", 38, 166],
  ["Tumit", 47, 244],
  ["Tumit", 73, 244]
];

// Makin besar bebannya, makin gelap titiknya.
function tingkat(nilai) {
  return nilai <= 2 ? 1 : nilai <= 4 ? 2 : nilai <= 6 ? 3 : nilai <= 9 ? 4 : 5;
}

function telapakTekanan(kaki, nilai, jumlah) {
  const cermin = kaki === "kanan";
  const titik = TITIK_TEKANAN.map(([nama, x, y], i) => {
    const cx = cermin ? 122 - x : x;
    return `
      <g class="tingkat-${tingkat(nilai[i])}">
        <title>${nama}: ${nilai[i]}%</title>
        <circle cx="${cx}" cy="${y}" r="10.6"/>
        <text x="${cx}" y="${y + 4.2}" text-anchor="middle">${nilai[i]}</text>
      </g>`;
  }).join("");
  return `
    <div>
      <svg viewBox="0 0 122 280" role="img" aria-label="Kaki ${kaki}. ${TITIK_TEKANAN.map(([nama], i) => `${nama} ${nilai[i]}%`).join(", ")}.">
        <g class="alas"${cermin ? ' transform="translate(122 0) scale(-1 1)"' : ""}>${TELAPAK}</g>
        ${titik}
      </svg>
      <p><i class="warna ${kaki}"></i>${cermin ? "Kanan" : "Kiri"} <b>${jumlah}%</b></p>
    </div>`;
}

function bagianTekanan(p) {
  return `
    <section>
      <h2>Sensor tekanan</h2>
      <p class="catatan">Persen dari seluruh beban. Makin gelap, makin besar.</p>
      <div class="tekanan">
        ${telapakTekanan("kiri", p.tekanan.kiri, p.beban.kiri)}
        ${telapakTekanan("kanan", p.tekanan.kanan, p.beban.kanan)}
      </div>
    </section>`;
}

function bagianGerak(gerak) {
  const desimal = n => n.toFixed(1).replace(".", ",");
  const baris = (nama, s) => `
    <tr>
      <th scope="row">${nama}</th>
      <td>${s.kiri[0]}</td><td>${s.kanan[0]}</td>
      <td>${desimal(s.kiri[1])}</td><td>${desimal(s.kanan[1])}</td>
    </tr>`;
  const sisi = `
    <th scope="col"><i class="warna kiri"></i>Kiri</th>
    <th scope="col"><i class="warna kanan"></i>Kanan</th>`;
  return `
    <section>
      <h2>Sensor gerak</h2>
      <p class="catatan">Nilai tertinggi di sesi terakhir.</p>
      <table class="gerak">
        <thead>
          <tr><td></td><th colspan="2" scope="colgroup">Kecepatan sudut (°/s)</th><th colspan="2" scope="colgroup">Percepatan (m/s²)</th></tr>
          <tr><td></td>${sisi}${sisi}</tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Pinggang</th>
            <td colspan="2">${gerak.pinggang[0]}</td>
            <td colspan="2">${desimal(gerak.pinggang[1])}</td>
          </tr>
          ${baris("Paha", gerak.paha)}
          ${baris("Betis", gerak.betis)}
          ${baris("Punggung kaki", gerak.punggungKaki)}
        </tbody>
      </table>
    </section>`;
}

function halamanSensor(p) {
  return `
    ${kepalaPasien(p, "sensor")}
    <main class="lembar"><div class="dalam">
      <div class="isi isi-sensor">
        ${bagianTekanan(p)}
        ${bagianGerak(p.gerak)}
      </div>
    </div></main>`;
}
