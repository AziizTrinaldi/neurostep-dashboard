// Halaman daftar pasien. Yang perlu diperhatikan tampil paling atas.

// Selisih kecepatan sesi terakhir dengan sesi sebelumnya, dalam m/s.
function perubahan(p) {
  const [sebelum, terakhir] = p.kecepatan.slice(-2);
  return Math.round((terakhir - sebelum) * 100) / 100;
}

// Aturan "perlu diperhatikan": hasil sesi terakhir menurun.
function perluDiperhatikan(p) {
  return perubahan(p) < 0;
}

function teksPerubahan(selisih) {
  if (selisih === 0) return "Tetap";
  const turun = selisih < 0;
  return `
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${turun ? "M6 1.5v9M2 6.5l4 4 4-4" : "M6 10.5v-9M2 5.5l4-4 4 4"}"/></svg>
    ${turun ? "Turun" : "Naik"} ${angka(Math.abs(selisih))}`;
}

function barisPasien(p) {
  return `
    <tr>
      <th scope="row"><a href="#pasien/${p.id}"><span>${p.nama}</span></a></th>
      <td>${p.sisiLemah === "kiri" ? "Kiri" : "Kanan"}</td>
      <td>${p.tanggal}</td>
      <td>${angka(p.kecepatan[p.kecepatan.length - 1])} m/s</td>
      <td>${teksPerubahan(perubahan(p))}</td>
    </tr>`;
}

function kelompok(judul, daftar, kelas) {
  if (daftar.length === 0) return "";
  return `
    <tbody class="${kelas}">
      <tr class="judul"><th colspan="5" scope="rowgroup">${judul}</th></tr>
      ${daftar.map(barisPasien).join("")}
    </tbody>`;
}

function halamanDaftar() {
  const perlu = PASIEN.filter(perluDiperhatikan);
  const lain = PASIEN.filter(p => !perluDiperhatikan(p));
  const kesimpulan = perlu.length
    ? `${perlu.length} dari ${PASIEN.length} pasien perlu diperhatikan karena kecepatannya turun.`
    : "Tidak ada pasien yang kecepatannya turun.";
  return `
    <h1 class="judul-halaman">Daftar pasien</h1>
    <main class="lembar penuh"><div class="dalam">
      <p class="kesimpulan">${kesimpulan}</p>
      <table class="daftar">
        <thead><tr>
          <th scope="col">Pasien</th><th scope="col">Sisi lemah</th><th scope="col">Sesi terakhir</th>
          <th scope="col">Kecepatan</th><th scope="col">Dari sesi sebelumnya</th>
        </tr></thead>
        ${kelompok("Perlu diperhatikan", perlu, "perlu")}
        ${kelompok("Pasien lain", lain, "")}
      </table>
    </div></main>`;
}
