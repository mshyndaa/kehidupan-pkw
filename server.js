// Server game. Halaman diambil dari dist/ (hasil npm run build).
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
globalThis.window = globalThis;
for(const f of ['settings','jobs','properties','transit','tiles','cards','events','looks','fun']) require(`./data/${f}.js`);
require('./js/engine.js');

const PORT = Number(process.env.PORT || 3000), HOST = process.env.HOST || '0.0.0.0';
const rooms = new Map(), fails = new Map();
// tempat data disimpan; di Railway otomatis memakai Volume supaya tidak hilang saat deploy ulang
const DATA = process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || path.join(__dirname,'data');
fs.mkdirSync(DATA, {recursive:true});
const DIST = path.join(__dirname,'dist');
// alamat layar di browser; semuanya dilayani index.html
const ROUTES = /^\/(karakter(\/(host|gabung))?|room\/[A-Za-z0-9]{5})?$/;
const PAGES = /^(index\.html|admin\.html|assets\/[\w-]+(\.[\w-]+)+)$/;
const TYPES = {'.html':'text/html','.css':'text/css','.js':'text/javascript'};

const addresses = () => Object.values(os.networkInterfaces()).flat()
  .filter(n=>n.family==='IPv4' && !n.internal).map(n=>`http://${n.address}:${PORT}`);

class Fail extends Error {}
const need = (ok, msg) => { if(!ok) throw new Fail(msg); };
// isian dari luar bisa berupa apa saja; selain teks dan angka dianggap kosong
const str = v => typeof v==='string' || typeof v==='number' ? String(v) : '';

// pengaturan hanya boleh diubah saat tidak ada game yang sedang dimainkan
const gameRunning = () => [...rooms.values()].some(r=>r.game && !r.game.over && r.players.some(p=>p.streams.size));
const admin = require('./admin.js')({Fail, need, gameRunning, dir:DATA});

// ---------- pengaturan per room ----------
const EVENT_RATE = {off:0, some:0.5, always:1};
const CHOICES = {
  size:()=>['medium','large'],
  months:()=>[...new Set([6,12,24,PKW.settings.totalMonths,0])],
  finish:()=>['months','target'],
  target:()=>[100e6,250e6,500e6,1000e6],
  startMoney:()=>[...new Set([10e6,15e6,25e6,50e6,PKW.settings.startMoney])],
  maxPlayers:()=>Array.from({length:PKW.settings.maxPlayers-1}, (_,i)=>i+2),
  events:()=>Object.keys(EVENT_RATE),
  turnTime:()=>[30,60,90],
  fun:()=>['on','off']
};
const options = room => ({size:'large', months:PKW.settings.totalMonths, finish:'months', target:250e6, startMoney:PKW.settings.startMoney,
  events:'some', turnTime:60, fun:'on', ...room.opt,
  // admin bisa menurunkan batas setelah room dibuat
  maxPlayers:Math.min(room.opt?.maxPlayers||PKW.settings.maxPlayers, PKW.settings.maxPlayers)});

// hanya pilihan yang ada di daftar looks; warna dipakai untuk tanda kepemilikan, jadi harus unik
function cleanLook(room, wanted, self){
  const L = PKW.looks;
  const look = Object.fromEntries(Object.entries(L).map(([k,list]) => [k, list.includes(wanted?.[k]) ? wanted[k] : list[0]]));
  const taken = c => room.players.some(p=>p!==self && p.look.color===c);
  if(taken(look.color)) look.color = self?.look.color || L.color.find(c=>!taken(c));
  return look;
}

function newPlayer(room, body){
  let name = str(body.name).trim().slice(0,16);
  need(name, 'Isi nama dulu.');
  const base = name;
  for(let n=2; room.players.some(p=>p.name===name); n++) name = `${base} ${n}`;
  const player = {token:crypto.randomUUID(), name, look:cleanLook(room, body.look), streams:new Set()};
  room.players.push(player);
  return player;
}

