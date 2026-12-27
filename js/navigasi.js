// Bilah atas yang sama di semua halaman, pencarian pasien, dan tombol keyboard.

const LOGO = `<svg class="logo" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="8" fill="#93406A"/><path d="M8 0H11C14 9 8 19 11 28H8A8 8 0 0 1 0 20V8A8 8 0 0 1 8 0Z" fill="#DB6534"/></svg>`;

function bilahAtas({ halaman, p }) {
  const isi = halaman === "beranda" ? `
      <button data-gulir="cara-kerja">Cara kerja</button>
      <a href="#daftar">Pasien</a>` : `
      <a href="#daftar"${halaman === "daftar" ? ' aria-current="page"' : ""}>Pasien</a>
      <div class="cari">
        <input type="search" placeholder="Cari pasien" aria-label="Cari pasien" role="combobox" aria-expanded="false" aria-controls="hasil-cari" autocomplete="off" title="Tekan / untuk mencari">
        <ul id="hasil-cari" role="listbox" hidden></ul>
      </div>
      <button data-panduan>Panduan</button>
      <a class="sesi-baru" href="#sesi${p ? `/${p.id}` : ""}"${halaman === "sesi" ? ' aria-current="page"' : ""}>Sesi baru</a>`;
  return `
    <header class="bilah">
      <a class="merek" href="#beranda" title="Tentang NEUROSTEP">${LOGO}NEUROSTEP</a>
      ${isi}
      <span class="contoh">${halaman === "sesi" ? "Simulasi" : "Data contoh"}</span>
    </header>`;
}

function isiPencarian(kotak) {
  const kata = kotak.value.trim().toLowerCase();
  const cocok = urutanPasien().filter(p => p.nama.toLowerCase().includes(kata));
  const hasil = document.getElementById("hasil-cari");
  hasil.innerHTML = cocok.length
    ? cocok.map((p, i) => `<li role="option" id="cari-${i}" aria-selected="${i === 0}"><a tabindex="-1" href="#pasien/${p.id}">${p.nama}<span>${perluDiperhatikan(p) ? "Perlu diperhatikan" : ""}</span></a></li>`).join("")
    : "<li class=\"redup\">Tidak ditemukan</li>";
  hasil.hidden = false;
  kotak.setAttribute("aria-expanded", "true");
  kotak.setAttribute("aria-activedescendant", cocok.length ? "cari-0" : "");
}

function tutupPencarian() {
  const kotak = document.querySelector(".cari input");
  if (!kotak) return;
  document.getElementById("hasil-cari").hidden = true;
  kotak.setAttribute("aria-expanded", "false");
}

document.addEventListener("focusin", e => {
  if (e.target.matches(".cari input")) isiPencarian(e.target);
  else if (!e.target.closest(".cari")) tutupPencarian();
});
document.addEventListener("input", e => {
  if (e.target.matches(".cari input")) isiPencarian(e.target);
});
document.addEventListener("click", e => {
  if (!e.target.closest(".cari")) tutupPencarian();
  else if (e.target.closest("a")) { tutupPencarian(); document.activeElement.blur(); }
  const gulir = e.target.closest("[data-gulir]");
  if (gulir) document.getElementById(gulir.dataset.gulir).scrollIntoView({ behavior: "smooth" });
});

document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  // Di dalam pencarian: panah untuk memilih, Enter untuk membuka, Esc untuk menutup.
  if (e.target.matches(".cari input")) {
    const pilihan = [...document.querySelectorAll("#hasil-cari [role=option]")];
    const i = pilihan.findIndex(li => li.getAttribute("aria-selected") === "true");
    if (e.key === "Escape") { e.target.value = ""; tutupPencarian(); e.target.blur(); }
    if (!pilihan.length) return;
    if (e.key === "Enter") { pilihan[i].firstElementChild.click(); }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const baru = (i + (e.key === "ArrowDown" ? 1 : -1) + pilihan.length) % pilihan.length;
      pilihan.forEach((li, n) => li.setAttribute("aria-selected", n === baru));
      e.target.setAttribute("aria-activedescendant", `cari-${baru}`);
    }
    return;
  }
  if (e.target.matches("input, textarea")) return;
  // Di luar kotak isian: / untuk mencari, panah kiri dan kanan untuk pindah pasien.
  if (e.key === "/" && document.querySelector(".cari input")) {
    e.preventDefault();
    document.querySelector(".cari input").focus();
  }
  if (e.key === "ArrowLeft") document.querySelector('[data-pindah="-1"]')?.click();
  if (e.key === "ArrowRight") document.querySelector('[data-pindah="1"]')?.click();
});
