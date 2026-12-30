import '../style.css';
import '../admin.css';
import { help } from './help.js';

(function(){
const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; };
const toast = t => { const e=$('#toast'); e.textContent=t; e.hidden=false; clearTimeout(toast.t); toast.t=setTimeout(()=>e.hidden=true, 4000); };
const PAGES = {
  settings:['⚙️','Aturan dasar permainan: modal awal, lama game, gaji tambahan, dan sewa.'],
  jobs:['💼','Gaji, biaya pindah, lowongan, dan keuntungan tiap pekerjaan.'],
  properties:['🏢','Harga beli, sewa, dan biaya upgrade tiap properti.'],
  groups:['🎨','Nama dan warna grup properti di papan.'],
  cards:['🃏','Kartu Nasib, Tugas, Penalti, dan Wild Card.'],
  events:['🎪','Acara kantor yang muncul di awal bulan dan berlaku sebulan.'],
  transit:['🚇','Nama, ikon, dan harga tiket transportasi.'],
  tiles:['🗺️','Nama kotak dan nominal potongan di papan.']
};
const SECTIONS = [['👥 Pemain & waktu',['maxPlayers','startMoney','totalMonths','turnsPerMonth']],
  ['💵 THR & Bonus',['thrMonth','thrMultiplier','bonusMonth','bonusMultiplier']],
  ['🏥 Karier & kesehatan',['internSalary','offerCount','maxHearts','bpjsCost','bpjsHeal','leaveHeal']],
  ['🧾 Jual beli properti',['dpRate','cicilanMonths','cicilanInterest','saleChance','saleDiscount','buyoutMultiplier']],
  ['🏠 Sewa & aset',['rentLevels','fullGroupMultiplier','sellBackRate']],
  ['📈 Game panjang',['debtInterest','propertyTax','inflation']]];
const MONEY = ['startMoney','internSalary','bpjsCost','salary','entryCost','price','rent','upgrade','fare','amount','stationIncome','cardReward'];
const rp = n => (n<0?'−':'') + 'Rp' + (Math.abs(n)/1e6).toLocaleString('id-ID',{maximumFractionDigits:2}) + ' jt';
let query = '';
const fromHash = () => location.hash.slice(1);
let token = sessionStorage.getItem('pkw-admin'), data, tab = 'settings', dirty = false, setup = false;

async function call(action, body={}){
  try{
    const r = await fetch('/api/admin/'+action, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({...body, token})});
    const out = await r.json();
    if(out.error){ toast(out.error); if(out.error.startsWith('Sesi')) showLogin(); return; }
    return out;
  }catch{ toast('Tidak bisa menghubungi server.'); }
}

async function showLogin(){
  token = null; sessionStorage.removeItem('pkw-admin');
  $('#admin').hidden = true; $('#login').hidden = false;
  const s = await call('status'); if(!s) return;
  setup = s.canSetup;
  $('#login-info').textContent = setup ? 'Buat password admin (minimal 8 karakter).'
    : s.hasAccount ? 'Masukkan password admin.' : 'Akun belum dibuat. Buka halaman ini di komputer host lewat localhost.';
  $('#enter').textContent = setup ? 'Buat akun' : 'Masuk';
}
$('#login-form').onsubmit = async e => {
  e.preventDefault();
  const r = await call(setup?'setup':'login', {password:$('#password').value});
  if(r){ token = r.token; sessionStorage.setItem('pkw-admin', token); $('#password').value=''; load(); }
};

async function load(){
  const r = await call('get'); if(!r) return;
  data = r; mark(false);
  if(Object.hasOwn(TABS, fromHash())) tab = fromHash();
  $('#login').hidden = true; $('#admin').hidden = false;
  render();
}

