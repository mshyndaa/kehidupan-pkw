// Efek suara dibuat langsung dengan Web Audio, jadi tidak perlu file suara.
let ctx, on = localStorage.getItem('pkwsound')!=='off';

// browser baru mengizinkan suara setelah pemain menyentuh halaman
function unlock(){
  ctx ||= new AudioContext();
  if(ctx.state==='suspended') ctx.resume();
}
addEventListener('pointerdown', unlock);
addEventListener('keydown', unlock);

function tone(freq, at, length, type='sine', volume=.18){
  const t = ctx.currentTime+at, osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t+.012);
  gain.gain.exponentialRampToValueAtTime(.001, t+length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t); osc.stop(t+length);
}
const SOUNDS = {
  // giliranmu: tiga nada naik
  turn(){ [523, 659, 784].forEach((f,i)=>tone(f, i*.12, .35, 'triangle')); },
  // pengingat selagi giliranmu belum dijalankan
  remind(){ tone(784, 0, .18, 'sine', .08); tone(784, .2, .25, 'sine', .08); },
  // dadu berderak, makin lama makin jarang
  dice(){ for(let i=0, at=0; i<12; i++, at+=.04+i*.008) tone(180+Math.random()*420, at, .05, 'square', .09); },
  double(){ [659, 880, 1047, 1319].forEach((f,i)=>tone(f, i*.09, .28, 'square', .08)); },
  // detak jam selagi menunggu pemain lain; lebih nyaring saat waktunya hampir habis
  tick(){ tone(1200, 0, .05, 'sine', .05); },
  hurry(){ tone(1500, 0, .06, 'square', .06); tone(1100, .25, .06, 'square', .05); },
  quake(){ for(let i=0;i<26;i++) tone(40+Math.random()*50, i*.05, .16, 'sawtooth', .16); },
  // satu langkah pion
  step(){ tone(330, 0, .09, 'triangle', .09); }
};

export function play(name){ if(on && ctx?.state==='running') SOUNDS[name](); }
export const soundOn = () => on;
export function toggleSound(){
  on = !on; localStorage.setItem('pkwsound', on ? 'on' : 'off');
  if(on){ unlock(); ctx.resume().then(()=>play('step')); }
}
