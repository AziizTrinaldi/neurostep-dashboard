// Halaman sesi baru: pilih pasien, sambungkan alat, cek sensor, lalu rekam.
//
// SIMULASI. Alat belum tersambung ke website, jadi sambungan, sensor, dan hasilnya dibuat di sini.
// Saat alatnya siap, yang diganti hanya empat fungsi di bagian "Pengganti alat":
//   sambungkanAlat, cekSensor, bacaLangkah, dan ambilHasil.

const LANGKAH_SESI = ["Pasien", "Alat", "Sensor", "Rekam"];
const SENSOR_GERAK = ["Pinggang", "Paha kiri", "Paha kanan", "Betis kiri", "Betis kanan", "Punggung kaki kiri", "Punggung kaki kanan"];

let sesi = null; // sesi yang sedang disiapkan. Pindah halaman membatalkannya.

function mulaiSesi({ halaman, pasien }) {
  if (sesi && sesi.berhenti) sesi.berhenti(); // hentikan rekaman yang ditinggalkan
  sesi = halaman === "sesi" ? { langkah: pasien ? 2 : 1, p: pasien, percobaan: 0 } : null;
}

/* ---------- Pengganti alat ---------- */

const tunggu = md => new Promise(selesai => setTimeout(selesai, md));

async function sambungkanAlat() {
  await tunggu(1600);
}

// Memanggil lapor(jenis, nomor, terbaca) untuk tiap sensor. Percobaan pertama sengaja gagal di satu
// sensor, supaya terlihat apa yang terjadi kalau tali alat kurang kencang.
async function cekSensor(percobaan, lapor) {
  for (let i = 0; i < 16; i++) { await tunggu(70); lapor("tekanan", i, true); }
  for (let i = 0; i < 7; i++) { await tunggu(150); lapor("gerak", i, percobaan > 0 || i !== 4); }
}

// Memanggil lapor(beban di kaki kiri) setiap pasien melangkah. Mengembalikan fungsi untuk berhenti.
function bacaLangkah(p, lapor) {
  const rata = p.beban ? p.beban.kiri : p.sisiLemah === "kiri" ? 36 : 64;
  let kiri = false;
  const jam = setInterval(() => {
    kiri = !kiri;
    lapor(Math.min(72, Math.max(28, rata + (kiri ? 13 : -13))));
  }, 620);
  return () => clearInterval(jam);
}

function bagiTekanan(jumlah) {
  const pas = BAGIAN_TITIK.map(b => b * jumlah);
  const bulat = pas.map(Math.floor);
  const sisa = jumlah - bulat.reduce((a, b) => a + b);
  pas.map((n, i) => [n - bulat[i], i]).sort((a, b) => b[0] - a[0]).slice(0, sisa).forEach(([, i]) => { bulat[i]++; });
  return bulat;
}

// Hasil contoh satu sesi, sedikit berubah dari sesi sebelumnya.
async function ambilHasil(p) {
  await tunggu(1100);
  const lemah = p.sisiLemah, kuat = lemah === "kiri" ? "kanan" : "kiri";
  const acak = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const lama = p.kecepatan.at(-1);
  const kecepatan = lama ? Math.round(lama * 100 + acak(-2, 5)) / 100 : 0.42;
  const kali = lama ? kecepatan / lama : 1;
  const bebanLemah = lama ? Math.min(50, p.beban[lemah] + acak(0, 2)) : 36;
  const beban = { [lemah]: bebanLemah, [kuat]: 100 - bebanLemah };
  const gerakAwal = {
    pinggang: [36, 1.9],
    paha: { [lemah]: [62, 3.1], [kuat]: [99, 4.6] },
    betis: { [lemah]: [124, 5.8], [kuat]: [203, 8.7] },
    punggungKaki: { [lemah]: [161, 9.0], [kuat]: [271, 13.3] }
  };
  const ubah = ([sudut, percepatan]) => [Math.round(sudut * kali), Math.round(percepatan * kali * 10) / 10];
  const g = p.gerak || gerakAwal;
  const duaSisi = s => ({ kiri: ubah(s.kiri), kanan: ubah(s.kanan) });
  return {
    kecepatan,
    beban: { kiri: beban.kiri, kanan: beban.kanan },
    langkah: lama ? Math.round(p.langkah * (1 + (kali - 1) / 2) * 100) / 100 : 0.33,
    menumpu: lama ? { [lemah]: Math.min(60, p.menumpu[lemah] + acak(0, 1)), [kuat]: Math.max(60, p.menumpu[kuat] - acak(0, 1)) } : { [lemah]: 54, [kuat]: 70 },
    tahap: lama ? p.tahap : 3,
    tekanan: { kiri: bagiTekanan(beban.kiri), kanan: bagiTekanan(beban.kanan) },
    gerak: { pinggang: ubah(g.pinggang), paha: duaSisi(g.paha), betis: duaSisi(g.betis), punggungKaki: duaSisi(g.punggungKaki) }
  };
}

