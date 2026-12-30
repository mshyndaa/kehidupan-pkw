import { openInfo, clickable, jobInfo, DECKS } from './info.js';
import { help } from './help.js';
import { play, soundOn, toggleSound } from './sound.js';

(function(){
const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; };
const button = (text, fn, hint) => { const b=el('button',null,text); b.type='button'; b.onclick=fn; if(hint) b.append(el('small',null,hint)); return b; };
const rp = n => (n<0?'−':'') + 'Rp' + (Math.abs(n)/1e6).toLocaleString('id-ID',{maximumFractionDigits:2}) + ' jt';
const store = (k,v) => v===undefined ? JSON.parse(sessionStorage.getItem(k)) : sessionStorage.setItem(k, JSON.stringify(v));
let session = null, stream, state, retry;

function avatar(look, big){
  const a = el('span','avatar'+(big?' big':''));
  a.innerHTML = PKW.avatar(look);
  return a;
}
const show = id => ['opening','home','lobby','game','loading'].forEach(s=>$('#'+s).hidden = s!==id);
const toast = t => { const e=$('#toast'); e.textContent=t; e.hidden=false; clearTimeout(toast.t); toast.t=setTimeout(()=>e.hidden=true, 3500); };

async function call(action, body){
  try{
    const r = await fetch('/api/'+action, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)});
    const data = await r.json();
    if(data.error) return toast(data.error);
    return data;
  }catch{ toast('Tidak bisa menghubungi server.'); }
}
// step = nomor langkah layar tempat tombol itu dibuat
const act = (type, index, step, extra) => call('action', {...session, type, index, step, ...extra});

// ---------- halaman awal: nama & tampilan ----------
const L = PKW.looks;
let look = PKW.fixLook(store('look'));
let part = 'face', sub = 'species';
// kategori -> daftar pilihan di dalamnya: [kunci, judul, jenis]
const WARDROBE = {
  face:   ['🙂 Bentuk',   [['species','Bentuk'],['skin','Kulit','dot'],['eyes','Mata'],['mouth','Mulut'],['facial','Kumis']]],
  hair:   ['💇 Rambut',   [['hair','Gaya rambut'],['hairColor','Warna rambut / hijab','dot']]],
  outfit: ['👔 Baju',     [['outfit','Pakaian kerja']]],
  item:   ['🎩 Aksesori', [['item','Topi & hiasan'],['glasses','Kacamata & masker']]],
  color:  ['🎨 Warna',    [['color','Warna pemain (tanda kepemilikan)','dot'],['bg','Motif latar']]]
};
const NAMES = {'':'Tanpa', orang:'Orang', kucing:'Kucing', panda:'Panda', rubah:'Rubah', robot:'Robot',
  pendek:'Pendek', belah:'Belah', panjang:'Panjang', cepol:'Cepol', keriting:'Keriting', botak:'Botak', hijab:'Hijab',
  bulat:'Bulat', senang:'Senang', kedip:'Kedip', ngantuk:'Ngantuk', senyum:'Senyum', lebar:'Lebar', datar:'Datar', kaget:'Kaget',
  kemeja:'Kemeja', jas:'Jas', kaos:'Kaos', batik:'Batik', rompi:'Rompi', hoodie:'Hoodie',
  topi:'Topi', mahkota:'Mahkota', toga:'Toga', headset:'Headset', kacamata:'Kacamata', pita:'Pita', helm:'Helm',
  anjing:'Anjing', kelinci:'Kelinci', beruang:'Beruang', koala:'Koala', singa:'Singa', katak:'Katak', penguin:'Penguin', alien:'Alien',
  bob:'Bob', kuncir:'Kuncir', kembar:'Kuncir dua', spike:'Jabrik', mohawk:'Mohawk', afro:'Afro',
  berbinar:'Berbinar', bintang:'Bintang', cinta:'Cinta', melotot:'Melotot', serius:'Serius',
  cengir:'Cengir', lidah:'Melet', manyun:'Manyun', sedih:'Sedih',
  kumis:'Kumis', jenggot:'Jenggot', brewok:'Brewok', bintik:'Bintik', plester:'Plester',
  dokter:'Dokter', koki:'Koki', overall:'Overall', kebaya:'Kebaya', pramuka:'Pramuka', pilot:'Pilot', jaket:'Jaket', belang:'Belang',
  peci:'Peci', blangkon:'Blangkon', caping:'Caping', baret:'Baret', bando:'Bando', bunga:'Bunga', pesta:'Pesta', halo:'Halo',
  kotak:'Kotak', hitam:'Hitam', hati:'Hati', monokel:'Monokel', masker:'Masker',
  polos:'Polos', sinar:'Sinar', titik:'Titik', garis:'Garis', kota:'Kota', confetti:'Konfeti', gelombang:'Gelombang',
  awan:'Awan', malam:'Malam', senja:'Senja', pelangi:'Pelangi', gunung:'Gunung', pantai:'Pantai', kantor:'Kantor', hati:'Hati', uang:'Uang', catur:'Catur', target:'Target', petir:'Petir'};
function wear(next){ look = next; store('look',look); drawCustomizer(); }
function drawCustomizer(){
  // di ruang tunggu, warna milik pemain lain tidak bisa dipilih
  const taken = session && state && !state.game ? state.players.filter((p,i)=>i!==state.you).map(p=>p.look.color) : [];
  $('#preview').replaceChildren(avatar(look,true));
  $('#preview-edit').replaceChildren(avatar(look,true));
  $('#look-tabs').replaceChildren(...Object.entries(WARDROBE).map(([k,[label]])=>{
    const b = button(label, ()=>{ part=k; drawCustomizer(); }); b.className = 'tab' + (part===k ? ' on' : ''); return b;
  }));
  const animal = look.species!=='orang';
  // di dalam Bentuk ada tab kecil; kategori lain langsung tampil semua
  let shownParts = WARDROBE[part][1], subtabs = [];
  if(part==='face'){
    const row = el('div','subtabs');
    row.append(...shownParts.map(([key,title])=>{
      const b = button(title, ()=>{ sub=key; drawCustomizer(); }); b.className = 'tab' + (sub===key ? ' on' : ''); return b;
    }));
    subtabs = [row];
    shownParts = shownParts.filter(([key])=>key===sub);
  }
  $('#look-options').replaceChildren(...subtabs, ...shownParts.flatMap(([key,title,kind])=>{
    // kulit dan rambut hanya untuk orang
    if(animal && ['skin','hair','hairColor','facial'].includes(key)) return key==='hairColor' ? [] : [el('p','meta','Kulit, rambut, dan kumis hanya untuk bentuk Orang.')];
    const row = el('div', kind==='dot' ? 'dots' : 'thumbs' + (['eyes','mouth','facial','glasses'].includes(key) ? ' zoom' : ''));
    row.append(...L[key].map(v=>{
      const b = button('', ()=>wear({...look, [key]:v}));
      b.className = 'swatch' + (look[key]===v ? ' on' : '');
      b.setAttribute('aria-label', `${title}: ${NAMES[v] ?? v}`);
      b.setAttribute('aria-pressed', look[key]===v);
      if(key==='color') b.disabled = taken.includes(v);
      if(kind==='dot') b.style.background = v;
      else b.append(avatar({...look, [key]:v}), el('small',null,NAMES[v]));
      return b;
    }));
    return part==='face' ? [row] : [el('h2',null,title), row];
  }));
}
function randomLook(){
  // kumis & kacamata lebih sering kosong supaya wajahnya tetap kelihatan
  wear(Object.fromEntries(Object.entries(L).map(([k,list])=>[k, ['facial','glasses'].includes(k) && Math.random()<.65 ? '' : list[Math.floor(Math.random()*list.length)]])));
}
let entering = false;
async function enter(action){
  // klik dua kali tidak boleh membuat dua room atau pemain kembar
  if(entering) return;
  entering = true;
  const name = $('#name').value.trim();
  store('name', name);
  const r = await call(action, {name, look, roomName:$('#room-name').value, code:$('#code').value, passcode:$('#passcode').value});
  entering = false;
  if(r) enterRoom(r);
}

