// Halaman pembuka: menjelaskan NEUROSTEP, lalu mengantar ke daftar pasien.

function kalimatBeban(kiri) {
  if (Math.abs(kiri - 50) <= 4) return "Beban kedua kaki hampir sama.";
  return `Beban lebih banyak di kaki ${kiri > 50 ? "kiri" : "kanan"}.`;
}

function halamanBeranda() {
  const perlu = PASIEN.filter(perluDiperhatikan);
  const penggeser = `
    <input type="range" min="28" max="72" value="38" aria-label="Geser beban antara kaki kiri dan kanan">
    <span class="pegangan" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6 3 12l6 6M15 6l6 6-6 6"/></svg></span>
    <output class="kalimat">${kalimatBeban(38)}</output>`;

  return `
    <main class="beranda">
      <section class="pembuka">
        <div class="dalam">
          <div>
            <h1>Lihat kaki mana yang bekerja lebih keras.</h1>
            <p>NEUROSTEP adalah sandal pintar untuk memantau cara berjalan pasien pascastroke. Sensornya membaca setiap langkah, lalu website ini merangkumnya untuk fisioterapis.</p>
            <div class="tombol">
              <a class="utama" href="#daftar" data-mulai-panduan>Mulai dengan panduan</a>
              <a href="#daftar">Langsung ke daftar pasien</a>
            </div>
          </div>
          <ol class="pakai" aria-label="Cara pakai">
            <li><b>Pilih pasien</b><span>Yang hasilnya menurun tampil paling atas.</span></li>
            <li><b>Baca kesimpulan</b><span>Satu kalimat dulu, lalu angkanya.</span></li>
            <li><b>Setujui latihan</b><span>Atau ubah kalau belum cocok.</span></li>
          </ol>
        </div>
        ${panggung(38, { titik: "contoh", kelas: "besar geser", isi: penggeser })}
      </section>

      <section class="cara" id="cara-kerja">
        <svg class="alat" viewBox="0 0 800 866" role="img" aria-label="Alat NEUROSTEP: sabuk di pinggang, tali di paha dan betis, serta sepasang sandal.">
          <image href="gambar/alat.png" width="464" height="866"/>
          <path d="M416 55H512M432 300H512M432 487H512M356 740H512M452 806H512"/>
          <text x="528" y="64">Pinggang</text>
          <text x="528" y="309">Paha</text>
          <text x="528" y="496">Betis</text>
          <text x="528" y="749">Punggung kaki</text>
          <text x="528" y="815">Telapak</text>
        </svg>
        <div>
          <h2>Dari langkah ke keputusan</h2>
          <ol>
            <li><h3>Sandal merekam</h3><p>7 sensor gerak dan 16 sensor tekanan mencatat cara pasien berjalan selama latihan.</p></li>
            <li><h3>Website merangkum</h3><p>Hasilnya jadi satu kalimat yang mudah dibaca, beberapa angka, dan perkiraan tahap pemulihan.</p></li>
            <li><h3>Fisioterapis memutuskan</h3><p>Usulan latihan baru dipakai setelah disetujui atau diubah tenaga medis.</p></li>
          </ol>
        </div>
      </section>

      <section class="penutup">
        <h2>${perlu.length} pasien perlu diperhatikan. Mulai dari sini.</h2>
        <ul>${perlu.map(p => `<li><a href="#pasien/${p.id}">${p.nama}</a><span>Kecepatan turun ${angka(Math.abs(perubahan(p)))} m/s</span></li>`).join("")}</ul>
        <div class="tombol"><a href="#daftar">Lihat semua pasien</a></div>
        <p class="kaki-halaman">Semua data di sini adalah contoh. Alatnya masih dikembangkan.</p>
      </section>
    </main>`;
}

function pasangBeranda() {
  const el = document.querySelector(".geser");
  const ke = pasangPanggung(el, 50);
  el.querySelector("input").addEventListener("input", e => {
    el.classList.add("sudah"); // petunjuk geser hilang setelah dicoba
    ke(Number(e.target.value));
    el.querySelector("output").textContent = kalimatBeban(Number(e.target.value));
  });
}