/* ---------- Menyimpan hasil ---------- */

function buatKesimpulan(p) {
  const selisih = perubahan(p);
  const seimbang = Math.abs(p.beban.kiri - 50) <= 4;
  const beban = seimbang ? "beban kedua kaki hampir sama" : `beban masih lebih banyak di kaki ${p.beban.kiri > 50 ? "kiri" : "kanan"}`;
  if (selisih === null) return `Ini sesi pertama, dan ${beban.replace("masih ", "")}.`;
  if (selisih > 0) return `Jalannya membaik, ${seimbang ? "dan" : "tapi"} ${beban}.`;
  if (selisih < 0) return `Kecepatannya turun dari sesi lalu, dan ${beban}.`;
  return `Kecepatannya sama dengan sesi lalu, dan ${beban}.`;
}

// Menambahkan hasil ke pasien. Pasien baru masuk ke daftar setelah punya satu sesi.
function simpanSesi(p, hasil) {
  if (!p.id) {
    p.id = Math.max(...PASIEN.map(orang => orang.id)) + 1;
    PASIEN.push(p);
  }
  Object.assign(p, hasil, {
    kecepatan: [...p.kecepatan, hasil.kecepatan],
    tanggal: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
  });
  p.kesimpulan = buatKesimpulan(p);
  USULAN[p.id] = { tahap: p.tahap, latihan: salinLatihan(p.tahap), disetujui: false }; // hasil baru, usulan baru
}

/* ---------- Tampilan ---------- */

function langkahPasien() {
  return {
    judul: "Siapa yang akan berjalan?",
    kiri: `
      <ul class="pilih-pasien">
        ${urutanPasien().map(p => `<li><button data-sesi="pilih" data-id="${p.id}"><b>${p.nama}</b><span>Lemah di sisi ${p.sisiLemah}</span><span>Sesi ke-${p.kecepatan.length + 1}</span>${ikon("buka")}</button></li>`).join("")}
      </ul>
      <form class="pasien-baru" data-sesi-form>
        <h2>Pasien baru</h2>
        <div>
          <label>Nama<input name="nama" required maxlength="40" autocomplete="off"></label>
          <label class="umur">Umur<input name="umur" type="number" min="1" max="120" required></label>
          <fieldset><legend>Sisi yang lemah</legend>
            <label><input type="radio" name="sisi" value="kiri" required><span>Kiri</span></label>
            <label><input type="radio" name="sisi" value="kanan"><span>Kanan</span></label>
          </fieldset>
          <button class="utama">Lanjut</button>
        </div>
      </form>`,
    kanan: panggung(50, { kelas: "besar polos" })
  };
}

function langkahAlat() {
  return {
    judul: "Pasang alatnya, lalu sambungkan.",
    kiri: `
      <ol class="pasang">
        <li>Lingkarkan sabuk di pinggang.</li>
        <li>Kencangkan tali di tengah paha dan tengah betis, kiri dan kanan.</li>
        <li>Pakaikan sandal, lalu kunci buckle-nya.</li>
        <li>Nyalakan alat, lalu klik Sambungkan.</li>
      </ol>
      <div class="tombol keputusan">
        <button class="utama" data-sesi="sambungkan">Sambungkan</button>
        <span class="status-alat" role="status">Belum tersambung</span>
      </div>`,
    kanan: `<div class="panel-alat besar"><img src="gambar/alat.png" alt="Alat NEUROSTEP: sabuk pinggang, tali paha dan betis, serta sepasang sandal"></div>`
  };
}

