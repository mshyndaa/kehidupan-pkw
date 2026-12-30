# Kehidupan Prikitiw

## Menjalankan (perlu Node.js)
Pertama kali: `npm install`.

| Perintah | Kegunaan | Alamat |
|---|---|---|
| `npm run dev` | Mencoba di komputer sendiri, perubahan langsung tampil | http://localhost:5180 |
| `npm run build` lalu `npm start` | Versi untuk dimainkan / server live | http://localhost:3000 |

Di Windows, `start.bat` menjalankan install (jika perlu), build, lalu server.
`npm run dev` otomatis menjalankan ulang server jika `server.js`, `admin.js`, `js/engine.js`, atau file `data/*.js` berubah. Pada `npm start`, jalankan ulang sendiri.

## Cara main
1. Jalankan server (lihat di atas). Jangan tutup jendelanya.
2. Host buka alamatnya, isi nama, atur tampilan, klik **Buat Room** (Room Code dan passcode dibuat otomatis).
3. Pemain lain (Wi-Fi/jaringan yang sama) buka alamat yang tampil di ruang tunggu, lalu isi Room Code dan Passcode.
4. Di ruang tunggu, tombol ✏️ di kartumu untuk ganti penampilan. Host menekan ⚙️ untuk mengatur room, lalu klik **Mulai Game** (2–8 pemain).
5. Giliran tanpa keputusan selesai otomatis setelah 4 detik.
6. Setelah selesai, host bisa klik **Main lagi**.

- Tidak perlu akun dan tidak perlu internet.
- Jika pemain lain tidak bisa membuka alamatnya, izinkan Node.js di Windows Firewall untuk jaringan Private.
- Room disimpan di `data/rooms.json`, jadi tetap ada setelah server dijalankan ulang (dihapus setelah 12 jam tidak dipakai).
- Refresh halaman tetap di layar yang sama.

## Mode Seru
Bisa dimatikan di pengaturan room (⚙️).
- **Lelang**: properti kosong yang dilewatkan (atau tidak terbeli) dilelang ke pemain lain, buka di 70% harga, 15 detik per tawaran.
- **Kartu sabotase**: dapat 1 di awal, lalu di Coffee Break dan kadang di kotak kartu (maks 3). Dipakai sebelum lempar dadu, sekali per giliran.
- **Tebak dadu**: saat menunggu, tebak kecil (2–6) atau besar (8–12). Angka 7 selalu kalah.
- **Misi rahasia**: tiap pemain punya satu, hadiahnya Rp5 jt.
- Selalu ada (juga di mode klasik): **reaksi** 💬 dan **gelar** di akhir game.
- Angka, nama kartu, misi, dan reaksi ada di `data/fun.js`.

## Grafis 3D
Latar kota memakai Three.js dari npm.

## Admin
- Di komputer host, buka http://localhost:3000/admin dan buat password (sekali saja).
- Setelah itu admin bisa masuk dari perangkat lain di jaringan yang sama: `http://<alamat-host>:3000/admin`.
- Bisa diubah: pengaturan, pekerjaan, properti, grup, kartu, acara kantor, transportasi, nama kotak papan.
- Simpan ditolak selama masih ada game berjalan.
- Lupa password: hapus `data/admin.json`, lalu buat lagi di komputer host.
- Jaringan lokal memakai HTTP biasa, jadi pakai password yang tidak dipakai di tempat lain.

## Aturan singkat
- Semua mulai sebagai **Intern**. Saat melewati Absen Masuk, Intern atau yang menganggur dapat tawaran kerja gratis.
- **HR Career**: beberapa lowongan acak; pindah kerja membayar biaya.
- **Hati ❤️**: berkurang karena sakit atau dipanggil atasan. Habis = dirawat di RSPI.
- **RSPI**: berobat pakai BPJS, atau ajukan cuti sakit (lewati 1 giliran).
- Pengaturan room (⚙️): nama, papan **32** atau **40** kotak, lama game (**6 bulan, 12 bulan, 2 tahun, terus lanjut**), uang awal, maks pemain, dan acara kantor.
- **Acara kantor**: muncul di awal bulan dan berlaku sebulan (Long Weekend, WFH, Pameran Properti, Musim Flu, dan lainnya).
- Timer di layar game menunjukkan sudah berapa lama bermain.
- Properti kosong: beli lunas atau cicil (DP + bulanan), kadang diskon. Cicilan tetap dipotong walau uang kurang (jadi hutang).
- Milik orang lain: bayar sewa, lalu boleh ajukan ambil alih cicilan / ajukan beli (perlu izin pemilik), atau beli langsung dengan harga lebih mahal. Uang masuk ke pemilik.
- **Nasib** dan **Wild Card**: bisa untung atau apes (resign, layoff, pergi haji, headhunter, dan lainnya).
- 1 bulan = 2 giliran per pemain. Gaji cair tiap akhir bulan; THR dan Bonus di bulan yang diatur.
- Berhenti di properti kosong: boleh beli. Di milik sendiri: boleh upgrade. Di milik orang: bayar sewa.
- **Hutang**: kalau uang tidak cukup untuk sewa, denda, atau cicilan, saldo jadi minus. Kena bunga 5% per bulan, terpotong otomatis dari gaji. Yang menganggur tetap berhutang, dan hutang mengurangi kekayaan di akhir game. Tidak ada bangkrut atau sita.
- **Jual properti**: saat giliranmu, buka info properti milikmu lalu **Jual ke bank** (50% dari nilai, dikurangi sisa cicilan).
- Berhenti di stasiun: boleh bayar tiket untuk pindah.
- Setelah lama game habis, kekayaan (uang + properti) terbesar menang. Pada **terus lanjut**, host menekan **Akhiri game**.
- THR dan Bonus cair setiap tahun.
- Host bisa memilih game selesai saat **waktu habis** atau saat ada yang mencapai **target kekayaan**.
- Game panjang: pajak properti 5% tiap akhir tahun; harga, sewa, dan biaya upgrade naik 10% per tahun.

## Master data (folder `data/`)
`jobs.js`, `properties.js`, `cards.js`, `events.js`, `tiles.js`, `transit.js`, `settings.js`, `looks.js`.
Ini nilai bawaan. Perubahan dari halaman admin disimpan di `data/custom.json` dan menimpa nilai bawaan.
Jika mengubah file ini langsung, jalankan ulang `start.bat` dan cek dengan `node test.js`.
