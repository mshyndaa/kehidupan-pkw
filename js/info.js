// Kartu informasi saat main: kotak, properti, pekerjaan, pemain, transportasi, dan aturan.
const el = (tag, cls, text) => { const e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; };
const rp = n => (n<0?'−':'') + 'Rp' + (Math.abs(n)/1e6).toLocaleString('id-ID',{maximumFractionDigits:2}) + ' jt';
const pct = n => Math.round(n*100)+'%';

export const DECKS = {
  nasib:{name:'Nasib', icon:'🍀', text:'Keberuntungan atau kesialan sehari-hari: uang masuk atau keluar, kesehatan, sampai tawaran kerja atau kehilangan pekerjaan.'},
  tugas:{name:'Tugas', icon:'📌', text:'Urusan kerjaan: lembur, proyek, dan dinas. Banyak kartunya memberi uang tambahan ke pekerjaan tertentu.'},
  penalti:{name:'Penalti', icon:'⚠️', text:'Denda dan teguran: bayar, lewati giliran, atau dipanggil HR.'},
  wild:{name:'Wild Card', icon:'🎴', text:'Kejutan besar: hadiah atau kerugian besar, pindah kotak, atau tawaran kerja.'}
};
export const jobInfo = id => id==='intern'
  ? {id, icon:'🎓', name:'Intern', salary:PKW.settings.internSalary, desc:'Lewati Absen Masuk untuk dapat tawaran kerja.', perk:{}}
  : PKW.jobs.find(j=>j.id===id);

// membuat elemen bisa diklik dan dipakai lewat keyboard
export function clickable(node, fn){
  node.tabIndex = 0; node.setAttribute('role','button'); node.classList.add('tap');
  node.onclick = e => { e.stopPropagation(); fn(); };
  node.onkeydown = e => { if(e.key==='Enter' || e.key===' '){ e.preventDefault(); node.onclick(e); } };
  return node;
}

const PERK = {
  rentDiscount: v=>`Sewa yang kamu bayar ${pct(v)} lebih murah`,
  rentBonus: v=>`Sewa yang kamu terima +${pct(v)}`,
  buyDiscount: v=>`Beli properti kosong ${pct(v)} lebih murah`,
  upgradeDiscount: v=>`Upgrade properti ${pct(v)} lebih murah`,
  transitDiscount: v=>`Tiket transportasi ${pct(v)} lebih murah`,
  penaltyDiscount: v=>`Denda & potongan ${pct(v)} lebih murah`,
  bonusExtra: v=>`Pengali Bonus +${v.toLocaleString('id-ID')}`,
  stationIncome: v=>`Dapat ${rp(v)} tiap pemain lain naik transportasi`,
  cardReward: v=>`Dapat ${rp(v)} tiap ada kartu bidangmu yang dibuka`
};

let state;
const owned = id => state.game.owned[id];
const boardTiles = () => PKW.board(state.options.size);
const alive = () => state.players.filter(p=>!p.out);

