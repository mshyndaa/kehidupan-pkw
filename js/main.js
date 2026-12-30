// Pintu masuk halaman game: data bawaan, lalu perubahan admin, lalu tampilan.
import '../style.css';
import '../data/settings.js';
import '../data/jobs.js';
import '../data/properties.js';
import '../data/transit.js';
import '../data/tiles.js';
import '../data/looks.js';
import '../data/fun.js';
import './avatar.js';
import './sky.js';

// custom.js dibuat oleh server saat diminta, jadi tidak ikut dibundel
const custom = document.createElement('script');
custom.src = '/data/custom.js';
custom.onload = custom.onerror = () => { import('./ui.js'); };
document.head.append(custom);

import('./scene.js');