function langkahSensor() {
  const sel = i => `<i class="lampu" data-gerak="${i}"></i>`;
  return {
    judul: "Mengecek 23 sensor.",
    kiri: `
      <p class="redup">Minta pasien berdiri diam sebentar.</p>
      <table class="gerak cek">
        <thead><tr><th scope="col">Sensor gerak</th><th scope="col"><i class="warna kiri"></i>Kiri</th><th scope="col"><i class="warna kanan"></i>Kanan</th></tr></thead>
        <tbody>
          <tr><th scope="row">Pinggang</th><td colspan="2">${sel(0)}</td></tr>
          <tr><th scope="row">Paha</th><td>${sel(1)}</td><td>${sel(2)}</td></tr>
          <tr><th scope="row">Betis</th><td>${sel(3)}</td><td>${sel(4)}</td></tr>
          <tr><th scope="row">Punggung kaki</th><td>${sel(5)}</td><td>${sel(6)}</td></tr>
        </tbody>
      </table>
      <p class="hitung-tekanan"><b>Sensor tekanan</b><span><b data-tekanan>0</b> dari 16 terbaca</span></p>
      <div class="tombol keputusan"><button data-sesi="cek" hidden>Cek lagi</button><span class="pesan" role="status"></span></div>`,
    kanan: panggung(50, { titik: "contoh", kelas: "besar polos periksa" })
  };
}

function langkahRekam() {
  return {
    judul: "Siap merekam.",
    kiri: `
      <p class="redup">Minta pasien berjalan seperti biasa. Dampingi selama berjalan.</p>
      <dl class="rekaman">
        <div><dt>Waktu</dt><dd data-waktu>0:00</dd></div>
        <div><dt>Langkah</dt><dd data-langkah>0</dd></div>
      </dl>
      <div class="tombol keputusan"><button class="utama" data-sesi="rekam">Mulai rekam</button></div>`,
    kanan: panggung(sesi.p.beban ? sesi.p.beban.kiri : 50, { titik: "contoh", kelas: "besar polos" })
  };
}

