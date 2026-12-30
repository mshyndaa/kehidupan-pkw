// MASTER: isi "Mode Seru": reaksi, kartu sabotase, dan misi rahasia.
(function(){
PKW.reactions = ['😂','😭','🔥','🙏','😎','🤬','Traktir dong!','Kapan gajian?','Sewanya kemahalan!','Semangat kakak 💪'];
// target:true = dipakai ke pemain lain. passive:true = jalan sendiri.
PKW.items = {
  lempar:  {icon:'📤', name:'Lempar Kerjaan', text:'Target melewati 1 giliran.', target:true},
  reply:   {icon:'📧', name:'Reply All', text:'Target kehilangan 1 hati.', target:true},
  traktir: {icon:'🍱', name:'Minta Traktir', text:'Target mentraktirmu Rp1 jt.', target:true},
  kambing: {icon:'🐐', name:'Kambing Hitam', text:'Denda berikutnya dibayar target.', target:true},
  tameng:  {icon:'🛡️', name:'Surat Dokter', text:'Menangkis 1 sabotase, otomatis.', passive:true}
};
// done(me): properties = daftar properti milikmu {id, group, level}
const own = (me, prefix) => me.properties.filter(x=>x.group.startsWith(prefix)).length;
PKW.missions = [
  {id:'apt',    text:'Punya 2 apartemen',           done:me=>own(me,'a')>=2},
  {id:'mall',   text:'Punya 2 mall',                done:me=>own(me,'m')>=2},
  {id:'office', text:'Punya 2 office',              done:me=>own(me,'o')>=2},
  {id:'juragan',text:'Punya 4 properti',            done:me=>me.properties.length>=4},
  {id:'renov',  text:'Upgrade properti ke level 2', done:me=>me.properties.some(x=>x.level>=2)},
  {id:'atasan', text:'Jadi Operation atau General Manager', done:me=>me.job==='om' || me.job==='gm'},
  {id:'tabung', text:'Pegang uang tunai Rp40 jt',   done:me=>me.money>=40000000}
];
PKW.fun = {
  missionReward: 5000000,
  maxItems: 3,
  itemChance: 0.35,      // peluang dapat kartu sabotase di kotak kartu
  traktir: 1000000,
  betWin: 300000, betLose: 200000,
  auctionStart: 0.7,     // harga buka lelang dari harga properti
  auctionStep: 1000000, auctionJump: 3000000,
  auctionTime: 15        // detik per tawaran
};
})();