// ---------- alamat & sambungan ----------
// '/' pembuka, '/karakter[/host|/gabung]', '/room/KODE'
const roomInUrl = () => location.pathname.match(/^\/room\/([A-Za-z0-9]{5})$/)?.[1].toUpperCase();
const saved = code => JSON.parse(localStorage.getItem('pkw:'+code));
const setUrl = (url, replace) => history[replace?'replaceState':'pushState'](null, '', url);

function enterRoom(s){
  session = s; store('pkw', s);
  localStorage.setItem('pkw:'+s.code, JSON.stringify(s));
  if(roomInUrl()!==s.code) setUrl('/room/'+s.code);
  show('loading');
  connect();
}
const info = (kind, id) => openInfo(state, kind, id, sell(state.game?.step));
const sell = step => id => { $('#info').close(); call('action', {...session, type:'sell', id, step}); };
function disconnect(){ $('#fun').replaceChildren(); $('#info').close(); $('#confirm').close(); $('#roomset').close(); stream?.close(); clearTimeout(retry); resetGame(); session=null; sessionStorage.removeItem('pkw'); }
function leave(){
  if(session) localStorage.removeItem('pkw:'+session.code);
  disconnect();
  setUrl('/karakter');
  route();
}
// pop-up sebelum keluar, supaya room atau game tidak hilang karena salah pencet
function askLeave(){
  const box = $('#confirm'), s = session;
  if(!s || box.open) return;
  // belum tersambung atau game sudah selesai: tidak ada yang hilang
  if(state?.code!==s.code || state.game?.over) return leave();
  const playing = !!state.game, host = state.you===0;
  $('#confirm-icon').textContent = '🚪';
  const [title, text, yes] =
    playing ? ['Keluar dari game?', 'Progresmu akan hilang dan kamu tidak bisa masuk lagi.', 'Ya, keluar']
    : host ? ['Bubarkan room?', `Room ${s.code} akan dihapus dan semua pemain dikeluarkan.`, 'Ya, bubarkan']
    : ['Keluar dari room?', 'Untuk masuk lagi, kamu perlu Room Code dan Passcode.', 'Ya, keluar'];
  $('#confirm-title').textContent = title;
  $('#confirm-text').textContent = text;
  $('#confirm-yes').textContent = yes;
  box.returnValue = '';
  box.onclose = async () => {
    if(box.returnValue!=='leave' || session!==s) return;
    if(playing || await call('leave', s)) leave();
  };
  box.showModal();
}
function askFinish(){
  const box = $('#confirm'), s = session;
  if(!s || box.open) return;
  $('#confirm-icon').textContent = '🏁';
  $('#confirm-title').textContent = 'Akhiri game?';
  $('#confirm-text').textContent = 'Kekayaan semua pemain dihitung dan juaranya diumumkan.';
  $('#confirm-yes').textContent = 'Ya, akhiri';
  box.returnValue = '';
  box.onclose = () => { if(box.returnValue==='leave' && session===s) act('finish'); };
  box.showModal();
}
function connect(){
  stream?.close(); clearTimeout(retry);
  stream = new EventSource(`/api/events?code=${session.code}&token=${session.token}`);
  stream.onmessage = e => { state = JSON.parse(e.data);
    if(PKW.rev!==undefined && state.rev!==PKW.rev) return location.reload(); // admin mengubah data
    if(state.game) startedAt = Date.now()-state.elapsed;
    state.deadline = state.timeLeft===null ? null : Date.now()+state.timeLeft;
    state.game ? renderGame() : renderLobby(); };
  stream.addEventListener('react', e => bubble(JSON.parse(e.data)));
  stream.onerror = () => { if(stream.readyState===EventSource.CLOSED) recover(); };
}
// sambungan putus: keluar hanya kalau server memastikan room-nya sudah tidak ada
async function recover(){
  const s = session;
  try{
    const r = await fetch('/api/check', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(s)});
    const data = await r.json();
    if(s!==session) return;
    if(r.status===400){ toast(data.error); return leave(); }
    if(r.ok) return connect();
  }catch{ /* server sedang mati */ }
  if(s!==session) return;
  toast('Menyambung ulang...');
  retry = setTimeout(recover, 2000);
}

function setWay(way){
  for(const w of ['host','join']){
    $('#way-'+w).hidden = w!==way;
    $('#show-'+w).setAttribute('aria-expanded', w===way);
  }
}
// tampilkan layar sesuai alamat
function route(){
  $('#wardrobe').close();
  const room = roomInUrl();
  if(session){
    // sedang di room: tombol Kembali browser minta konfirmasi dulu
    if(!room){ setUrl('/room/'+session.code); return askLeave(); }
    if(room===session.code) return;
    disconnect();
  }
  if(room){
    const s = saved(room);
    if(s) return enterRoom(s);
    setUrl('/karakter/gabung?code='+room, true);
  }
  const page = location.pathname.match(/^\/karakter(?:\/(host|gabung))?$/);
  if(!page){
    if(location.pathname!=='/') setUrl('/', true);
    return show('opening');
  }
  $('#code').value = new URLSearchParams(location.search).get('code')?.toUpperCase() || store('code') || '';
  setWay(page[1]==='host' ? 'host' : page[1]==='gabung' ? 'join' : null);
  show('home');
}
function boot(){
  const invite = new URLSearchParams(location.search).get('code')?.toUpperCase();
  const current = store('pkw');
  // link undangan (/?code=KODE)
  if(invite && location.pathname==='/'){
    const s = current?.code===invite ? current : saved(invite);
    if(s) return enterRoom(s);
    setUrl('/karakter/gabung?code='+invite, true);
    return route();
  }
  // masih punya room: kembali ke sana, kecuali alamatnya menunjuk room lain
  if(current && !invite && (!roomInUrl() || roomInUrl()===current.code)){ setUrl('/room/'+current.code, true); return enterRoom(current); }
  route();
}