function halamanSesi() {
  const { judul, kiri, kanan } = [langkahPasien, langkahAlat, langkahSensor, langkahRekam][sesi.langkah - 1]();
  return `
    <div class="belah">
      <div class="kolom">
        <div class="pasien">
          <a class="kembali" href="${sesi.p && sesi.p.id ? `#pasien/${sesi.p.id}` : "#daftar"}">${ikon("kembali")}Batalkan</a>
          <h1>Sesi baru${sesi.p ? `<span>${sesi.p.nama}</span>` : ""}</h1>
          <ol class="langkah-sesi" aria-label="Langkah">
            ${LANGKAH_SESI.map((nama, i) => {
              const n = i + 1;
              if (n < sesi.langkah) return `<li class="sudah"><button data-sesi="ke" data-ke="${n}">${ikon("centang")}${nama}</button></li>`;
              return `<li${n === sesi.langkah ? ' aria-current="step"' : ""}>${n}. ${nama}</li>`;
            }).join("")}
          </ol>
        </div>
        <main class="dalam">
          <p class="kesimpulan" tabindex="-1">${judul}</p>
          ${kiri}
        </main>
      </div>
      ${kanan}
    </div>`;
}

let gerakkan = null; // menggerakkan batas panggung di langkah Rekam

function pasangSesi() {
  const el = document.querySelector(".belah > .panggung");
  gerakkan = el ? pasangPanggung(el, 50) : null;
  if (sesi.langkah === 3) jalankanCek();
}

function keLangkah(n) {
  const arah = n < sesi.langkah ? "mundur" : "maju";
  if (sesi.berhenti) sesi.berhenti();
  sesi.langkah = n;
  gantiTampilan(arah, () => {
    tampilkan();
    scrollTo(0, 0);
    document.querySelector(".kesimpulan").focus();
  });
}

// Tombol langkah berikutnya, di tempat yang sama dengan halaman lain: bawah panel kanan.
function tampilkanLanjut(teks, aksi) {
  document.querySelector(".belah > :last-child").insertAdjacentHTML("beforeend", `<button class="lanjut" data-sesi="${aksi}">${teks}${ikon("buka")}</button>`);
}

async function jalankanSambungan(tombol) {
  const ini = sesi, langkah = sesi.langkah;
  const status = document.querySelector(".status-alat");
  tombol.disabled = true;
  status.textContent = "Mencari alat…";
  await sambungkanAlat();
  if (sesi !== ini || sesi.langkah !== langkah) return; // halaman sudah ditinggalkan
  tombol.remove();
  status.innerHTML = `${ikon("centang")}Alat tersambung`;
  status.classList.add("tersambung");
  tampilkanLanjut("Cek sensor", "lanjut");
}

async function jalankanCek() {
  const ini = sesi, percobaan = sesi.percobaan;
  const masih = () => sesi === ini && sesi.langkah === 3 && sesi.percobaan === percobaan;
  const titik = document.querySelectorAll(".periksa .titik");
  const lampu = document.querySelectorAll(".lampu");
  const gagal = [];
  let tekanan = 0;
  [...titik, ...lampu].forEach(l => l.classList.remove("menyala", "gagal"));
  await cekSensor(percobaan, (jenis, i, terbaca) => {
    if (!masih()) return;
    const l = jenis === "tekanan" ? titik[i] : lampu[i];
    l.classList.add(terbaca ? "menyala" : "gagal");
    if (!terbaca) gagal.push(jenis === "tekanan" ? "Sensor tekanan" : SENSOR_GERAK[i]);
    if (jenis === "tekanan" && terbaca) document.querySelector("[data-tekanan]").textContent = ++tekanan;
  });
  if (!masih()) return;
  const judul = document.querySelector(".kesimpulan");
  if (gagal.length) {
    judul.textContent = `${gagal.join(", ")} belum terbaca.`;
    document.querySelector(".pesan").textContent = "Kencangkan talinya, lalu cek lagi.";
    document.querySelector('[data-sesi="cek"]').hidden = false;
  } else {
    judul.textContent = "Semua sensor terbaca.";
    tampilkanLanjut("Lanjut merekam", "lanjut");
  }
}

function jalankanRekaman(tombol) {
  const mulai = Date.now();
  let langkah = 0;
  tombol.remove();
  document.querySelector(".kesimpulan").textContent = "Sedang merekam.";
  document.querySelector(".belah > .panggung").classList.add("merekam");
  const jam = setInterval(() => {
    const detik = Math.floor((Date.now() - mulai) / 1000);
    document.querySelector("[data-waktu]").textContent = `${Math.floor(detik / 60)}:${String(detik % 60).padStart(2, "0")}`;
  }, 250);
  const lepas = bacaLangkah(sesi.p, beban => {
    gerakkan(beban);
    document.querySelector("[data-langkah]").textContent = ++langkah;
  });
  sesi.berhenti = () => { clearInterval(jam); lepas(); };
  tampilkanLanjut("Selesai", "selesai");
}

async function selesaikanRekaman(tombol) {
  const ini = sesi;
  sesi.berhenti();
  tombol.disabled = true;
  tombol.textContent = "Mengolah hasil…";
  document.querySelector(".kesimpulan").textContent = "Mengolah hasil.";
  const hasil = await ambilHasil(sesi.p);
  if (sesi !== ini) return;
  simpanSesi(sesi.p, hasil);
  location.hash = `#pasien/${sesi.p.id}`;
}

document.addEventListener("click", e => {
  const tombol = e.target.closest("[data-sesi]");
  if (!tombol || !sesi) return;
  const aksi = tombol.dataset.sesi;
  if (aksi === "pilih") {
    sesi.p = PASIEN.find(p => p.id === Number(tombol.dataset.id));
    keLangkah(2);
  }
  if (aksi === "ke") keLangkah(Number(tombol.dataset.ke));
  if (aksi === "lanjut") keLangkah(sesi.langkah + 1);
  if (aksi === "sambungkan") jalankanSambungan(tombol);
  if (aksi === "cek") {
    sesi.percobaan++;
    keLangkah(3);
  }
  if (aksi === "rekam") jalankanRekaman(tombol);
  if (aksi === "selesai") selesaikanRekaman(tombol);
});

document.addEventListener("submit", e => {
  if (!e.target.matches("[data-sesi-form]")) return;
  e.preventDefault();
  const isi = new FormData(e.target);
  const nama = isi.get("nama").replace(/[<>&"]/g, "").trim();
  if (!nama) return;
  sesi.p = { nama, umur: Number(isi.get("umur")), sisiLemah: isi.get("sisi"), kecepatan: [] };
  keLangkah(2);
});