// ---------- bentuk isian ----------
// [kunci, label, jenis, pilihan]
const PERK = [['rentDiscount','Potongan sewa (0-1)'],['rentBonus','Tambahan sewa diterima'],['buyDiscount','Potongan beli (0-1)'],
  ['upgradeDiscount','Potongan upgrade (0-1)'],['transitDiscount','Potongan tiket (0-1)'],['penaltyDiscount','Potongan denda (0-1)'],
  ['bonusExtra','Tambahan pengali Bonus'],['stationIncome','Uang dari transportasi'],['cardTag','Tag kartu','text'],['cardReward','Uang dari kartu bertag']];
const TABS = {
  settings:{label:'Pengaturan', fields:[['maxPlayers','Maks pemain'],['startMoney','Uang awal'],['internSalary','Gaji Intern'],['offerCount','Jumlah tawaran kerja'],['dpRate','DP cicilan (0-1)'],['cicilanMonths','Lama cicilan (bulan)'],['cicilanInterest','Bunga cicilan (0-1)'],['saleChance','Peluang diskon (0-1)'],['saleDiscount','Besar diskon (0-1)'],['buyoutMultiplier','Beli langsung (x nilai)'],['maxHearts','Maks hati ❤️'],['bpjsCost','Biaya berobat BPJS'],['bpjsHeal','Hati pulih lewat BPJS'],['leaveHeal','Hati pulih lewat cuti sakit'],['totalMonths','Lama game bawaan (bulan)'],
    ['turnsPerMonth','Giliran per bulan'],['thrMonth','Bulan THR'],['thrMultiplier','Pengali THR (x gaji)'],['bonusMonth','Bulan Bonus'],
    ['bonusMultiplier','Pengali Bonus (x gaji)'],['rentLevels','Pengali sewa per level (pisahkan spasi)','numbers'],
    ['fullGroupMultiplier','Pengali sewa grup lengkap'],['sellBackRate','Harga jual ke bank (0-1)'],['debtInterest','Bunga hutang per bulan (0-1)'],['propertyTax','Pajak properti per tahun (0-1)'],['inflation','Kenaikan harga per tahun (0-1)']]},
  jobs:{label:'Pekerjaan', title:j=>`${j.icon} ${j.name}`, add:()=>({id:'job'+Date.now().toString(36), name:'Pekerjaan baru', icon:'💼', salary:6000000, entryCost:1000000, minMonth:1, max:1, desc:'Keterangan', perk:{}}),
    fields:[['name','Nama','text'],['icon','Ikon','text'],['salary','Gaji per bulan'],['entryCost','Biaya pindah'],['minMonth','Paling cepat bulan ke-'],['max','Maks orang'],['desc','Keterangan','text']]},
  properties:{label:'Properti', title:p=>p.name, fields:[['name','Nama','text'],['group','Grup','select',()=>Object.entries(data.groups).map(([k,g])=>[k,g.name])],['price','Harga'],['rent','Sewa dasar'],['upgrade','Biaya upgrade']]},
  groups:{label:'Grup', title:g=>g.name, fields:[['name','Nama','text'],['color','Warna','color']]},
  cards:{label:'Kartu', title:c=>c.title, add:()=>({deck:'nasib', title:'Kartu baru', text:'Isi kartu', effect:'money', amount:500000}),
    fields:[['deck','Tumpukan','select',()=>[['nasib','Nasib'],['tugas','Tugas'],['penalti','Penalti'],['wild','Wild Card']]],['title','Judul','text'],['text','Isi','text'],
      ['effect','Efek','select',()=>[['money','Uang (boleh minus)'],['collectEach','Terima dari tiap pemain'],['payEach','Bayar ke tiap pemain'],['move','Maju beberapa kotak'],['heart','Tambah/kurang hati'],['offer','Tawaran kerja baru'],['resign','Kehilangan pekerjaan'],['sabbatical','Cuti panjang (haji)'],['goto','Ke kotak terdekat'],['skip','Lewati 1 giliran'],['perProperty','Uang per properti (boleh minus)']]],
      ['amount','Nominal / langkah'],['tag','Tag (untuk perk)','text']]},
  events:{label:'Acara kantor', title:e=>`${e.icon} ${e.title}`, add:()=>({icon:'🎪', title:'Acara baru', text:'Isi acara', effect:'money', amount:500000, target:''}),
    fields:[['icon','Ikon','text'],['title','Judul','text'],['text','Isi','text'],
      ['effect','Efek','select',()=>[['rent','Pengali sewa'],['salary','Pengali gaji'],['price','Pengali harga beli'],['fare','Pengali tiket'],['money','Uang tiap pemain'],['perProperty','Uang per properti'],['heart','Tambah/kurang hati']]],
      ['amount','Nominal / pengali'],['target','Sasaran (khusus sewa)','select',()=>[['','Semua'],['m','Mall'],['a','Apartemen'],['o','Office']]]]},
  transit:{label:'Transportasi', title:t=>t.name, fields:[['name','Nama','text'],['icon','Ikon','text'],['fare','Harga tiket']]},
  tiles:{label:'Kotak papan', title:(t,i)=>`Kotak ${+i+1}`, only:t=>'name' in t, fields:[['name','Nama','text'],['amount','Nominal potongan']]}
};