// ---------- ruang tunggu ----------
function renderLobby(){
  resetGame();
  show('lobby');
  $('#room-title').textContent = state.name;
  $('#room-code').textContent = state.code;
  $('#room-pass').textContent = state.passcode;
  $('#room-url').textContent = baseUrl();
  // satu kartu per pemain, sisanya kursi kosong
  const seats = Array.from({length:state.options.maxPlayers}, (_,i)=>{
    const p = state.players[i];
    if(!p){
      const free = el('div','seat empty');
      free.append(el('span','plus','+'), el('small',null,'Kursi kosong'));
      return free;
    }
    const d = el('div','seat'+(p.online?'':' off')+(i===state.you?' me':''));
    d.style.setProperty('--owner', p.look.color);
    const who = el('div','who');
    who.append(el('b',null, p.name+(i===state.you?' (kamu)':'')), el('small',null, !p.online?'Terputus':i===0?'👑 Host':'Siap main'));
    d.append(avatar(p.look), who);
    if(i===state.you){
      const b = button('✏️', editMyLook); b.className = 'quiet edit';
      b.title = 'Ganti penampilan'; b.setAttribute('aria-label', b.title);
      d.append(b);
    }
    return d;
  });
  $('#lobby-players').replaceChildren(...seats);
  const max = state.options.maxPlayers;
  $('#count').textContent = `${state.players.length}/${max}`;
  const host = state.you===0;
  if($('#roomset').open) drawSettings();
  drawSummary();
  $('#start').hidden = !host;
  const short = state.players.length<2;
  $('#start').disabled = short;
  $('#start').textContent = short ? 'Butuh 1 pemain lagi' : '🎲 Mulai Game';
  $('#start').classList.toggle('main', !short);
  $('#wait').textContent = !host ? 'Menunggu host memulai...'
    : short ? 'Ajak teman untuk mulai bermain' : `${state.players.length} pemain siap`;
}
// ringkasan pengaturan room; host bisa mengetuknya untuk mengubah
function drawSummary(){
  const o = state.options;
  const chips = [
    ['🗺️', o.size==='medium' ? '32 kotak' : '40 kotak', 'Ukuran papan'],
    o.finish==='target' ? ['🎯', `Target ${rp(o.target)}`, 'Target kekayaan'] : ['⏳', o.months ? `${o.months} bulan` : 'Tanpa batas', 'Lama game'],
    ['💰', rp(o.startMoney), 'Uang awal'],
    ['⏱️', `${o.turnTime} dtk/giliran`, 'Waktu giliran'],
    ['🎪', {off:'Tanpa acara', some:'Acara kadang', always:'Acara tiap bulan'}[o.events], 'Acara kantor'],
    ['🎉', o.fun==='on' ? 'Mode Seru' : 'Mode klasik', 'Mode permainan']
  ].map(([icon,text,title])=>{
    const b = button(`${icon} ${text}`, ()=>$('#open-settings').click()); b.className = 'quiet chip';
    b.title = title; b.disabled = state.you!==0;
    return b;
  });
  $('#room-summary').replaceChildren(...chips);
}

// ---------- pengaturan room ----------
// [kunci, judul, daftar pilihan, isi tombol: [besar, kecil], penjelasan]; server memeriksa ulang daftarnya
const uniq = list => [...new Set(list)];
const SETTINGS = [
  ['size','🗺️ Ukuran papan', ()=>['medium','large'],
    v=>v==='medium'?['32','kotak · lebih cepat']:['40','kotak · lebih lengkap'],
    'Banyaknya kotak di papan. 32 kotak lebih cepat berputar karena beberapa kotak (termasuk sebagian properti) dihilangkan. 40 kotak memakai semuanya.'],
  ['finish','🏁 Game selesai saat', ()=>['months','target'],
    v=>v==='months'?['⏳','waktu habis']:['🎯','target tercapai'],
    'Waktu habis: selesai setelah lama game yang dipilih. Target tercapai: selesai begitu ada pemain yang kekayaannya mencapai target.'],
  ['target','🎯 Target kekayaan', ()=>[100e6,250e6,500e6,1000e6],
    v=>[(v/1e6).toLocaleString('id-ID'),'juta'],
    'Kekayaan = uang + nilai properti - sisa cicilan - hutang. Diperiksa tiap giliran selesai.'],
  ['months','⏳ Lama game', ()=>[...uniq([6,12,24,PKW.settings.totalMonths]).sort((a,b)=>a-b),0],
    v=>v===0?['∞','terus lanjut']:v===24?['2','tahun']:[v,'bulan'],
    'Game selesai setelah bulan sebanyak ini, lalu yang paling kaya menang. ∞ = terus berjalan sampai host menekan "Akhiri game".'],
  ['startMoney','💰 Uang awal', ()=>uniq([10e6,15e6,25e6,50e6,PKW.settings.startMoney]).sort((a,b)=>a-b),
    v=>[(v/1e6).toLocaleString('id-ID'),'juta'],
    'Uang tiap pemain saat game dimulai. Makin besar, makin cepat bisa membeli properti.'],
  ['turnTime','⏱️ Waktu giliran', ()=>[30,60,90],
    v=>[v,'detik'],
    'Waktu untuk tiap langkah di giliranmu. Kalau habis, auto pilot yang jalan: lempar dadu, pilih "lewati", lalu selesai giliran. Pencet tombol apa saja di giliranmu untuk mengambil alih lagi.'],
  ['maxPlayers','👥 Maks pemain', ()=>Array.from({length:PKW.settings.maxPlayers-1}, (_,i)=>i+2),
    v=>[v,'orang'],
    'Batas pemain yang bisa bergabung ke room ini. Tidak bisa lebih kecil dari jumlah pemain yang sudah masuk.'],
  ['events','🎪 Acara kantor', ()=>['off','some','always'],
    v=>({off:['🚫','tanpa acara'], some:['🎲','kadang'], always:['🎉','tiap bulan']})[v],
    'Kejadian di awal bulan yang berlaku sebulan, misalnya sewa naik, tiket mahal, atau patungan. Kadang = peluang 50% tiap bulan.'],
  ['fun','🎉 Mode Seru', ()=>['on','off'],
    v=>v==='on'?['🎉','nyala']:['🎲','klasik'],
    'Nyala: properti yang dilewatkan dilelang, ada kartu sabotase, tebak dadu saat menunggu, dan misi rahasia. Klasik: tanpa semua itu.']
];
function drawSettings(){
  const host = state.you===0;
  $('#roomset-info').textContent = host ? 'Berlaku untuk game di room ini.' : 'Hanya host yang bisa mengubah.';
  const name = $('#set-name');
  const nameHead = name.parentElement.querySelector('.head');
  if(!nameHead.querySelector('.help')) nameHead.append(help('Nama yang tampil di ruang tunggu dan di papan permainan. Maksimal 24 huruf.'));
  if(document.activeElement!==name) name.value = state.name;
  name.disabled = !host;
  $('#set-options').replaceChildren(...SETTINGS.filter(([key])=>key!==(state.options.finish==='target' ? 'months' : 'target')).map(([key,title,choices,face,tip])=>{
    const box = el('div','group tipbox'), row = el('div','seg'), head = el('span','head',title);
    head.append(help(tip));
    row.append(...choices().map(v=>{
      const [big,small] = face(v);
      const b = button('', ()=>call('settings', {...session, options:{[key]:v}}));
      b.append(el('b',null,big), el('small',null,small));
      b.setAttribute('aria-pressed', state.options[key]===v);
      b.disabled = !host || (key==='maxPlayers' && v<state.players.length);
      return b;
    }));
    box.append(head, row);
    return box;
  }));
}
function editMyLook(){ wear(PKW.fixLook(state.players[state.you].look)); $('#wardrobe').showModal(); }

