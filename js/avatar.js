// Menggambar karakter sebagai SVG dari pilihan di PKW.looks.
(function(){
const INK = '#2a1c16';
const p = (d, fill, more='') => `<path d="${d}" fill="${fill}" ${more}/>`;
const c = (x, y, r, fill, more='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const e = (x, y, rx, ry, fill, more='') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const line = (d, color=INK, w=2.2) => p(d, 'none', `stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);

const BODY = 'M18 100C19 79 32 70 50 70S81 79 82 100Z';
const OUTFIT = {
  kemeja: () => p(BODY,'#f4f4ef') + p('M39 71L50 82 45 86 35 74ZM61 71L50 82 55 86 65 74Z','#dcdcd2') + p('M47 81H53L56 100H44Z','#b91c1c'),
  jas: () => p(BODY,'#23252b') + p('M39 71L50 90 61 71Z','#f4f4ef') + p('M47 76H53L54 92 50 96 46 92Z','#d4a017') + line('M39 71L47 96M61 71L53 96','#454954',1.5),
  kaos: () => p(BODY,'#e8590c') + line('M39 72Q50 82 61 72','#a63d05',3),
  batik: () => p(BODY,'#6b3410') + [[30,86],[42,94],[58,94],[70,86],[36,77],[64,77],[50,86]].map(([x,y])=>p(`M${x} ${y-4}L${x+3} ${y}L${x} ${y+4}L${x-3} ${y}Z`,'#f0b429')).join('') + line('M39 72L50 80 61 72','#f0b429',2),
  rompi: () => p(BODY,'#334155') + p('M26 80Q31 74 39 71L45 100H23ZM74 80Q69 74 61 71L55 100H77Z','#f97316') + line('M25 90H43M57 90H75','#fef9c3',3),
  hoodie: () => p(BODY,'#3f6212') + p('M33 74Q50 90 67 74 62 68 50 70 38 68 33 74Z','#65a30d') + line('M45 82V94M55 82V94','#ecfccb',1.6),
  dokter: () => p(BODY,'#fafafa') + p('M40 71L50 88 60 71Z','#5eead4') + line('M40 71L50 88 60 71','#cbd5e1',1.8) + line('M37 75Q34 92 44 90','#334155',2) + c(45,90,3,'#94a3b8') + p('M63 85H71V88H63ZM65.5 82.5H68.5V90.5H65.5Z','#dc2626'),
  koki: () => p(BODY,'#fafafa') + p('M39 71L50 80 61 71 57 69H43Z','#dc2626') + [[44,85],[56,85],[44,94],[56,94]].map(([x,y])=>c(x,y,1.8,'#475569')).join(''),
  overall: () => p(BODY,'#fde047') + p('M36 84H64V100H36Z','#1d4ed8') + line('M37 86L33 74M63 86L67 74','#1d4ed8',5) + c(39,87,2,'#fbbf24') + c(61,87,2,'#fbbf24') + line('M44 92H56V100','#93c5fd',1.2),
  kebaya: () => p(BODY,'#be185d') + p('M39 71L50 92 61 71Z','#fbcfe8') + line('M39 71L50 92 61 71','#fde68a',2) + [[30,88],[70,88],[34,80],[66,80]].map(([x,y])=>c(x,y,2,'#fde68a')).join('') + c(50,92,3,'#fbbf24'),
  pramuka: () => p(BODY,'#a16207') + p('M37 72L50 86 63 72 58 71 50 79 42 71Z','#dc2626') + p('M46 82L50 86 54 82 52 96H48Z','#fafafa') + line('M28 88H39M61 88H72','#713f12',1.6),
  pilot: () => p(BODY,'#1e3a8a') + p('M39 71L50 84 61 71Z','#f8fafc') + p('M48 76H52L53 92 50 95 47 92Z','#111827') + line('M25 82L35 78M26 86L36 82M75 82L65 78M74 86L64 82','#fbbf24',2),
  jaket: () => p(BODY,'#7c2d12') + p('M40 71L44 100H56L60 71Z','#f1f5f9') + p('M39 70L44 86 33 78ZM61 70L56 86 67 78Z','#451a03') + line('M50 76V100','#94a3b8',1.4),
  belang: () => p(BODY,'#f8fafc') + line('M27 80H73M22 88H78M19 96H81','#1d4ed8',3.5) + line('M39 72Q50 82 61 72','#1e3a8a',2.5)
};

const EYES = {
  bulat: c(41,46,3.2,INK)+c(59,46,3.2,INK)+c(42,45,1,'#fff')+c(60,45,1,'#fff'),
  senang: line('M37 47Q41 42 45 47M55 47Q59 42 63 47'),
  kedip: c(41,46,3.2,INK)+c(42,45,1,'#fff')+line('M55 46Q59 50 63 46'),
  ngantuk: line('M37 46H45M55 46H63')+c(41,48,1.8,INK)+c(59,48,1.8,INK),
  berbinar: [41,59].map(x=>c(x,46,4.5,INK)+c(x+1.6,44.2,1.8,'#fff')+c(x-1.6,48,1,'#fff')).join(''),
  bintang: [41,59].map(x=>p(`M${x} 40L${x+1.8} 44 ${x+6} 44.5 ${x+2.8} 47.4 ${x+3.8} 52 ${x} 49.6 ${x-3.8} 52 ${x-2.8} 47.4 ${x-6} 44.5 ${x-1.8} 44Z`,'#f59e0b','stroke="#92400e" stroke-width=".8"')).join(''),
  cinta: [41,59].map(x=>p(`M${x} 51C${x-9} 45 ${x-4} 38 ${x} 43C${x+4} 38 ${x+9} 45 ${x} 51Z`,'#e11d48')).join(''),
  melotot: [41,59].map(x=>c(x,46,6,'#fff',`stroke="${INK}" stroke-width="1.4"`)+c(x,46,2.2,INK)).join(''),
  serius: line('M36 40L46 43M64 40L54 43')+c(41,47,2.8,INK)+c(59,47,2.8,INK)
};
const MOUTH = {
  senyum: line('M43 57Q50 63 57 57'),
  lebar: p('M41 55Q50 69 59 55Z','#7f1d1d') + p('M43 56H57L55 58H45Z','#fff'),
  datar: line('M44 59H56'),
  kaget: e(50,59,3.5,4.5,'#7f1d1d'),
  cengir: p('M41 56H59Q57 64 50 64T41 56Z','#fff',`stroke="${INK}" stroke-width="1.6"`) + line('M43 60H57',INK,.8),
  lidah: p('M46 59Q46 68 50 68T54 59Z','#fb7185') + line('M43 57Q50 63 57 57'),
  manyun: line('M47 56Q53 57.5 48 59.5Q53 61 47 63'),
  kelinci: line('M43 56Q46.5 60 50 56Q53.5 60 57 56') + p('M46.5 58H53.5V63H46.5Z','#fff',`stroke="${INK}" stroke-width=".8"`) + line('M50 58V63',INK,.8),
  sedih: line('M43 61Q50 55 57 61')
};

// hiasan wajah (hanya orang), digambar di bawah mulut
const FACIAL = {
  '': () => '',
  kumis: h => p('M50 53Q45 51 41 57Q46 57.5 50 55.5Q54 57.5 59 57Q55 51 50 53Z',h),
  jenggot: h => p('M40 61Q42 74 50 74T60 61Q55 68 50 66Q45 68 40 61Z',h),
  brewok: h => p('M29 50Q30 72 50 73Q70 72 71 50L66 56Q60 52 50 53Q40 52 34 56Z',h,'opacity=".92"') + e(50,59,9,5.5,'#00000022'),
  bintik: () => [[35,53],[39,55],[36,57],[65,53],[61,55],[64,57]].map(([x,y])=>c(x,y,.9,'#92400e99')).join(''),
  plester: () => '<g transform="rotate(-35 63 56)"><rect x="56" y="53.5" width="14" height="5" rx="2.5" fill="#fcd9a8" stroke="#b45309" stroke-width=".6"/><rect x="60.5" y="53.5" width="5" height="5" fill="#f3c188"/></g>'
};

// rambut: [di belakang kepala, di depan kepala]
const CAP = 'M28 46C25 27 37 19 50 19S75 27 72 46C69 38 66 33 62 31C54 37 40 37 34 34C31 37 29 41 28 46Z';
const HAIR = {
  pendek: h => ['', p(CAP,h)],
  belah: h => ['', p('M28 48C23 26 40 16 53 19S76 28 72 48C68 36 63 30 56 27C52 36 40 40 30 40Z',h)],
  panjang: h => [p('M25 45C23 14 77 14 75 45L79 76Q66 82 62 70H38Q34 82 21 76Z',h), p(CAP,h)],
  cepol: h => [c(50,17,10,h), p(CAP,h)],
  keriting: h => ['', [[30,38],[32,28],[40,22],[50,19],[60,22],[68,28],[70,38],[40,30],[50,28],[60,30]].map(([x,y])=>c(x,y,8,h)).join('')],
  botak: () => ['', e(42,29,6,2.5,'#ffffff55','transform="rotate(-25 42 29)"')],
  hijab: h => [p('M24 46C22 10 78 10 76 46L82 84Q50 96 18 84Z',h),
    p('M50 17C30 17 25 33 27 50C29 68 40 76 50 77C60 76 71 68 73 50C75 33 70 17 50 17ZM50 27C63 27 68 37 68 48C68 61 58 69 50 69S32 61 32 48C32 37 37 27 50 27Z',h,'fill-rule="evenodd"')],
  bob: h => [p('M25 48C21 12 79 12 75 48L77 64Q68 70 62 62H38Q32 70 23 64Z',h), p('M28 44C27 24 39 19 50 19S73 24 72 44Q62 33 50 35T28 44Z',h)],
  kuncir: h => [p('M66 30Q92 30 86 58Q84 72 74 76Q82 56 68 46Z',h), p(CAP,h) + c(71,31,3.5,'#f43f5e')],
  kembar: h => [e(22,55,8,17,h,'transform="rotate(14 22 55)"') + e(78,55,8,17,h,'transform="rotate(-14 78 55)"'), p(CAP,h) + c(27,40,3,'#f43f5e') + c(73,40,3,'#f43f5e')],
  spike: h => ['', p('M28 46L23 30 33 32 32 17 43 25 50 10 58 24 70 16 68 31 78 30 72 46C69 37 65 33 60 32L54 37 48 32 41 37 34 33C31 36 29 41 28 46Z',h)],
  mohawk: h => ['', p('M42 32C38 20 44 8 56 6C54 12 62 14 60 20C62 24 61 29 58 32Q50 29 42 32Z',h) + p('M29 42Q31 28 45 26V30Q34 32 29 42ZM71 42Q69 28 55 26V30Q66 32 71 42Z',h,'opacity=".35"')],
  afro: h => [[[30,30],[42,20],[58,20],[70,30],[74,44],[26,44],[50,26],[28,56],[72,56]].map(([x,y])=>c(x,y,13,h)).join(''), [[34,31],[42,27],[50,26],[58,27],[66,31]].map(([x,y])=>c(x,y,6,h)).join('')]
};

const ITEM = {
  '': '',
  topi: p('M29 34C29 14 71 14 71 34Z','#2563eb') + p('M50 30Q76 28 86 37Q68 40 50 35Z','#1d4ed8') + c(50,18,2.5,'#1d4ed8'),
  mahkota: p('M32 29L29 9 41 18 50 5 59 18 71 9 68 29Z','#fbbf24','stroke="#a16207" stroke-width="1.5"') + c(50,22,3,'#e11d48'),
  toga: p('M34 22H66V31Q50 26 34 31Z','#111827') + p('M50 7L83 19 50 30 17 19Z','#1f2937') + line('M50 19L75 23V38','#fbbf24',2) + c(75,39,3,'#fbbf24'),
  headset: line('M26 48C23 8 77 8 74 48','#111827',5) + e(27,49,6,10,'#374151') + e(73,49,6,10,'#374151'),
  pita: p('M63 24L50 16V32ZM63 24L76 16V32Z','#ec4899') + c(63,24,4,'#be185d'),
  helm: p('M26 36C26 10 74 10 74 36Z','#facc15') + p('M22 35H78V41H22Z','#eab308') + p('M46 15H54V35H46Z','#fde047'),
  peci: p('M31 34L33 15Q50 10 67 15L69 34Q50 28 31 34Z','#111827') + line('M35 17Q50 13 65 17','#ffffff33',1.5),
  blangkon: p('M28 35C25 12 75 12 72 35Q50 24 28 35Z','#5b2c0c') + line('M32 26Q50 17 68 26M40 19L50 27 60 19','#d9a441',1.6) + c(73,32,5,'#5b2c0c'),
  caping: p('M50 6L90 36Q50 27 10 36Z','#d9a75b','stroke="#8a5a1f" stroke-width="1.2"') + line('M50 8L32 31M50 8V30M50 8L68 31','#8a5a1f',1),
  baret: p('M27 34C18 18 50 8 72 18Q84 28 70 34Q50 27 27 34Z','#991b1b') + line('M52 13L55 7','#991b1b',3),
  koki: c(36,17,10,'#fff') + c(50,13,12,'#fff') + c(64,17,10,'#fff') + p('M33 18H67V34Q50 29 33 34Z','#fff') + line('M34 31Q50 26 66 31M42 20V27M58 20V27','#cbd5e1',1.4),
  bando: line('M28 38C30 16 70 16 72 38','#ec4899',3.5) + p('M30 25L24 6 43 19ZM70 25L76 6 57 19Z','#1f2937') + p('M32 21L29 12 38 18ZM68 21L71 12 62 18Z','#f9a8d4'),
  bunga: [[70,20],[78,26],[75,35],[65,35],[62,26]].map(([x,y])=>c(x,y,5.5,'#f9a8d4')).join('') + c(70,28,5,'#fbbf24'),
  pesta: p('M36 29L52 2 66 28Q50 24 36 29Z','#8b5cf6') + line('M41 21L60 18M46 12L56 11','#fde047',2.5) + c(52,3,4,'#f43f5e'),
  halo: e(50,12,18,5,'none','stroke="#fde047" stroke-width="3.5"')
};

const RIM = 'M33 46a8 8 0 1 0 16 0a8 8 0 1 0-16 0M51 46a8 8 0 1 0 16 0a8 8 0 1 0-16 0M49 45h2';
const GLASSES = {
  '': '',
  kacamata: line(RIM,'#111827'),
  kotak: line('M33 40H48V52H33ZM52 40H67V52H52ZM48 45H52M33 44L28 43M67 44L72 43','#7c2d12',2.4),
  hitam: p('M31 41H49Q49 54 40 54T31 41ZM51 41H69Q69 54 60 54T51 41Z','#0f172a') + line('M31 42H69','#0f172a') + line('M35 45L39 44M55 45L59 44','#ffffff88',1.6),
  hati: [41,59].map(x=>p(`M${x} 55C${x-14} 46 ${x-7} 35 ${x} 42C${x+7} 35 ${x+14} 46 ${x} 55Z`,'#f43f5e66','stroke="#be123c" stroke-width="1.8"')).join('') + line('M48 44H52','#be123c'),
  monokel: c(59,46,8.5,'#bae6fd44','stroke="#d4a017" stroke-width="2.2"') + line('M66 51Q72 62 66 74','#d4a017',1),
  masker: line('M36 55L28 48M64 55L72 48M37 64L30 58M63 64L70 58','#e2e8f0',1.5) + p('M35 53Q50 49 65 53V64Q50 74 35 64Z','#7dd3fc') + line('M39 58H61M40 63H60','#0369a155',1.2)
};

// latar belakang di atas warna pemain
const W = '#ffffff2e';
const BG = {
  polos: () => c(34,26,30,'#ffffff1f'),
  sinar: () => Array.from({length:12},(_,i)=>p('M50 50L43 -8H57Z',W,`transform="rotate(${i*30} 50 50)"`)).join(''),
  titik: () => Array.from({length:49},(_,i)=>c((i%7)*16+(Math.floor(i/7)%2)*8-2,Math.floor(i/7)*16+4,3,W)).join(''),
  garis: () => [-60,-36,-12,12,36,60,84].map(x=>p(`M${x} 100L${x+60} 0H${x+72}L${x+12} 100Z`,W)).join(''),
  bintang: () => [[18,24,5],[80,18,4],[12,54,3],[88,50,5],[30,10,3],[66,8,3],[84,76,3],[16,78,4]].map(([x,y,r])=>p(`M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z`,'#fffbe6')).join(''),
  kota: () => p('M0 100V60H12V46H24V66H34V40H44V100ZM58 100V52H68V36H80V58H88V48H100V100Z','#00000033') + [[16,52],[16,60],[38,48],[38,56],[72,44],[72,52],[92,56]].map(([x,y])=>p(`M${x} ${y}h4v4h-4Z`,'#fde68a')).join(''),
  confetti: () => [[18,22,'#fde047'],[34,11,'#22d3ee'],[68,12,'#f472b6'],[83,27,'#a3e635'],[11,48,'#f472b6'],[89,52,'#fde047'],[15,72,'#22d3ee'],[84,74,'#fff'],[54,7,'#fff']].map(([x,y,k],i)=>p(`M${x} ${y}h6v3h-6Z`,k,`transform="rotate(${i*47} ${x+3} ${y+1.5})"`)).join(''),
  gelombang: () => [30,50,70,90].map(y=>line(`M-4 ${y}q13-10 27 0t27 0t27 0t27 0`,W,5)).join(''),
  awan: () => [[16,26,1],[82,18,.8],[88,58,.7],[10,62,.6]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})" opacity=".85">${c(-8,2,7,'#fff')+c(1,-3,10,'#fff')+c(11,2,7,'#fff')+e(1,5,17,5,'#fff')}</g>`).join(''),
  malam: () => p('M0 0H100V100H0Z','#0b103066') + p('M22 10A13 13 0 1 0 31 32A11 11 0 0 1 22 10Z','#fde68a') + [[46,8],[70,14],[86,30],[90,55],[10,48],[14,70],[62,5],[80,72]].map(([x,y],i)=>c(x,y,i%2?1:1.6,'#fff')).join(''),
  senja: () => c(50,50,34,'#fde047aa') + c(50,50,44,'#fde04740') + [62,70,78,86,94].map((y,i)=>p(`M0 ${y}H100V${y+2+i*.8}H0Z`,'#7c2d1266')).join(''),
  pelangi: () => ['#ef4444','#f97316','#fde047','#4ade80','#38bdf8','#a78bfa'].map((k,i)=>line(`M${4+i*4.5} 70a${46-i*4.5} ${46-i*4.5} 0 0 1 ${92-i*9} 0`,k,4.5)).join(''),
  gunung: () => c(80,20,8,'#fef08a') + p('M-4 84L24 34 48 72 70 42 104 84V100H-4Z','#00000040') + p('M24 34L17 47 23 44 27 48 31 45ZM70 42L63 52 69 50 73 54 78 52Z','#fff'),
  pantai: () => c(20,22,9,'#fde047') + p('M0 62Q25 56 50 62T100 62V100H0Z','#0ea5e9aa') + p('M0 78Q50 68 100 78V100H0Z','#fcd34d') + line('M84 76Q80 52 84 36','#78350f',3.5) + p('M84 36Q70 28 66 42Q76 36 84 36Q76 22 68 24Q80 24 84 36Q90 22 98 28Q88 28 84 36Q98 32 98 46Q92 36 84 36Z','#15803d','stroke="#15803d" stroke-width="2"'),
  kantor: () => [6,70].map(x=>p(`M${x} 18h24v34h-24Z`,'#bae6fd','stroke="#ffffff" stroke-width="2.5"') + line(`M${x+12} 18v34M${x} 35h24`,'#fff',1.8)).join('') + c(50,13,7,'#fff',`stroke="${INK}" stroke-width="1.4"`) + line('M50 9V13L53 15',INK,1.2) + p('M0 80H100V100H0Z','#00000033'),
  hati: () => [[18,24,1],[80,20,1.3],[10,54,.8],[90,52,.9],[34,9,.7],[66,8,.8],[14,78,1.1],[86,78,1]].map(([x,y,k])=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0 6C-11-1-5-9 0-3C5-9 11-1 0 6Z" fill="#fecdd3"/>`).join(''),
  uang: () => [[17,22,-20],[81,18,18],[10,52,12],[89,50,-14],[46,8,6],[16,78,24],[85,77,-22]].map(([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-9" y="-5" width="18" height="10" rx="1.5" fill="#86efac" stroke="#166534"/><circle r="2.8" fill="#166534"/></g>`).join(''),
  catur: () => Array.from({length:64},(_,i)=>(i+Math.floor(i/8))%2 ? '' : p(`M${(i%8)*12.5} ${Math.floor(i/8)*12.5}h12.5v12.5h-12.5Z`,'#ffffff26')).join(''),
  target: () => [48,38,28].map(r=>c(50,48,r,'none','stroke="#ffffff3d" stroke-width="5"')).join(''),
  petir: () => [[14,16,1],[78,10,1.2],[8,52,.8],[86,48,1]].map(([x,y,k])=>`<path transform="translate(${x} ${y}) scale(${k})" d="M5 0L-3 14H3L0 26L11 9H5L10 0Z" fill="#fde047" stroke="#a16207" stroke-width=".8"/>`).join('')
};

const ears = (y, r, outer, inner) => c(29,y,r,outer) + c(71,y,r,outer) + c(29,y,r*.55,inner) + c(71,y,r*.55,inner);
const NOSE = line('M49 50Q48 54 51 54','#00000033',1.8);
const HEAD = {
  orang: (look) => {
    const [back, front] = HAIR[look.hair](look.hairColor);
    return {back, head: c(29,48,4.5,look.skin) + c(71,48,4.5,look.skin) + p('M43 62H57V75Q50 80 43 75Z',look.skin) + e(50,46,21,23,look.skin)
      + p('M43 66Q50 73 57 66V70Q50 76 43 70Z','#00000018') + c(37,55,3.5,'#f8717155') + c(63,55,3.5,'#f8717155'),
      face: line('M37 39Q41 37 45 39M55 39Q59 37 63 39',look.hairColor,1.6) + EYES[look.eyes] + NOSE + FACIAL[look.facial](look.hairColor) + MOUTH[look.mouth] + front};
  },
  kucing: look => ({back: p('M27 40L26 13 46 27ZM73 40L74 13 54 27Z','#9ca3af') + p('M30 32L30 20 40 28ZM70 32L70 20 60 28Z','#fbcfe8'),
    head: e(50,47,25,23,'#9ca3af') + e(50,57,13,9,'#f3f4f6'),
    face: EYES[look.eyes] + p('M46 52H54L50 56Z','#f472b6') + MOUTH[look.mouth] + line('M24 52L36 55M24 60L36 59M76 52L64 55M76 60L64 59','#4b5563',1.2)}),
  panda: look => ({back: c(29,27,10,'#1f2937') + c(71,27,10,'#1f2937'), head: e(50,47,25,23,'#fafafa'),
    face: e(40,46,8,9,'#1f2937','transform="rotate(20 40 46)"') + e(60,46,8,9,'#1f2937','transform="rotate(-20 60 46)"')
      + c(41,46,3.6,'#fff') + c(59,46,3.6,'#fff') + EYES[look.eyes] + e(50,54,4,2.8,'#1f2937') + MOUTH[look.mouth]}),
  rubah: look => ({back: p('M26 42L24 10 47 28ZM74 42L76 10 53 28Z','#ea580c') + p('M29 31L28 18 40 28ZM71 31L72 18 60 28Z','#431407'),
    head: p('M50 24C72 24 80 42 76 52L50 72 24 52C20 42 28 24 50 24Z','#f97316') + p('M24 52Q40 50 50 58Q60 50 76 52L50 72Z','#fff7ed'),
    face: EYES[look.eyes] + e(50,55,4,3,INK) + MOUTH[look.mouth]}),
  robot: look => ({back: line('M50 24V12','#64748b',3) + c(50,11,4,'#ef4444') + p('M22 40H30V56H22ZM70 40H78V56H70Z','#64748b'),
    head: '<rect x="28" y="24" width="44" height="46" rx="12" fill="#cbd5e1"/><rect x="33" y="37" width="34" height="30" rx="8" fill="#f1f5f9"/>',
    face: EYES[look.eyes] + MOUTH[look.mouth]}),
  anjing: look => ({back: '', head: e(50,47,24,23,'#d6a15c') + e(26,44,8,18,'#7c4a21','transform="rotate(18 26 44)"') + e(74,44,8,18,'#7c4a21','transform="rotate(-18 74 44)"') + e(50,57,14,11,'#fdf1dc'),
    face: EYES[look.eyes] + e(50,52,5,3.5,INK) + MOUTH[look.mouth]}),
  kelinci: look => ({back: e(39,19,7,19,'#e5e7eb','transform="rotate(-8 39 19)"') + e(61,19,7,19,'#e5e7eb','transform="rotate(8 61 19)"') + e(39,20,3,13,'#fbcfe8','transform="rotate(-8 39 20)"') + e(61,20,3,13,'#fbcfe8','transform="rotate(8 61 20)"'),
    head: e(50,49,23,22,'#f9fafb') + c(36,56,4,'#f9a8d466') + c(64,56,4,'#f9a8d466'), face: EYES[look.eyes] + p('M46 52H54L50 56Z','#f472b6') + MOUTH[look.mouth]}),
  beruang: look => ({back: ears(28,10,'#8b5a2b','#d9a875'), head: e(50,47,25,23,'#8b5a2b') + e(50,57,13,10,'#e8c49a'),
    face: EYES[look.eyes] + e(50,52,5,3.5,INK) + MOUTH[look.mouth]}),
  koala: look => ({back: ears(34,15,'#94a3b8','#f1f5f9'), head: e(50,48,23,22,'#a8b4c4'),
    face: EYES[look.eyes] + e(50,53,5,7,'#334155') + MOUTH[look.mouth]}),
  singa: look => ({back: Array.from({length:14},(_,i)=>c(50,21,9,'#b45309',`transform="rotate(${i*360/14} 50 47)"`)).join('') + c(50,47,27,'#b45309'),
    head: ears(29,7,'#fbbf24','#fde68a') + e(50,48,22,22,'#fbbf24') + e(50,58,12,9,'#fef3c7'),
    face: EYES[look.eyes] + p('M45 51H55L50 56Z','#7c2d12') + MOUTH[look.mouth]}),
  katak: look => ({back: c(37,32,12,'#4ade80') + c(63,32,12,'#4ade80'), head: e(50,52,28,21,'#4ade80') + e(50,62,18,8,'#bbf7d0') + c(41,44,8,'#fff') + c(59,44,8,'#fff'),
    face: EYES[look.eyes] + c(31,56,3.5,'#f8717166') + c(69,56,3.5,'#f8717166') + MOUTH[look.mouth]}),
  penguin: look => ({back: '', head: e(50,47,25,25,'#1f2937') + p('M50 37C42 28 29 34 31 48C32 62 42 68 50 68S68 62 69 48C71 34 58 28 50 37Z','#fff'),
    face: EYES[look.eyes] + MOUTH[look.mouth] + p('M43 51Q50 48 57 51L50 57Z','#f59e0b')}),
  alien: look => ({back: line('M40 26L32 10M60 26L68 10','#65a30d',2.5) + c(32,10,4,'#d9f99d') + c(68,10,4,'#d9f99d'),
    head: p('M50 21C71 21 80 36 76 49C72 62 58 73 50 73S28 62 24 49C20 36 29 21 50 21Z','#a3e635') + c(50,31,4,'#fff') + c(50,31,2,INK),
    face: EYES[look.eyes] + MOUTH[look.mouth]})
};

// nilai yang tidak dikenal diganti bawaan, jadi aman dipasang lewat innerHTML
PKW.fixLook = look => Object.fromEntries(Object.entries(PKW.looks).map(([k, list]) => [k, list.includes(look?.[k]) ? look[k] : list[0]]));
PKW.avatar = raw => {
  const look = PKW.fixLook(raw), head = HEAD[look.species](look);
  // bayangan lembut di sisi kanan badan dan kilau di kepala
  const shade = p('M56 70C73 71 81 82 82 100H66C68 86 64 76 56 70Z','#00000022');
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${c(50,50,50,look.color)}<g style="clip-path:circle(50px at 50px 50px)">${BG[look.bg]()}</g>${head.back}${OUTFIT[look.outfit]()}${shade}${head.head}${e(40,33,8,4,'#ffffff26','transform="rotate(-30 40 33)"')}${head.face}${GLASSES[look.glasses]}${ITEM[look.item]}</svg>`;
};
})();
