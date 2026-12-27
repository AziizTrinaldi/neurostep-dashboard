// Panggung beban: bidang jingga (kiri) dan plum (kanan) yang lebarnya mengikuti beban kaki.
// Dipakai di halaman pembuka, kartu daftar pasien, dan halaman pasien.

// Bentuk telapak kaki kiri. Kaki kanan digambar dengan mencerminkannya.
const TELAPAK = `
  <path d="M60 276C84 276 93 254 91 231 89 207 83 191 87 166 91 142 107 126 109 101 111 77 98 67 80 65 58 62 34 69 22 89 12 107 16 131 22 156 28 182 26 206 28 233 30 259 40 276 60 276Z"/>
  <ellipse cx="93" cy="37" rx="15" ry="20"/>
  <ellipse cx="66" cy="37" rx="9.5" ry="13"/>
  <ellipse cx="45.5" cy="45" rx="8.5" ry="11.5"/>
  <ellipse cx="28" cy="57" rx="7.5" ry="10"/>
  <ellipse cx="13" cy="73" rx="6.5" ry="8.5"/>
`;

// Letak 8 sensor tekanan di telapak kiri. Telapak kanan adalah cerminannya.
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

// Pembagian beban di 8 titik itu untuk contoh di halaman pembuka. Jumlahnya 1.
const BAGIAN_TITIK = [0.11, 0.13, 0.13, 0.12, 0.1, 0.07, 0.17, 0.17];

// Makin besar bebannya, makin gelap titiknya.
function tingkat(nilai) {
  return nilai <= 2 ? 1 : nilai <= 4 ? 2 : nilai <= 6 ? 3 : nilai <= 9 ? 4 : 5;
}

function gambarTelapak(kaki, titik) {
  const cermin = kaki === "kanan";
  const x = i => cermin ? 122 - TITIK_TEKANAN[i][1] : TITIK_TEKANAN[i][1];
  let isi = "";
  if (titik === "contoh") {
    isi = TITIK_TEKANAN.map((t, i) => `<circle class="titik" cx="${x(i)}" cy="${t[2]}" r="6"/>`).join("");
  } else if (titik) {
    isi = TITIK_TEKANAN.map(([nama, , y], i) => `
      <g class="tingkat-${tingkat(titik[i])}">
        <title>${nama}: ${titik[i]}%</title>
        <circle cx="${x(i)}" cy="${y}" r="10.6"/>
        <text x="${x(i)}" y="${y + 4.2}" text-anchor="middle">${titik[i]}</text>
      </g>`).join("");
  }
  const label = Array.isArray(titik)
    ? `role="img" aria-label="Kaki ${kaki}. ${TITIK_TEKANAN.map(([nama], i) => `${nama} ${titik[i]}%`).join(", ")}."`
    : 'aria-hidden="true"';
  return `
    <svg class="telapak" viewBox="0 0 122 280" ${label}>
      <g class="alas"${cermin ? ' transform="translate(122 0) scale(-1 1)"' : ""}>${TELAPAK}</g>${isi}
    </svg>`;
}

// beban: persen di kaki kiri. titik: "contoh", { kiri: [...], kanan: [...] }, atau kosong.
function panggung(beban, { titik, kelas = "", isi = "" } = {}) {
  const sisi = (kaki, nama, nilai) => `
    <div class="sisi">
      ${gambarTelapak(kaki, titik && titik[kaki] || titik)}
      <p><b>${nilai}%</b><span>${nama}</span></p>
    </div>`;
  return `
    <div class="panggung ${kelas}" data-kiri="${beban}">
      <svg class="bidang" aria-hidden="true"><path/></svg>
      ${sisi("kiri", "Kiri", beban)}
      ${sisi("kanan", "Kanan", 100 - beban)}
      ${isi}
    </div>`;
}

// Menggambar panggung dan menggerakkan batasnya seperti pegas, lalu berhenti.
// awal: posisi batas sebelum bergerak ke beban yang sebenarnya.
function pasangPanggung(el, awal) {
  const jalur = el.querySelector(".bidang path");
  const sisi = el.querySelectorAll(".sisi");
  const angkaSisi = el.querySelectorAll(".sisi b");
  const titik = [...sisi].map(s => s.querySelectorAll(".titik"));
  const sempit = el.classList.contains("geser") ? 0.28 : 0.3; // bagian tersempit yang harus muat satu kaki
  let tujuan = Number(el.dataset.kiri);
  let tengah = awal, ujung = awal; // batas di tengah dan di ujung, supaya melengkung saat ditarik
  let vTengah = 0, vUjung = 0, berjalan = false, lalu = 0;

  function gambar() {
    const w = el.clientWidth, h = el.clientHeight;
    const u = ujung / 100 * w;
    const tarik = (tengah - ujung) / 100 * w * 1.33;
    const lengkung = h * 0.045;
    jalur.setAttribute("d", `M0 0H${u}C${u + tarik + lengkung} ${h * 0.33} ${u + tarik - lengkung} ${h * 0.67} ${u} ${h}H0Z`);
    el.style.setProperty("--batas", tengah + "%");
    el.style.setProperty("--kaki", Math.min(h * 0.56, w * sempit * 0.88 / 0.436) + "px");
    sisi[0].style.left = tengah / 2 + "%";
    sisi[1].style.left = (100 + tengah) / 2 + "%";
    const kiri = Math.round(tengah);
    angkaSisi[0].textContent = kiri + "%";
    angkaSisi[1].textContent = 100 - kiri + "%";
    if (el.classList.contains("periksa")) return; // titiknya diatur oleh pengecekan sensor
    [tengah, 100 - tengah].forEach((beban, s) => titik[s].forEach((t, i) => {
      const nilai = beban * BAGIAN_TITIK[i];
      t.setAttribute("r", 4 + nilai * 0.75);
      t.setAttribute("class", `titik tingkat-${tingkat(nilai)}`);
    }));
  }

  function langkah(waktu) {
    if (!el.isConnected) return;
    // Dihitung per 8 milidetik, supaya kecepatannya sama di laptop cepat maupun lambat.
    let sisa = Math.min(0.25, (waktu - lalu) / 1000);
    lalu = waktu;
    for (; sisa > 0; sisa -= 0.008) {
      const dt = Math.min(0.008, sisa);
      vTengah += ((tujuan - tengah) * 200 - vTengah * 29) * dt; // tidak pernah melewati angka aslinya
      vUjung += ((tujuan - ujung) * 95 - vUjung * 13) * dt;
      tengah += vTengah * dt;
      ujung += vUjung * dt;
    }
    berjalan = Math.abs(tujuan - tengah) + Math.abs(tujuan - ujung) + Math.abs(vTengah) + Math.abs(vUjung) > 0.15;
    if (!berjalan) tengah = ujung = tujuan;
    gambar();
    if (berjalan) requestAnimationFrame(langkah);
  }

  function ke(nilai) {
    tujuan = nilai;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tengah = ujung = tujuan;
      gambar();
    } else if (!berjalan) {
      berjalan = true;
      lalu = performance.now();
      requestAnimationFrame(langkah);
    }
  }

  gambar();
  ke(tujuan);
  new ResizeObserver(gambar).observe(el);
  return ke;
}