// ---------- lama main ----------
let startedAt = 0;
const clock = ms => { const s = Math.max(0,Math.floor(ms/1000)), h = Math.floor(s/3600); return (h?h+':':'')+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); };
function tick(){
  if(!state?.game) return;
  drawLimit();
  tickWaiting();
  $('#timer').textContent = '⏱️ '+clock(state.game.over ? state.elapsed : Date.now()-startedAt);
}
setInterval(tick, 1000);
// bunyi detak untuk yang sedang menunggu pemain lain mengambil keputusan
function tickWaiting(){
  const g = state.game, decider = g.pending?.by ?? g.current;
  if(g.over || !state.deadline || state.you===decider || state.auto===g.current) return;
  const left = Math.ceil((state.deadline-Date.now())/1000);
  if(left>0 && left<=state.options.turnTime) play(left<=10 ? 'hurry' : 'tick');
}
// gempa: layar papan berguncang dan bergemuruh
function quake(){
  play('quake');
  if(calm.matches) return;
  const shake = Array.from({length:18}, (_,i)=>({translate: i===17 ? '0 0' : `${(i%2?1:-1)*(18-i)}px ${(i%3-1)*(18-i)/2}px`}));
  $('#stage').animate(shake, {duration:1400});
}
// sisa waktu giliran; tambahan waktu animasi tidak ikut ditampilkan
function drawLimit(){
  const box = $('#limit');
  if(!box || !state.deadline) return;
  const left = Math.min(state.options.turnTime, Math.max(0, Math.ceil((state.deadline-Date.now())/1000)));
  const auto = state.auto===state.game.current;
  box.textContent = auto ? '🤖 Auto pilot jalan' : `⏳ ${left} detik`;
  box.classList.toggle('low', !auto && left<=10);
}

// di komputer host alamat "localhost" tidak bisa dipakai teman, pakai alamat jaringannya
const baseUrl = () => /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? state.addresses[0] || location.origin : location.origin;

// ---------- papan ----------
// kotak diletakkan mulai kanan bawah, searah jarum jam; n = jarak antar sudut
function cell(i, n){
  if(i<=n) return [n+1, n+1-i];
  if(i<=2*n) return [n+1-(i-n), 1];
  if(i<=3*n) return [1, 1+(i-2*n)];
  return [1+(i-3*n), n+1];
}
let layout = [];
// isi kotak; elemennya dibuat sekali lalu hanya diperbarui
function fillTile(d, t, i){
  d.replaceChildren();
  d.style.removeProperty('--owner'); d.classList.remove('owned');
  if(t.type==='card') d.classList.add(t.deck);
  if(t.type==='station') d.classList.add(t.line);
  let icon='', name=t.name, sub='';
  if(t.type==='property'){
    const x = PKW.properties.find(p=>p.id===t.id), o = state.game.owned[t.id];
    d.style.setProperty('--group', PKW.groups[x.group].color); d.append(el('i'));
    icon = o ? '' : '🏙️';
    name = x.name; sub = o ? `${o.debt?'🧾':''}sewa ${rp(o.rent)} ${'★'.repeat(o.level)}` : rp(x.price*state.game.inflation);
    if(o){
      d.classList.add('owned'); d.style.setProperty('--owner', state.players[o.owner].look.color);
      // bangunan makin tinggi mengikuti level; hanya muncul dengan animasi saat baru dibeli atau naik level
      const key = o.owner+':'+o.level, house = el('span','bld'+(d.dataset.built===key ? '' : ' new'));
      house.style.setProperty('--lv', o.level); d.dataset.built = key; d.append(house);
      house.append(el('u','left'), el('u','right'), el('u','roof')); // dinding samping dan atap untuk tampilan 3D
    } else delete d.dataset.built;
  }
  if(t.type==='station'){ icon = PKW.transit[t.line].icon; sub = rp(PKW.transit[t.line].fare); }
  if(t.type==='card'){ name = DECKS[t.deck].name; icon = DECKS[t.deck].icon; }
  if(t.type==='fee'){ icon='🧾'; sub=rp(t.amount); }
  if(t.type==='hospital'){ icon='🏥'; sub='BPJS / Cuti'; }
  if(!icon) icon = {start:'🕘', hr:'🧑‍💼', rest:'☕', boss:'😰'}[t.type] || '';
  d.title = name + (sub?' · '+sub:'');
  d.append(el('span','ic',icon), el('b',null,name), el('span','sub',sub));
}

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const sleep = ms => new Promise(r=>setTimeout(r,ms));
let tiles = [], tokens = [], shown = null, queue = Promise.resolve(), waiting = 0, run = 0;

function buildBoard(){
  const board = $('#board');
  board.querySelectorAll('.tile,.token').forEach(e=>e.remove());
  layout = PKW.board(state.options.size);
  const n = layout.length/4;
  board.style.gridTemplateColumns = board.style.gridTemplateRows = `repeat(${n+1},minmax(0,1fr))`;
  $('#center').style.gridArea = `2 / 2 / ${n+1} / ${n+1}`;
  tiles = layout.map((t,i)=>{
    const d = el('div','tile '+t.type);
    [d.style.gridRow, d.style.gridColumn] = cell(i, n);
    clickable(d, ()=>info('tile', i));
    board.append(d); return d;
  });
  tokens = state.players.map(p=>{
    const k = el('div','token'), a = avatar(p.look);
    const legs = el('span','legs'); legs.append(el('i'), el('i'));
    k.append(legs, a); k.title = p.name; board.append(k); return k;
  });
}

// titik pijak pion di dalam kotak; pion yang sekotak disebar
function spot(n, pos, players){
  const t = tiles[pos], here = players.map((p,i)=>i).filter(i=>!players[i].out && (i===n || players[i].pos===pos));
  const size = tokens[n].offsetWidth, k = here.indexOf(n), per = 3, rows = Math.ceil(here.length/per);
  const inRow = Math.min(per, here.length - Math.floor(k/per)*per), gap = Math.min(size*.8, t.offsetWidth/3.2);
  return {
    x: t.offsetLeft + t.offsetWidth/2 - size/2 + (k%per - (inRow-1)/2)*gap,
    y: t.offsetTop + t.offsetHeight/2 - size/2 + (Math.floor(k/per) - (rows-1)/2)*gap
  };
}
const at = (p, lift=0, scale=1) => `translate(${p.x}px,${p.y-lift}px) scale(${scale})`;
function placeTokens(players){
  players.forEach((p,n)=>{
    tokens[n].hidden = !!p.out;
    if(!p.out) tokens[n].style.transform = at(spot(n,p.pos,players));
  });
}

