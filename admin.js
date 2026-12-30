// Akun admin dan pengaturan master data dari web.
// File di data/*.js adalah nilai bawaan; perubahan admin disimpan di data/custom.json.
const fs = require('fs'), path = require('path'), crypto = require('crypto');

module.exports = function({Fail, need, gameRunning, dir = path.join(__dirname,'data')}){
  const KEYS = ['settings','jobs','groups','properties','transit','tiles','cards','events'];
  const CUSTOM = path.join(dir,'custom.json'), ACCOUNT = path.join(dir,'admin.json');
  const defaults = structuredClone(Object.fromEntries(KEYS.map(k=>[k,PKW[k]])));
  const PERKS = ['rentDiscount','rentBonus','buyDiscount','upgradeDiscount','transitDiscount','penaltyDiscount','bonusExtra','stationIncome','cardTag','cardReward'];
  const EFFECTS = ['money','collectEach','payEach','move','goto','skip','heart','offer','resign','sabbatical','perProperty'];
  const EVENTS = ['rent','salary','price','fare','money','perProperty','heart'];
  const DECKS = ['nasib','tugas','penalti','wild'];
  let rev = 0;

  // ---------- pemeriksaan data ----------
  const num = (v, label, min=0, max=1e12) => { need(typeof v==='number' && v>=min && v<=max, `${label}: isi angka ${min} sampai ${max}.`); return v; };
  const int = (v, label, min, max) => { need(Number.isInteger(v), `${label}: harus angka bulat.`); return num(v,label,min,max); };
  const text = (v, label, max=60) => { need(typeof v==='string' && v.trim() && v.length<=max, `${label}: isi teks (maks ${max} huruf).`); return v.trim(); };
  const list = (v, label, min, max) => { need(Array.isArray(v) && v.length>=min && v.length<=max, `${label}: jumlah harus ${min} sampai ${max}.`); return v; };
  const obj = (v, label) => { need(v && typeof v==='object' && !Array.isArray(v), `${label}: data tidak valid.`); return v; };

  function clean(d){
    obj(d,'Data');
    const s = obj(d.settings,'Pengaturan');
    const settings = {
      maxPlayers: int(s.maxPlayers,'Maks pemain',2,8),
      startMoney: num(s.startMoney,'Uang awal'),
      internSalary: num(s.internSalary,'Gaji Intern'),
      offerCount: int(s.offerCount,'Jumlah tawaran kerja',1,6),
      dpRate: num(s.dpRate,'DP',0.05,1),
      cicilanMonths: int(s.cicilanMonths,'Lama cicilan',1,24),
      cicilanInterest: num(s.cicilanInterest,'Bunga cicilan',0,1),
      saleChance: num(s.saleChance,'Peluang diskon',0,1),
      saleDiscount: num(s.saleDiscount,'Besar diskon',0,0.9),
      buyoutMultiplier: num(s.buyoutMultiplier,'Pengali beli langsung',1,10),
      maxHearts: int(s.maxHearts,'Maks hati',1,10),
      bpjsCost: num(s.bpjsCost,'Biaya BPJS'),
      bpjsHeal: int(s.bpjsHeal,'Hati pulih BPJS',1,10),
      leaveHeal: int(s.leaveHeal,'Hati pulih cuti',1,10),
      totalMonths: int(s.totalMonths,'Jumlah bulan',1,60),
      turnsPerMonth: int(s.turnsPerMonth,'Giliran per bulan',1,10),
      thrMonth: int(s.thrMonth,'Bulan THR',1,60),
      thrMultiplier: num(s.thrMultiplier,'Pengali THR',0,20),
      bonusMonth: int(s.bonusMonth,'Bulan Bonus',1,60),
      bonusMultiplier: num(s.bonusMultiplier,'Pengali Bonus',0,20),
      rentLevels: list(s.rentLevels,'Pengali sewa',1,8).map(v=>num(v,'Pengali sewa',0,100)),
      fullGroupMultiplier: num(s.fullGroupMultiplier,'Pengali grup lengkap',0,100),
      sellBackRate: num(s.sellBackRate,'Harga jual ke bank',0,1),
      debtInterest: num(s.debtInterest,'Bunga hutang',0,1),
      propertyTax: num(s.propertyTax,'Pajak properti',0,1),
      inflation: num(s.inflation,'Kenaikan harga',0,1)
    };

    const jobs = list(d.jobs,'Pekerjaan',1,60).map(j=>{
      obj(j,'Pekerjaan');
      const name = text(j.name,'Nama pekerjaan'), perk = {};
      for(const [k,v] of Object.entries(obj(j.perk,name))){
        need(PERKS.includes(k), `${name}: perk "${k}" tidak dikenal.`);
        perk[k] = k==='cardTag' ? text(v,`${name} cardTag`,20)
          : num(v,`${name} ${k}`,0, k.endsWith('Discount') ? 1 : 1e12);
      }
      need(/^[a-z0-9]{1,20}$/.test(j.id), `${name}: ID hanya huruf kecil/angka.`);
      return {id:j.id, name, icon:text(j.icon,`${name} ikon`,8), salary:num(j.salary,`${name} gaji`),
        entryCost:num(j.entryCost,`${name} biaya pindah`), minMonth:int(j.minMonth,`${name} bulan minimal`,1,60),
        max:int(j.max,`${name} maks orang`,1,8), desc:text(j.desc,`${name} keterangan`,200), perk};
    });
    need(new Set(jobs.map(j=>j.id)).size===jobs.length, 'ID pekerjaan tidak boleh sama.');
    // tanpa ini game macet saat memilih pekerjaan awal
    need(jobs.filter(j=>j.minMonth===1).reduce((n,j)=>n+j.max,0) >= settings.maxPlayers,
      `Lowongan bulan 1 harus cukup untuk ${settings.maxPlayers} pemain.`);

    const groups = Object.fromEntries(Object.keys(defaults.groups).map(k=>{
      const g = obj(obj(d.groups,'Grup')[k],'Grup');
      need(/^#[0-9a-f]{6}$/i.test(g.color), 'Warna grup tidak valid.');
      return [k, {name:text(g.name,'Nama grup'), color:g.color}];
    }));

    // ID properti dipakai oleh papan, jadi daftarnya tetap
    const properties = defaults.properties.map(def=>{
      const p = list(d.properties,'Properti',1,100).find(p=>p?.id===def.id);
      need(p, `Properti ${def.id} hilang.`);
      const name = text(p.name,'Nama properti');
      need(Object.hasOwn(groups,p.group), `${name}: grup tidak dikenal.`);
      return {id:def.id, name, group:p.group, price:num(p.price,`${name} harga`),
        rent:num(p.rent,`${name} sewa`), upgrade:num(p.upgrade,`${name} biaya upgrade`)};
    });

    const transit = Object.fromEntries(Object.keys(defaults.transit).map(k=>{
      const t = obj(obj(d.transit,'Transportasi')[k],'Transportasi');
      return [k, {name:text(t.name,'Nama transportasi'), icon:text(t.icon,'Ikon transportasi',8), fare:num(t.fare,'Tiket')}];
    }));

    // susunan papan tetap, hanya nama dan nominal yang bisa diubah
    list(d.tiles,'Papan',defaults.tiles.length,defaults.tiles.length);
    const tiles = defaults.tiles.map((def,i)=>{
      const t = obj(d.tiles[i],'Kotak'), out = {...def};
      if('name' in def) out.name = text(t.name ?? def.name,`Kotak ${i+1}`);
      if('amount' in def) out.amount = num(t.amount,`Kotak ${i+1} nominal`);
      return out;
    });

    const cards = list(d.cards,'Kartu',3,300).map(c=>{
      obj(c,'Kartu');
      const title = text(c.title,'Judul kartu');
      need(DECKS.includes(c.deck), `${title}: tumpukan tidak dikenal.`);
      need(EFFECTS.includes(c.effect), `${title}: efek tidak dikenal.`);
      let amount = 0;
      if(['money','resign','sabbatical','perProperty'].includes(c.effect)) amount = num(c.amount,title,-1e12);
      else if(c.effect==='heart') amount = int(c.amount,title,-10,10);
      else if(c.effect==='collectEach' || c.effect==='payEach') amount = num(c.amount,title);
      else if(c.effect==='move') amount = int(c.amount,title,1,39);
      else if(c.effect==='goto'){
        need(defaults.tiles.some(t=>t.type===c.amount), `${title}: tujuan tidak dikenal.`);
        amount = c.amount;
      }
      return {deck:c.deck, title, text:text(c.text,`${title} teks`,200), effect:c.effect, amount,
        ...(c.tag ? {tag:text(c.tag,`${title} tag`,20)} : {})};
    });
    for(const deck of DECKS) need(cards.some(c=>c.deck===deck), `Tumpukan ${deck} minimal 1 kartu.`);

    const events = list(d.events,'Acara',1,100).map(e=>{
      obj(e,'Acara');
      const title = text(e.title,'Judul acara');
      need(EVENTS.includes(e.effect), `${title}: efek tidak dikenal.`);
      need(['','m','a','o'].includes(e.target||''), `${title}: sasaran tidak dikenal.`);
      const amount = e.effect==='heart' ? int(e.amount,title,-10,10)
        : e.effect==='money' || e.effect==='perProperty' ? num(e.amount,title,-1e12) : num(e.amount,title,0.1,10);
      return {icon:text(e.icon,`${title} ikon`,8), title, text:text(e.text,`${title} teks`,200), effect:e.effect, amount, target:e.target||''};
    });

    return {settings, jobs, groups, properties, transit, tiles, cards, events};
  }

  function apply(data){ Object.assign(PKW, structuredClone(data)); rev++; }
  const current = () => Object.fromEntries(KEYS.map(k=>[k,PKW[k]]));

  if(fs.existsSync(CUSTOM)){
    try{ const d = JSON.parse(fs.readFileSync(CUSTOM,'utf8'));
      // pengaturan yang baru ditambahkan diisi nilai bawaan
      apply(clean({...defaults, ...d, settings:{...defaults.settings, ...d.settings}})); }
    catch(e){ console.error('data/custom.json diabaikan, memakai nilai bawaan:', e.message); }
  }

  // ---------- akun ----------
  const sessions = new Map(), fails = new Map();
  const hash = (password, salt) => crypto.scryptSync(password, salt, 32);
  const hasAccount = () => fs.existsSync(ACCOUNT);
  // akun pertama hanya boleh dibuat dari komputer host
  const isHost = req => /^(::1|127\.|::ffff:127\.)/.test(req.socket.remoteAddress)
    && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host);
  const open = () => {
    const token = crypto.randomUUID();
    sessions.set(token, Date.now()+8*3600e3);
    return {token};
  };
  const auth = body => need(sessions.get(body.token) > Date.now(), 'Sesi habis. Masuk lagi.');
  const write = (file, data) => { fs.writeFileSync(file+'.tmp', JSON.stringify(data,null,1)); fs.renameSync(file+'.tmp', file); };
  const idle = () => need(!gameRunning(), 'Masih ada game berjalan. Simpan setelah selesai.');

  const api = {
    status: (body, req) => ({hasAccount:hasAccount(), canSetup:!hasAccount() && isHost(req)}),
    setup(body, req){
      need(!hasAccount() && isHost(req), 'Akun admin hanya bisa dibuat di komputer host.');
      need(typeof body.password==='string' && body.password.length>=8, 'Password minimal 8 karakter.');
      const salt = crypto.randomBytes(16).toString('hex');
      write(ACCOUNT, {salt, hash:hash(body.password,salt).toString('hex')});
      return open();
    },
    login(body, req){
      const ip = req.socket.remoteAddress, f = fails.get(ip), recent = f && Date.now()-f.at<=60000;
      need(!recent || f.n<5, 'Terlalu banyak percobaan. Tunggu 1 menit.');
      need(hasAccount(), 'Akun admin belum dibuat.');
      const a = JSON.parse(fs.readFileSync(ACCOUNT,'utf8'));
      if(!crypto.timingSafeEqual(hash(String(body.password||''),a.salt), Buffer.from(a.hash,'hex'))){
        fails.set(ip, {n: recent ? f.n+1 : 1, at:Date.now()});
        throw new Fail('Password salah.');
      }
      fails.delete(ip);
      return open();
    },
    logout(body){ sessions.delete(body.token); return {}; },
    get(body){ auth(body); return current(); },
    save(body){
      auth(body); idle();
      const data = clean(body.data);
      write(CUSTOM, data); apply(data);
      return current();
    },
    reset(body){
      auth(body); idle();
      fs.rmSync(CUSTOM, {force:true}); apply(defaults);
      return current();
    }
  };

  return {
    api,
    rev: () => rev,
    // data untuk browser pemain (kartu tidak dikirim)
    script(){
      const {cards, events, ...shared} = current();
      return `Object.assign(PKW, ${JSON.stringify({...shared, rev})});`;
    }
  };
};
