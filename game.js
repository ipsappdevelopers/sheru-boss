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

// ---------- Game ----------
const canvas = $('gameCanvas');
const ctx = canvas.getContext('2d');
const W = 420, H = 640;
const LANES = [110, 210, 310];
const faceImg = new Image();
faceImg.src = 'assets/sheru-face.jpg';

let running = false, lastTime = 0, roadOffset = 0;
let player, entities, popups, distance, runCash, speed;
let cashTimer, diamondTimer, coneTimer, shake, invuln, slowTimer, saveTick;

function startGame() {
  player = { x:210, y:515, targetX:210 };
  entities = []; popups = [];
  distance = 0; runCash = 0; speed = 0;
  cashTimer = 0.3; diamondTimer = 5; coneTimer = 1.6;
  shake = 0; invuln = 0; slowTimer = 0; saveTick = 0;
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
function spawn(type) {
  const lane = LANES[Math.floor(Math.random() * 3)];
  if (type === 'cash' && Math.random() < 0.4) {
    for (let i = 0; i < 3; i++) entities.push({ type:'cash', x:lane, y:-40 - i * 75 });
  } else {
    entities.push({ type:type, x:lane, y:-40 });
  }
}
function update(dt) {
  const car = myCar();
  speed = (270 * car.speed + Math.min(190, distance * 0.16)) * (slowTimer > 0 ? 0.45 : 1);
  distance += speed * dt / 45;
  roadOffset = (roadOffset + speed * dt) % 90;
  if (shake > 0) shake -= dt * 30;
  if (invuln > 0) invuln -= dt;
  if (slowTimer > 0) slowTimer -= dt;

  player.x += (player.targetX - player.x) * Math.min(1, dt * 11);
  player.x = Math.max(92, Math.min(328, player.x));

  cashTimer -= dt; diamondTimer -= dt; coneTimer -= dt;
  if (cashTimer <= 0) { spawn('cash'); cashTimer = 0.75; }
  if (diamondTimer <= 0) { spawn('diamond'); diamondTimer = 6 + Math.random() * 5; }
  if (coneTimer <= 0) { spawn('cone'); coneTimer = Math.max(0.85, 1.6 - distance / 2500); }

  const magnet = car.magnet;
  entities = entities.filter(e => {
    e.y += speed * dt;
    const dx = player.x - e.x, dy = player.y - e.y;
    const dist = Math.hypot(dx, dy);
    if (e.type !== 'cone' && magnet > 0 && dist < magnet + 40 && dist > 1) {
      e.x += dx / dist * 420 * dt;
      e.y += dy / dist * 420 * dt;
    }
    if (dist < 54) { collect(e); return false; }
    return e.y < H + 60;
  });
  popups = popups.filter(p => { p.y -= 55 * dt; p.life -= dt; return p.life > 0; });

  $('distText').textContent = fmt(distance);
  $('runCashText').textContent = fmt(runCash);
  saveTick += dt;
  if (saveTick > 3) { saveTick = 0; saveState(); }
}
function collect(e) {
  if (e.type === 'cash') {
    const value = Math.round(100 * cashMultiplier() / 10) * 10;
    state.cash += value; runCash += value;
    popups.push({ x:e.x, y:e.y, text:'+₹' + fmt(value), color:'#8dff6a', life:0.9 });
    beep(880);
    updateTop();
  } else if (e.type === 'diamond') {
    state.diamonds += 1;
    popups.push({ x:e.x, y:e.y, text:'+1 💎', color:'#9be2ff', life:1 });
    beep(1320);
    updateTop();
  } else if (e.type === 'cone' && invuln <= 0) {
    invuln = 1.2; slowTimer = 0.8; shake = 9;
    const penalty = Math.min(runCash, 200);
    state.cash -= penalty; runCash -= penalty;
    popups.push({ x:player.x, y:player.y - 80, text: penalty > 0 ? '-₹' + fmt(penalty) : 'CRASH!', color:'#ff7a6a', life:1 });
    beep(160);
    if (navigator.vibrate) navigator.vibrate(80);
    updateTop();
  }
}
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function draw() {
  const car = myCar(), outfit = myOutfit();
  const sx = shake > 0 ? (Math.random() - 0.5) * shake : 0;
  ctx.save();
  ctx.translate(sx, 0);

  // sides + road
  ctx.fillStyle = '#12351f'; ctx.fillRect(-12, 0, W + 24, H);
  ctx.font = '30px Arial'; ctx.textAlign = 'center';
  for (let y = -90 + roadOffset; y < H + 60; y += 90) {
    ctx.fillText('🌴', 26, y);
    ctx.fillText('🌴', W - 26, y + 45);
  }
  ctx.fillStyle = '#2b2b30'; ctx.fillRect(55, 0, 310, H);
  ctx.fillStyle = '#f5c542'; ctx.fillRect(55, 0, 5, H); ctx.fillRect(360, 0, 5, H);
  ctx.fillStyle = '#ffffff';
  [160, 260].forEach(x => {
    for (let y = -90 + roadOffset; y < H; y += 90) ctx.fillRect(x - 3, y, 6, 46);
  });

  // entities
  entities.forEach(e => {
    if (e.type === 'cash') {
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(Math.sin(e.y / 40) * 0.12);
      ctx.fillStyle = '#1f9d43'; rr(-24, -15, 48, 30, 6); ctx.fill();
      ctx.strokeStyle = '#b8ffb0'; ctx.lineWidth = 2; rr(-24, -15, 48, 30, 6); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 19px Arial';
      ctx.fillText('₹', 0, 7);
      ctx.restore();
    } else if (e.type === 'diamond') {
      ctx.font = '36px Arial';
      ctx.fillText('💎', e.x, e.y + 12);
    } else {
      ctx.fillStyle = '#f26a1b';
      ctx.beginPath();
      ctx.moveTo(e.x, e.y - 24); ctx.lineTo(e.x - 20, e.y + 20); ctx.lineTo(e.x + 20, e.y + 20);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(e.x - 11, e.y + 2, 22, 7);
    }
  });

  // car (top view)
  const x = player.x, y = player.y;
  ctx.globalAlpha = invuln > 0 && Math.floor(invuln * 10) % 2 === 0 ? 0.45 : 1;
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  ctx.beginPath(); ctx.ellipse(x, y + 58, 44, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111';
  [[-42,-38],[30,-38],[-42,28],[30,28]].forEach(w => { rr(x + w[0], y + w[1], 13, 26, 4); ctx.fill(); });
  ctx.fillStyle = car.color; rr(x - 38, y - 60, 76, 120, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; rr(x - 38, y - 60, 76, 120, 20); ctx.stroke();
  ctx.fillStyle = '#bfe6ff'; rr(x - 30, y - 46, 60, 24, 9); ctx.fill();   // windshield
  ctx.fillStyle = car.color; rr(x - 31, y - 20, 62, 52, 12); ctx.fill();  // roof
  ctx.fillStyle = '#8fd0f2'; rr(x - 28, y + 36, 56, 16, 7); ctx.fill();   // rear glass
  ctx.fillStyle = '#ffe27a';
  ctx.beginPath(); ctx.arc(x - 26, y - 56, 6, 0, Math.PI * 2); ctx.arc(x + 26, y - 56, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff3b30'; ctx.fillRect(x - 32, y + 54, 16, 6); ctx.fillRect(x + 16, y + 54, 16, 6);

  // Sheru head in the car
  const hx = x, hy = y + 4, hr = 27;
  ctx.save();
  ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.clip();
  if (faceImg.complete && faceImg.naturalWidth > 0) {
    ctx.drawImage(faceImg, 0, 30, 420, 420, hx - hr, hy - hr, hr * 2, hr * 2);
  } else {
    ctx.fillStyle = '#f3ead2'; ctx.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
    ctx.font = '40px Arial'; ctx.fillText('🦁', hx, hy + 14);
  }
  ctx.restore();
  ctx.strokeStyle = outfit.color; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(hx, hy, hr + 2, 0, Math.PI * 2); ctx.stroke();
  if (state.ownedItems.includes('crown')) { ctx.font = '30px Arial'; ctx.fillText('👑', hx, hy - hr - 4); }
  if (state.ownedItems.includes('chain')) { ctx.font = '20px Arial'; ctx.fillText('⛓️', hx, hy + hr + 12); }
  ctx.globalAlpha = 1;

  // popups
  ctx.font = 'bold 21px Arial';
  popups.forEach(p => {
    ctx.globalAlpha = Math.min(1, p.life * 1.6);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  });
  ctx.globalAlpha = 1;
  ctx.restore();
}

// controls: drag
function pointerToX(ev) {
  const rect = canvas.getBoundingClientRect();
  const cx = (ev.touches ? ev.touches[0].clientX : ev.clientX);
  return (cx - rect.left) / rect.width * W;
}
canvas.addEventListener('pointerdown', ev => { if (player) player.targetX = pointerToX(ev); });
canvas.addEventListener('pointermove', ev => { if (player && ev.buttons > 0) player.targetX = pointerToX(ev); });
canvas.addEventListener('touchmove', ev => { ev.preventDefault(); if (player) player.targetX = pointerToX(ev); }, { passive:false });
document.addEventListener('keydown', ev => {
  if (!running || !player) return;
  if (ev.key === 'ArrowLeft') player.targetX = Math.max(92, player.targetX - 100);
  if (ev.key === 'ArrowRight') player.targetX = Math.min(328, player.targetX + 100);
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