async function moveToken(n, from, to, players, steps){
  const tk = tokens[n], lift = tiles[0].offsetHeight*.45;
  tk.classList.add('moving');
  if(follow){ focusTile(from); await sleep(350); }
  const go = async (a, b, ms, up, big, walk) => {
    const size = walk ? big : 1; // saat jalan ukurannya tetap, saat terbang membesar di tengah
    const mid = {x:(a.x+b.x)/2, y:(a.y+b.y)/2};
    const anim = tk.animate([{transform:at(a,0,size)}, {transform:at(mid,up,big)}, {transform:at(b,0,size)}], {duration:ms, easing:walk ? 'linear' : 'ease-in-out'});
    tk.style.transform = at(b,0,size);
    await anim.finished.catch(()=>{});
  };
  let prev = spot(n, from, players.map((p,i)=>i===n?{...p,pos:from}:p));
  if(steps){ // jalan kaki satu kotak demi satu kotak
    tk.classList.add('walking');
    for(let k=1;k<=steps;k++){
      const i = (from+k)%tiles.length, next = spot(n, i, players.map((p,j)=>j===n?{...p,pos:i}:p));
      focusTile(i);
      await go(prev, next, follow ? 720 : 600, lift*.12, 1.4, true);
      play('step');
      tiles[i].classList.add('step'); setTimeout(()=>tiles[i].classList.remove('step'), 400);
      prev = next;
    }
    tk.classList.remove('walking');
    tk.style.transform = at(prev);
  } else { focusTile(to); await go(prev, spot(n,to,players), 1500, lift*3, 1.7); } // naik kendaraan: terbang
  if(follow) await sleep(700); // berhenti sebentar di kotak tujuan
  tk.classList.remove('moving');
}

