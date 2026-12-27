// Halaman data sensor: 16 sensor tekanan digambar di panggung, 7 sensor gerak di tabel.

function halamanSensor(p) {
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
  return kerangkaPasien(p, "sensor", `
    <h2>Sensor tekanan</h2>
    <p class="redup">Angka di gambar telapak adalah persen dari seluruh beban. Makin gelap, makin besar.</p>
    <h2 class="berjarak">Sensor gerak</h2>
    <p class="redup">Nilai tertinggi di sesi terakhir.</p>
    <table class="gerak">
      <thead>
        <tr><td></td><th colspan="2" scope="colgroup">Kecepatan sudut (°/s)</th><th colspan="2" scope="colgroup">Percepatan (m/s²)</th></tr>
        <tr><td></td>${sisi}${sisi}</tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Pinggang</th>
          <td colspan="2">${p.gerak.pinggang[0]}</td>
          <td colspan="2">${desimal(p.gerak.pinggang[1])}</td>
        </tr>
        ${baris("Paha", p.gerak.paha)}
        ${baris("Betis", p.gerak.betis)}
        ${baris("Punggung kaki", p.gerak.punggungKaki)}
      </tbody>
    </table>`, { titik: p.tekanan, lanjut: [`#pasien/${p.id}/latihan`, "Lanjut ke latihan"] });
}
