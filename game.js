const SAVE_KEY = 'sheruBossSaveV2';
const $ = id => document.getElementById(id);
const fmt = n => new Intl.NumberFormat('en-IN').format(Math.floor(n));

const CARS = [
  { id:'basic',  name:'Basic Car',  icon:'🚗', price:0,      color:'#d63a2f', speed:1,    magnet:0,   desc:'Start car' },
  { id:'sports', name:'Sports Car', icon:'🏎️', price:5000,   color:'#2470ff', speed:1.15, magnet:45,  desc:'Speed ఎక్కువ, cash magnet' },
  { id:'luxury', name:'Luxury Car', icon:'🚙', price:25000,  color:'#191919', speed:1.3,  magnet:75,  desc:'Boss look, strong magnet' },
  { id:'gold',   name:'Gold Car',   icon:'👑', price:100000, color:'#f5b921', speed:1.5,  magnet:115, desc:'Full gold, super magnet' }
];
const OUTFITS = [
  { id:'white', name:'White Suit',    icon:'🤍', price:0,     color:'#ffffff', desc:'Sheru signature look' },
  { id:'black', name:'Black Boss Suit', icon:'🖤', price:3000,  color:'#222222', desc:'Mass boss look' },
  { id:'goldj', name:'Gold Jacket',   icon:'✨', price:15000, color:'#f5b921', desc:'Shine అవుతూ ఉంటుంది' },
  { id:'royal', name:'Royal Sherwani', icon:'👑', price:40000, color:'#8b1e3f', desc:'Raja look' }
];
const ITEMS = [
  { id:'chain',  name:'Gold Chain',      icon:'⛓️', price:2000,  currency:'cash',    bonus:10, desc:'Cash value +10%' },
  { id:'watch',  name:'Diamond Watch',   icon:'⌚', price:8000,  currency:'cash',    bonus:20, desc:'Cash value +20%' },
  { id:'shades', name:'Boss Sunglasses', icon:'🕶️', price:20000, currency:'cash',    bonus:30, desc:'Cash value +30%' },
  { id:'crown',  name:'Diamond Crown',   icon:'👑', price:20,    currency:'diamond', bonus:50, desc:'Cash value +50%, తల మీద crown' }
];

function defaultState() {
  return { cash:200, diamonds:0, best:0, carId:'basic', outfitId:'white',
           ownedCars:['basic'], ownedOutfits:['white'], ownedItems:[] };
}
let state = loadState();
function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && typeof s.cash === 'number') return Object.assign(defaultState(), s);
  } catch (e) {}
  return defaultState();
}
function saveState() { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }
function myCar() { return CARS.find(c => c.id === state.carId) || CARS[0]; }
function myOutfit() { return OUTFITS.find(o => o.id === state.outfitId) || OUTFITS[0]; }
function cashMultiplier() {
  let bonus = 0;
  ITEMS.forEach(it => { if (state.ownedItems.includes(it.id)) bonus += it.bonus; });
  return 1 + bonus / 100;
}
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2200);
}
function beep(freq) {
  try {
    const ctx = beep.ctx || (beep.ctx = new (window.AudioContext || window.webkitAudioContext)());
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq; o.type = 'sine';
    g.gain.setValueAtTime(0.1, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + 0.18);
  } catch (e) {}
}
function updateTop() {
  $('cashCount').textContent = fmt(state.cash);
  $('diamondCount').textContent = fmt(state.diamonds);
  $('bestText').textContent = state.best > 0 ? '🏁 Best distance: ' + fmt(state.best) + ' m' : '';
  $('bonusText').textContent = 'Cash bonus: x' + cashMultiplier().toFixed(2) + ' (rich items వల్ల)';
}
function showScreen(name) {
  $('homeScreen').classList.toggle('active', name === 'home');
  $('gameScreen').classList.toggle('active', name === 'game');
  $('shopScreen').classList.toggle('active', name === 'shop');
  window.scrollTo(0, 0);
}

