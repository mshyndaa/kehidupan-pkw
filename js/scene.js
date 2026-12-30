// Kota malam 3D di belakang layar pembuka, karakter, dan ruang tunggu.
// Kalau WebGL tidak tersedia, latar gradasi biasa tetap dipakai.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const canvas = document.getElementById('scene');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try{ renderer = new THREE.WebGLRenderer({canvas, antialias:true}); }
catch{ canvas.remove(); }
if(renderer) start();

function start(){
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x1a1233, 34, 70);
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 300);

  scene.add(new THREE.HemisphereLight(0xc7c2ff, 0x2a1a08, 1.3));
  const keyLight = new THREE.DirectionalLight(0xffd9b0, 2.4);
  keyLight.position.set(10, 18, 8); keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  Object.assign(keyLight.shadow.camera, {left:-16, right:16, top:16, bottom:-16});
  scene.add(keyLight);
  const rim = new THREE.DirectionalLight(0x7c6cff, 1.6);
  rim.position.set(-14, 6, -10); scene.add(rim);

  // langit: gradasi ungu malam dengan cahaya senja di belakang kota
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.ShaderMaterial({
    side:THREE.BackSide, depthWrite:false, fog:false,
    uniforms:{time:{value:0}},
    vertexShader:`varying vec3 dir; void main(){ dir = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`uniform float time; varying vec3 dir;
      void main(){
        float y = dir.y;
        vec3 c = mix(vec3(.010,.006,.028), vec3(.003,.003,.012), smoothstep(-.1,.4,y));
        c += vec3(.06,.018,.065) * exp(-pow((y+.2)*5.,2.));
        c += vec3(.08,.032,.006) * exp(-pow((y+.36)*7.,2.));
        float wave = sin(dir.x*5.+time*.15) * .06 + sin(dir.x*11.-time*.1)*.025;
        c += vec3(.004,.032,.04) * exp(-pow((y-.06-wave)*11.,2.)) * (.6+.4*sin(dir.x*17.+time*.3));
        gl_FragColor = vec4(c,1.);
      }`
  }));
  scene.add(sky);

  const world = new THREE.Group(); scene.add(world);
  const mat = (color, more) => new THREE.MeshStandardMaterial({color, roughness:.55, metalness:.1, ...more});
  const glow = (color, power=1) => new THREE.MeshBasicMaterial({color: new THREE.Color(color).multiplyScalar(power)});
  const mesh = (geo, material, x=0, y=0, z=0, parent=world) => {
    const m = new THREE.Mesh(geo, material); m.position.set(x,y,z);
    m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const painted = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };

  // pulau melayang, taman, jalan, dan jalur kereta bercahaya
  mesh(new THREE.CylinderGeometry(13, 12.4, .9, 72), mat(0x1d1a26), 0, -.45);
  mesh(new THREE.CylinderGeometry(12.4, 3, 6, 11), mat(0x14101c, {flatShading:true, roughness:1}), 0, -3.9);
  mesh(new THREE.CylinderGeometry(8.2, 8.2, .1, 72), mat(0x2c2634), 0, .03);
  const ring = (r, color, y, power, thick=.06) => {
    const m = mesh(new THREE.TorusGeometry(r, thick, 8, 160), glow(color, power), 0, y);
    m.rotation.x = Math.PI/2; m.castShadow = false;
  };
  ring(13, 0xfbbf24, 0, 2, .08); ring(10, 0xd4a017, .1, 1.1); ring(11, 0xd4a017, .1, 1.1);
  ring(5.2, 0x8b7bff, .09, 1.2, .04);
  for(let i=0;i<20;i++){ // lampu jalan
    const a = i/20*Math.PI*2;
    mesh(new THREE.CylinderGeometry(.03, .03, .8, 6), mat(0x4a4456), Math.cos(a)*9.3, .4, Math.sin(a)*9.3);
    mesh(new THREE.SphereGeometry(.1, 10, 8), glow(0xffd98a, 3), Math.cos(a)*9.3, .85, Math.sin(a)*9.3);
  }

  // jendela gedung digambar di canvas
  const windows = () => painted(64, 128, x => {
    x.fillStyle = '#000'; x.fillRect(0,0,64,128);
    for(let row=6; row<122; row+=12) for(let col=6; col<58; col+=14){
      const r = Math.random();
      x.fillStyle = r<.42 ? '#ffc861' : r<.55 ? '#fff0c2' : r<.62 ? '#7fd8ff' : '#14121c';
      x.fillRect(col, row, 8, 7);
    }
  });
  const colors = [0x34304a, 0x4a3b30, 0xb8860b, 0x25243a, 0x56401c, 0x2f4256];
  const tower = (x, z, w, h, color) => {
    const side = mat(color, {emissive:0xffffff, emissiveMap:windows(), emissiveIntensity:1.25, metalness:.35, roughness:.35});
    const roof = mat(color);
    mesh(new THREE.BoxGeometry(w, h, w), [side,side,roof,roof,side,side], x, h/2, z);
    mesh(new THREE.BoxGeometry(w*1.06, .12, w*1.06), glow(0xf6b73c, .9), x, h+.04, z);
    mesh(new THREE.BoxGeometry(w*.55, .35, w*.55), roof, x, h+.27, z);
  };
  // menara utama dengan permata berputar di puncaknya
  tower(0, 0, 2.3, 5, colors[1]);
  tower(0, 0, 1.6, 6.8, colors[2]);
  mesh(new THREE.CylinderGeometry(.04, .09, 1.2, 8), glow(0xfde68a, 1.4), 0, 7.8);
  const gem = mesh(new THREE.OctahedronGeometry(.55), glow(0xffd257, 2.6), 0, 8.8);
  for(let i=0;i<8;i++){
    const a = i/8*Math.PI*2 + .2;
    tower(Math.cos(a)*3.9, Math.sin(a)*3.9, 1.3+(i%3)*.2, 2.6+((i*5)%7)*.7, colors[i%colors.length]);
  }
  for(let i=0;i<14;i++){ // rumah dan ruko kecil
    const a = i/14*Math.PI*2;
    tower(Math.cos(a)*6.6, Math.sin(a)*6.6, .8, .9+(i%4)*.35, colors[(i+3)%colors.length]);
  }
  for(let i=0;i<44;i++){ // pohon
    const a = i/44*Math.PI*2 + Math.random()*.08, r = 7.5+Math.random()*.5;
    mesh(new THREE.ConeGeometry(.28, .8, 7), mat(i%3 ? 0x1f7a5a : 0x2f9e6e, {flatShading:true}), Math.cos(a)*r, .45, Math.sin(a)*r);
  }

  // kereta keliling
  const cars = [0,1,2,3,4].map(i=>{
    const car = new THREE.Group(); world.add(car);
    mesh(new RoundedBoxGeometry(.7, .7, 1.5, 3, .2), mat(0xd9d4e8, {metalness:.6, roughness:.3}), 0, .5, 0, car);
    mesh(new THREE.BoxGeometry(.73, .2, 1.1), glow(i ? 0xffd27a : 0xff7a59, 2), 0, .6, 0, car);
    return car;
  });

  // dadu raksasa bersudut tumpul
  const die = (x, y, z) => {
    const face = n => painted(128, 128, g => {
      g.fillStyle = '#fffaf0'; g.fillRect(0,0,128,128);
      g.fillStyle = n===1 ? '#e11d48' : '#2a1f4a';
      const PIPS = {1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]};
      for(const p of PIPS[n]){ g.beginPath(); g.arc(32+((p-1)%3)*32, 32+Math.floor((p-1)/3)*32, n===1?18:11, 0, 7); g.fill(); }
    });
    const d = mesh(new RoundedBoxGeometry(1.7,1.7,1.7, 4, .28), [1,6,2,5,3,4].map(n=>mat(0xffffff, {map:face(n), roughness:.25})), x, y, z);
    d.userData.y = y; return d;
  };
  const dice = [die(-9.5, 5, 3), die(9.5, 6.5, -2)];

  // koin emas berlambang Rp
  const emblem = painted(128, 128, g => {
    g.fillStyle = '#f6b21b'; g.fillRect(0,0,128,128);
    g.strokeStyle = '#ffe08a'; g.lineWidth = 9; g.beginPath(); g.arc(64,64,50,0,7); g.stroke();
    g.fillStyle = '#8a5300'; g.font = '700 54px Fredoka,"Segoe UI",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Rp', 64, 67);
  });
  emblem.center.set(.5,.5); emblem.rotation = Math.PI/2;
  const gold = {metalness:.55, roughness:.25, emissive:0xb45309, emissiveIntensity:.45};
  const edge = mat(0xffc53d, gold), cap = mat(0xffffff, {...gold, map:emblem, emissive:0x6b3300});
  const coinShape = new THREE.CylinderGeometry(.48, .48, .12, 32);
  const coins = Array.from({length:30}, (_,i)=>{
    const a = i/30*Math.PI*2, r = 6+Math.random()*7;
    const c = mesh(coinShape, [edge,cap,cap], Math.cos(a)*r, 2.5+Math.random()*7, Math.sin(a)*r);
    c.userData = {y:c.position.y, phase:Math.random()*7};
    c.rotation.x = Math.PI/2; return c;
  });

  // titik bulat lembut untuk bintang, debu emas, dan kembang api
  const dot = painted(64, 64, g => {
    const r = g.createRadialGradient(32,32,0,32,32,32);
    r.addColorStop(0,'#fff'); r.addColorStop(.35,'#fff9'); r.addColorStop(1,'#fff0');
    g.fillStyle = r; g.fillRect(0,0,64,64);
  });
  const cloud = (positions, color, size) => {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({color, size, map:dot, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, fog:false}));
    scene.add(p); return p;
  };
  const field = n => new Float32Array(n*3).map((_,i)=> i%3===1 ? Math.random()*50-12 : i%3===2 ? -20-Math.random()*50 : (Math.random()-.5)*140);
  const stars = [cloud(field(500), 0xfef3c7, .35), cloud(field(250), 0xa5b4fc, .55)];

  const dust = cloud(new Float32Array(180*3).map((_,i)=> i%3===1 ? Math.random()*12 : (Math.random()-.5)*26), 0xffc861, .16);

  // kembang api di langit
  const hues = [0xfbbf24, 0xff6b9d, 0x5eead4, 0xa78bfa, 0xff8a4c];
  const bursts = [0,1,2].map(i=>{
    const n = 90, dirs = Array.from({length:n}, ()=> new THREE.Vector3().randomDirection().multiplyScalar(.55+Math.random()*.45));
    const p = cloud(new Float32Array(n*3), hues[i], .5);
    return {p, dirs, wait:i*1.1, age:9};
  });
  function fireworks(dt){
    for(const b of bursts){
      b.age += dt;
      if(b.age > b.wait + 2){
        b.age = 0; b.wait = .5+Math.random()*2.5;
        const side = Math.random()<.5 ? -1 : 1, wide = Math.min(1, camera.aspect/1.6);
        b.p.position.set(side*(9+Math.random()*9)*wide, 6+Math.random()*7, -12);
        b.p.material.color.setHex(hues[Math.random()*hues.length|0]).multiplyScalar(1.8);
      }
      const k = Math.max(0, b.age-b.wait), life = k/2;
      b.p.visible = k>0;
      const at = b.p.geometry.attributes.position, spread = 4.5*(1-Math.exp(-k*3));
      b.dirs.forEach((d,i)=> at.setXYZ(i, d.x*spread, d.y*spread - k*k*.7, d.z*spread));
      at.needsUpdate = true;
      b.p.material.opacity = Math.max(0, 1-life*life);
    }
  }

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, {type:THREE.HalfFloatType, samples:4}));
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), .6, .55, .85));
  composer.addPass(new OutputPass());

  const mouse = {x:0, y:0}, eased = {x:0, y:0};
  addEventListener('pointermove', e=>{ mouse.x = e.clientX/innerWidth-.5; mouse.y = e.clientY/innerHeight-.5; });

  let view = '';
  function resize(){
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
    camera.aspect = w/h;
    // layar sempit: mundurkan supaya pulau tetap muat
    camera.userData.dist = 36 * Math.max(1, 1.25/camera.aspect);
    // kabut ikut mundur, kalau tidak kota hilang di layar HP
    scene.fog.near = camera.userData.dist; scene.fog.far = camera.userData.dist + 36;
    // kota digeser ke bawah agar judul di atas tetap terbaca
    camera.setViewOffset(w, h, 0, -h*.19, w, h);
    camera.updateProjectionMatrix();
    view = '';
  }
  addEventListener('resize', resize); resize();

  const game = document.getElementById('game');
  let last = 0;
  renderer.setAnimationLoop(ms=>{
    const dt = Math.min(.05, (ms-last)/1000); last = ms;
    // saat main, latar tidak digambar supaya animasi papan tetap mulus
    canvas.hidden = !game.hidden;
    if(canvas.hidden) return;
    if(calm && view==='drawn') return;
    view = 'drawn';
    const t = calm ? 0 : ms/1000;
    world.rotation.y = t*.07;
    sky.material.uniforms.time.value = t;
    cars.forEach((car,i)=>{
      const a = -t*.5 + i*.16;
      car.position.set(Math.cos(a)*10.5, 0, Math.sin(a)*10.5); car.rotation.y = -a;
    });
    dice.forEach((d,i)=>{ d.rotation.set(t*(.5+i*.2), t*.7, 0); d.position.y = d.userData.y + Math.sin(t*1.3+i*3)*.6; });
    for(const c of coins){ c.rotation.z = t*2+c.userData.phase; c.position.y = c.userData.y + Math.sin(t+c.userData.phase)*.4; }
    gem.rotation.y = t*1.5; gem.position.y = 8.8 + Math.sin(t*2)*.15;
    stars.forEach((s,i)=> s.material.opacity = .7 + Math.sin(t*(1.3+i)+i*2)*.3);
    dust.position.y = Math.sin(t*.4)*.8;
    if(!calm) fireworks(dt);
    eased.x += (mouse.x-eased.x)*.05; eased.y += (mouse.y-eased.y)*.05;
    const dist = camera.userData.dist;
    camera.position.set(eased.x*5, dist*.42 - eased.y*3, dist);
    camera.lookAt(0, 3, 0);
    composer.render();
  });
}
