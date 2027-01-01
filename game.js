const SAVE_KEY = 'sheruBossSaveV1';
const $ = id => document.getElementById(id);
const fmt = n => new Intl.NumberFormat('en-IN').format(Math.floor(n));

let state = loadState();
let lastTick = Date.now();
let saveTimer = 0;

function defaultState() {
  return { coins: 500, kitchenLevel: 1, staffLevel: 0, pending: 0, lastSeen: Date.now() };
}
function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (saved && typeof saved.coins === 'number') return Object.assign(defaultState(), saved);
  } catch (e) {}
  return defaultState();
}
function saveState() {
  state.lastSeen = Date.now();
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}
function incomePerSec() {
  return Math.round(10 * Math.pow(1.5, state.kitchenLevel - 1) + state.staffLevel * 6);
}
function kitchenCost() {
  return Math.round(100 * Math.pow(1.8, state.kitchenLevel - 1));
}
function staffCost() {
  return Math.round(150 * Math.pow(2, state.staffLevel));
}
function placeName() {
  if (state.kitchenLevel >= 8) return 'Hotel Empire';
  if (state.kitchenLevel >= 5) return 'Luxury Restaurant';
  if (state.kitchenLevel >= 3) return 'Sheru Kitchen';
  return 'Small Restaurant';
}
function showScreen(name) {
  $('homeScreen').classList.toggle('active', name === 'home');
  $('gameScreen').classList.toggle('active', name === 'game');
  window.scrollTo(0, 0);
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
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = freq;
    o.type = 'sine';
    g.gain.setValueAtTime(0.12, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.2);
  } catch (e) {}
}
function coinPop(text, el) {
  const r = el.getBoundingClientRect();
  const s = document.createElement('div');
  s.className = 'coinPop';
  s.textContent = text;
  s.style.left = (r.left + r.width / 2 - 30) + 'px';
  s.style.top = (r.top - 10) + 'px';
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 1000);
}
function updateUI() {
  $('coinCount').textContent = fmt(state.coins);
  $('homeLevel').textContent = 'Lv. ' + state.kitchenLevel + ' ' + placeName();
  $('levelText').textContent = 'Lv. ' + state.kitchenLevel;
  $('placeName').textContent = placeName();
  $('incomeText').textContent = '₹' + fmt(incomePerSec()) + ' / sec';
  $('pendingText').textContent = fmt(state.pending);
  $('upgradeCost').textContent = fmt(kitchenCost());
  $('upgradeInfo').textContent = 'Lv. ' + state.kitchenLevel + ' → ' + (state.kitchenLevel + 1) + ', income perugutundi';
  $('staffCost').textContent = fmt(staffCost());
  $('staffInfo').textContent = 'Staff ' + state.staffLevel + ', okkokkaru +₹6/sec';
  $('upgradeBtn').disabled = state.coins < kitchenCost();
  $('staffBtn').disabled = state.coins < staffCost();
  const pct = Math.min(100, Math.floor((state.coins / kitchenCost()) * 100));
  $('progressFill').style.width = pct + '%';
  $('progressText').textContent = pct + '%';
}

// Offline earnings: max 2 hours, 50% rate
(function offline() {
  const elapsed = Math.floor((Date.now() - (state.lastSeen || Date.now())) / 1000);
  if (elapsed > 60) {
    const earned = Math.floor(Math.min(elapsed, 7200) * incomePerSec() * 0.5);
    if (earned > 0) {
      state.pending += earned;
      setTimeout(() => toast('Offline earnings ₹' + fmt(earned) + ' ready!'), 600);
    }
  }
})();

$('playBtn').onclick = () => { beep(660); showScreen('game'); };
$('backBtn').onclick = () => showScreen('home');
$('collectBtn').onclick = e => {
  const amount = Math.floor(state.pending);
  if (amount <= 0) { toast('Cash inka ready avvaledu, konchem wait cheyyi'); return; }
  state.coins += amount;
  state.pending -= amount;
  beep(880);
  coinPop('+₹' + fmt(amount), e.currentTarget);
  saveState();
  updateUI();
};
$('upgradeBtn').onclick = e => {
  const cost = kitchenCost();
  if (state.coins < cost) { toast('Coins saripovu Bro'); return; }
  state.coins -= cost;
  state.kitchenLevel += 1;
  beep(520);
  coinPop('LEVEL UP!', e.currentTarget);
  toast('Kitchen Lv. ' + state.kitchenLevel + ' ayyindi!');
  saveState();
  updateUI();
};
$('staffBtn').onclick = () => {
  const cost = staffCost();
  if (state.coins < cost) { toast('Staff ki coins saripovu'); return; }
  state.coins -= cost;
  state.staffLevel += 1;
  beep(740);
  toast('Kottha staff join ayyadu! Staff: ' + state.staffLevel);
  saveState();
  updateUI();
};
$('auctionBtn').onclick = () => toast('Auction Battle next update lo vastundi 🔨');
$('resetBtn').onclick = () => {
  if (confirm('Save reset cheyyala?')) {
    state = defaultState();
    saveState();
    updateUI();
    toast('Save reset ayyindi');
  }
};

setInterval(() => {
  const now = Date.now();
  const dt = (now - lastTick) / 1000;
  lastTick = now;
  state.pending += incomePerSec() * dt;
  updateUI();
  saveTimer += dt;
  if (saveTimer > 3) { saveTimer = 0; saveState(); }
}, 250);

updateUI();