// isi satu kartu: {color, icon, kind, name, text, rows:[[label,nilai]], list:[judul, [[teks, kartu, id]]], note}
const CARDS = {
  property(id){
    const base = PKW.properties.find(p=>p.id===id), up = n => Math.round(n*state.game.inflation);
    const x = {...base, price:up(base.price), rent:up(base.rent), upgrade:up(base.upgrade)}, g = PKW.groups[x.group], o = owned(id), S = PKW.settings;
    const dp = Math.round(x.price*S.dpRate), debt = Math.round((x.price-dp)*(1+S.cicilanInterest));
    const value = x.price + x.upgrade*(o?.level||0);
    const rows = [
      ['Pemilik', o ? state.players[o.owner].name : 'Belum ada (bisa dibeli)'],
      ...(o ? [['Level', `${o.level} ${'★'.repeat(o.level)}`], ['Sewa saat ini', rp(o.rent)]] : []),
      ['Harga beli', rp(x.price)],
      ['Cicil', `DP ${rp(dp)}, lalu ${rp(Math.ceil(debt/S.cicilanMonths))}/bln × ${S.cicilanMonths}`],
      ...S.rentLevels.map((m,i)=>[`Sewa level ${i}`, rp(x.rent*m)]),
      ['Sewa level 0, grup lengkap', rp(x.rent*S.rentLevels[0]*S.fullGroupMultiplier)],
      ['Biaya upgrade', `${rp(x.upgrade)} per level`],
      ...(o?.debt ? [['Sisa cicilan', `${rp(o.debt)} (${rp(o.monthly)}/bln)`], ['Ambil alih cicilan', rp(Math.max(0, value-o.debt))]] : []),
      ...(o ? [['Ajukan beli (perlu izin)', rp(value)], ['Beli langsung', rp(value*S.buyoutMultiplier)]] : [])
    ];
    const here = boardTiles();
    const mates = PKW.properties.filter(p=>p.group===x.group && here.some(t=>t.id===p.id));
    return {color:g.color, icon:'🏢', kind:g.name, name:x.name, rows,
      list:['Satu grup', mates.map(p=>[`${p.name} · ${owned(p.id) ? state.players[owned(p.id).owner].name : 'kosong'}`, 'property', p.id])],
      note:'Upgrade dilakukan saat kamu mampir lagi dan cicilan sudah lunas. Harga dan sewa bisa berubah karena pekerjaan, diskon, atau acara kantor.'};
  },
  tile(i){
    const tiles = boardTiles(), t = tiles[i], S = PKW.settings;
    if(t.type==='property') return CARDS.property(t.id);
    if(t.type==='station'){
      const line = PKW.transit[t.line];
      return {color:'#e8b84a', icon:line.icon, kind:`Stasiun ${line.name}`, name:t.name,
        text:`Berhenti di sini, kamu boleh bayar tiket untuk pindah ke stasiun ${line.name} lain.`,
        rows:[['Harga tiket', rp(line.fare)], ['Tujuan', tiles.filter((s,j)=>j!==+i && s.type==='station' && s.line===t.line).map(s=>s.name).join(', ') || '-']]};
    }
    if(t.type==='card') return CARDS.deck(t.deck);
    const special = {
      start:['#4ade80','🕘','Titik awal. Intern atau pengangguran yang lewat sini berhenti dulu untuk memilih tawaran kerja.'],
      fee:['#f87171','🧾','Berhenti di sini, gajimu terpotong. Pekerjaan tertentu dapat potongan lebih murah.'],
      hr:['#60a5fa','🧑‍💼',`Ada ${S.offerCount} lowongan acak. Pindah kerja kena biaya pindah, gratis untuk Intern atau pengangguran.`],
      hospital:['#fb7185','🏥',`Kalau hatimu belum penuh: berobat BPJS (${rp(S.bpjsCost)}, +${S.bpjsHeal} ❤️) atau cuti sakit (lewati 1 giliran, +${S.leaveHeal} ❤️).`],
      rest:['#d98c1f','☕','Ngopi santai: +1 ❤️ kalau hatimu belum penuh.'],
      boss:['#a05cb5','😰','Dipanggil atasan: lewati 1 giliran dan kehilangan 1 ❤️.']
    }[t.type];
    return {color:special[0], icon:special[1], kind:'Kotak papan', name:t.name, text:special[2],
      rows:t.type==='fee' ? [['Potongan', rp(t.amount)]] : []};
  },
  deck(key){
    const d = DECKS[key];
    return {color:{nasib:'#4ade80', tugas:'#e8b84a', penalti:'#f87171', wild:'#e879f9'}[key], icon:d.icon, kind:'Tumpukan kartu', name:d.name,
      text:d.text, note:'Berhenti di kotak ini, kamu mengambil satu kartu secara acak.'};
  },
  job(id){
    const j = jobInfo(id), S = PKW.settings;
    const holders = alive().filter(p=>p.job===id).map(p=>p.name);
    const perks = Object.entries(j.perk).filter(([k])=>PERK[k]).map(([k,v])=>['✨', PERK[k](v)]);
    return {color:'#f6d365', icon:j.icon, kind:'Pekerjaan', name:j.name, text:j.desc,
      rows:[
        ['Gaji per bulan', rp(j.salary)],
        [`THR (bulan ${S.thrMonth})`, rp(j.salary*S.thrMultiplier)],
        [`Bonus (bulan ${S.bonusMonth})`, rp(j.salary*(S.bonusMultiplier+(j.perk.bonusExtra||0)))],
        ...(id==='intern' ? [] : [['Biaya pindah', rp(j.entryCost)], ['Bisa diambil mulai', `bulan ${j.minMonth}`], ['Maksimal', `${j.max} orang`]]),
        ['Dipegang', holders.join(', ') || 'belum ada'],
        ...perks
      ]};
  },
  player(n){
    const p = state.players[n], j = jobInfo(p.job), S = PKW.settings;
    const mine = Object.entries(state.game.owned).filter(([,o])=>o.owner===+n);
    const assets = mine.reduce((s,[id,o])=>{
      const x = PKW.properties.find(q=>q.id===id);
      return s + Math.round((x.price + x.upgrade*o.level)*state.game.inflation);
    }, 0);
    const owing = mine.reduce((s,[,o])=>s + o.debt, 0);
    const due = mine.reduce((s,[,o])=>s + (o.debt ? Math.min(o.monthly,o.debt) : 0), 0);
    return {color:p.look.color, icon:'🧑', kind:'Pemain', name:p.name,
      rows:[
        ['Uang', p.out ? 'Bangkrut' : rp(Math.max(0,p.money))],
        ['Utang', rp(Math.max(0,-p.money))],
        ['Nilai properti', rp(assets)],
        ['Sisa cicilan', rp(owing)],
        ['Total kekayaan', rp(p.out ? 0 : p.money + assets - owing)],
        ['Cicilan per bulan', rp(due)],
        ['Gaji per bulan', rp(j ? j.salary : 0)],
        ['Jumlah properti', mine.length],
        ['Kesehatan', `${p.hearts}/${S.maxHearts} ❤️`]
      ],
      list:['Pekerjaan & properti', [
        ...(j ? [[`${j.icon} ${j.name}`, 'job', p.job]] : [['🛋️ Nganggur', 'rules']]),
        ...mine.map(([id,o])=>[`🏢 ${PKW.properties.find(q=>q.id===id).name} · Lv${o.level} · ${o.debt ? 'sisa '+rp(o.debt) : 'lunas'}`, 'property', id])
      ]],
      note:'Total kekayaan = uang - utang + nilai properti - sisa cicilan. Kalau ❤️ habis, kamu dirawat di RSPI dan lewati 1 giliran.'};
  },
  event(){
    const e = state.game.event;
    return {color:'#f6d365', icon:e.icon, kind:'Acara kantor', name:e.title, text:e.text, note:'Berlaku selama bulan ini.'};
  },
  rules(){
    const S = PKW.settings;
    return {color:'#f6d365', icon:'📅', kind:'Aturan', name:'Gaji & waktu',
      rows:[
        ['Satu bulan', `${S.turnsPerMonth} giliran per pemain`],
        ['Dadu kembar', 'lempar sekali lagi'],
        ['Gajian', 'tiap akhir bulan'],
        ['THR', `bulan ${S.thrMonth}, ${S.thrMultiplier}× gaji`],
        ['Bonus', `bulan ${S.bonusMonth}, ${S.bonusMultiplier}× gaji`],
        ['Cicilan', `dipotong tiap akhir bulan selama ${S.cicilanMonths} bulan`],
        ['Uang kurang', 'jadi hutang, terpotong dari gaji'],
        ['Jual properti', `ke bank ${pct(S.sellBackRate)} dari nilai, saat giliranmu`],
        ['Bunga hutang', `${pct(S.debtInterest)} per bulan`],
        ['Pajak properti', `${pct(S.propertyTax)} dari nilai, tiap akhir tahun`],
        ['Harga & sewa', `naik ${pct(S.inflation)} tiap tahun`]
      ],
      note:'Hutang mengurangi total kekayaan. Selama berhutang tidak bisa belanja.'};
  },
  // daftar isi
  book(){
    const tiles = boardTiles();
    return {color:'#f6d365', icon:'📖', kind:'Buku panduan', name:'Informasi',
      list:['Pilih yang mau dilihat', [
        ['📅 Gaji & waktu', 'rules'],
        ...['intern', ...PKW.jobs.map(j=>j.id)].map(id=>[`${jobInfo(id).icon} ${jobInfo(id).name}`, 'job', id]),
        ...tiles.map((t,i)=>[t,i]).filter(([t])=>t.type==='property').map(([t])=>[`🏢 ${PKW.properties.find(p=>p.id===t.id).name}`, 'property', t.id]),
        // stasiun dan kotak khusus satu per satu, kartu cukup sekali per tumpukan
        ...tiles.map((t,i)=>[t,i]).filter(([t])=>!['property','card'].includes(t.type)).map(([t,i])=>[`📍 ${t.name}`, 'tile', i]),
        ...Object.entries(DECKS).map(([k,d])=>[`${d.icon} Kartu ${d.name}`, 'deck', k])
      ]]};
  }
};

