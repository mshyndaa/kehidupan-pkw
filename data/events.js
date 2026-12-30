// MASTER: acara kantor, muncul di awal bulan dan berlaku selama bulan itu. effect:
//   rent | salary | price | fare  -> amount = pengali (1.5 = naik 50%)
//   money | perProperty           -> rupiah per pemain / per properti (boleh minus)
//   heart                         -> tambah/kurang hati semua pemain
// target hanya untuk rent: '' semua, 'm' mall, 'a' apartemen, 'o' office.
(function(){
const e = (icon, title, text, effect, amount, target='') => ({icon, title, text, effect, amount, target});
PKW.events = [
 e('🛍️','Long Weekend','Mall penuh pengunjung. Sewa mall +50%.','rent',1.5,'m'),
 e('📦','Harbolnas','Orang belanja online, mall sepi. Sewa mall -25%.','rent',0.75,'m'),
 e('🎓','Tahun Ajaran Baru','Apartemen diburu. Sewa apartemen +50%.','rent',1.5,'a'),
 e('🏠','WFH Massal','Kantor kosong. Sewa office -50%.','rent',0.5,'o'),
 e('🤝','Tenant Antre','Office laris. Sewa office +50%.','rent',1.5,'o'),
 e('🎪','Pameran Properti','Harga beli properti kosong -15%.','price',0.85),
 e('📈','Suku Bunga Naik','Developer menaikkan harga 10%.','price',1.1),
 e('🌧️','Banjir Jakarta','Transportasi dua kali lipat.','fare',2),
 e('🚇','Tarif Integrasi','Transportasi setengah harga.','fare',0.5),
 e('🏆','Target Tercapai','Gaji bulan ini +10%.','salary',1.1),
 e('✂️','Efisiensi Anggaran','Gaji bulan ini -10%.','salary',0.9),
 e('🏖️','Family Gathering','Semua refreshing, +1 hati.','heart',1),
 e('🤧','Musim Flu Kantor','Satu lantai tumbang, -1 hati.','heart',-1),
 e('🌙','Bukber Akbar','Patungan bukber.','money',-500000),
 e('💳','SHU Koperasi','Sisa hasil usaha dibagikan.','money',1000000),
 e('🌋','Gempa Bumi','Jakarta diguncang gempa! Semua pemain -1 hati.','heart',-1),
 e('🧾','Tagihan PBB','Bayar PBB untuk tiap properti.','perProperty',-300000),
 e('🎤','Karaoke Divisi','Semua lepas stres, +1 hati.','heart',1),
 e('🍜','Traktiran Bos','Bos lagi baik, ada uang makan.','money',750000),
 e('⚡','Mati Listrik Massal','Mall gelap. Sewa mall -25%.','rent',0.75,'m'),
 e('🛵','Promo Ojol','Ongkos jalan murah.','fare',0.5)
];
})();