// ---------- kamera ----------
// 'follow': papan mendekat ke pion yang sedang jalan, lalu kembali utuh supaya tombol di tengah terlihat
let follow = localStorage.getItem('pkwcam')!=='full', unclip;
function focusTile(i){
  if(!follow) return;
  const board = $('#board'), t = tiles[i], zoom = 1.9;
  const pan = (from, size, full) => { const max = full/2*(1-1/zoom)*1.2; return Math.max(-max, Math.min(max, full/2 - from - size/2)); };
  clearTimeout(unclip); $('#stage').classList.add('zoomed');
  board.style.setProperty('--zoom', zoom);
  board.style.setProperty('--px', pan(t.offsetLeft, t.offsetWidth, board.offsetWidth)+'px');
  board.style.setProperty('--py', pan(t.offsetTop, t.offsetHeight, board.offsetHeight)+'px');
}
function overview(){
  for(const v of ['--zoom','--px','--py']) $('#board').style.removeProperty(v);
  // potongan tepi baru dilepas setelah papan selesai mengecil
  clearTimeout(unclip); unclip = setTimeout(()=>$('#stage').classList.remove('zoomed'), 600);
}
function drawCamButton(){
  $('#cam').textContent = follow ? '🎥 Ikuti pemain' : '🗺️ Papan penuh';
  $('#cam').title = 'Ganti tampilan kamera';
}
// ---------- dadu 3D ----------
const PIPS = {1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]};
const TURN = {1:[0,0],2:[0,-90],3:[-90,0],4:[90,0],5:[0,90],6:[0,180]};
function die(value){
  const wrap = el('div','die'), cube = el('div','cube');
  for(let f=1;f<=6;f++){
    const face = el('div','face f'+f);
    PIPS[f].forEach(p=>{ const dot=el('i'); dot.style.gridArea = `${Math.ceil(p/3)}/${(p-1)%3+1}`; face.append(dot); });
    cube.append(face);
  }
  const [x,y] = TURN[value];
  cube.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`;
  wrap.append(cube); return wrap;
}
const diceRow = values => { const d=el('div','dice'); d.append(...values.map(die)); return d; };
async function rollDice(values, player){
  const row = diceRow(values);
  play('dice');
  $('#center').replaceChildren(avatar(player.look,true), el('h2',null, `${player.name} melempar dadu...`), row);
  await Promise.all([...row.children].map((w,n)=>{
    const cube = w.firstChild, [x,y] = TURN[values[n]];
    w.animate([{transform:'translateY(-60px)'},{transform:'translateY(0)',offset:.55},{transform:'translateY(-14px)',offset:.75},{transform:'translateY(0)'}], {duration:900});
    return cube.animate([
      {transform:`rotateX(${x-720}deg) rotateY(${y-(n?-720:720)}deg)`},
      {transform:`rotateX(${x}deg) rotateY(${y}deg)`}
    ], {duration:1100, easing:'cubic-bezier(.2,.7,.3,1)'}).finished;
  }));
  if(values[0]===values[1]) play('double');
  await sleep(values[0]===values[1] ? 900 : 500);
}

// ---------- efek uang & konfeti ----------
function floatMoney(card, diff){
  const r = card.getBoundingClientRect(), f = el('div','float '+(diff>0?'plus':'minus'), (diff>0?'+':'−')+rp(Math.abs(diff)));
  f.style.left = (r.right-120)+'px'; f.style.top = (r.top+48)+'px';
  document.body.append(f); setTimeout(()=>f.remove(), 1800);
  card.classList.add(diff>0?'gain':'loss');
}
function confetti(){
  for(let i=0;i<120;i++){
    const c = el('div','confetti'); c.style.left = Math.random()*100+'vw'; c.style.background = L.color[i%L.color.length];
    document.body.append(c);
    c.animate([{transform:'translateY(-5vh) rotate(0)'},{transform:`translate(${Math.random()*200-100}px,110vh) rotate(${Math.random()*900}deg)`}],
      {duration:2500+Math.random()*2000, delay:Math.random()*800, fill:'backwards'}).onfinish = ()=>c.remove();
  }
}

// ---------- alur tampilan: keadaan baru diputar berurutan ----------
let autoEnd, remind;
function resetGame(){ clearInterval(remind); $('#info').close(); overview(); run++; shown=null; clearTimeout(autoEnd); $('#picker').hidden = $('#banner').hidden = true; }
function banner(t){
  const b = $('#banner'); b.textContent = t; b.hidden = false;
  clearTimeout(banner.t); banner.t = setTimeout(()=>b.hidden=true, 1600);
}
// modal keputusan: semua pemain melihat, hanya yang berhak yang bisa memilih
function drawPicker(){
  const g = state.game, box = $('#picker'), p = g.pending;
  box.hidden = !p || g.over;
  if(box.hidden){ delete box.dataset.step; return box.replaceChildren(); }
  const turn = state.players[g.current], step = g.step;
  const mine = state.you===g.current, cover = state.you===state.lead && !turn.online;
  const auction = p.type==='auction';
  // persetujuan dan lelang diputuskan pemain lain (p.by)
  const owner = p.by===undefined ? null : state.players[p.by];
  const decider = owner || turn;
  const coverBy = auction && state.you===state.lead && !decider.online;
  const can = i => auction ? state.you===p.by || coverBy : owner ? state.you===p.by || (i===1 && (mine || cover)) : mine || cover;
  // langsung ditutup, tidak menunggu pion selesai berjalan; dibuka lagi kalau perintahnya gagal terkirim
  const choice = (o,i)=>{
    const b = button(o.label, async()=>{ box.hidden = true; if(!await act('choose',i,step)) box.hidden = false; }, o.hint);
    b.disabled = !can(i); return b;
  };
  const sheet = el('div','sheet'); sheet.setAttribute('role','dialog'); sheet.setAttribute('aria-label', p.title);
  // animasi muncul hanya untuk keputusan baru, bukan setiap pembaruan keadaan
  const fresh = box.dataset.step!==String(step); box.dataset.step = step;
  if(fresh) sheet.classList.add('new');
  const limit = el('p','limit'); limit.id = 'limit';
  sheet.append(avatar(turn.look,true), el('p','meta', mine ? 'Giliranmu!' : `Giliran ${turn.name}`), limit);
  if(p.type==='offer'){
    sheet.classList.add('wide');
    const grid = el('div','jobs');
    p.options.forEach((o,i)=>{
      const cardEl = el('div','job'), j = PKW.jobs.find(j=>o.label.startsWith(`${j.icon} ${j.name} —`));
      cardEl.append(choice(o,i));
      if(j){
        const more = button('ℹ️ Info', ()=>info('job', j.id)); more.className = 'quiet small';
        cardEl.append(more);
      }
      grid.append(cardEl);
    });
    sheet.append(el('h2',null,p.title), grid);
  } else {
    if(g.dice) sheet.append(diceRow(g.dice));
    if(g.log[0]) sheet.append(el('p','news',g.log[0]));
    if(p.type==='card'){
      const deck = DECKS[p.deck], card = el('div','drawn '+p.deck+(fresh?' flip':''));
      const at = p.title.indexOf(': ');
      card.append(el('span','ic',deck.icon), el('small',null,deck.name), el('b',null,p.title.slice(0,at)), el('p',null,p.title.slice(at+2)));
      sheet.append(card);
    } else {
      const more = button('ℹ️ Lihat info kotak', ()=>info('tile', turn.pos)); more.className = 'quiet small';
      sheet.append(el('h3',null,p.title), more);
    }
    const list = el('div','options');
    if(!owner) p.options.forEach((o,i)=>list.append(choice(o,i)));
    else if(state.you===p.by || coverBy) p.options.forEach((o,i)=>list.append(choice(o,i)));
    else if(!auction && (mine || cover)){ const b = choice(p.options[1],1); b.textContent = 'Batalkan pengajuan'; list.append(b); }
    sheet.append(list);
  }
  if(owner && state.you!==p.by) sheet.append(el('p','meta',`Menunggu ${auction?'tawaran':'persetujuan'} ${owner.name}${owner.online?'':' (terputus)'}...`));
  else if(!owner && cover && !mine) sheet.append(el('p','meta',`${turn.name} terputus, kamu bisa pilihkan.`));
  else if(!can(0)) sheet.append(el('p','meta', decider.online ? `Menunggu ${decider.name} memilih...` : `${turn.name} terputus. Menunggu host.`));
  box.replaceChildren(sheet);
}
function renderGame(){
  const next = state, mine = run;
  waiting++;
  queue = queue.then(async()=>{
    waiting--;
    if(mine!==run) return;
    state = next; await draw(mine);
  }).catch(console.error);
}

async function draw(mine){
  clearTimeout(autoEnd);
  $('#wardrobe').close(); $('#roomset').close();
  // modal lama tidak boleh tetap bisa diklik selagi animasi keadaan baru diputar
  if($('#picker').dataset.step!==String(state.game.step)) $('#picker').hidden = true;
  const first = !shown || shown.code!==state.code || tokens.length!==state.players.length;
  show('game');
  if(first) buildBoard();
  const g = state.game, prev = first ? null : shown;
  const animate = prev && !document.hidden && !calm.matches && waiting<3;

  if(animate){
    $('#center').classList.add('busy');
    const rolled = g.dice && !prev.game.dice;
    const who = prev.game.current;
    if(rolled) await rollDice(g.dice, state.players[who]);
    for(let n=0;n<state.players.length;n++){
      const p = state.players[n], from = prev.players[n].pos;
      if(p.out || p.pos===from || mine!==run) continue;
      const dist = (p.pos-from+tiles.length)%tiles.length;
      await moveToken(n, from, p.pos, state.players, dist<=12 ? dist : 0);
    }
    if(mine!==run) return;
    overview();
  }
  $('#center').classList.remove('busy');
  shown = state;
  layout.forEach((t,i)=>{
    fillTile(tiles[i], t, i);
    tiles[i].classList.toggle('here', !g.over && state.players[g.current].pos===i);
  });
  placeTokens(state.players);
  tokens.forEach((tk,n)=>tk.classList.toggle('turn', !g.over && n===g.current));
  drawCenter(prev);
  drawPlayers(prev);
  drawPicker();
  drawFun();
  tick();
  drawLimit();
  $('#finish').hidden = !!g.months || g.over || !(state.you===0 || (state.you===state.lead && !state.players[0].online));
  if(g.event && prev && prev.game.month!==g.month){
    banner(`${g.event.icon} ${g.event.title}`);
    if(g.event.icon==='🌋') quake();
  }
  // beri tahu saat giliran sampai ke pemain ini
  const started = g.phase==='roll' && (!prev || prev.game.phase!=='roll' || prev.game.current!==g.current);
  if(!g.over && started && state.you===g.current){
    banner(prev?.game.again && prev.game.current===g.current ? '🎲 Dadu kembar! Lempar lagi' : '🎲 Giliranmu!');
    play('turn');
  }
  // selagi dadu belum dilempar, ingatkan pemiliknya sesekali
  clearInterval(remind);
  if(!g.over && g.phase==='roll' && state.you===g.current) remind = setInterval(()=>play('remind'), 8000);
  if(g.pending?.by===state.you && prev?.game.pending?.title!==g.pending.title){
    banner(g.pending.type==='auction' ? '🔨 Giliranmu menawar!' : '📩 Ada yang mau propertimu!');
    play('turn');
  }
}

// lebih dari setahun ditulis per tahun
const calendar = g => g.target ? `Tahun ${Math.ceil(g.month/12)}, bulan ${(g.month-1)%12+1} · 🎯 ${rp(g.target)}`
  : g.months && g.months<=12 ? `Bulan ${g.month}/${g.months}`
  : `Tahun ${Math.ceil(g.month/12)}, bulan ${(g.month-1)%12+1}${g.months ? ` (dari ${g.months/12} tahun)` : ''}`;
function drawCenter(prev){
  const g = state.game, S = PKW.settings, c = $('#center');
  const turn = state.players[g.current];
  const mine = state.you===g.current, cover = state.you===state.lead && !turn.online;
  const stage = el('div','stage');
  c.replaceChildren(el('h1',null,'Kehidupan Prikitiw'),
    clickable(el('p','meta',`${state.name} (${state.code}) · ${calendar(g)} · THR bulan ${S.thrMonth} · Bonus bulan ${S.bonusMonth} ⓘ`), ()=>info('rules')), stage);
  if(g.event && !g.over){
    const e = el('p','event',`${g.event.icon} ${g.event.title}`);
    e.title = g.event.text; e.append(el('small',null,g.event.text)); stage.before(clickable(e, ()=>info('event')));
  }
  if(g.over){
    stage.append(el('h2',null,'🏆 Hasil akhir'), el('p','meta',`Lama main ${clock(state.elapsed)}`));
    g.ranking.forEach((r,i)=>stage.append(el('p','rank',`${['🥇','🥈','🥉'][i]||i+1+'.'} ${r.name} — ${rp(r.worth)}`)));
    const awards = el('div','awards');
    awards.append(...g.awards.map(a=>el('span','award',`${a.icon} ${a.title}: ${a.name}`)));
    stage.append(awards);
    const end = el('div','options');
    if(state.you===state.lead || state.you===0) end.append(button('🔁 Main lagi', ()=>call('rematch', session)));
    else stage.append(el('p','meta','Tunggu host untuk main lagi.'));
    end.append(button('Keluar', leave));
    stage.append(end);
    if(prev && !prev.game.over && !calm.matches) confetti();
    return;
  }
  stage.append(avatar(turn.look,true), el('h2',null, mine ? 'Giliranmu!' : `Giliran ${turn.name}`));
  if(g.pending) return; // keputusan ditampilkan di modal (drawPicker)
  const limit = el('p','limit'); limit.id = 'limit'; limit.title = 'Kalau waktu habis, giliran dijalankan auto pilot';
  stage.append(limit);
  if(g.dice) stage.append(diceRow(g.dice));
  if(g.phase==='act' && g.log[0]) stage.append(el('p','news',g.log[0]));
  const list = el('div','options');
  // tombol dikunci setelah diklik supaya tidak terkirim dua kali
  const once = type => async()=>{ list.classList.add('sent'); await act(type,undefined,g.step); setTimeout(()=>list.classList.remove('sent'), 600); };
  if(!mine && !cover) stage.append(el('p','meta', turn.online ? 'Menunggu...' : `${turn.name} terputus. Menunggu host.`));
  else {
    if(cover) stage.append(el('p','meta',`${turn.name} terputus, kamu bisa jalankan gilirannya.`));
    const b = g.phase==='roll' ? button('🎲 Lempar dadu', once('roll')) : button(g.again ? '🎲 Dadu kembar! Lempar lagi ➜' : 'Selesai giliran ➜', once('end'));
    b.className = 'main'; list.append(b);
    // tidak ada yang perlu diputuskan: giliran selesai sendiri
    if(g.phase==='act' && mine){ b.classList.add('countdown'); // ditunda selama kartu info terbuka, supaya sempat membaca atau menjual properti
      const auto = () => { if($('#info').open) autoEnd = setTimeout(auto, 1000); else once('end')(); };
      autoEnd = setTimeout(auto, 4000); }
    // setelah dadu kembar, dadunya langsung dilempar lagi tanpa perlu diklik
    // kecuali masih ada kartu sabotase yang bisa dipakai dulu
    const holding = !g.used && state.mine?.items.some(k=>!PKW.items[k].passive);
    if(g.phase==='roll' && mine && !holding && g.log[0]?.includes('Dadu kembar!')){
      list.classList.add('sent');
      const again = () => { if($('#info').open) autoEnd = setTimeout(again, 1000); else once('roll')(); };
      autoEnd = setTimeout(again, 900);
    }
    stage.append(list);
  }
  drawBet(stage);
}

// ---------- mode seru ----------
// tebakan untuk yang sedang menunggu lemparan dadu pemain lain
function drawBet(stage){
  const g = state.game, me = state.mine, F = PKW.fun;
  if(!me || g.phase!=='roll' || state.you===g.current) return;
  if(me.bet) return stage.append(el('p','betnote',`🔮 Tebakanmu: ${me.bet==='low'?'kecil (2–6)':'besar (8–12)'}`));
  if(!me.canBet) return;
  const row = el('div','options bet');
  row.append(...[['low','⬇️ Kecil 2–6'],['high','⬆️ Besar 8–12']].map(([pick,label])=>{
    const b = button(label, ()=>act('bet', undefined, g.step, {pick})); b.className = 'quiet small'; return b;
  }));
  stage.append(el('p','betnote',`Tebak dadunya: benar +${rp(F.betWin)}, salah −${rp(F.betLose)}`), row);
}
// panel pojok: misi rahasia, kartu sabotase, dan tombol reaksi
let picking = null, reacting = false;
function drawFun(){
  const g = state.game, me = state.mine, box = [];
  if(me && !g.over){
    const m = PKW.missions.find(m=>m.id===me.mission);
    if(m) box.push(el('p','mission'+(me.missionDone?' done':''), `${me.missionDone?'✅':'🎯'} Misi rahasia: ${m.text} (+${rp(PKW.fun.missionReward)})`));
    const ready = state.you===g.current && g.phase==='roll' && !g.pending && !g.used;
    if(!ready || !me.items.includes(picking)) picking = null;
    const cards = el('div','items');
    cards.append(...me.items.map(key=>{
      const item = PKW.items[key];
      const b = button(`${item.icon} ${item.name}`, ()=>{ picking = picking===key ? null : key; drawFun(); }, item.text);
      b.className = 'quiet item'+(picking===key?' on':''); b.disabled = !ready || !!item.passive;
      return b;
    }));
    if(me.items.length) box.push(cards);
    if(picking){
      const row = el('div','targets');
      row.append(el('small',null,'Pakai ke siapa?'), ...state.players.map((p,n)=>{
        if(n===state.you || p.out) return '';
        const key = picking, b = button(p.name, ()=>{ picking = null; drawFun(); act('use', undefined, g.step, {item:key, target:n}); });
        b.className = 'small'; return b;
      }));
      box.push(row);
    }
    if(me.scapegoat!==null) box.push(el('p','meta',`🐐 Kambing hitam: ${state.players[me.scapegoat].name}`));
  }
  const toggle = button('💬 Reaksi', ()=>{ reacting = !reacting; drawFun(); }); toggle.className = 'quiet small';
  toggle.setAttribute('aria-expanded', reacting);
  if(reacting){
    const row = el('div','reactions');
    row.append(...PKW.reactions.map((text,index)=>{
      const b = button(text, ()=>{ reacting = false; drawFun(); call('react', {...session, index}); }); b.className = 'quiet small'; return b;
    }));
    box.push(row);
  }
  box.push(toggle);
  $('#fun').replaceChildren(...box);
}
// reaksi muncul di samping profil pengirimnya
function bubble({from, index}){
  const card = document.querySelector(`#game .player[data-n="${from}"]`);
  if(!card || $('#game').hidden) return;
  document.querySelector(`.bubble[data-n="${from}"]`)?.remove();
  const r = card.getBoundingClientRect(), b = el('div','bubble', PKW.reactions[index]);
  b.dataset.n = from;
  b.style.left = Math.min(r.right-24, innerWidth-190)+'px'; b.style.top = Math.max(4, r.top-14)+'px';
  document.body.append(b); setTimeout(()=>b.remove(), 3000);
  play('step');
}