export function openInfo(current, kind, id, sell){
  state = current;
  const c = CARDS[kind](id), box = document.getElementById('info');
  const head = el('header');
  head.append(el('span','ic',c.icon), el('small',null,c.kind), el('h2',null,c.name));
  const body = el('div','body');
  if(c.text) body.append(el('p',null,c.text));
  if(c.rows?.length){
    const dl = el('dl');
    for(const [k,v] of c.rows) dl.append(el('dt',null,k), el('dd',null,v));
    body.append(dl);
  }
  if(c.list){
    const links = el('div','links');
    links.append(...c.list[1].map(([label,to,key])=>{
      const b = el('button','quiet',label); b.type='button';
      b.onclick = () => openInfo(current, to, key, sell);
      return b;
    }));
    body.append(el('h3',null,c.list[0]), links);
  }
  // jual ke bank: hanya saat giliran sendiri (atau mewakili pemain terputus); ketuk dua kali
  const game = current.game, o = kind==='property' && game.owned[id];
  const turn = current.players[game.current];
  if(o && sell && !game.over && !game.pending && o.owner===game.current &&
     (current.you===game.current || (current.you===current.lead && !turn.online))){
    const b = el('button','sell',`🏦 Jual ke bank (${rp(o.sell)})`); b.type='button';
    b.onclick = () => { if(b.dataset.sure) return sell(id); b.dataset.sure = 1; b.textContent = `Yakin jual? Ketuk lagi (${rp(o.sell)})`; };
    body.append(b);
  }
  if(c.note) body.append(el('p','note',c.note));
  const close = el('button',null,'Tutup'); close.type='button'; close.onclick = () => box.close();
  box.style.setProperty('--accent', c.color);
  box.setAttribute('aria-label', c.name);
  box.replaceChildren(head, body, close);
  box.onclick = e => { if(e.target===box) box.close(); };
  if(!box.open) box.showModal();
  box.scrollTop = 0;
}
