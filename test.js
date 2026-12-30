// node test.js — cek master data dan mainkan banyak game acak.
globalThis.window = globalThis;
for(const f of ['settings','jobs','properties','transit','tiles','cards','events','fun']) require(`./data/${f}.js`);
require('./js/engine.js');
const assert = require('assert');
assert.strictEqual(PKW.tiles.length, 40);
const used = PKW.tiles.filter(t=>t.type==='property').map(t=>t.id);
assert.deepStrictEqual([...used].sort(), PKW.properties.map(p=>p.id).sort());
assert.strictEqual(PKW.jobs.length, 17);
const med = PKW.board('medium');
assert.strictEqual(med.length, 32);
assert.deepStrictEqual([0,8,16,24].map(i=>med[i].type), ['start','hr','rest','boss']);
{
  const g = PKW.createGame(['A','B'], ()=>0), [a,b] = g.players, id = PKW.properties[0].id;
  a.money = 0; b.money = 0; b.job = null;
  g.owned[id] = {owner:1, level:0, debt:2000000, monthly:2000000};
  for(let i=0;i<4;i++){ g.phase='act'; g.pending=null; g.endTurn(); }
  assert.strictEqual(a.money, PKW.settings.internSalary, 'gaji intern');
  assert.strictEqual(b.money, -2000000*(1+PKW.settings.debtInterest), 'cicilan penganggur jadi hutang berbunga');
  assert(g.owned[id], 'properti tidak disita');
}
{ // dadu kembar: giliran tetap; kalau kena hukuman lewati giliran, tidak
  const g = PKW.createGame(['A','B'], ()=>0);
  const end = () => { g.phase='act'; g.pending=null; g.endTurn(); };
  g.dice=[3,3]; end();
  assert.deepStrictEqual([g.current, g.phase, g.dice], [0,'roll',null], 'kembar lempar lagi');
  g.dice=[3,3]; g.players[0].skip=1; end();
  assert.strictEqual(g.current, 1, 'kembar tapi dihukum');
  g.dice=[2,5]; end();
  assert.strictEqual(g.current, 1, 'pemain yang dihukum dilewati');
}
{
  const g = PKW.createGame(['A','B'], ()=>0, {target:100e6}), [a] = g.players, id = PKW.properties[0].id, x = PKW.properties[0];
  const next = () => { g.phase='act'; g.pending=null; g.endTurn(); };
  g.month = 12; g.turnInMonth = 1; g.current = 1; a.job = null; a.money = 0;
  g.owned[id] = {owner:0, level:0, debt:0, monthly:0};
  next();
  const tax = x.price*PKW.settings.propertyTax;
  assert.strictEqual(a.money, -Math.round(tax*(1+PKW.settings.debtInterest)), 'pajak dan bunga');
  assert.strictEqual(g.rentOf(id), Math.round(x.rent*(1+PKW.settings.inflation)), 'inflasi sewa');
  a.money = 100e6; next();
  assert(g.over && g.ranking()[0].player===a, 'target tercapai');
}
{
  const g = PKW.createGame(['A','B'], ()=>0), [a] = g.players, id = PKW.properties[0].id, x = PKW.properties[0];
  g.owned[id] = {owner:1, level:0, debt:0, monthly:0};
  g.sell(id); assert(g.owned[id], 'tidak bisa jual milik orang');
  g.owned[id].owner = 0; a.money = -1000000; g.sell(id);
  assert(!g.owned[id]); assert.strictEqual(a.money, -1000000+x.price*PKW.settings.sellBackRate, 'hasil jual');
}
{ // lelang: yang melewatkan tidak ikut, penawar tertinggi membayar dan memiliki
  const g = PKW.createGame(['A','B','C'], ()=>0.5, {fun:true}), [a,b,c] = g.players;
  const total = PKW.board('large').findIndex(t=>t.type==='property' && t.id==='jogja');
  a.pos = total-8; g.roll(); // 4+4 dengan rng 0,5
  g.choose(g.pending.options.length-1);
  assert.deepStrictEqual([g.pending.type, g.pending.by], ['auction',1], 'lelang mulai dari pemain berikutnya');
  const start = b.money; g.choose(0);
  assert.strictEqual(g.pending.by, 2); g.choose(g.pending.options.length-1);
  assert.strictEqual(g.owned.jogja.owner, 1, 'pemenang lelang');
  assert.strictEqual(start-b.money, Math.round(PKW.properties.find(p=>p.id==='jogja').price*PKW.fun.auctionStart), 'harga lelang');
  assert(!g.pending && c.money===a.money);
}
{ // sabotase, tameng, tebak dadu, misi
  const g = PKW.createGame(['A','B'], ()=>0, {fun:true}), [a,b] = g.players;
  a.items = ['lempar','reply']; b.items = [];
  g.use('lempar',0); assert.strictEqual(a.items.length, 2, 'tidak bisa ke diri sendiri');
  g.use('lempar',1); assert(b.skip===1 && a.items.length===1);
  g.use('reply',1); assert.strictEqual(b.hearts, PKW.settings.maxHearts, 'sekali per giliran');
  g.used = false; b.items = ['tameng']; g.use('reply',1);
  assert(b.hearts===PKW.settings.maxHearts && !b.items.length, 'ditangkis');
  const before = b.money; g.bet(0,'low'); g.bet(1,'low'); g.roll();
  assert.strictEqual(b.money-before, PKW.fun.betWin, 'tebakan 1+1 kecil');
  a.mission = 'tabung'; a.missionDone = false; a.money = 50e6; g.pending = null; g.endTurn();
  assert(a.missionDone && a.money===50e6+PKW.fun.missionReward, 'misi');
}
{ // kambing hitam memindahkan denda
  const g = PKW.createGame(['A','B'], ()=>0, {fun:true}), [a,b] = g.players;
  const fee = PKW.board('large').findIndex(t=>t.type==='fee'), am = a.money, bm = b.money;
  a.scapegoat = 1; a.pos = fee-2; g.roll();
  assert(a.money===am && b.money===bm-PKW.board('large')[fee].amount && a.scapegoat===null, 'kambing hitam');
}
let months=0, indebted=0, auctions=0, sabotages=0, missions=0;
const N=2000;
for(let n=0;n<N;n++){
  const limit = [6,12,24,0][n%4];
  const g = PKW.createGame(['A','B','C','D','E','F','G','H'].slice(0,2+n%7), Math.random, {size:n%2 ? 'medium' : 'large', months:limit, target:limit ? 0 : [0,100e6,500e6][n%3], events:[0,0.5,1][n%3], fun:n%5>0});
  let steps=0;
  while(!g.over){
    assert(++steps<5000,'game macet');
    if(!limit && g.month>36){ g.finish(); break; }
    const mine = Object.keys(g.owned).filter(id=>g.canSell(id));
    const target = Math.floor(Math.random()*g.players.length), key = g.players[g.current].items[0];
    if(Math.random()<0.2) g.bet(target, Math.random()<0.5 ? 'low' : 'high');
    if(g.pending?.type==='auction') auctions++;
    if(g.canUse(key, target) && Math.random()<0.5){ g.use(key, target); sabotages++; }
    else if(mine.length && Math.random()<0.02) g.sell(mine[0]);
    else if(g.pending) g.choose(Math.floor(Math.random()*g.pending.options.length));
    else if(g.phase==='roll') g.roll();
    else g.endTurn();
    for(const p of g.players) assert(Number.isFinite(p.money), 'uang tidak valid '+p.money);
    for(const o of Object.values(g.owned)) assert(o.debt>=0 && Number.isFinite(o.monthly), 'cicilan tidak valid');
    for(const p of g.players) assert(p.items.length<=PKW.fun.maxItems, 'kartu kebanyakan');
    for(const p of g.players) assert(p.hearts>=1 && p.hearts<=PKW.settings.maxHearts, 'hati tidak valid '+p.hearts);
  }
  if(limit) assert(g.month<=limit, 'melebihi lama game');
  assert(Array.isArray(g.awards()));
  missions+=g.players.filter(p=>p.missionDone).length;
  months+=g.month; indebted+=g.players.filter(p=>p.money<0).length;
}
console.log(`OK: ${N} game, rata-rata ${(months/N).toFixed(1)} bulan, ${(indebted/N).toFixed(2)} pemain berhutang di akhir per game`);
assert(auctions && sabotages && missions, 'fitur seru tidak pernah jalan');
console.log(`Mode Seru: ${auctions} tawaran lelang, ${sabotages} sabotase, ${missions} misi tuntas`);