// kartu ringkas; rincian lengkapnya muncul saat diklik
function playerCard(p, n){
  const g = state.game, card = el('div','player'+(n===g.current&&!g.over?' active':'')+(p.out?' out':'')+(p.online?'':' off'));
  card.style.setProperty('--owner', p.look.color);
  card.dataset.n = n;
  const j = jobInfo(p.job), count = Object.values(g.owned).filter(o=>o.owner===n).length;
  const face = el('div','face-col');
  face.append(avatar(p.look), el('span','job', j ? `${j.icon} ${j.name}` : '🛋️ Nganggur'));
  if(!p.online) face.append(el('span','offline','OFFLINE'));
  const hearts = el('span','hearts',`❤️ ${Math.max(0,p.hearts)}`);
  hearts.title = `Kesehatan ${p.hearts}/${PKW.settings.maxHearts}`;
  const own = el('span','pill',`🏠 ${count}`); own.title = 'Jumlah properti';
  const who = el('div','who');
  const pills = el('span','pills'); pills.append(own);
  if(g.fun){
    const held = el('span','pill',`🃏 ${p.cards}`); held.title = 'Jumlah kartu sabotase'; pills.append(held);
    if(p.bet) pills.append(el('span','pill','🔮'));
  }
  who.append(el('b',null, p.name+(n===state.you?' (kamu)':'')), el('span','money'+(p.money<0?' minus':''), p.out?'Bangkrut':rp(p.money)), pills);
  card.append(face, who, hearts);
  card.title = 'Lihat rincian '+p.name;
  return clickable(card, ()=>info('player', n));
}
// kartu properti milik sendiri
function handCard(id, o){
  const x = PKW.properties.find(q=>q.id===id), months = PKW.settings.cicilanMonths;
  const card = el('div','deed'); card.style.setProperty('--group', PKW.groups[x.group].color);
  const paid = o.debt ? Math.max(0, months - Math.ceil(o.debt/o.monthly)) : months;
  card.append(el('span','top', o.level>1 ? '🏬' : o.level ? '🏢' : '🏠'), el('b',null,x.name),
    el('span','lv',`${'★'.repeat(o.level)} Lv${o.level}`), el('small', o.debt?'owing':'', o.debt ? `Cicilan ${paid}/${months}` : 'Lunas'));
  card.title = `${x.name} · sewa ${rp(o.rent)}`;
  return clickable(card, ()=>info('property', id));
}
function drawPlayers(prev){
  const g = state.game;
  const cards = state.players.map(playerCard);
  $('#players').replaceChildren(...cards.filter((c,n)=>n!==state.you));
  $('#me').replaceChildren(...cards.filter((c,n)=>n===state.you));
  $('#hand').replaceChildren(...Object.entries(g.owned).filter(([,o])=>o.owner===state.you).map(([id,o])=>handCard(id,o)));
  if(prev) state.players.forEach((p,n)=>{ const diff = p.money - prev.players[n].money; if(diff) floatMoney(cards[n], diff); });
  drawLog();
}
// riwayat dikelompokkan per bulan, tiap baris diberi ikon dan warna pemainnya
function drawLog(){
  const g = state.game, out = [];
  let month = g.month, rows = [];
  const flush = () => { if(rows.length) out.push(el('li','month',`📅 Bulan ${month}`), ...rows); rows = []; };
  for(const text of g.log){
    const next = text.match(/Masuk bulan (\d+)/);
    if(next){ flush(); month = next[1]-1; continue; }
    let icon = text.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*/u), body = text;
    if(icon){ body = text.slice(icon[0].length); icon = icon[1]; }
    else icon = /bayar/.test(text) ? '💸' : /dapat/.test(text) ? '💰' : /naik level|naik ke level/.test(text) ? '⬆️' : /naik /.test(text) ? '🚆' : /membeli|beli /.test(text) ? '🏠' : '•';
    // nama terpanjang dulu, supaya "Ani" tidak menyerobot "Anita"
    const who = [...state.players].sort((a,b)=>b.name.length-a.name.length).find(p=>body===p.name || [' ',':',','].some(c=>body.startsWith(p.name+c)));
    const row = el('li', icon==='🎲' ? 'roll' : ''), line = el('span');
    if(who){ row.style.setProperty('--owner', who.look.color); line.append(el('b','who-name',who.name)); body = body.slice(who.name.length); }
    body.split(/(Rp[\d.,]+ jt)/).forEach((part,i)=> line.append(i%2 ? el('b','cash',part) : part));
    row.append(el('span','ic',icon), line);
    rows.push(row);
  }
  flush();
  $('#log').replaceChildren(...out);
}

