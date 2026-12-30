// MASTER: pekerjaan.
// minMonth = paling cepat bisa diambil pada bulan ke-; entryCost = biaya pindah job di HR.
// perk (boleh digabung):
//   rentDiscount   potongan sewa yang kamu bayar (0.2 = 20%)
//   rentBonus      tambahan sewa yang kamu terima
//   buyDiscount    potongan beli properti
//   upgradeDiscount potongan upgrade
//   transitDiscount potongan tiket MRT/KRL/LRT
//   penaltyDiscount potongan denda (kartu Penalti & kotak potongan)
//   bonusExtra     tambahan pengali Bonus
//   stationIncome  uang masuk tiap ada pemain LAIN naik transportasi
//   cardTag + cardReward  uang masuk tiap ada kartu bertag ini terbuka
PKW.jobs = [
 {id:'it',  name:'IT', icon:'💻', salary:8000000, entryCost:2000000, minMonth:1, max:1, desc:'Dapat Rp1 jt tiap ada kartu soal sistem/IT.', perk:{cardTag:'it', cardReward:1000000}},
 {id:'fin', name:'Finance', icon:'💰', salary:8500000, entryCost:2500000, minMonth:1, max:1, desc:'Denda & potongan 50% lebih murah.', perk:{penaltyDiscount:0.5}},
 {id:'lea', name:'Leasing', icon:'🤝', salary:8500000, entryCost:2500000, minMonth:1, max:1, desc:'Sewa yang kamu terima +25%.', perk:{rentBonus:0.25}},
 {id:'mkt', name:'Marketing', icon:'📣', salary:8000000, entryCost:2000000, minMonth:1, max:1, desc:'Dapat Rp1 jt tiap ada kartu event/promo.', perk:{cardTag:'event', cardReward:1000000}},
 {id:'loy', name:'Loyalty', icon:'🎁', salary:7500000, entryCost:2000000, minMonth:1, max:1, desc:'Sewa yang kamu bayar 25% lebih murah.', perk:{rentDiscount:0.25}},
 {id:'gd',  name:'Graphic Design', icon:'🎨', salary:7000000, entryCost:1500000, minMonth:1, max:1, desc:'Dapat Rp750 rb tiap ada kartu desain.', perk:{cardTag:'design', cardReward:750000}},
 {id:'om',  name:'Operation Manager', icon:'📋', salary:13000000, entryCost:6000000, minMonth:4, max:1, desc:'Upgrade properti 25% lebih murah.', perk:{upgradeDiscount:0.25}},
 {id:'gm',  name:'General Manager', icon:'👔', salary:16000000, entryCost:10000000, minMonth:6, max:1, desc:'Pengali Bonus +0,5.', perk:{bonusExtra:0.5}},
 {id:'pa',  name:'PA (Admin)', icon:'🗂️', salary:6500000, entryCost:1000000, minMonth:1, max:1, desc:'Tiket transportasi 50% lebih murah.', perk:{transitDiscount:0.5}},
 {id:'leg', name:'Legal', icon:'⚖️', salary:9000000, entryCost:3000000, minMonth:1, max:1, desc:'Beli properti 10% lebih murah.', perk:{buyDiscount:0.1}},
 {id:'sec', name:'Security', icon:'🛡️', salary:6000000, entryCost:500000, minMonth:1, max:1, desc:'Dapat Rp1 jt tiap ada kartu keamanan.', perk:{cardTag:'security', cardReward:1000000}},
 {id:'saf', name:'Safety', icon:'⛑️', salary:7000000, entryCost:1500000, minMonth:1, max:1, desc:'Dapat Rp1 jt tiap ada kartu K3.', perk:{cardTag:'safety', cardReward:1000000}},
 {id:'hk',  name:'Housekeeping', icon:'🧹', salary:6000000, entryCost:500000, minMonth:1, max:1, desc:'Dapat Rp1 jt tiap ada kartu kebersihan.', perk:{cardTag:'clean', cardReward:1000000}},
 {id:'prk', name:'Parkir', icon:'🅿️', salary:6000000, entryCost:500000, minMonth:1, max:1, desc:'Dapat Rp500 rb tiap pemain lain naik transportasi.', perk:{stationIncome:500000}},
 {id:'eng', name:'Engineering', icon:'🔧', salary:8500000, entryCost:2500000, minMonth:1, max:1, desc:'Dapat Rp1 jt tiap ada kartu kerusakan.', perk:{cardTag:'repair', cardReward:1000000}},
 {id:'bs',  name:'Building Service', icon:'🏢', salary:7500000, entryCost:1500000, minMonth:1, max:1, desc:'Upgrade properti 15% lebih murah.', perk:{upgradeDiscount:0.15}},
 {id:'fo',  name:'Fit Out', icon:'🪚', salary:8000000, entryCost:2000000, minMonth:1, max:1, desc:'Dapat Rp1 jt tiap ada kartu renovasi/tenant.', perk:{cardTag:'fitout', cardReward:1000000}}
];