function mark(v){
  dirty = v;
  $('#state').textContent = v ? '● Ada perubahan yang belum disimpan' : '✓ Semua tersimpan';
  $('.savebar').classList.toggle('dirty', v);
  $('#save').disabled = !v;
}

// penjelasan tiap isian; kunci "tab.isian" dipakai kalau artinya beda antar halaman
const HELP = {
  maxPlayers:'Batas pemain per room (2 sampai 8). Host boleh memilih lebih sedikit di pengaturan room.',
  startMoney:'Uang awal bawaan tiap pemain. Host bisa memilih angka lain di pengaturan room.',
  totalMonths:'Lama game bawaan dalam bulan. Host bisa memilih lama lain di pengaturan room.',
  turnsPerMonth:'Berapa giliran tiap pemain sampai bulan berganti (gajian).',
  thrMonth:'THR cair di akhir bulan ke berapa dalam setahun (1 sampai 12).',
  thrMultiplier:'Besar THR dibanding gaji. 1 = satu kali gaji.',
  bonusMonth:'Bonus cair di akhir bulan ke berapa dalam setahun (1 sampai 12).',
  bonusMultiplier:'Besar Bonus dibanding gaji. 1,5 = satu setengah kali gaji.',
  internSalary:'Gaji per bulan sebelum pemain punya pekerjaan. Semua mulai sebagai Intern.',
  offerCount:'Berapa pilihan pekerjaan yang muncul saat ada tawaran kerja (1 sampai 6).',
  maxHearts:'Jumlah hati penuh. Kalau habis, pemain dirawat di RSPI dan melewati 1 giliran.',
  bpjsCost:'Uang yang dibayar untuk berobat di RSPI, juga saat pemain tumbang.',
  bpjsHeal:'Hati yang pulih setelah berobat pakai BPJS.',
  leaveHeal:'Hati yang pulih lewat cuti sakit. Pemain melewati 1 giliran.',
  dpRate:'Uang muka cicilan sebagai bagian dari harga. 0,3 = 30%.',
  cicilanMonths:'Berapa bulan sisa harga dicicil. Dipotong tiap akhir bulan.',
  cicilanInterest:'Bunga total atas sisa harga setelah DP. 0,1 = 10%.',
  saleChance:'Peluang properti kosong sedang diskon saat ditawarkan. 0,25 = 25%.',
  saleDiscount:'Besar potongan harga saat diskon. 0,2 = 20% (maks 0,9).',
  buyoutMultiplier:'Harga "Beli langsung" properti milik orang tanpa izin: nilai properti dikali angka ini.',
  rentLevels:'Pengali sewa dasar untuk level 0, 1, 2, dst. Banyaknya angka menentukan level tertinggi.',
  fullGroupMultiplier:'Sewa level 0 dikali angka ini kalau pemilik punya semua properti satu grup.',
  sellBackRate:'Pemain bisa menjual propertinya ke bank seharga bagian ini dari nilai (dikurangi sisa cicilan). 0,5 = 50%.',
  debtInterest:'Bunga atas sisa hutang, ditambahkan tiap akhir bulan. 0,05 = 5%. 0 = tanpa bunga.',
  propertyTax:'Dibayar tiap akhir tahun dari nilai semua properti milik pemain. 0,05 = 5%. 0 = tanpa pajak.',
  inflation:'Harga, sewa, dan biaya upgrade naik sebesar ini tiap ganti tahun. Gaji tidak ikut naik. 0 = tetap.',
  'jobs.name':'Nama pekerjaan yang tampil ke pemain.',
  icon:'Satu emoji sebagai lambang.',
  salary:'Uang yang diterima tiap akhir bulan. THR dan Bonus dihitung dari angka ini.',
  entryCost:'Biaya saat pindah dari pekerjaan lain. Gratis untuk Intern atau pengangguran.',
  minMonth:'Lowongan baru muncul mulai bulan ini.',
  max:'Berapa pemain boleh memegang pekerjaan ini bersamaan.',
  desc:'Penjelasan singkat yang dibaca pemain. Ubah juga kalau keuntungannya diubah.',
  rentDiscount:'Potongan sewa yang dibayar pemain ini. 0,25 = 25%. Kosongkan kalau tidak ada.',
  rentBonus:'Tambahan sewa dari properti miliknya. 0,25 = +25%.',
  buyDiscount:'Potongan harga saat membeli properti kosong. 0,1 = 10%.',
  upgradeDiscount:'Potongan biaya upgrade. 0,25 = 25%.',
  transitDiscount:'Potongan tiket MRT/KRL/LRT. 0,5 = 50%.',
  penaltyDiscount:'Potongan kartu Penalti dan kotak potongan. 0,5 = 50%.',
  bonusExtra:'Ditambahkan ke pengali Bonus. 0,5 berarti 1,5 menjadi 2 kali gaji.',
  stationIncome:'Uang yang diterima tiap pemain lain naik transportasi.',
  cardTag:'Kata penanda, misalnya it atau safety. Cocokkan dengan Tag di kartu.',
  cardReward:'Uang yang diterima tiap ada kartu dengan tag yang sama dibuka, siapa pun yang mengambil.',
  'properties.name':'Nama properti di papan.',
  group:'Grup menentukan warna kotak dan bonus sewa kalau satu grup lengkap.',
  price:'Harga beli lunas.',
  rent:'Sewa dasar. Sewa tiap level = angka ini dikali pengali sewa di Pengaturan.',
  upgrade:'Biaya untuk naik satu level.',
  'groups.name':'Nama grup properti.',
  color:'Warna penanda grup di papan.',
  deck:'Kartu muncul di kotak dengan tumpukan ini.',
  'cards.title':'Judul kartu yang dilihat pemain.',
  'cards.text':'Isi cerita kartu yang dilihat pemain.',
  'cards.effect':'Yang terjadi setelah kartu diambil. Isian di bawahnya menyesuaikan.',
  tag:'Pekerjaan dengan Tag kartu yang sama dapat uang saat kartu ini dibuka. Boleh kosong.',
  'events.title':'Judul acara yang dilihat pemain.',
  'events.text':'Penjelasan acara yang dilihat pemain.',
  'events.effect':'Jenis pengaruh acara selama sebulan.',
  target:'Properti yang sewanya terpengaruh. Hanya dipakai untuk efek Pengali sewa.',
  'transit.name':'Nama jalur transportasi.',
  fare:'Uang yang dibayar sekali naik ke stasiun lain.',
  'tiles.name':'Nama kotak di papan.',
  'tiles.amount':'Uang yang dipotong saat pemain berhenti di kotak ini.'
};
// arti "Nominal" bergantung pada efek yang dipilih
const AMOUNT = {
  money:'Uang yang diterima. Pakai minus kalau pemain membayar.',
  collectEach:'Uang yang diterima dari setiap pemain lain.',
  payEach:'Uang yang dibayarkan ke setiap pemain lain.',
  move:'Berapa kotak maju (1 sampai 39).',
  goto:'Pemain maju ke kotak terdekat dari jenis ini.',
  heart:'Perubahan hati. Minus berarti berkurang.',
  resign:'Pesangon (plus) atau biaya (minus) saat kehilangan pekerjaan.',
  sabbatical:'Biaya (minus) atau uang (plus) saat cuti panjang.',
  perProperty:'Uang per properti yang dimiliki. Minus berarti membayar.',
  rent:'Pengali sewa. 1,5 = naik 50%, 0,5 = turun 50%.',
  salary:'Pengali gaji bulan itu. 1,1 = naik 10%.',
  price:'Pengali harga properti kosong. 0,85 = diskon 15%.',
  fare:'Pengali harga tiket. 2 = dua kali lipat.'
};

