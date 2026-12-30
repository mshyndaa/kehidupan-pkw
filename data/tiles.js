// MASTER: urutan kotak papan (harus 40, searah jarum jam).
// type: start | property | station | card (nasib|tugas|penalti|wild) | fee | hr | hospital | rest | boss
(function(){
const p = id => ({type:'property', id});
const st = (line, name) => ({type:'station', line, name});
const card = deck => ({type:'card', deck});
PKW.tiles = [
 {type:'start', name:'Absen Masuk'},
 p('solo'), card('nasib'), p('jogja'), {type:'fee', name:'Potongan BPJS', amount:500000},
 st('mrt','MRT Blok M'), p('bks'), card('tugas'), p('pcm'), p('amor'),
 {type:'hr', name:'HR Career'},
 p('bella'), card('wild'), p('tpres'), p('royal'), st('krl','KRL Tebet'),
 p('pm'), card('nasib'), st('lrt','LRT Bekasi Barat'), p('tp'),
 {type:'rest', name:'Coffee Break'},
 p('somer'), {type:'hospital', name:'RSPI'}, p('gh'), p('casa'), st('mrt','MRT Bundaran HI'),
 p('pc'), {type:'hr', name:'HR Career'}, p('g8'), p('k88'),
 {type:'boss', name:'Dipanggil Atasan'},
 p('ptow'), card('penalti'), st('lrt','LRT Kuningan'), p('blokm'), st('krl','KRL Manggarai'),
 card('tugas'), p('gc'), {type:'fee', name:'Pajak PPh 21', amount:1500000}, p('kokas')
];
// papan 'medium' = papan besar tanpa kotak-kotak ini (32 kotak, sudut tetap di tempatnya)
PKW.boardSkip = {medium:[4,6,13,18,23,29,31,33], large:[]};
PKW.board = size => PKW.tiles.filter((t,i)=>!(PKW.boardSkip[size]||[]).includes(i));
})();