// ---------- Shop ----------
function itemCard(icon, color, name, desc, btnText, btnClass, disabled, dataAttrs) {
  return '<div class="shopItem">' +
    '<div class="swatch" style="background:' + color + '">' + icon + '</div>' +
    '<div class="grow"><strong>' + name + '</strong><small>' + desc + '</small></div>' +
    '<button class="buyBtn ' + btnClass + '" ' + dataAttrs + (disabled ? ' disabled' : '') + '>' + btnText + '</button></div>';
}
function renderShop() {
  $('carList').innerHTML = CARS.map(c => {
    const owned = state.ownedCars.includes(c.id);
    const equipped = state.carId === c.id;
    const btn = equipped ? 'Driving ✓' : owned ? 'Drive' : '₹' + fmt(c.price);
    const cls = equipped ? '' : owned ? 'equip' : (state.cash < c.price ? 'cant' : '');
    return itemCard(c.icon, c.color, c.name, c.desc, btn, cls, equipped, 'data-buy-car="' + c.id + '"');
  }).join('');
  $('outfitList').innerHTML = OUTFITS.map(o => {
    const owned = state.ownedOutfits.includes(o.id);
    const equipped = state.outfitId === o.id;
    const btn = equipped ? 'Wearing ✓' : owned ? 'Wear' : '₹' + fmt(o.price);
    const cls = equipped ? '' : owned ? 'equip' : (state.cash < o.price ? 'cant' : '');
    return itemCard(o.icon, o.color, o.name, o.desc, btn, cls, equipped, 'data-buy-outfit="' + o.id + '"');
  }).join('');
  $('itemList').innerHTML = ITEMS.map(it => {
    const owned = state.ownedItems.includes(it.id);
    const priceText = it.currency === 'diamond' ? '💎' + it.price : '₹' + fmt(it.price);
    const can = it.currency === 'diamond' ? state.diamonds >= it.price : state.cash >= it.price;
    const btn = owned ? 'Owned ✓' : priceText;
    const cls = owned ? '' : (it.currency === 'diamond' ? 'gem' : '') + (can ? '' : ' cant');
    return itemCard(it.icon, '#2a1e09', it.name, it.desc, btn, cls, owned, 'data-buy-item="' + it.id + '"');
  }).join('');
  document.querySelectorAll('[data-buy-car]').forEach(b => b.onclick = () => buyCar(b.dataset.buyCar));
  document.querySelectorAll('[data-buy-outfit]').forEach(b => b.onclick = () => buyOutfit(b.dataset.buyOutfit));
  document.querySelectorAll('[data-buy-item]').forEach(b => b.onclick = () => buyItem(b.dataset.buyItem));
  updateTop();
}
function buyCar(id) {
  const c = CARS.find(x => x.id === id);
  if (!state.ownedCars.includes(id)) {
    if (state.cash < c.price) { toast('Cash సరిపోదు Bro, road మీద collect చెయ్యి'); return; }
    state.cash -= c.price;
    state.ownedCars.push(id);
    toast(c.name + ' కొన్నావు! 🚗');
    beep(740);
  }
  state.carId = id;
  saveState(); renderShop();
}
function buyOutfit(id) {
  const o = OUTFITS.find(x => x.id === id);
  if (!state.ownedOutfits.includes(id)) {
    if (state.cash < o.price) { toast('Cash సరిపోదు Bro'); return; }
    state.cash -= o.price;
    state.ownedOutfits.push(id);
    toast(o.name + ' కొన్నావు! 👔');
    beep(740);
  }
  state.outfitId = id;
  saveState(); renderShop();
}
function buyItem(id) {
  const it = ITEMS.find(x => x.id === id);
  if (state.ownedItems.includes(id)) return;
  if (it.currency === 'diamond') {
    if (state.diamonds < it.price) { toast('Diamonds సరిపోవు, road మీద collect చెయ్యి 💎'); return; }
    state.diamonds -= it.price;
  } else {
    if (state.cash < it.price) { toast('Cash సరిపోదు Bro'); return; }
    state.cash -= it.price;
  }
  state.ownedItems.push(id);
  toast(it.name + ' కొన్నావు! ' + it.icon);
  beep(880);
  saveState(); renderShop();
}

// ---------- 3D-look world (perspective) ----------
const canvas = $('gameCanvas');
const ctx = canvas.getContext('2d');
const W = 420, H = 640;
const HORIZON = 205, PLAYER_Y = 548, CENTER = 210;
const faceImg = new Image();
faceImg.src = 'assets/sheru-face.jpg';

const BUILDING_COLORS = ['#f2c48d','#d98c6a','#9db8d2','#c9a0c0','#8fb996','#e6d7b8','#b08968','#7fb3b0'];
const SIGNS = ['🍵','🏨','🛒','💎','🍔','🏦','👑','🚗'];
let running = false, lastTime = 0;
let player, entities, buildings, decors, popups, traffic;
let distance, runCash, zSpeed, worldPos, cloudX;
let cashTimer, diamondTimer, coneTimer, buildingTimer, decorTimer, trafficTimer, lastPhase;
let shake, invuln, slowTimer, saveTick, seedCounter, decorCounter;

function project(lane, z) {
  const zz = Math.max(0, z);
  const scale = 18 / (zz + 18);
  const y = HORIZON + (PLAYER_Y - HORIZON) * scale;
  const half = 26 + 159 * scale;
  const x = CENTER + lane * half * 0.62;
  return { x:x, y:y, scale:scale, half:half, size:0.16 + 0.84 * scale };
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round((n >> 16) * f));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * f));
  const b = Math.min(255, Math.round((n & 255) * f));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