function input(target, [key, label, type='number', options]){
  const wrap = el('label', 'in tipbox'+(['desc','text','effect'].includes(key) ? ' long' : ''));
  const name = el('span', null, label);
  const tip = key==='amount' && AMOUNT[target.effect] || HELP[tab+'.'+key] || HELP[key];
  if(tip) name.append(help(tip));
  wrap.append(name);
  let i;
  if(type==='select'){
    i = el('select');
    for(const [v,t] of options()){ const o = el('option',null,t); o.value = v; i.append(o); }
  } else if(key==='desc'||key==='text'){ i = el('textarea'); i.rows = 2; }
  else { i = el('input'); i.type = type==='numbers' ? 'text' : type; }
  i.value = type==='numbers' ? target[key].join(' ') : target[key] ?? '';
  wrap.append(i);
  // nominal besar diberi terjemahan singkat, mis. Rp8 jt
  const money = type==='number' && MONEY.includes(key) && !(key==='amount' && ['move','heart','rent','salary','price','fare'].includes(target.effect));
  const hint = money && el('em', null, target[key]===undefined ? '' : rp(target[key]));
  if(hint) wrap.append(hint);
  i.oninput = () => {
    mark(true);
    const v = i.value;
    if(v==='' && type!=='numbers') delete target[key];
    else if(type==='number') target[key] = Number(v);
    else if(type==='numbers') target[key] = v.trim().split(/\s+/).map(Number);
    else target[key] = v;
    if(hint) hint.textContent = v==='' ? '' : rp(Number(v));
  };
  if(key==='effect') i.onchange = () => { target.amount = target.effect==='goto' ? 'station' : ['move','rent','salary','price','fare'].includes(target.effect) ? 1 : 0; render(); };
  if(key==='deck' || key==='group') i.onchange = () => render();
  return wrap;
}

