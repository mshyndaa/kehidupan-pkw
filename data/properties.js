// MASTER: properti. rent = sewa level 0 (level lain dikali settings.rentLevels).
// Nama diambil dari portofolio Pakuwon; harga & sewa hanya angka permainan.
PKW.groups = {
  mjk:{name:'Mall Jakarta', color:'#e4572e'},
  msb:{name:'Mall Surabaya', color:'#2e86ab'},
  mjw:{name:'Mall Jawa', color:'#3a9d5d'},
  apj:{name:'Apartemen Jakarta', color:'#a05cb5'},
  apt:{name:'Apartemen', color:'#d98c1f'},
  off:{name:'Office', color:'#4a5568'}
};
PKW.properties = [
 {id:'solo',  name:'Pakuwon Mall Solo Baru', group:'mjw', price:8000000,  rent:800000,  upgrade:4000000},
 {id:'jogja', name:'Pakuwon Mall Jogja',     group:'mjw', price:10000000, rent:1000000, upgrade:5000000},
 {id:'bks',   name:'Pakuwon Mall Bekasi',    group:'mjw', price:11000000, rent:1100000, upgrade:5000000},
 {id:'pcm',   name:'Pakuwon City Mall',      group:'mjw', price:12000000, rent:1200000, upgrade:6000000},
 {id:'amor',  name:'Apartemen Amor',         group:'apt', price:9000000,  rent:900000,  upgrade:4500000},
 {id:'bella', name:'Apartemen Bella',        group:'apt', price:9000000,  rent:900000,  upgrade:4500000},
 {id:'tpres', name:'TP Residence',           group:'apt', price:14000000, rent:1400000, upgrade:7000000},
 {id:'royal', name:'Royal Plaza',            group:'msb', price:14000000, rent:1400000, upgrade:7000000},
 {id:'pm',    name:'Pakuwon Mall',           group:'msb', price:18000000, rent:1900000, upgrade:9000000},
 {id:'tp',    name:'Tunjungan Plaza',        group:'msb', price:22000000, rent:2400000, upgrade:11000000},
 {id:'somer', name:'Somerset Berlian',       group:'apj', price:13000000, rent:1300000, upgrade:6500000},
 {id:'gh',    name:'Gandaria Heights',       group:'apj', price:15000000, rent:1500000, upgrade:7500000},
 {id:'casa',  name:'Casa Grande',            group:'apj', price:17000000, rent:1800000, upgrade:8500000},
 {id:'pc',    name:'Pakuwon Center',         group:'off', price:16000000, rent:1700000, upgrade:8000000},
 {id:'g8',    name:'Gandaria 8 Office',      group:'off', price:18000000, rent:1900000, upgrade:9000000},
 {id:'k88',   name:'88 Kasablanka Office',   group:'off', price:20000000, rent:2100000, upgrade:10000000},
 {id:'ptow',  name:'Pakuwon Tower',          group:'off', price:20000000, rent:2100000, upgrade:10000000},
 {id:'blokm', name:'Blok M Plaza',           group:'mjk', price:16000000, rent:1700000, upgrade:8000000},
 {id:'gc',    name:'Gandaria City',          group:'mjk', price:22000000, rent:2400000, upgrade:11000000},
 {id:'kokas', name:'Kota Kasablanka',        group:'mjk', price:25000000, rent:2800000, upgrade:12500000}
];