// ---------- simpan room ke disk supaya tidak hilang saat server dijalankan ulang ----------
const STORE = path.join(DATA,'rooms.json');   // format lama, diimpor sekali ke database
const {DatabaseSync} = require('node:sqlite');
const db = new DatabaseSync(path.join(DATA,'game.db'));
db.exec('CREATE TABLE IF NOT EXISTS rooms (code TEXT PRIMARY KEY, data TEXT NOT NULL)');
// acak yang bisa diulang: game dipulihkan dengan memutar ulang langkahnya
const seeded = a => () => { a = a+0x6D2B79F5|0; let t = Math.imul(a^a>>>15, 1|a); t = t+Math.imul(t^t>>>7, 61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const rules = () => crypto.createHash('sha1').update(JSON.stringify(['settings','jobs','properties','transit','tiles','cards','events'].map(k=>PKW[k]).concat('mode-seru', PKW.fun, PKW.items, PKW.missions.map(m=>m.id)))).digest('hex');
const MOVES = {
  choose:(g,m)=>g.choose(m.index), roll:g=>g.roll(), finish:g=>g.finish(), sell:(g,m)=>g.sell(m.id), end:g=>g.endTurn(),
  use:(g,m)=>g.use(m.item, m.target), bet:(g,m)=>g.bet(m.player, m.pick)
};
const apply = (g, m) => MOVES[m.type](g, m);
// tebakan dadu tidak dihitung sebagai langkah, supaya tidak membatalkan tombol atau mengulang hitungan waktu pemain lain
const stepOf = room => room.moves.filter(m=>m.type!=='bet').length;
function newGame(room){
  const o = options(room);
  const g = PKW.createGame(room.players.map(p=>p.name), seeded(room.seed), {...o, target:o.finish==='target' ? o.target : 0, events:EVENT_RATE[o.events], fun:o.fun==='on'});
  for(const m of room.moves) apply(g, m);
  return g;
}
function save(){
  const data = [...rooms.values()].map(({game, players, ...r})=>({...r, playing:!!game,
    players:players.map(({token,name,look})=>({token,name,look}))}));
  const insert = db.prepare('INSERT INTO rooms VALUES (?, ?)');
  db.exec('BEGIN');
  try{
    db.exec('DELETE FROM rooms');
    for(const r of data) insert.run(r.code, JSON.stringify(r));
    db.exec('COMMIT');
  }catch(e){ db.exec('ROLLBACK'); throw e; }
}
function restore(){
  try{
    const old = fs.existsSync(STORE);
    const list = old ? JSON.parse(fs.readFileSync(STORE,'utf8'))
      : db.prepare('SELECT data FROM rooms').all().map(row=>JSON.parse(row.data));
    for(const {playing, ...r} of list){
      const room = {...r, game:null, players:r.players.map(p=>({...p, streams:new Set()}))};
      // kalau admin sudah mengubah aturan, game lama tidak bisa diputar ulang: kembali ke ruang tunggu
      if(playing && room.rules===rules()) room.game = newGame(room);
      rooms.set(room.code, room);
    }
    if(old){ save(); fs.renameSync(STORE, STORE+'.bak'); }
  }catch(e){ console.error('data room gagal dimuat:', e.message); }
}

// ---------- batas waktu & auto pilot ----------
// disimpan terpisah dari room supaya tidak ikut ditulis ke database
const clocks = new Map(); // kode room -> {room, step, timer, deadline, auto (nomor pemain yang dijalankan otomatis)}
const AUTO_DELAY = 5000;  // jeda antar langkah auto pilot
function stopClock(code){ clearTimeout(clocks.get(code)?.timer); clocks.delete(code); }
// dipanggil tiap keadaan disiarkan; hitungan hanya diulang kalau ada langkah baru
function arm(room){
  const g = room.game, old = clocks.get(room.code);
  // tanpa pemain terhubung, game tidak boleh jalan sendiri
  if(!g || g.over || !room.players.some(p=>p.streams.size)) return stopClock(room.code);
  const step = stepOf(room);
  if(old?.room===room && old.game===g && old.step===step) return;
  clearTimeout(old?.timer);
  const auto = old?.game===g && old.auto===g.current ? old.auto : null;
  // waktu tambahan untuk animasi dadu dan pion berjalan
  const walking = room.moves.findLast(m=>m.type!=='bet')?.type==='roll' && g.dice ? 3000 + (g.dice[0]+g.dice[1])*750 : 0;
  // keputusan pemain lain (lelang, persetujuan) tidak ikut auto pilot pemain yang sedang giliran
  const other = g.pending?.by!==undefined;
  const limit = g.pending?.type==='auction' ? PKW.fun.auctionTime : options(room).turnTime;
  const wait = (auto===null || other ? limit*1000 : AUTO_DELAY) + walking;
  const clock = {room, game:g, step, auto, deadline:Date.now()+wait};
  clock.timer = setTimeout(()=>autoPlay(clock), wait);
  clock.timer.unref();
  clocks.set(room.code, clock);
}
// waktu habis: pilihan terakhir selalu yang paling aman (lewati / tolak / tidak naik / OK)
function autoPlay(clock){
  const {room} = clock, g = room.game;
  if(clocks.get(room.code)!==clock || rooms.get(room.code)!==room || g!==clock.game || stepOf(room)!==clock.step) return;
  if(g.pending?.by===undefined) clock.auto = g.current;
  const move = g.pending ? {type:'choose', index:g.pending.options.length-1} : {type:g.phase==='roll' ? 'roll' : 'end'};
  try{ perform(room, move); }catch(e){ console.error('auto pilot gagal:', e); }
}
function perform(room, move){
  apply(room.game, move);
  room.moves.push(move);
  if(room.game.over) room.endedAt = Date.now();
  broadcast(room);
}

// pemimpin = pemain terhubung pertama; dia yang menjalankan giliran pemain terputus
const lead = room => room.players.findIndex(p=>p.streams.size);

function view(room, me){
  const g = room.game;
  return {
    rev:admin.rev(), name:room.name, code:room.code, passcode:room.passcode, you:room.players.indexOf(me), lead:lead(room), addresses:addresses(), options:options(room),
    // lama main dihitung server, supaya jam perangkat pemain tidak berpengaruh
    elapsed: g ? (room.endedAt||Date.now())-room.startedAt : 0,
    // sisa waktu dikirim sebagai selisih, supaya jam perangkat tidak berpengaruh
    timeLeft: clocks.has(room.code) ? Math.max(0, clocks.get(room.code).deadline-Date.now()) : null,
    auto: g?.pending?.by===undefined ? clocks.get(room.code)?.auto ?? null : null,
    players: room.players.map((p,i)=>({name:p.name, look:p.look, online:p.streams.size>0, ...(g && {
      money:g.players[i].money, pos:g.players[i].pos, job:g.players[i].job, hearts:g.players[i].hearts, out:g.players[i].out,
      cards:g.players[i].items.length, bet:Object.hasOwn(g.bets,i)})})),
    // rahasia: hanya dikirim ke pemiliknya
    mine: g && g.fun && g.players[room.players.indexOf(me)] ? (p=>({items:p.items, mission:p.mission, missionDone:p.missionDone,
      scapegoat:p.scapegoat, bet:g.bets[room.players.indexOf(me)]||null, canBet:g.canBet(room.players.indexOf(me))}))(g.players[room.players.indexOf(me)]) : null,
    game: g && {
      fun:g.fun, used:g.used, awards: g.over ? g.awards() : null,
      step:stepOf(room), month:g.month, months:g.months, target:g.target, inflation:g.inflation(), event:g.event && {icon:g.event.icon, title:g.event.title, text:g.event.text}, current:g.current, phase:g.phase, over:g.over, dice:g.dice, again:g.canAgain(), log:g.log.slice(0,30),
      pending: g.pending && {title:g.pending.title, type:g.pending.type, deck:g.pending.deck, by:g.pending.by, options:g.pending.options.map(o=>({label:o.label, hint:o.hint}))},
      owned: Object.fromEntries(Object.entries(g.owned).map(([id,o])=>[id,{...o, rent:g.rentOf(id), sell:g.sellPrice(id)}])),
      ranking: g.over ? g.ranking().map(r=>({name:r.player.name, worth:r.worth})) : null
    }
  };
}
function broadcast(room){
  room.touched = Date.now();
  save();
  arm(room);
  for(const p of room.players) for(const res of p.streams) res.write(`data: ${JSON.stringify(view(room,p))}\n\n`);
}

const find = (code, token) => {
  const room = rooms.get(str(code).toUpperCase());
  const player = room?.players.find(p=>p.token===token);
  need(player, 'Room sudah tidak ada. Buat atau gabung lagi.');
  return {room, player};
};

const api = {
  // dipakai browser untuk memastikan room masih ada sebelum menyerah
  check(body){ find(body.code, body.token); return {}; },
  create(body){
    const passcode = String(crypto.randomInt(10000)).padStart(4,'0');
    let code;
    do code = Array.from({length:5}, ()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[crypto.randomInt(32)]).join('');
    while(rooms.has(code));
    const room = {code, passcode, opt:{}, players:[], game:null, touched:Date.now()};
    const p = newPlayer(room, body);
    room.name = str(body.roomName).trim().slice(0,24) || `Room ${p.name}`;
    rooms.set(code, room);
    save();
    return {code, token:p.token};
  },
  join(body, ip){
    const f = fails.get(ip);
    need(!f || f.n<10 || Date.now()-f.at>60000, 'Terlalu banyak percobaan. Tunggu 1 menit.');
    const room = rooms.get(str(body.code).trim().toUpperCase());
    if(!room || room.passcode!==str(body.passcode).trim()){
      fails.set(ip, {n: f && Date.now()-f.at<=60000 ? f.n+1 : 1, at:Date.now()});
      throw new Fail('Room Code atau Passcode salah.');
    }
    need(!room.game, 'Game sudah dimulai.');
    need(room.players.length<options(room).maxPlayers, 'Room penuh.');
    const p = newPlayer(room, body);
    broadcast(room);
    return {code:room.code, token:p.token};
  },
  settings(body){
    const {room, player} = find(body.code, body.token);
    need(room.players[0]===player, 'Hanya host yang bisa mengatur room.');
    need(!room.game, 'Game sudah dimulai.');
    const next = {...room.opt};
    for(const [k,v] of Object.entries(body.options||{})){
      need(Object.hasOwn(CHOICES,k) && CHOICES[k]().includes(v), 'Pengaturan tidak dikenal.');
      next[k] = v;
    }
    need(!next.maxPlayers || next.maxPlayers>=room.players.length, 'Sudah ada lebih banyak pemain dari itu.');
    const name = str(body.roomName).trim().slice(0,24);
    if(name) room.name = name;
    room.opt = next;
    broadcast(room);
    return {};
  },
  // ganti penampilan selagi di ruang tunggu
  look(body){
    const {room, player} = find(body.code, body.token);
    need(!room.game, 'Game sudah dimulai.');
    player.look = cleanLook(room, body.look, player);
    broadcast(room);
    return {};
  },
  start(body){
    const {room, player} = find(body.code, body.token);
    need(room.players[0]===player, 'Hanya host yang bisa memulai.');
    need(!room.game, 'Game sudah dimulai.');
    need(room.players.length>=2, 'Minimal 2 pemain.');
    Object.assign(room, {seed:crypto.randomInt(2**32), moves:[], rules:rules(), startedAt:Date.now(), endedAt:null});
    room.game = newGame(room);
    broadcast(room);
    return {};
  },
  // keluar dari ruang tunggu; kalau host yang keluar, room dibubarkan
  leave(body){
    const {room, player} = find(body.code, body.token);
    need(!room.game, 'Game sudah dimulai.');
    const host = room.players[0]===player, gone = host ? room.players : [player];
    if(host) rooms.delete(room.code);
    room.players = room.players.filter(p=>!gone.includes(p));
    if(host) save();
    for(const p of gone) for(const res of p.streams) res.end();
    broadcast(room);
    return {};
  },
  rematch(body){
    const {room, player} = find(body.code, body.token);
    need(room.players.indexOf(player)===lead(room) || room.players[0]===player, 'Hanya host yang bisa mengulang.');
    need(room.game?.over, 'Game belum selesai.');
    // yang sudah keluar tidak ikut lagi
    room.players = room.players.filter(p=>p===player || p.streams.size);
    room.game = null;
    broadcast(room);
    return {};
  },
  // reaksi hanya lewat, tidak disimpan
  react(body){
    const {room, player} = find(body.code, body.token);
    need(Number.isInteger(body.index) && PKW.reactions[body.index], 'Reaksi tidak dikenal.');
    if(Date.now()-(player.reactedAt||0) < 1500) return {};
    player.reactedAt = Date.now();
    const data = JSON.stringify({from:room.players.indexOf(player), index:body.index});
    for(const p of room.players) for(const res of p.streams) res.write(`event: react\ndata: ${data}\n\n`);
    return {};
  },
  action(body){
    const {room, player} = find(body.code, body.token);
    const g = room.game;
    need(g && !g.over, 'Game belum berjalan.');
    // ketukan dari layar yang sudah basi diabaikan saja
    if(body.step!==undefined && body.step!==stepOf(room)) return {};
    const turn = room.players[g.current];
    const me = room.players.indexOf(player);
    if(body.type==='finish'){
      need(!g.months, 'Game ini selesai sendiri sesuai lamanya.');
      need(me===0 || (me===lead(room) && !room.players[0].streams.size), 'Hanya host yang bisa mengakhiri.');
      g.finish();
      room.moves.push({type:'finish'});
      room.endedAt = Date.now();
      broadcast(room);
      return {};
    }
    if(body.type==='bet'){
      need(g.canBet(me) && (body.pick==='low' || body.pick==='high'), 'Tidak bisa menebak sekarang.');
      perform(room, {type:'bet', player:me, pick:body.pick});
      return {};
    }
    const acting = turn===player || (me===lead(room) && !turn.streams.size);
    if(g.pending?.type==='approval')
      // pemilik memutuskan; pengaju hanya boleh membatalkan (index 1)
      need(body.type==='choose' && (me===g.pending.by || (acting && body.index===1)), 'Menunggu keputusan pemilik.');
    else if(g.pending?.type==='auction')
      need(body.type==='choose' && (me===g.pending.by || (me===lead(room) && !room.players[g.pending.by].streams.size)), 'Menunggu tawaran pemain lain.');
    else need(acting, 'Bukan giliranmu.');
    need(['choose','roll','end','sell','use'].includes(body.type), 'Perintah tidak dikenal.');
    // kartu hanya boleh dipakai pemiliknya sendiri
    if(body.type==='use') need(turn===player && g.canUse(str(body.item), body.target), 'Kartu ini tidak bisa dipakai sekarang.');
    if(body.type==='sell') need(g.canSell(str(body.id)), 'Properti ini tidak bisa dijual sekarang.');
    if(body.type==='choose') need(g.pending && Number.isInteger(body.index) && g.pending.options[body.index], 'Pilihan tidak valid.');
    const move = {type:body.type, ...(body.type==='choose' && {index:body.index}), ...(body.type==='sell' && {id:str(body.id)}), ...(body.type==='use' && {item:str(body.item), target:body.target})};
    // pemain sudah kembali memencet sendiri: auto pilot dimatikan
    const clock = clocks.get(room.code);
    if(clock && me===g.current) clock.auto = null;
    perform(room, move);
    return {};
  }
};

const server = http.createServer((req,res)=>{
  const send = (status, type, data) => { res.writeHead(status, {'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'}); res.end(data); };
  let url;
  // alamat aneh seperti "//" tidak boleh mematikan server
  try{ url = new URL(req.url, 'http://x'); }catch{ return send(400, 'text/plain', 'Bad request'); }
  const error = e => send(e instanceof Fail ? 400 : 500, 'application/json', JSON.stringify({error: e instanceof Fail ? e.message : 'Server error'}));

  if(req.method==='GET' && url.pathname==='/api/events'){
    try{
      const {room, player} = find(url.searchParams.get('code'), url.searchParams.get('token'));
      res.writeHead(200, {'Content-Type':'text/event-stream','Cache-Control':'no-store'});
      player.streams.add(res);
      // jeda sebentar: refresh halaman jangan langsung dianggap terputus
      req.on('close', ()=>setTimeout(()=>{ player.streams.delete(res); if(rooms.get(room.code)===room) broadcast(room); }, 3000));
      broadcast(room);
    }catch(e){ error(e); }
    return;
  }
  const [, group, action] = url.pathname.match(/^\/api\/(admin\/)?(\w+)$/) || [];
  const table = group ? admin.api : api;
  if(req.method==='POST' && action && Object.hasOwn(table, action)){
    // wajib JSON, supaya situs lain di browser tidak bisa mengirim perintah
    if(!String(req.headers['content-type']).startsWith('application/json')) return send(415,'text/plain','');
    let raw = '';
    req.setEncoding('utf8');
    req.on('data', d=>{ raw+=d; if(raw.length>(group ? 200000 : 2000)) req.destroy(); });
    req.on('end', ()=>{
      let body;
      try{ body = JSON.parse(raw)||{}; }catch{ return send(400, 'application/json', '{"error":"Data tidak valid."}'); }
      try{ send(200, 'application/json', JSON.stringify(table[action](body, group ? req : req.socket.remoteAddress))); }
      catch(e){ if(!(e instanceof Fail)) console.error(e); error(e); }
    });
    return;
  }
  if(req.method==='GET' && url.pathname==='/data/custom.js') return send(200, 'text/javascript', admin.script());
  const file = ROUTES.test(url.pathname) ? 'index.html' : url.pathname==='/admin' ? 'admin.html' : url.pathname.slice(1);
  if(req.method!=='GET' || !PAGES.test(file)) return send(404,'text/plain','Not found');
  fs.readFile(path.join(DIST, file), (e, data) => e
    ? send(404,'text/plain','Belum di-build. Jalankan: npm run build')
    : send(200, TYPES[path.extname(file)], data));
});

// hapus room yang sudah 12 jam tidak dipakai
setInterval(()=>{ for(const [c,r] of rooms) if(Date.now()-r.touched>12*3600e3) rooms.delete(c); save(); }, 3600e3).unref();

restore();

server.on('error', e=>{
  if(e.code!=='EADDRINUSE') throw e;
  console.error(`Port ${PORT} sedang dipakai. Tutup jendela server game yang lama, lalu coba lagi.`);
  process.exit(1);
});
server.listen(PORT, HOST, ()=>{
  console.log('Kehidupan Prikitiw jalan. Jangan tutup jendela ini.');
  console.log(`Di komputer ini : http://localhost:${PORT}`);
  for(const a of addresses()) console.log(`Pemain lain      : ${a}`);
});