new ResizeObserver(()=>{ if(shown && tiles.length) placeTokens(shown.players); }).observe($('#board'));

// isian tetap ada setelah refresh
for(const [id,key] of [['name','name'],['room-name','roomName'],['code','code'],['passcode','pass']]){
  $('#'+id).value = store(key) || '';
  $('#'+id).addEventListener('input', e=>store(key, e.target.value));
}
$('#random').onclick = $('#random-edit').onclick = randomLook;
// digambar ulang: warna yang terkunci di ruang tunggu sebelumnya terbuka lagi
$('#edit-look').onclick = () => { drawCustomizer(); $('#wardrobe').showModal(); };
$('#done').onclick = () => $('#wardrobe').close();
// di ruang tunggu, penampilan baru dikirim saat pop-up ditutup
$('#wardrobe').addEventListener('close', ()=>{ if(session && state && !state.game) call('look', {...session, look}); });
$('#open-settings').onclick = () => { drawSettings(); $('#roomset').showModal(); };
$('#set-done').onclick = $('#set-close').onclick = () => $('#roomset').close();
$('#roomset').onclick = e => { if(e.target===e.currentTarget) e.currentTarget.close(); };
$('#set-name').onchange = e => call('settings', {...session, roomName:e.target.value});
$('#finish').onclick = askFinish;
$('#book').onclick = () => info('book');
// riwayat disembunyikan sampai tombolnya diklik
$('#history').onclick = () => { const log = $('#log'); log.hidden = !log.hidden; $('#history').setAttribute('aria-expanded', !log.hidden); };
$('#cam').onclick = () => {
  follow = !follow; localStorage.setItem('pkwcam', follow ? 'follow' : 'full');
  if(!follow) overview();
  drawCamButton();
};
drawCamButton();
const drawSoundButton = () => { $('#sound').textContent = soundOn() ? '🔊 Suara' : '🔇 Senyap'; };
$('#sound').onclick = () => { toggleSound(); drawSoundButton(); };
drawSoundButton();
// klik di luar kotak juga menutup
$('#wardrobe').onclick = e => { if(e.target===e.currentTarget) e.currentTarget.close(); };
// kolom isian baru muncul setelah memilih jadi host atau gabung
function openWay(way){
  // klik lagi tombol yang sedang aktif = isian ditutup
  const open = $('#way-'+way).hidden;
  setWay(open ? way : null);
  setUrl('/karakter' + (open ? (way==='host' ? '/host' : '/gabung') : '') + location.search, true);
  if(!open) return;
  $(way==='host' ? '#room-name' : $('#code').value ? '#passcode' : '#code').focus({preventScroll:true});
  $('#way-'+way).scrollIntoView({block:'nearest', behavior:'smooth'});
}
$('#show-host').onclick = () => openWay('host');
$('#show-join').onclick = () => openWay('join');
$('#play').onclick = () => { setUrl('/karakter'); route(); };
$('#back').onclick = () => { setUrl('/'); route(); };
$('#exit').onclick = askLeave;
addEventListener('popstate', route);
// Enter di kolom isian = tekan tombolnya
for(const [ids,btn] of [['#room-name','#create'],['#code,#passcode','#join']])
  document.querySelectorAll(ids).forEach(i=>i.addEventListener('keydown', e=>{ if(e.key==='Enter') $(btn).click(); }));
$('#quit').onclick = askLeave;
// clipboard tidak tersedia di alamat http selain localhost: tampilkan teksnya saja
async function copy(text, done){
  try{ await navigator.clipboard.writeText(text); toast(done); }
  catch{ toast(text); }
}
$('#copy').onclick = () => copy(`${baseUrl()}/?code=${state.code} (passcode ${state.passcode})`, 'Link disalin.');
$('#copy-code').onclick = () => copy(state.code, 'Room Code disalin.');
$('#copy-pass').onclick = () => copy(state.passcode, 'Passcode disalin.');
$('#create').onclick = () => enter('create');
$('#join').onclick = () => enter('join');
$('#start').onclick = () => call('start', session);
drawCustomizer();
boot();
})();
