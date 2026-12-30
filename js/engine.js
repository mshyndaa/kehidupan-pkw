// Aturan game, tanpa DOM. UI (atau test) hanya memanggil roll(), choose(i), endTurn().
(function(){
const PKW = globalThis.PKW;
const rp = n => (n<0?'-':'') + 'Rp' + (Math.abs(n)/1e6).toLocaleString('id-ID',{maximumFractionDigits:2}) + ' jt';

// opt: size papan, months (0 = terus lanjut), target (kekayaan untuk menang, 0 = tidak dipakai), startMoney, events (peluang acara kantor per bulan)
function createGame(names, rng = Math.random, opt = {}){
  const S = PKW.settings, tiles = PKW.board(opt.size || 'large');
  const target = opt.target || 0;
  const months = target ? 0 : opt.months ?? S.totalMonths, startMoney = opt.startMoney ?? S.startMoney;
  // grup dianggap lengkap berdasarkan properti yang ada di papan ini
  const onBoard = PKW.properties.filter(x=>tiles.some(t=>t.id===x.id));
  const g = {
    month:1, months, target, event:null, turnInMonth:0, current:0, phase:'roll', pending:null, over:false, log:[], dice:null,
    players: names.map(name => ({name, money:startMoney, pos:0, job:'intern', hearts:S.maxHearts, skip:0, out:false})),
    owned:{} // id properti -> {owner, level, debt (sisa cicilan), monthly}
  };
  // dibatasi supaya game "terus lanjut" tidak makin berat
  const log = t => { g.log.unshift(t); if(g.log.length>60) g.log.pop(); };
  const me = () => g.players[g.current];
  const alive = () => g.players.filter(p=>!p.out);
  const prop = id => PKW.properties.find(p=>p.id===id);
  const intern = {id:'intern', name:'Intern', icon:'🎓', salary:S.internSalary, perk:{}};
  const job = p => p.job==='intern' ? intern : PKW.jobs.find(j=>j.id===p.job);
  const jobless = p => !p.job || p.job==='intern';
  const perk = (p,k) => (job(p) && job(p).perk[k]) || 0;
  const freeJobs = () => PKW.jobs.filter(j => g.month>=j.minMonth && alive().filter(p=>p.job===j.id).length<j.max);
  const ask = (title, options, more) => { if(!g.over) g.pending = {title, options, ...more}; };

  const boost = effect => g.event?.effect===effect ? g.event.amount : 1;
  // harga, sewa, dan biaya upgrade naik tiap ganti tahun (gaji tidak)
  const inflation = () => (1+(S.inflation||0)) ** Math.floor((g.month-1)/12);
  const inflate = n => Math.round(n*inflation());
  const value = id => inflate(prop(id).price + prop(id).upgrade*g.owned[id].level);
  const equity = id => Math.max(0, value(id) - g.owned[id].debt);

  // uang boleh minus: minus = hutang, otomatis terpotong saat ada pemasukan.
  // Penerima tetap dibayar penuh.
  function charge(p, amount, to){
    const before = p.money;
    p.money -= amount;
    if(to) to.money += amount;
    if(p.money<0 && amount>0) log(`📒 ${p.name} berhutang ${rp(Math.min(amount, -p.money))}${before<0 ? ` (total ${rp(-p.money)})` : ''}.`);
  }

  function rentOf(id){
    const o = g.owned[id], x = prop(id);
    if(!o) return inflate(x.rent);
    const full = onBoard.filter(q=>q.group===x.group).every(q=>g.owned[q.id] && g.owned[q.id].owner===o.owner);
    let r = x.rent * inflation() * S.rentLevels[o.level];
    if(o.level===0 && full) r *= S.fullGroupMultiplier;
    if(boost('rent')!==1 && x.group.startsWith(g.event.target||'')) r *= boost('rent');
    return Math.round(r * (1 + perk(g.players[o.owner],'rentBonus')));
  }

  function finish(){
    g.over = true; g.phase='over'; g.pending=null;
    log('🏁 Game selesai! Juara: ' + ranking()[0].player.name);
  }
  function worth(p){
    return p.money + Object.entries(g.owned).reduce((s,[id,o]) =>
      g.players[o.owner]===p ? s + equity(id) : s, 0);
  }
  function ranking(){
    return g.players.map(player=>({player, worth: player.out?0:worth(player)})).sort((a,b)=>b.worth-a.worth);
  }

  function payday(){
    for(const p of alive()){
      const j = job(p); if(!j) continue;
      const pay = Math.round(j.salary*boost('salary')), ofYear = (g.month-1)%12+1;
      let total = pay; const parts = ['gaji ' + rp(pay)];
      if(ofYear===S.thrMonth){ const t = j.salary*S.thrMultiplier; total+=t; parts.push('THR '+rp(t)); }
      if(ofYear===S.bonusMonth){ const b = j.salary*(S.bonusMultiplier+perk(p,'bonusExtra')); total+=b; parts.push('Bonus '+rp(b)); }
      p.money += total; log(`💵 ${p.name}: ${parts.join(' + ')}`);
    }
    payInstallments();
    if(g.month%12===0) payTax();
    for(const p of alive()) if(p.money<0){
      const interest = Math.round(-p.money*(S.debtInterest||0));
      p.money -= interest;
      log(`📒 ${p.name} masih punya hutang ${rp(-p.money)}${interest ? ` (termasuk bunga ${rp(interest)})` : ''}.`);
    }
  }
  // pajak properti: sekali setahun, dari nilai properti
  function payTax(){
    for(const p of alive()){
      const tax = Math.round(Object.keys(g.owned).filter(id=>g.players[g.owned[id].owner]===p)
        .reduce((s,id)=>s+value(id), 0) * (S.propertyTax||0));
      if(tax){ log(`🏛️ ${p.name} bayar pajak properti ${rp(tax)}.`); charge(p, tax); }
    }
  }
  const reached = () => target>0 && alive().some(p=>worth(p)>=target);
  function payInstallments(){
    for(const [id,o] of Object.entries(g.owned)){
      if(!o.debt) continue;
      const p = g.players[o.owner], due = Math.min(o.monthly, o.debt);
      if(p.out) continue;
      charge(p, due); o.debt -= due;
      log(`🧾 ${p.name} bayar cicilan ${prop(id).name} ${rp(due)}${o.debt ? '' : ' (lunas!)'}.`);
    }
  }

  function bill(p, amount){
    if(amount>0){ p.money+=amount; log(`${p.name} dapat ${rp(amount)}.`); }
    else if(amount<0){ log(`${p.name} bayar ${rp(-amount)}.`); charge(p,-amount); }
  }
  const countOwned = p => Object.values(g.owned).filter(o=>g.players[o.owner]===p).length;

  // awal bulan: mungkin ada acara kantor yang berlaku sebulan
  function monthEvent(){
    g.event = null;
    if(!opt.events || rng()>=opt.events || !PKW.events?.length) return;
    const e = g.event = PKW.events[Math.floor(rng()*PKW.events.length)];
    log(`${e.icon} Acara bulan ini: ${e.title}. ${e.text}`);
    for(const p of alive()){
      if(g.over) return;
      if(e.effect==='money') bill(p, e.amount);
      if(e.effect==='perProperty') bill(p, e.amount*countOwned(p));
      if(e.effect==='heart') e.amount<0 ? hurt(p,-e.amount) : heal(p,e.amount);
    }
  }

  // tawaran kerja: beberapa lowongan acak. Gratis untuk intern/nganggur.
  function offer(p, title, after=()=>{}){
    const free = jobless(p);
    const pool = freeJobs().filter(j=>j.id!==p.job && (free || p.money>=j.entryCost));
    const list = [];
    while(pool.length && list.length<S.offerCount) list.push(pool.splice(Math.floor(rng()*pool.length),1)[0]);
    if(!list.length){ log(`${p.name}: belum ada lowongan.`); return after(); }
    ask(title, [
      ...list.map(j=>({label:`${j.icon} ${j.name} — ${rp(j.salary)}/bln${free?'':` (biaya ${rp(j.entryCost)})`}`, hint:j.desc,
        run(){ if(!free) p.money-=j.entryCost; p.job=j.id; log(`${p.name} sekarang bekerja sebagai ${j.name}.`); after(); }})),
      {label: p.job==='intern' ? '🎓 Tetap jadi Intern' : p.job ? '🙅 Tetap di pekerjaan sekarang' : '🛋️ Nganggur dulu', run(){ after(); }}
    ], {type:'offer'});
  }

  // maju; yang belum punya pekerjaan tetap berhenti dulu di Absen Masuk saat melewatinya
  function advance(steps){
    const p = me(), target = p.pos+steps, len = tiles.length;
    if(target>=len && jobless(p)){
      p.pos = 0;
      return offer(p, `${p.name}, ada tawaran kerja!`, ()=>{ if(target>len){ p.pos = target-len; land(); } });
    }
    p.pos = target%len; land();
  }

  function heal(p, n){ p.hearts = Math.min(S.maxHearts, p.hearts+n); }
  function hurt(p, n){
    p.hearts -= n;
    if(p.hearts>0) return log(`💔 ${p.name} kehilangan ${n} hati.`);
    p.hearts = 1; p.skip = 1;
    const at = tiles.findIndex(t=>t.type==='hospital'); if(at>=0) p.pos = at;
    log(`🚑 ${p.name} tumbang! Dirawat di RSPI (${rp(S.bpjsCost)}) dan lewati 1 giliran.`);
    charge(p, S.bpjsCost);
  }

  function landHospital(p, t){
    if(p.hearts>=S.maxHearts) return log(`${p.name} sehat walafiat, cuma lewat ${t.name}.`);
    ask(`🏥 ${t.name}: hatimu ${p.hearts}/${S.maxHearts}. Mau bagaimana?`, [
      ...(p.money>=S.bpjsCost ? [{label:`💳 Berobat pakai BPJS (${rp(S.bpjsCost)}) +${S.bpjsHeal} ❤️`,
        run(){ p.money-=S.bpjsCost; heal(p,S.bpjsHeal); log(`${p.name} berobat pakai BPJS.`); }}] : []),
      {label:`📝 Ajukan Cuti Sakit: lewati 1 giliran, +${S.leaveHeal} ❤️`, run(){ p.skip=1; heal(p,S.leaveHeal); log(`${p.name} mengajukan cuti sakit.`); }},
      {label:'Masih kuat, lanjut kerja', run(){}}
    ]);
  }

  function land(){
    const p = me(), t = tiles[p.pos];
    if(t.type==='property') return landProperty(p, t.id);
    if(t.type==='station') return landStation(p, t);
    if(t.type==='card') return drawCard(p, t.deck);
    if(t.type==='fee'){
      const a = Math.round(t.amount*(1-perk(p,'penaltyDiscount')));
      log(`${p.name} kena ${t.name} ${rp(a)}.`); return charge(p,a);
    }
    if(t.type==='boss'){ p.skip=1; log(`${p.name} dipanggil atasan, lewati 1 giliran.`); return hurt(p,1); }
    if(t.type==='hospital') return landHospital(p, t);
    if(t.type==='rest' && p.hearts<S.maxHearts){ heal(p,1); return log(`☕ ${p.name} ngopi santai, +1 ❤️.`); }
    if(t.type==='hr') return offer(p, `${t.name}: ada lowongan untukmu`);
    log(`${p.name} di ${t.name}.`);
  }

  function landProperty(p, id){
    const x = prop(id), o = g.owned[id];
    if(!o) return offerNew(p, id);
    if(o.owner===g.current) return landOwn(p, id);
    const owner = g.players[o.owner];
    if(owner.out){ delete g.owned[id]; return offerNew(p,id); }
    const rent = Math.round(rentOf(id)*(1-perk(p,'rentDiscount')));
    log(`${p.name} bayar sewa ${x.name} ${rp(rent)} ke ${owner.name}.`);
    charge(p, rent, owner);
    if(!p.out) offerTransfer(p, id);
  }

  // properti kosong: beli lunas atau cicil, kadang sedang diskon
  function offerNew(p, id){
    const x = prop(id), sale = rng()<S.saleChance;
    const price = Math.round(x.price*inflation()*boost('price')*(1-perk(p,'buyDiscount'))*(sale ? 1-S.saleDiscount : 1));
    const dp = Math.round(price*S.dpRate);
    const debt = Math.round((price-dp)*(1+S.cicilanInterest)), monthly = Math.ceil(debt/S.cicilanMonths);
    const buy = (pay, owe, how) => () => {
      p.money -= pay; g.owned[id] = {owner:g.current, level:0, debt:owe, monthly:owe ? monthly : 0};
      log(`${p.name} membeli ${x.name} ${how}.`);
    };
    const options = [];
    if(p.money>=price) options.push({label:`💰 Beli lunas ${rp(price)}`, run:buy(price,0,'lunas')});
    if(p.money>=dp && debt>0) options.push({label:`🧾 Cicil: DP ${rp(dp)}`, hint:`lalu ${rp(monthly)}/bln × ${S.cicilanMonths}`, run:buy(dp,debt,'secara cicilan')});
    if(!options.length) return log(`${p.name} belum cukup uang untuk ${x.name}.`);
    ask(`${sale ? `🔥 SALE ${Math.round(S.saleDiscount*100)}%! ` : ''}${x.name} dijual ${rp(price)}`, [...options, {label:'Lewati', run(){}}]);
  }

  function landOwn(p, id){
    const x = prop(id), o = g.owned[id], options = [];
    if(o.debt){
      if(p.money>=o.debt) options.push({label:`✅ Lunasi cicilan ${rp(o.debt)}`, run(){ p.money-=o.debt; o.debt=0; o.monthly=0; log(`${p.name} melunasi ${x.name}.`); }});
    } else {
      const cost = Math.round(x.upgrade*inflation()*(1-perk(p,'upgradeDiscount')));
      if(o.level<S.rentLevels.length-1 && p.money>=cost) options.push({label:`⬆️ Upgrade ke level ${o.level+1} (${rp(cost)})`, run(){ p.money-=cost; o.level++; log(`${x.name} naik ke level ${o.level}.`); }});
    }
    if(!options.length) return log(`${p.name} mampir di ${x.name} miliknya.`);
    ask(`${x.name} milikmu`, [...options, {label:'Lewati', run(){}}]);
  }

  // properti orang lain: ajukan (perlu izin pemilik) atau beli langsung. Uang masuk ke pemilik.
  function offerTransfer(p, id){
    const x = prop(id), o = g.owned[id], owner = g.players[o.owner];
    const full = value(id), paid = equity(id), direct = Math.round(full*S.buyoutMultiplier);
    const transfer = (price, keepDebt) => {
      p.money -= price;
      owner.money += Math.max(0, price - (keepDebt ? 0 : o.debt));
      if(!keepDebt){ o.debt=0; o.monthly=0; }
      o.owner = g.players.indexOf(p);
      log(`🔁 ${x.name} pindah dari ${owner.name} ke ${p.name} (${rp(price)}).`);
    };
    // pilihan ke-2 (index 1) = tolak, juga dipakai pengaju untuk membatalkan
    const request = (title, price, keepDebt) => () => ask(title, [
      {label:'✅ Setujui', run(){ transfer(price, keepDebt); }},
      {label:'❌ Tolak', run(){ log(`Pengajuan ${p.name} untuk ${x.name} tidak jadi.`); }}
    ], {type:'approval', by:o.owner});
    const options = [];
    if(o.debt && p.money>=paid) options.push({label:`🤝 Ajukan ambil alih cicilan ${rp(paid)}`, hint:`lanjut ${rp(o.monthly)}/bln, sisa ${rp(o.debt)}. Perlu izin ${owner.name}`,
      run:request(`${p.name} mau ambil alih cicilan ${x.name}: ${rp(paid)} untuk ${owner.name}`, paid, true)});
    if(p.money>=full) options.push({label:`🙏 Ajukan beli ${rp(full)}`, hint:`perlu izin ${owner.name}`,
      run:request(`${p.name} mau membeli ${x.name} seharga ${rp(full)}`, full, false)});
    if(p.money>=direct) options.push({label:`⚡ Beli langsung ${rp(direct)}`, hint:'tanpa izin pemilik', run(){ transfer(direct, false); }});
    if(options.length) ask(`${x.name} milik ${owner.name}. Mau diambil?`, [...options, {label:'Lewati', run(){}}]);
  }

  function landStation(p, t){
    const line = PKW.transit[t.line];
    const fare = Math.round(line.fare*boost('fare')*(1-perk(p,'transitDiscount')));
    const stops = tiles.map((s,i)=>({s,i})).filter(({s,i})=>s.type==='station' && s.line===t.line && i!==p.pos);
    if(!stops.length || p.money<fare) return log(`${p.name} di ${t.name}.`);
    ask(`${line.icon} ${t.name}: naik ${line.name}? Tiket ${rp(fare)}`, [
      ...stops.map(({s,i})=>({label:'Ke '+s.name, run(){
        p.money-=fare; p.pos=i; log(`${p.name} naik ${line.name} ke ${s.name}.`);
        for(const q of alive()) if(q!==p && perk(q,'stationIncome')){ q.money+=perk(q,'stationIncome'); log(`🅿️ ${q.name} dapat ${rp(perk(q,'stationIncome'))}.`); }
      }})),
      {label:'Tidak naik', run(){}}
    ]);
  }

  function drawCard(p, deck){
    const list = PKW.cards.filter(c=>c.deck===deck);
    const c = list[Math.floor(rng()*list.length)];
    log(`🃏 ${p.name}: ${c.title}. ${c.text}`);
    ask(`${c.title}: ${c.text}`, [{label:'OK', run(){ applyCard(p,c); }}], {type:'card', deck});
  }

  function applyCard(p, c){
    if(c.tag) for(const q of alive()){
      const j = job(q);
      if(j && j.perk.cardTag===c.tag){ q.money+=j.perk.cardReward; log(`${j.icon} ${q.name} dapat ${rp(j.perk.cardReward)}.`); }
    }
    if(c.effect==='money'){
      if(c.amount>=0){ p.money+=c.amount; log(`${p.name} dapat ${rp(c.amount)}.`); }
      else { const a = Math.round(-c.amount*(c.deck==='penalti' ? 1-perk(p,'penaltyDiscount') : 1)); log(`${p.name} bayar ${rp(a)}.`); charge(p,a); }
    }
    if(c.effect==='collectEach') for(const q of alive()) if(q!==p) charge(q,c.amount,p);
    if(c.effect==='payEach') for(const q of alive()) if(q!==p && !p.out) charge(p,c.amount,q);
    if(c.effect==='perProperty'){
      const n = countOwned(p);
      if(n) bill(p, c.amount*n); else log(`${p.name} belum punya properti, aman.`);
    }
    if(c.effect==='skip') p.skip=1;
    if(c.effect==='heart'){ if(c.amount<0) hurt(p,-c.amount); else { heal(p,c.amount); log(`❤️ ${p.name} pulih ${c.amount} hati.`); } }
    if(c.effect==='offer') offer(p, `${p.name}, ada tawaran kerja!`);
    if(c.effect==='resign' || c.effect==='sabbatical'){
      p.job = null; log(`📤 ${p.name} tidak lagi bekerja.`);
      if(c.effect==='sabbatical'){ p.skip=1; heal(p,S.maxHearts); }
      if(c.amount>0){ p.money+=c.amount; log(`${p.name} dapat ${rp(c.amount)}.`); }
      else if(c.amount<0){ log(`${p.name} bayar ${rp(-c.amount)}.`); charge(p,-c.amount); }
    }
    if(c.effect==='move') advance(c.amount);
    if(c.effect==='goto'){
      for(let k=1;k<tiles.length;k++)
        if(tiles[(p.pos+k)%tiles.length].type===c.amount){ advance(k); break; }
    }
  }

  g.roll = function(){
    if(g.phase!=='roll' || g.over) return;
    const p = me(), a = 1+Math.floor(rng()*6), b = 1+Math.floor(rng()*6);
    g.dice=[a,b]; g.phase='act';
    log(`🎲 ${p.name} melempar ${a}+${b}.`);
    advance(a+b);
  };
  g.choose = function(i){
    if(!g.pending) return;
    const o = g.pending.options[i]; g.pending=null; o.run();
  };
  // dadu kembar: boleh lempar lagi, kecuali giliran itu berakhir dengan hukuman lewati giliran
  g.canAgain = () => !!g.dice && g.dice[0]===g.dice[1] && !me().skip && !me().out;
  g.endTurn = function(){
    if(g.phase!=='act' || g.pending || g.over) return;
    if(reached()) return finish();
    if(g.canAgain()){ log(`🎲 Dadu kembar! ${me().name} lempar lagi.`); g.phase='roll'; g.dice=null; return; }
    for(;;){
      g.current++;
      if(g.current>=g.players.length){
        g.current=0; g.turnInMonth++;
        if(g.turnInMonth>=S.turnsPerMonth){
          payday(); g.turnInMonth=0;
          if(months && g.month>=months) return finish();
          g.month++; log(`📅 Masuk bulan ${g.month}.`);
          monthEvent();
          if(g.over) return;
          if(reached()) return finish();
        }
      }
      const p = me();
      if(p.out) continue;
      if(p.skip){ p.skip--; log(`${p.name} melewati giliran.`); continue; }
      break;
    }
    g.phase='roll'; g.dice=null;
  };

  // jual ke bank: hanya milik pemain yang sedang giliran, saat tidak ada keputusan tertunda
  g.sellPrice = id => Math.round(equity(id)*(S.sellBackRate||0));
  g.canSell = id => !g.over && !g.pending && Object.hasOwn(g.owned,id) && g.owned[id].owner===g.current;
  g.sell = function(id){
    if(!g.canSell(id)) return;
    const p = me(), price = g.sellPrice(id);
    delete g.owned[id]; p.money += price;
    log(`🏦 ${p.name} menjual ${prop(id).name} ke bank (${rp(price)}).`);
  };

  // dipakai host untuk menutup game yang tidak berbatas waktu
  g.finish = function(){ if(!g.over) finish(); };

  g.rp = rp; g.job = job; g.ranking = ranking; g.rentOf = rentOf; g.inflation = inflation;
  log('🎓 Semua mulai sebagai Intern. Lewati Absen Masuk untuk dapat tawaran kerja.');
  return g;
}
PKW.createGame = createGame; PKW.rp = rp;
})();
