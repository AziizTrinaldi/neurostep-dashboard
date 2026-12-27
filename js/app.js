// Menentukan halaman yang tampil dari alamat.
// index.html             daftar pasien
// index.html#pasien/1    halaman satu pasien, bisa ditambah /latihan atau /sensor

function tampilkan() {
  const [bagian, id, sub] = location.hash.slice(1).split("/");
  const p = bagian === "pasien" && PASIEN.find(orang => orang.id === Number(id));
  const wadah = document.getElementById("halaman");

  if (!p) wadah.innerHTML = halamanDaftar();
  else if (sub === "latihan") wadah.innerHTML = halamanLatihan(p);
  else if (sub === "sensor") wadah.innerHTML = halamanSensor(p);
  else wadah.innerHTML = halamanPasien(p);

  document.title = `${p ? p.nama : "Daftar pasien"}, NEUROSTEP`;
}

addEventListener("hashchange", () => {
  isian = null; // pindah halaman membatalkan perubahan yang belum disimpan
  tampilkan();
  scrollTo(0, 0);
});
tampilkan();
