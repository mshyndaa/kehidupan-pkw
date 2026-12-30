// MASTER: kartu. deck: nasib | tugas | penalti | wild. effect:
//   money (amount, boleh minus) | collectEach (dari tiap pemain) | payEach (ke tiap pemain)
//   move (steps) | goto (tipe kotak terdekat di depan) | skip (lewat 1 giliran)
//   heart (tambah/kurang hati) | offer (tawaran kerja baru)
//   resign (kehilangan pekerjaan, amount = pesangon/biaya)
//   sabbatical (seperti resign, ditambah lewat 1 giliran dan hati pulih penuh)
//   perProperty (amount dikali jumlah properti milikmu, boleh minus)
// tag dipakai oleh perk job.
(function(){
const c = (deck, title, text, effect, amount, tag) => ({deck, title, text, effect, amount, tag});
PKW.cards = [
 c('nasib','Voucher Loyalty','Poin karyawan bisa ditukar voucher belanja.','money',1000000,'event'),
 c('nasib','Arisan Kantor','Namamu keluar. Semua setor ke kamu.','collectEach',500000),
 c('nasib','Ulang Tahun','Waktunya traktir satu tim.','payEach',500000),
 c('nasib','Doorprize Family Gathering','Kamu menang doorprize!','money',2000000,'event'),
 c('nasib','Reimburse Cair','Reimburse bulan lalu akhirnya masuk.','money',1500000),
 c('nasib','Dompet Ketinggalan','Untung cuma uang cash yang hilang.','money',-750000,'security'),
 c('nasib','Nebeng Atasan','Maju 3 kotak tanpa bayar ongkos.','move',3),
 c('tugas','Midnight Sale','Lembur sampai tutup mall. Uang lembur cair.','money',1500000,'event'),
 c('tugas','Server Down','Semua sistem mati, kamu ikut begadang.','money',750000,'it'),
 c('tugas','Desain Revisi ke-7','"Balik ke versi pertama aja ya."','skip',0,'design'),
 c('tugas','Fire Drill','Simulasi evakuasi berjalan lancar. Dapat apresiasi.','money',750000,'safety'),
 c('tugas','Tenant Baru Fit Out','Serah terima unit tepat waktu.','money',1000000,'fitout'),
 c('tugas','Toilet Banjir','Kamu turun tangan membantu.','money',500000,'clean'),
 c('tugas','Lift Macet','Perbaikan darurat, ada insentif.','money',1000000,'repair'),
 c('tugas','Dinas Luar','Berangkat ke stasiun terdekat.','goto','station'),
 c('penalti','Telat Absen','Potong uang makan.','money',-500000),
 c('penalti','SP 1','Kena surat peringatan. Lewati 1 giliran.','skip',0),
 c('penalti','ID Card Hilang','Bayar cetak ulang.','money',-500000,'security'),
 c('penalti','AC Bocor','Patungan perbaikan.','money',-1000000,'repair'),
 c('penalti','Salah Cetak Banner','Cetak ulang pakai uangmu dulu.','money',-1000000,'design'),
 c('penalti','Area Licin Tanpa Rambu','Biaya berobat.','money',-1000000,'safety'),
 c('penalti','Dipanggil HR','Segera ke HR Career.','goto','hr'),

 c('nasib','Resign Mendadak','Capek drama kantor. Kamu resign hari ini juga.','resign',0),
 c('nasib','Kena Layoff','Perusahaan efisiensi. Pesangon cair, kursi hilang.','resign',6000000),
 c('nasib','Panggilan Haji','Antrean belasan tahun akhirnya tiba. Kamu berangkat dan pamit dari kantor.','sabbatical',-5000000),
 c('nasib','Dilirik Headhunter','DM LinkedIn masuk. Ada tawaran kerja baru.','offer',0),
 c('nasib','Tipes','Kebanyakan lembur dan seblak.','heart',-1),
 c('nasib','Medical Check-Up Aman','Semua hasil hijau. Makin semangat.','heart',1),

 c('wild','Karyawan Terbaik','Fotomu dipajang di lobi. Ada hadiahnya.','money',3000000,'event'),
 c('wild','Investasi Bodong','Katanya cuan 30% sebulan. Katanya.','money',-3000000),
 c('wild','Warisan Tak Terduga','Ada kabar baik dari keluarga jauh.','money',5000000),
 c('wild','Burnout','Buka laptop saja sudah pusing.','heart',-2),
 c('wild','Healing ke Bali','Cuti dadakan. Dompet tipis, hati penuh.','heart',2),
 c('wild','Konten Kantormu Viral','Video POV anak korporat FYP. Endorse masuk.','money',2000000,'event'),
 c('wild','Patungan Farewell','Teman resign lagi. Semua patungan lewat kamu.','collectEach',300000),
 c('wild','Traktir Gajian','Ketahuan baru gajian.','payEach',300000),
 c('wild','Absen Kilat','Lupa absen! Lari ke titik Absen Masuk.','goto','start'),
 c('wild','Office Tour','Diajak keliling, maju 5 kotak.','move',5),
 c('wild','Offering Letter Kejutan','Mantan atasan mengajak pindah.','offer',0),
 c('wild','Food Poisoning','Catering kantor kurang bersahabat.','goto','hospital'),

 c('nasib','Closing Unit Apartemen','Calon pembeli langsung booking fee. Komisi cair.','money',3000000,'event'),
 c('nasib','IPL Tenant Masuk','Iuran pengelolaan dibayar tepat waktu.','perProperty',300000),
 c('nasib','KPR Karyawan Disetujui','Bank kasih cashback akad.','money',2000000),
 c('tugas','Open House Weekend','Jaga stand seharian, banyak yang tanya cicilan.','money',1500000,'event'),
 c('tugas','Komplain Tenant','"AC-nya kok cuma angin, Mbak?" Kamu turun langsung.','money',750000,'repair'),
 c('tugas','Serah Terima Unit Molor','Diomeli pembeli satu grup WhatsApp.','heart',-1),
 c('tugas','Grand Opening Tenant','Potong pita, foto bareng, lembur cair.','money',1500000,'fitout'),
 c('penalti','PBB Jatuh Tempo','Bayar untuk tiap properti milikmu.','perProperty',-300000),
 c('penalti','Genset Mati Saat Weekend','Mall gelap, patungan sewa genset.','money',-1000000,'repair'),
 c('penalti','Brosur Salah Harga','Kurang satu nol. Cetak ulang pakai uangmu.','money',-750000,'design'),
 c('wild','Maintenance Fee Naik','Pemilik properti panen.','perProperty',500000),
 c('wild','Site Visit Dadakan','Bos mau lihat proyek sekarang. Maju 4 kotak.','move',4),
 c('wild','Halal Bihalal','Angpao untuk anak-anak teman kantor.','payEach',300000),
 c('nasib','Appraisal Bagus','Nilai kinerjamu A. Ada insentif.','money',2500000),
 c('nasib','Jualan Risol','Sampingan di pantry laris manis.','collectEach',250000),
 c('nasib','Salah Kirim ke Grup Bos','Stiker itu seharusnya bukan untuk dia.','heart',-1),
 c('tugas','Printer Rusak','Kamu yang terakhir pakai, katanya.','money',-500000,'it'),
 c('tugas','Zoom 3 Jam','Seharusnya bisa lewat email.','skip',0),
 c('tugas','Event Imlek','Dekor lobi sukses. Bonus tim cair.','money',1250000,'event'),
 c('penalti','Parkir Sembarangan','Ban digembok.','money',-500000,'security'),
 c('wild','Office Romance','Ketahuan makan berdua. Traktir semua biar diam.','payEach',400000),
 c('wild','Menang Lomba 17-an','Juara tarik tambang antar divisi.','collectEach',400000),
 c('wild','Ojol Salah Alamat','Kamu diantar mundur sampai HR.','goto','hr')
];
})();