function rnd(seed) { const x = Math.sin(seed * 127.1) * 43758.5453; return x - Math.floor(x); }
function rr(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function poly(points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
}

function spawnBuilding(z, side) {
  seedCounter++;
  buildings.push({
    z:z, side:side, offset:side * (2.05 + rnd(seedCounter) * 0.55),
    w:78 + rnd(seedCounter + 9) * 42, h:150 + rnd(seedCounter + 20) * 140,
    color:BUILDING_COLORS[seedCounter % BUILDING_COLORS.length], seed:seedCounter
  });
}
function spawnDecor(z, side) {
  decorCounter++;
  const types = ['light','tree','billboard','light','parked','tree','fence'];
  decors.push({ z:z, side:side, offset:side * 1.72, type:types[decorCounter % types.length], seed:decorCounter });
}
function spawnEntity(type) {
  const lane = [-1, 0, 1][Math.floor(Math.random() * 3)];
  if (type === 'cash' && Math.random() < 0.45) {
    for (let i = 0; i < 3; i++) entities.push({ type:'cash', lane:lane, z:150 + i * 15 });
  } else {
    entities.push({ type:type, lane:lane, z:150 });
  }
}

const TRAFFIC_COLORS = ['#2470ff','#f2f2f2','#ffb020','#7b4dff','#18a058','#e84a7f','#5a6b7a'];
function spawnTraffic() {
  const lanes = [-1, 0, 1].sort(() => Math.random() - 0.5);
  for (const lane of lanes) {
    const sameLane = traffic.some(t => t.lane === lane && t.z > 118);
    const wall = traffic.filter(t => t.z > 132).length >= 2;
    if (sameLane || wall) continue;
    const roll = Math.random();
    const kind = roll < 0.22 ? 'auto' : roll < 0.38 ? 'truck' : 'car';
    traffic.push({
      kind:kind, lane:lane, z:155, counted:false,
      color: kind === 'auto' ? '#18a058' : TRAFFIC_COLORS[Math.floor(Math.random() * TRAFFIC_COLORS.length)],
      speed: kind === 'truck' ? 6.5 + Math.random() * 1.5 : kind === 'auto' ? 7.5 + Math.random() * 1.5 : 9 + Math.random() * 3
    });
    return;
  }
}

function startGame() {
  player = { lane:0, targetLane:0 };
  entities = []; buildings = []; decors = []; popups = []; traffic = [];
  distance = 0; runCash = 0; zSpeed = 0; worldPos = 0; cloudX = 0;
  cashTimer = 0.4; diamondTimer = 5; coneTimer = 1.8;
  buildingTimer = 0.85; decorTimer = 0.65; trafficTimer = 2.2; lastPhase = 'Day';
  shake = 0; invuln = 0; slowTimer = 0; saveTick = 0;
  seedCounter = Math.floor(Math.random() * 100); decorCounter = 0;
  for (let z = 16; z <= 150; z += 19) { spawnBuilding(z, -1); spawnBuilding(z + 9, 1); }
  for (let z = 10; z <= 150; z += 18) { spawnDecor(z, -1); spawnDecor(z + 9, 1); }
  showScreen('game');
  running = true;
  lastTime = performance.now();
  requestAnimationFrame(loop);
}
function stopGame() {
  running = false;
  if (distance > state.best) state.best = Math.floor(distance);
  saveState(); updateTop();
  showScreen('home');
}
function loop(t) {
  if (!running) return;
  const dt = Math.min(0.033, (t - lastTime) / 1000);
  lastTime = t;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}
function update(dt) {
  const car = myCar();
  zSpeed = (24 * car.speed + Math.min(15, distance * 0.012)) * (slowTimer > 0 ? 0.45 : 1);
  worldPos += zSpeed * dt;
  distance += zSpeed * dt * 1.7;
  cloudX = (cloudX + dt * 5) % 480;
  if (shake > 0) shake -= dt * 30;
  if (invuln > 0) invuln -= dt;
  if (slowTimer > 0) slowTimer -= dt;

  player.lane += (player.targetLane - player.lane) * Math.min(1, dt * 7);
  player.lane = Math.max(-1.15, Math.min(1.15, player.lane));

  cashTimer -= dt; diamondTimer -= dt; coneTimer -= dt;
  buildingTimer -= dt; decorTimer -= dt; trafficTimer -= dt;
  if (cashTimer <= 0) { spawnEntity('cash'); cashTimer = 0.85; }
  if (diamondTimer <= 0) { spawnEntity('diamond'); diamondTimer = 6.5 + Math.random() * 4; }
  if (coneTimer <= 0) { spawnEntity('cone'); coneTimer = Math.max(1.3, 2.0 - distance / 5000); }
  if (buildingTimer <= 0) { spawnBuilding(155, -1); spawnBuilding(164, 1); buildingTimer = 0.85; }
  if (decorTimer <= 0) { spawnDecor(155, Math.random() < 0.5 ? -1 : 1); decorTimer = 0.65; }
  if (trafficTimer <= 0) { spawnTraffic(); trafficTimer = Math.max(1.15, 2.1 - distance / 5000) + Math.random() * 0.6; }

  buildings = buildings.filter(b => { b.z -= zSpeed * dt; return b.z > -18; });
  decors = decors.filter(d => { d.z -= zSpeed * dt; return d.z > -12; });

  const magnet = car.magnet;
  entities = entities.filter(e => {
    e.z -= zSpeed * dt;
    if (e.type !== 'cone' && magnet > 0 && e.z < 30) {
      const diff = player.lane - e.lane;
      if (Math.abs(diff) < 1.3) e.lane += Math.max(-dt * 2.4, Math.min(dt * 2.4, diff));
    }
    if (e.z <= 3 && e.z > -7 && Math.abs(e.lane - player.lane) < 0.55) { collect(e); return false; }
    return e.z > -9;
  });

  traffic = traffic.filter(t => {
    t.z -= Math.max(4, zSpeed - t.speed) * dt;
    if (!t.counted && t.z < 2) {
      t.counted = true;
      const gap = Math.abs(t.lane - player.lane);
      if (gap >= 0.58 && gap < 1.08 && invuln <= 0) {
        state.cash += 50; runCash += 50;
        popups.push({ x:CENTER + player.lane * 115, y:PLAYER_Y - 135, text:'Near miss +₹50', color:'#ffd75e', life:1 });
        beep(1040);
        updateTop();
      }
    }
    if (t.z <= 4 && t.z > -8 && Math.abs(t.lane - player.lane) < 0.58) {
      crashTraffic(t);
      return false;
    }
    return t.z > -12;
  });

  const phase = skyState().label;
  if (phase !== lastPhase && distance > 30) {
    lastPhase = phase;
    const icons = { Day:'☀️ Day', Evening:'🌇 Evening', Night:'🌙 Night', Morning:'🌅 Morning' };
    popups.push({ x:CENTER, y:150, text:icons[phase] || phase, color:'#ffffff', life:1.6 });
  }
  popups = popups.filter(p => { p.y -= 55 * dt; p.life -= dt; return p.life > 0; });

  $('distText').textContent = fmt(distance);
  $('runCashText').textContent = fmt(runCash);
  saveTick += dt;
  if (saveTick > 3) { saveTick = 0; saveState(); }
}
function collect(e) {
  const p = project(e.lane, Math.max(0, e.z));
  if (e.type === 'cash') {
    const value = Math.round(100 * cashMultiplier() / 10) * 10;
    state.cash += value; runCash += value;
    popups.push({ x:p.x + (Math.random() * 40 - 20), y:p.y - 50 - popups.length * 14, text:'+₹' + fmt(value), color:'#8dff6a', life:0.9 });
    beep(880);
    updateTop();
  } else if (e.type === 'diamond') {
    state.diamonds += 1;
    popups.push({ x:p.x, y:p.y - 55, text:'+1 💎', color:'#9be2ff', life:1 });
    beep(1320);
    updateTop();
  } else if (e.type === 'cone' && invuln <= 0) {
    invuln = 1.2; slowTimer = 0.8; shake = 9;
    const penalty = Math.min(runCash, 200);
    state.cash -= penalty; runCash -= penalty;
    popups.push({ x:CENTER + player.lane * 115, y:PLAYER_Y - 120, text: penalty > 0 ? '-₹' + fmt(penalty) : 'CRASH!', color:'#ff7a6a', life:1 });
    beep(160);
    if (navigator.vibrate) navigator.vibrate(80);
    updateTop();
  }
}

function crashTraffic(t) {
  if (invuln > 0) return;
  invuln = 1.4; slowTimer = 1.1; shake = 15;
  const penalty = Math.min(runCash, 500);
  state.cash -= penalty; runCash -= penalty;
  popups.push({ x:CENTER + player.lane * 115, y:PLAYER_Y - 140,
                text: penalty > 0 ? 'CRASH -₹' + fmt(penalty) : 'CRASH!', color:'#ff7a6a', life:1.2 });
  beep(140);
  setTimeout(() => beep(220), 90);
  if (navigator.vibrate) navigator.vibrate(140);
  updateTop();
}
function mixHex(a, b, f) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round((pa >> 16) + ((pb >> 16) - (pa >> 16)) * f);
  const g = Math.round(((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * f);
  const bl = Math.round((pa & 255) + ((pb & 255) - (pa & 255)) * f);
  return 'rgb(' + r + ',' + g + ',' + bl + ')';
}
function skyState() {
  const cycle = 2400;
  const d = ((distance || 0) % cycle + cycle) % cycle;
  const keys = [
    { d:0,    label:'Day',     top:'#5db9f5', mid:'#bfe7ff', bot:'#ffe3b3', night:0,    sunY:58 },
    { d:650,  label:'Day',     top:'#5db9f5', mid:'#bfe7ff', bot:'#ffe3b3', night:0,    sunY:78 },
    { d:950,  label:'Evening', top:'#3b4a8f', mid:'#f28c5a', bot:'#ffd29b', night:0.35, sunY:152 },
    { d:1250, label:'Night',   top:'#07142e', mid:'#12294d', bot:'#27406b', night:1,    sunY:235 },
    { d:1850, label:'Night',   top:'#07142e', mid:'#12294d', bot:'#27406b', night:1,    sunY:235 },
    { d:2150, label:'Morning', top:'#6a7fc0', mid:'#f2a56b', bot:'#ffe0b3', night:0.3,  sunY:148 },
    { d:2400, label:'Day',     top:'#5db9f5', mid:'#bfe7ff', bot:'#ffe3b3', night:0,    sunY:58 }
  ];
  let i = 0;
  while (i < keys.length - 2 && d > keys[i + 1].d) i++;
  const a = keys[i], b = keys[i + 1];
  const f = Math.max(0, Math.min(1, (d - a.d) / (b.d - a.d)));
  return {
    label: f < 0.5 ? a.label : b.label,
    top: mixHex(a.top, b.top, f), mid: mixHex(a.mid, b.mid, f), bot: mixHex(a.bot, b.bot, f),
    night: a.night + (b.night - a.night) * f,
    sunY: a.sunY + (b.sunY - a.sunY) * f
  };
}

function drawSky() {
  const sky = skyState();
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON + 30);
  g.addColorStop(0, sky.top);
  g.addColorStop(0.7, sky.mid);
  g.addColorStop(1, sky.bot);
  ctx.fillStyle = g;
  ctx.fillRect(-12, 0, W + 24, HORIZON + 30);
  // stars at night
  if (sky.night > 0.25) {
    ctx.fillStyle = 'rgba(255,255,255,' + (0.85 * sky.night) + ')';
    for (let i = 0; i < 55; i++) {
      const sx = rnd(i + 300) * W, sy = rnd(i + 400) * 150;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.fillStyle = '#f4f1de';
    ctx.beginPath(); ctx.arc(58, 52, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sky.top;
    ctx.beginPath(); ctx.arc(68, 46, 16, 0, Math.PI * 2); ctx.fill();
  }
  // sun
  if (sky.sunY < HORIZON + 10) {
    ctx.fillStyle = 'rgba(255,180,80,.45)';
    ctx.beginPath(); ctx.arc(352, sky.sunY, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sky.night > 0.15 ? '#ff9a3c' : '#ffd65a';
    ctx.beginPath(); ctx.arc(352, sky.sunY, 25, 0, Math.PI * 2); ctx.fill();
  }
  // clouds
  ctx.fillStyle = 'rgba(' + Math.round(255 - 120 * sky.night) + ',' + Math.round(255 - 110 * sky.night) + ',' + Math.round(255 - 80 * sky.night) + ',.92)';
  [[40,52,1],[170,34,0.75],[270,78,0.9],[90,105,0.6]].forEach(c => {
    const cx = ((c[0] + cloudX) % 480) - 30, cy = c[1], s = c[2];
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 24 * s, cy + 3, 24 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 25 * s, cy + 4, 22 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  // distant skyline
  const shift = -player.lane * 9;
  ctx.fillStyle = mixHex('#6991b9', '#0d1d38', sky.night);
  let x = -20 + shift;
  for (let i = 0; x < W + 30; i++) {
    const bw = 26 + rnd(i + 50) * 34;
    const bh = 42 + rnd(i + 90) * 78;
    ctx.fillRect(x, HORIZON - bh, bw, bh);
    if (sky.night > 0.3) {
      ctx.fillStyle = 'rgba(255,233,163,' + sky.night + ')';
      for (let wy = 0; wy < 4; wy++) {
        if (rnd(i * 9 + wy) > 0.45) ctx.fillRect(x + 5 + rnd(i + wy * 3) * (bw - 12), HORIZON - bh + 8 + wy * 16, 4, 5);
      }
      ctx.fillStyle = mixHex('#6991b9', '#0d1d38', sky.night);
    }
    x += bw + 5;
  }
}
function drawGroundAndRoad() {
  const night = skyState().night;
  ctx.fillStyle = mixHex('#8f9a6a', '#1c2733', night);
  ctx.fillRect(-12, HORIZON, W + 24, H - HORIZON);
  ctx.fillStyle = mixHex('#7d9b5e', '#16241c', night);
  ctx.fillRect(-12, HORIZON, W + 24, 14);
  const segLen = 12;
  const offset = worldPos % segLen;
  const baseSeg = Math.floor(worldPos / segLen);
  for (let i = 15; i >= 0; i--) {
    const zNear = Math.max(0, i * segLen - offset);
    const zFar = (i + 1) * segLen - offset;
    const pN = project(0, zNear), pF = project(0, zFar);
    const yNear = i === 0 ? H + 4 : pN.y;
    const halfNear = i === 0 ? 205 : pN.half;
    // sidewalk strip
    ctx.fillStyle = (i + baseSeg) % 2 === 0 ? mixHex('#b3a284', '#2c3542', night) : mixHex('#a08a6c', '#252e3a', night);
    poly([[CENTER - halfNear - 62 * pN.size, yNear],[CENTER + halfNear + 62 * pN.size, yNear],
          [CENTER + pF.half + 62 * pF.size, pF.y],[CENTER - pF.half - 62 * pF.size, pF.y]]);
    ctx.fill();
    // road strip
    ctx.fillStyle = (i + baseSeg) % 2 === 0 ? mixHex('#33333a', '#1d2129', night) : mixHex('#2c2c33', '#181c24', night);
    poly([[CENTER - halfNear, yNear],[CENTER + halfNear, yNear],
          [CENTER + pF.half, pF.y],[CENTER - pF.half, pF.y]]);
    ctx.fill();
    // gold edge lines
    ctx.fillStyle = '#f5c542';
    [-1, 1].forEach(s => {
      const wN = 6 * pN.size, wF = 6 * pF.size;
      poly([[CENTER + s * halfNear - wN / 2, yNear],[CENTER + s * halfNear + wN / 2, yNear],
            [CENTER + s * pF.half + wF / 2, pF.y],[CENTER + s * pF.half - wF / 2, pF.y]]);
      ctx.fill();
    });
    // lane dashes
    if ((i + baseSeg) % 2 === 0) {
      ctx.fillStyle = '#ffffff';
      [-0.5, 0.5].forEach(lane => {
        const xN = CENTER + lane * halfNear * 0.62;
        const xF = CENTER + lane * pF.half * 0.62;
        const wN = 6 * pN.size, wF = 6 * pF.size;
        poly([[xN - wN / 2, yNear],[xN + wN / 2, yNear],[xF + wF / 2, pF.y],[xF - wF / 2, pF.y]]);
        ctx.fill();
      });
    }
  }
}
function drawBuilding(b) {
  const p = project(b.offset, b.z);
  const w = b.w * p.size * 1.15;
  const h = b.h * p.size;
  const x = p.x - w / 2, y = p.y - h;
  const shiftX = -b.side * w * 0.22, shiftY = -h * 0.055;
  // side face
  const night = skyState().night;
  ctx.fillStyle = shade(b.color, 0.68 - 0.28 * night);
  const edgeX = b.side > 0 ? x : x + w;
  poly([[edgeX, y],[edgeX + shiftX, y + shiftY],[edgeX + shiftX, p.y + shiftY],[edgeX, p.y]]);
  ctx.fill();
  // roof
  ctx.fillStyle = shade(b.color, 1.12 - 0.45 * night);
  poly([[x, y],[x + shiftX, y + shiftY],[x + w + shiftX, y + shiftY],[x + w, y]]);
  ctx.fill();
  // front face
  ctx.fillStyle = shade(b.color, 1 - 0.42 * night);
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,.18)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  // windows
  if (w > 22) {
    const cols = Math.max(2, Math.floor(w / 19));
    const rows = Math.max(3, Math.floor(h / 27));
    const ww = w / cols, wh = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lit = rnd(b.seed * 31 + r * 7 + c * 13) > 0.62 - 0.38 * night;
        ctx.fillStyle = lit ? '#ffe9a3' : 'rgba(38,64,92,.75)';
        ctx.fillRect(x + c * ww + ww * 0.22, y + r * wh + wh * 0.2, ww * 0.56, wh * 0.55);
      }
    }
  }
  // shop sign at base
  if (p.size > 0.42) {
    ctx.fillStyle = '#241a08';
    ctx.fillRect(x + 3, p.y - 30 * p.size, w - 6, 24 * p.size);
    ctx.font = Math.round(17 * p.size) + 'px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(SIGNS[b.seed % SIGNS.length], p.x, p.y - 12 * p.size);
  }
}
function drawDecor(d) {
  const p = project(d.offset, d.z);
  const s = p.size;
  ctx.textAlign = 'center';
  if (d.type === 'light') {
    const topY = p.y - 128 * s;
    ctx.strokeStyle = '#3a3f46';
    ctx.lineWidth = Math.max(1, 5 * s);
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, topY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x, topY); ctx.lineTo(p.x - d.side * 30 * s, topY + 4 * s); ctx.stroke();
    const night = skyState().night;
    ctx.fillStyle = 'rgba(255,224,130,' + (0.25 + 0.5 * night) + ')';
    ctx.beginPath(); ctx.arc(p.x - d.side * 32 * s, topY + 6 * s, (15 + 17 * night) * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe082';
    ctx.beginPath(); ctx.arc(p.x - d.side * 32 * s, topY + 6 * s, 6.5 * s, 0, Math.PI * 2); ctx.fill();
  } else if (d.type === 'tree') {
    ctx.strokeStyle = '#6d4c2f';
    ctx.lineWidth = Math.max(1, 6 * s);
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 52 * s); ctx.stroke();
    ctx.fillStyle = '#2e7d32';
    [[0,-84,34],[-24,-64,25],[24,-64,25]].forEach(c => {
      ctx.beginPath(); ctx.arc(p.x + c[0] * s, p.y + c[1] * s, c[2] * s, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#43a047';
    ctx.beginPath(); ctx.arc(p.x - 8 * s, p.y - 92 * s, 22 * s, 0, Math.PI * 2); ctx.fill();
  } else if (d.type === 'parked') {
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 4 * s, 30 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.font = Math.round(48 * s) + 'px Arial';
    ctx.fillText(d.seed % 2 === 0 ? '🛵' : '🚕', p.x, p.y);
  } else if (d.type === 'fence') {
    ctx.strokeStyle = mixHex('#5a4632', '#141a22', skyState().night);
    ctx.lineWidth = Math.max(1, 4 * s);
    [-34, 0, 34].forEach(off => {
      ctx.beginPath(); ctx.moveTo(p.x + off * s, p.y); ctx.lineTo(p.x + off * s, p.y - 34 * s); ctx.stroke();
    });
    ctx.beginPath(); ctx.moveTo(p.x - 42 * s, p.y - 30 * s); ctx.lineTo(p.x + 42 * s, p.y - 30 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x - 42 * s, p.y - 15 * s); ctx.lineTo(p.x + 42 * s, p.y - 15 * s); ctx.stroke();
  } else {
    const bw = 98 * s, bh = 54 * s, by = p.y - 138 * s;
    ctx.strokeStyle = '#3a3f46';
    ctx.lineWidth = Math.max(1, 6 * s);
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, by + bh); ctx.stroke();
    ctx.fillStyle = '#17110a';
    rr(p.x - bw / 2, by, bw, bh, 6 * s); ctx.fill();
    ctx.strokeStyle = '#f5c542'; ctx.lineWidth = Math.max(1, 3 * s);
    rr(p.x - bw / 2, by, bw, bh, 6 * s); ctx.stroke();
    if (s > 0.32) {
      ctx.fillStyle = '#ffd75e';
      ctx.font = 'bold ' + Math.round(19 * s) + 'px Arial';
      ctx.fillText('SHERU 🐾', p.x, by + bh * 0.62);
    }
  }
}
function drawEntity(e) {
  const p = project(e.lane, e.z);
  const s = p.size;
  const bob = Math.sin(worldPos * 2.2 + e.lane * 3 + e.z * 0.1) * 4 * s;
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 6 * s, 26 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'center';
  if (e.type === 'cash') {
    ctx.save();
    ctx.translate(p.x, p.y - 20 * s + bob);
    ctx.rotate(Math.sin(worldPos * 2 + e.lane) * 0.1);
    ctx.fillStyle = '#1f9d43';
    rr(-29 * s, -18 * s, 58 * s, 36 * s, 7 * s); ctx.fill();
    ctx.strokeStyle = '#b8ffb0'; ctx.lineWidth = Math.max(1, 2.5 * s);
    rr(-29 * s, -18 * s, 58 * s, 36 * s, 7 * s); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold ' + Math.round(24 * s) + 'px Arial';
    ctx.fillText('₹', 0, 8 * s);
    ctx.restore();
  } else if (e.type === 'diamond') {
    ctx.font = Math.round(46 * s) + 'px Arial';
    ctx.fillText('💎', p.x, p.y - 8 * s + bob);
  } else {
    const w = 46 * s, h = 54 * s;
    ctx.fillStyle = '#f26a1b';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - h);
    ctx.lineTo(p.x - w / 2, p.y);
    ctx.lineTo(p.x + w / 2, p.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(p.x - w * 0.27, p.y - h * 0.42, w * 0.54, h * 0.16);
    ctx.fillStyle = '#c24e0e';
    ctx.fillRect(p.x - w * 0.62, p.y - 5 * s, w * 1.24, 7 * s);
  }
}
function drawTraffic(t) {
  const p = project(t.lane, t.z);
  const s = p.size;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = 'rgba(0,0,0,.42)';
  ctx.beginPath(); ctx.ellipse(0, 8 * s, 56 * s, 11 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111';
  if (t.kind === 'truck') {
    rr(-52 * s, -18 * s, 17 * s, 30 * s, 5 * s); ctx.fill();
    rr(35 * s, -18 * s, 17 * s, 30 * s, 5 * s); ctx.fill();
    ctx.fillStyle = shade(t.color, 0.92);
    rr(-54 * s, -118 * s, 108 * s, 104 * s, 8 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1, 2.5 * s);
    rr(-46 * s, -110 * s, 92 * s, 72 * s, 6 * s); ctx.stroke();
    if (s > 0.3) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold ' + Math.round(14 * s) + 'px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('HORN', 0, -82 * s);
      ctx.fillText('OK PLEASE', 0, -60 * s);
    }
    ctx.fillStyle = '#222';
    rr(-54 * s, -26 * s, 108 * s, 16 * s, 5 * s); ctx.fill();
  } else if (t.kind === 'auto') {
    rr(-38 * s, -10 * s, 14 * s, 24 * s, 5 * s); ctx.fill();
    rr(24 * s, -10 * s, 14 * s, 24 * s, 5 * s); ctx.fill();
    ctx.fillStyle = '#f5b921';
    rr(-42 * s, -72 * s, 84 * s, 34 * s, 16 * s); ctx.fill();
    ctx.fillStyle = t.color;
    rr(-46 * s, -46 * s, 92 * s, 52 * s, 14 * s); ctx.fill();
    ctx.fillStyle = '#18222e';
    rr(-32 * s, -66 * s, 64 * s, 24 * s, 10 * s); ctx.fill();
    if (s > 0.35) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold ' + Math.round(15 * s) + 'px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('AUTO', 0, -14 * s);
    }
  } else {
    rr(-56 * s, -8 * s, 17 * s, 30 * s, 6 * s); ctx.fill();
    rr(39 * s, -8 * s, 17 * s, 30 * s, 6 * s); ctx.fill();
    ctx.fillStyle = t.color;
    rr(-54 * s, -46 * s, 108 * s, 56 * s, 16 * s); ctx.fill();
    ctx.fillStyle = '#18222e';
    rr(-40 * s, -76 * s, 80 * s, 38 * s, 14 * s); ctx.fill();
    ctx.fillStyle = shade(t.color, 1.05);
    rr(-42 * s, -84 * s, 84 * s, 15 * s, 7 * s); ctx.fill();
    ctx.fillStyle = 'rgba(160,215,255,.45)';
    poly([[-32 * s, -72 * s], [-6 * s, -72 * s], [-20 * s, -44 * s], [-36 * s, -44 * s]]);
    ctx.fill();
  }
  const tw = t.kind === 'auto' ? 34 : 46;
  ctx.fillStyle = 'rgba(255,60,50,.45)';
  rr((-tw - 4) * s, -24 * s, 30 * s, 15 * s, 6 * s); ctx.fill();
  rr((tw - 26) * s, -24 * s, 30 * s, 15 * s, 6 * s); ctx.fill();
  ctx.fillStyle = '#ff3b30';
  rr(-tw * s, -22 * s, 24 * s, 11 * s, 5 * s); ctx.fill();
  rr((tw - 24) * s, -22 * s, 24 * s, 11 * s, 5 * s); ctx.fill();
  ctx.fillStyle = '#ffffff';
  rr(-22 * s, -8 * s, 44 * s, 14 * s, 3 * s); ctx.fill();
  ctx.restore();
}

function drawCar() {
  const car = myCar(), outfit = myOutfit();
  const x = CENTER + player.lane * 115;
  const y = PLAYER_Y + Math.sin(worldPos * 7) * 2;
  const tilt = Math.max(-0.09, Math.min(0.09, (player.targetLane - player.lane) * 0.1));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.globalAlpha = invuln > 0 && Math.floor(invuln * 10) % 2 === 0 ? 0.45 : 1;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,.42)';
  ctx.beginPath(); ctx.ellipse(0, 54, 68, 15, 0, 0, Math.PI * 2); ctx.fill();
  // wheels
  ctx.fillStyle = '#111';
  rr(-70, 14, 20, 42, 7); ctx.fill();
  rr(50, 14, 20, 42, 7); ctx.fill();
  // body (rear view)
  ctx.fillStyle = car.color;
  rr(-64, -40, 128, 92, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2;
  rr(-64, -40, 128, 92, 26); ctx.stroke();
  ctx.fillStyle = shade(car.color === '#191919' ? '#333333' : car.color, 0.72);
  rr(-66, 28, 132, 26, 12); ctx.fill();
  // cabin + rear glass
  ctx.fillStyle = '#18222e';
  rr(-47, -74, 94, 48, 19); ctx.fill();
  ctx.fillStyle = 'rgba(160,215,255,.5)';
  poly([[-38,-70],[-8,-70],[-28,-32],[-44,-32]]);
  ctx.fill();
  ctx.fillStyle = car.color;
  rr(-49, -84, 98, 19, 9); ctx.fill();
  // spoiler for better cars
  if (car.id !== 'basic') {
    ctx.fillStyle = '#151515';
    rr(-70, -26, 140, 12, 6); ctx.fill();
    ctx.fillRect(-52, -16, 9, 14);
    ctx.fillRect(43, -16, 9, 14);
  }
  // Sheru head
  const hx = 0, hy = -56, hr = 28;
  ctx.save();
  ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.clip();
  if (faceImg.complete && faceImg.naturalWidth > 0) {
    ctx.drawImage(faceImg, 0, 30, 420, 420, hx - hr, hy - hr, hr * 2, hr * 2);
  } else {
    ctx.fillStyle = '#f3ead2'; ctx.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
    ctx.font = '44px Arial'; ctx.textAlign = 'center';
    ctx.fillText('🦁', hx, hy + 15);
  }
  ctx.restore();
  ctx.strokeStyle = outfit.color; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(hx, hy, hr + 2, 0, Math.PI * 2); ctx.stroke();
  if (state.ownedItems.includes('crown')) {
    ctx.font = '32px Arial'; ctx.textAlign = 'center';
    ctx.fillText('👑', hx, hy - hr - 5);
  }
  if (state.ownedItems.includes('chain')) {
    ctx.font = '21px Arial'; ctx.textAlign = 'center';
    ctx.fillText('⛓️', hx, hy + hr + 13);
  }
  ctx.fillStyle = '#151515';
  rr(-76, -58, 16, 11, 5); ctx.fill();
  rr(60, -58, 16, 11, 5); ctx.fill();
  ctx.fillStyle = '#9aa3ad';
  ctx.beginPath(); ctx.arc(-42, 52, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(42, 52, 6, 0, Math.PI * 2); ctx.fill();
  // taillights + plate
  ctx.fillStyle = '#ff3b30';
  rr(-58, 6, 36, 13, 6); ctx.fill();
  rr(22, 6, 36, 13, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,80,70,.35)';
  rr(-60, 4, 40, 17, 8); ctx.fill();
  rr(20, 4, 40, 17, 8); ctx.fill();
  ctx.fillStyle = '#ffffff';
  rr(-31, 31, 62, 20, 4); ctx.fill();
  ctx.fillStyle = '#111';
  ctx.font = 'bold 13px Arial'; ctx.textAlign = 'center';
  ctx.fillText('SHERU', 0, 45);
  ctx.globalAlpha = 1;
  ctx.restore();
}
function draw() {
  const sx = shake > 0 ? (Math.random() - 0.5) * shake : 0;
  ctx.save();
  ctx.translate(sx, 0);
  ctx.textAlign = 'center';
  drawSky();
  drawGroundAndRoad();
  const drawables = [];
  buildings.forEach(b => drawables.push({ z:b.z, kind:'building', obj:b }));
  decors.forEach(d => drawables.push({ z:d.z, kind:'decor', obj:d }));
  entities.forEach(e => drawables.push({ z:e.z, kind:'entity', obj:e }));
  traffic.forEach(t => drawables.push({ z:t.z, kind:'traffic', obj:t }));
  drawables.sort((a, b) => b.z - a.z);
  drawables.forEach(d => {
    if (d.kind === 'building') drawBuilding(d.obj);
    else if (d.kind === 'decor') drawDecor(d.obj);
    else if (d.kind === 'traffic') drawTraffic(d.obj);
    else drawEntity(d.obj);
  });
  const night = skyState().night;
  if (night > 0.12) {
    const cx = CENTER + player.lane * 115;
    const beam = ctx.createLinearGradient(0, PLAYER_Y, 0, 300);
    beam.addColorStop(0, 'rgba(255,240,170,' + (0.28 * night) + ')');
    beam.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = beam;
    poly([[cx - 48, PLAYER_Y - 18],[cx + 48, PLAYER_Y - 18],[cx + 105, 295],[cx - 105, 295]]);
    ctx.fill();
  }
  drawCar();
  ctx.font = 'bold 22px Arial';
  popups.forEach(p => {
    ctx.globalAlpha = Math.min(1, p.life * 1.6);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  });
  ctx.globalAlpha = 1;
  ctx.restore();
}

// controls: drag
function pointerToLane(ev) {
  const rect = canvas.getBoundingClientRect();
  const cx = (ev.touches ? ev.touches[0].clientX : ev.clientX);
  const x = (cx - rect.left) / rect.width * W;
  return Math.max(-1.12, Math.min(1.12, (x - CENTER) / 115));
}
canvas.addEventListener('pointerdown', ev => { if (player) player.targetLane = pointerToLane(ev); });
canvas.addEventListener('pointermove', ev => { if (player && ev.buttons > 0) player.targetLane = pointerToLane(ev); });
canvas.addEventListener('touchmove', ev => { ev.preventDefault(); if (player) player.targetLane = pointerToLane(ev); }, { passive:false });
document.addEventListener('keydown', ev => {
  if (!running || !player) return;
  if (ev.key === 'ArrowLeft') player.targetLane = Math.max(-1, Math.round(player.targetLane) - 1);
  if (ev.key === 'ArrowRight') player.targetLane = Math.min(1, Math.round(player.targetLane) + 1);
});

// buttons
$('playBtn').onclick = () => { beep(660); startGame(); };
$('shopBtn').onclick = () => { renderShop(); showScreen('shop'); };
$('backBtn').onclick = stopGame;
$('shopBackBtn').onclick = () => { updateTop(); showScreen('home'); };
$('resetBtn').onclick = () => {
  if (confirm('Save reset చేయాలా?')) {
    state = defaultState();
    saveState(); updateTop();
    toast('Save reset అయ్యింది');
  }
};
document.addEventListener('visibilitychange', () => { if (document.hidden && running) stopGame(); });

updateTop();
