// MASTER: pengaturan game. Semua uang dalam rupiah.
window.PKW = window.PKW || {};
PKW.settings = {
  maxPlayers: 8,
  startMoney: 15000000,
  internSalary: 4000000,   // semua mulai sebagai Intern
  offerCount: 3,           // banyaknya tawaran kerja yang muncul
  dpRate: 0.3,             // DP cicilan (bagian dari harga)
  cicilanMonths: 4,        // lama cicilan
  cicilanInterest: 0.1,    // bunga total atas sisa harga
  saleChance: 0.25,        // peluang properti sedang diskon
  saleDiscount: 0.2,       // besar diskonnya
  buyoutMultiplier: 2,     // "beli langsung" milik orang = nilai x ini
  maxHearts: 3,            // kesehatan; habis = masuk RSPI
  bpjsCost: 1000000,       // biaya berobat di RSPI
  bpjsHeal: 1,             // hati yang pulih lewat BPJS
  leaveHeal: 2,            // hati yang pulih lewat cuti sakit (lewati 1 giliran)
  totalMonths: 12,
  turnsPerMonth: 2,        // giliran per pemain dalam 1 bulan
  thrMonth: 3,             // THR cair di akhir bulan ini (mis. 2 atau 3)
  thrMultiplier: 1,        // x gaji
  bonusMonth: 6,           // Bonus cair di akhir bulan ini (mis. 6 atau 7)
  bonusMultiplier: 1.5,    // x gaji
  rentLevels: [1, 2.5, 5, 8], // pengali sewa untuk level 0..3
  fullGroupMultiplier: 2,  // sewa level 0 jika punya 1 grup lengkap
  sellBackRate: 0.5,       // jual properti ke bank: bagian dari nilai (dikurangi sisa cicilan)
  debtInterest: 0.05,      // bunga hutang per bulan (0 = tanpa bunga)
  propertyTax: 0.05,       // pajak tahunan dari nilai properti (0 = tanpa pajak)
  inflation: 0.1           // kenaikan harga & sewa per tahun (0 = tetap)
};
