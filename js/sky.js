// Latar saat main: langit malam kota Jakarta. Digambar sekali (SVG), jadi papan tetap mulus.
const sky = document.getElementById('sky');
let seed = 7;
const rand = () => (seed = seed*16807 % 2147483647) / 2147483647;
const rect = (x,y,w,h,fill,more='') => `<rect x="${x|0}" y="${y|0}" width="${w|0}" height="${h|0}" fill="${fill}" ${more}/>`;

// satu lapis gedung; makin depan makin gelap dan jendelanya makin terang
function row(color, min, max, lit, glow){
  let out = '';
  for(let x=-20; x<1620;){
    const w = 46+rand()*70, h = min+rand()*(max-min), y = 900-h;
    out += rect(x,y,w,h,color);
    if(rand()<.3) out += rect(x+w*.3,y-18,w*.4,18,color) + rect(x+w/2-1,y-46,2,30,color);
    for(let wy=y+10; wy<890; wy+=17) for(let wx=x+7; wx<x+w-10; wx+=13)
      if(rand()<lit) out += rect(wx,wy,5,8,rand()<.8?'#ffd98a':'#9fd8ff',`opacity="${glow}"`);
    x += w+rand()*8;
  }
  return out;
}

// Monas
const monas = `<g transform="translate(1340 900)"><path d="M-70 0h140l-12-46h-116z" fill="#0d1230"/>`
  + `<path d="M-13-46L-6-400h12L13-46z" fill="#d9d3c4" opacity=".8"/><path d="M-24-400h48l-8-16h-32z" fill="#d9d3c4"/>`
  + `<circle cy="-438" r="46" fill="url(#halo)"/><path d="M0-468c18 20 16 40 0 52-16-12-18-32 0-52z" fill="#ffc53d"/></g>`;

sky.innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
<defs><radialGradient id="halo"><stop offset="0" stop-color="#ffd257" stop-opacity=".8"/><stop offset="1" stop-color="#ffd257" stop-opacity="0"/></radialGradient></defs>
${row('#27316b',180,430,.1,.45)}${row('#171e48',120,330,.16,.7)}${monas}${row('#0a0e26',50,210,.14,.9)}
</svg>`;

// bintang berkelip dipisah dari SVG supaya yang digambar ulang hanya titiknya
for(let i=0;i<90;i++){
  const s = document.createElement('i'), size = 1+rand()*2;
  s.style.cssText = `left:${rand()*100}%;top:${rand()*65}%;width:${size}px;height:${size}px;animation-delay:${-rand()*4}s;animation-duration:${2+rand()*3}s`;
  sky.append(s);
}
const moon = document.createElement('b'); sky.append(moon);