const TYPE_NAMES = {start:'Mulai', station:'Stasiun', fee:'Potongan', hr:'HR Career', hospital:'Rumah sakit', rest:'Istirahat', boss:'Atasan'};
// warna pinggir dan label kecil di kepala kartu
function look(item){
  if(tab==='properties') return [data.groups[item.group]?.color, data.groups[item.group]?.name];
  if(tab==='groups') return [item.color];
  if(tab==='cards') return [{nasib:'#4ade80', tugas:'#f59e0b', penalti:'#f87171', wild:'#e879f9'}[item.deck], item.deck];
  if(tab==='tiles') return [undefined, TYPE_NAMES[item.type]];
  if(tab==='events') return ['#f6d365', item.effect];
  return [];
}

function box(spec, item, key){
  const d = el('article','box');
  const [color, tag] = look(item);
  if(color) d.style.setProperty('--accent', color);
  const head = el('header'), title = el('h3', null, spec.title(item,key));
  head.append(title);
  if(tag) head.append(el('span','tag',tag));
  if(spec.add){
    const del = el('button','icon','🗑'); del.type='button'; del.title='Hapus';
    del.onclick = () => { data[tab].splice(key,1); mark(true); render(); };
    head.append(del);
  }
  const body = el('div','fields');
  for(let f of spec.fields){
    // kotak dan efek kartu tertentu memakai isian berbeda
    if(tab==='tiles' && !(f[0] in item)) continue;
    if(tab==='cards' && f[0]==='amount'){
      if(item.effect==='skip') continue;
      if(item.effect==='goto') f = ['amount','Tujuan','select',()=>[['station','Stasiun'],['hr','HR Career'],['hospital','RSPI'],['property','Properti'],['card','Kotak kartu'],['fee','Kotak potongan'],['start','Absen Masuk'],['rest','Coffee Break']]];
    }
    body.append(input(item, f));
  }
  d.append(head, body);
  if(tab==='jobs'){
    const more = el('details'), count = Object.keys(item.perk).length;
    const grid = el('div','fields');
    grid.append(...PERK.map(f=>input(item.perk, [f[0], f[1], f[2]||'number'])));
    more.append(el('summary',null,`✨ Keuntungan (${count} aktif)`), grid);
    d.append(more);
  }
  d.addEventListener('input', ()=>{ title.textContent = spec.title(item,key); });
  return d;
}

