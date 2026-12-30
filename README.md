# NEUROSTEP

Website untuk memantau cara berjalan pasien pascastroke dengan sandal pintar NEUROSTEP.

**Buka website:** https://aziiztrinaldi.github.io/neurostep-dashboard/

> Semua data pasien adalah data contoh. Perekaman sesi masih berupa simulasi dan belum tersambung ke alat.

## Halaman

- **Daftar pasien:** pasien yang kecepatan berjalannya turun tampil paling atas.
- **Sesi baru:** pilih pasien, pasang alat, cek sensor, lalu rekam.
- **Ringkasan:** beban kaki, parameter berjalan, dan kecepatan per sesi.
- **Latihan:** perkiraan tahap Brunnstrom dan rekomendasi latihan untuk disetujui atau diubah tenaga medis. Isinya belum diperiksa fisioterapis.
- **Data sensor:** hasil 16 sensor tekanan dan 7 sensor gerak.

## Satuan

| Data | Satuan |
|---|---|
| Kecepatan berjalan | m/s |
| Panjang langkah | m |
| Fase menumpu | % |
| Tekanan telapak | % dari jumlah pembacaan 16 sensor |
| Kecepatan sudut | °/s |
| Percepatan | m/s² |

## Menjalankan

Unduh repositori ini, lalu klik dua kali `index.html`. Tidak perlu server atau instalasi.

Data contoh ada di `js/data.js`. Bagian yang nanti diganti dengan sambungan alat ada di `js/halaman-sesi.js`.