const size = k => k==='settings' ? null : Object.values(data[k]).filter(v=>!TABS[k].only || TABS[k].only(v)).length;

function filter(){
  const q = query.toLowerCase();
  for(const b of document.querySelectorAll('#editor .box:not(.section)'))
    b.hidden = !(b.textContent + [...b.querySelectorAll('input,textarea')].map(i=>i.value).join(' ')).toLowerCase().includes(q);
}

function render(){
  $('#tabs').replaceChildren(...Object.entries(TABS).map(([k,t])=>{
    const b = el('button', k===tab?'on':''); b.type='button';
    b.append(el('i',null,PAGES[k][0]), el('span',null,t.label));
    if(size(k)!==null) b.append(el('small',null,size(k)));
    b.onclick = () => { tab = k; history.replaceState(null,'','#'+k); query = $('#search').value = ''; render(); scrollTo(0,0); };
    return b;
  }));
  const spec = TABS[tab], ed = $('#editor');
  $('#page-title').textContent = spec.label;
  $('#page-desc').textContent = PAGES[tab][1];
  $('#search').hidden = tab==='settings';
  ed.className = tab==='settings' ? 'stack' : 'grid';
  if(tab==='settings'){
    return ed.replaceChildren(...SECTIONS.map(([name, keys])=>{
      const d = el('article','box section'), head = el('header'), body = el('div','fields');
      head.append(el('h3',null,name));
      body.append(...spec.fields.filter(f=>keys.includes(f[0])).map(f=>input(data.settings, f)));
      d.append(head, body); return d;
    }));
  }
  const entries = Object.entries(data[tab]).filter(([,v])=>!spec.only || spec.only(v));
  const boxes = entries.map(([k,v])=>box(spec, v, k));
  if(spec.add){
    const b = el('button','add','＋ Tambah baru'); b.type='button';
    b.onclick = () => { data[tab].unshift(spec.add()); query = $('#search').value = ''; mark(true); render(); };
    boxes.unshift(b);
  }
  ed.replaceChildren(...boxes);
  filter();
}
$('#search').oninput = e => { query = e.target.value; filter(); };

$('#save').onclick = async () => {
  const r = await call('save', {data});
  if(r){ data = r; mark(false); render(); toast('Tersimpan. Berlaku untuk game berikutnya.'); }
};
$('#reset').onclick = async () => {
  if(!confirm('Semua perubahan admin akan dihapus. Lanjutkan?')) return;
  const r = await call('reset');
  if(r){ data = r; mark(false); render(); toast('Kembali ke data bawaan.'); }
};
$('#logout').onclick = async () => { await call('logout'); showLogin(); };
addEventListener('beforeunload', e => { if(dirty) e.preventDefault(); });

token ? load() : showLogin();
})();
