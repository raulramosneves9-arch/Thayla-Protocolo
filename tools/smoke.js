/* Teste headless: simula DOM/canvas e roda o jogo por vários quadros. */

const fs = require('fs');
const vm = require('vm');
const path = require('path');

function makeCtx() {
  const grad = { addColorStop() {} };
  const ctx = {
    canvas: null,
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1,
    font: '10px monospace', textAlign: 'left', textBaseline: 'alphabetic',
    globalAlpha: 1, globalCompositeOperation: 'source-over',
    imageSmoothingEnabled: false,
    fillRect() {}, clearRect() {}, strokeRect() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {},
    quadraticCurveTo() {}, bezierCurveTo() {},
    arc() {}, ellipse() {}, rect() {}, clip() {},
    fill() {}, stroke() {}, save() {}, restore() {},
    translate() {}, rotate() {}, scale() {}, setTransform() {},
    setLineDash() {}, getLineDash() { return []; },
    drawImage() {}, fillText() {}, strokeText() {},
    createRadialGradient: () => grad,
    createLinearGradient: () => grad,
    measureText(t) {
      const m = /(\d+(?:\.\d+)?)px/.exec(this.font);
      const size = m ? parseFloat(m[1]) : 10;
      return { width: String(t).length * size * 0.55 };
    },
    createPattern: () => null,
    getImageData: () => ({ data: [] }),
    putImageData() {}
  };
  return ctx;
}

function makeCanvas() {
  const c = { width: 300, height: 150, style: {}, getContext: null, listeners: {} };
  c.getContext = () => makeCtx();
  c.addEventListener = (name, fn) => { (c.listeners[name] || (c.listeners[name] = [])).push(fn); };
  c.dispatchEvent = e => (c.listeners[e.type] || []).forEach(fn => fn(e));
  return c;
}

const sandbox = {
  console,
  Math,
  Date,
  JSON,
  parseInt,
  parseFloat,
  isFinite,
  Array,
  Object,
  String,
  Number,
  Boolean,
  Error,
  RegExp,
  setTimeout: () => 0,
  clearTimeout: () => 0,
  requestAnimationFrame: () => 0,
  cancelAnimationFrame: () => 0,
  performance: { now: () => Date.now() },
  localStorage: {
    _d: {},
    getItem(k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
    setItem(k, v) { this._d[k] = String(v); },
    removeItem(k) { delete this._d[k]; }
  },
  innerWidth: 1280,
  innerHeight: 720,
  addEventListener() {},
  removeEventListener() {}
};

sandbox.window = sandbox;
sandbox.document = {
  getElementById(id) {
    if (id === 'game') return sandbox.__canvas;
    if (id === 'boot') return { style: {} };
    return null;
  },
  createElement(tag) {
    if (tag === 'canvas') return makeCanvas();
    return { style: {} };
  },
  addEventListener() {},
  body: { style: {} }
};
sandbox.__canvas = makeCanvas();

const ctx = vm.createContext(sandbox);

const files = [
  'js/engine.js', 'js/audio.js', 'js/lore.js', 'js/rooms.js',
  'js/world.js', 'js/endings.js', 'js/render.js',
  'js/ui.js', 'js/game.js'
];

for (const f of files) {
  const code = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  try {
    vm.runInContext(code, ctx, { filename: f });
  } catch (e) {
    console.error('FALHA AO CARREGAR', f, e);
    process.exit(1);
  }
}

const g = sandbox;
const log = (...a) => console.log(...a);
let failures = 0;

function check(name, fn) {
  try {
    fn();
    log('  ok  ' + name);
  } catch (e) {
    failures++;
    log('  ERRO ' + name + ' :: ' + (e && e.stack ? e.stack.split('\n')[0] : e));
  }
}

function step(n, dt = 1 / 60) {
  for (let i = 0; i < n; i++) {
    g.Input.sync();
    g.update(dt);
    g.render();
    g.Input.endFrame();
  }
}

function press(code) {
  g.Input.pressed[code] = true;
}

function hold(code, on = true) {
  g.Input.down[code] = on;
}

log('--- boot ---');
check('boot', () => g.boot());
check('title frames', () => step(30));
check('menu do título visível', () => {
  const drawn = [];
  const originalFillText = g.GCTX.fillText;
  g.GCTX.fillText = text => drawn.push(String(text));
  try { g.render(); }
  finally { g.GCTX.fillText = originalFillText; }
  if (!drawn.includes('NOVO JOGO')) throw new Error('opção NOVO JOGO não foi renderizada');
  if (!drawn.includes('MODO THAYLA')) throw new Error('opção MODO THAYLA não foi renderizada');
});
check('botão MODO THAYLA mostra a confirmação', () => {
  g.backToTitle();
  g.titleChoose('thayla');
  if (g.__thayla.getState() !== 'choice') throw new Error('confirmação não abriu');
  if (!g.choiceUI || g.choiceUI.message.indexOf('Nivel De Gameplay da Thayla') < 0) {
    throw new Error('mensagem do MODO THAYLA ausente');
  }
  const drawn = [];
  const originalFillText = g.CTX.fillText;
  g.CTX.fillText = text => drawn.push(String(text));
  try { g.render(); }
  finally { g.CTX.fillText = originalFillText; }
  if (!drawn.some(text => text.indexOf('Tem certeza que quer continuar?') >= 0)) {
    throw new Error('texto de confirmação não foi desenhado');
  }
  g.choiceUI.options[1].action();
  if (g.__thayla.getState() !== 'title') throw new Error('cancelar não voltou ao título');
});
check('SIM no MODO THAYLA inicia a partida no modo difícil', () => {
  const opening = g.LORE.opening;
  g.LORE.opening = [];
  g.localStorage.setItem('thayla_tut_done', '1');
  try {
    g.backToTitle();
    g.titleChoose('thayla');
    g.choiceUI.options[0].action();
    if (!g.__thayla.isThayla()) throw new Error('partida não iniciou no modo Thayla');
    if (g.__thayla.getState() !== 'play') throw new Error('partida não iniciou');
  } finally {
    g.LORE.opening = opening;
    g.localStorage.removeItem('thayla_tut_done');
    g.newGame(false);
  }
});

log('--- MODO THAYLA: quimera ---');

function chimeraOf(mode) {
  g.newGame(mode);
  g.__thayla.flags().seen_delegacia = true;
  g.loadRoom('delegacia', { x: 540, y: 420 });
  return g.__thayla.getRoom().enemies.find(e => e.type === 'chimera');
}

function chargeWindupFrames(mode) {
  const e = chimeraOf(mode);
  const p = g.player;
  p.x = 600; p.y = 350; p.hp = 100; p.inv = 0;
  e.awake = true; e.roarT = 0; e.atkCd = 0; e.chargeCd = 0;
  e.stun = 0; e.atkWind = 0; e.dash = 0; e.charging = false;
  e.tailCd = 999; e.leapCd = 999;
  let started = -1;
  for (let i = 0; i < 200; i++) {
    const before = e.charging;
    g.updateChimera(e, 1 / 60);
    if (!before && e.charging) started = i;
    if (e.dash > 0) return i - started;
  }
  return -1;
}

function chargeDashTravel(mode) {
  const e = chimeraOf(mode);
  const p = g.player;
  p.x = 900; p.y = 300; p.hp = 100000; p.maxhp = 100000; p.inv = 0;
  e.awake = true; e.roarT = 0; e.stun = 0; e.atkWind = 0;
  e.x = 500; e.y = 300; e.touchCd = 999;
  e.tailCd = 999; e.leapCd = 999;
  e.dash = mode ? 0.55 : 0.42;
  e.dashDir = 0;
  const x0 = e.x;
  for (let i = 0; i < 120 && e.dash > 0; i++) g.updateChimera(e, 1 / 60);
  return e.x - x0;
}

function chargeDashTurn(mode) {
  const e = chimeraOf(mode);
  const p = g.player;
  p.x = 500; p.y = 100; p.hp = 100000; p.maxhp = 100000;
  e.awake = true; e.roarT = 0; e.stun = 0; e.atkWind = 0;
  e.x = 500; e.y = 300; e.touchCd = 999;
  e.tailCd = 999; e.leapCd = 999;
  e.dash = 0.3; e.dashDir = 0;
  for (let i = 0; i < 5; i++) g.updateChimera(e, 1 / 60);
  return e.dashDir;
}

check('modo difícil deixa a Quimera mais rápida e forte', () => {
  const normal = chimeraOf(false);
  const hard = chimeraOf(true);
  if (!normal || !hard) throw new Error('Quimera não carregou');
  if (!g.__thayla.isThayla()) throw new Error('modo Thayla não ativou');
  if (hard.speed <= normal.speed) throw new Error('Quimera do modo Thayla não é mais rápida');
  if (hard.hp < normal.hp) throw new Error('Quimera do modo Thayla tem menos vida');
  if (hard.dmg <= normal.dmg) throw new Error('Quimera do modo Thayla não causa mais dano');
});

check('investida da Quimera tem aviso menor no modo difícil', () => {
  const normal = chargeWindupFrames(false);
  const hard = chargeWindupFrames(true);
  if (normal < 0 || hard < 0) throw new Error('investida não disparou');
  if (hard >= normal) throw new Error('aviso da investida não ficou mais curto');
});

check('investida da Quimera é mais longa e persegue no modo difícil', () => {
  const normalDist = chargeDashTravel(false);
  const hardDist = chargeDashTravel(true);
  if (hardDist <= normalDist * 2) throw new Error('investida não ficou mais longa');
  const normalTurn = chargeDashTurn(false);
  const hardTurn = chargeDashTurn(true);
  if (Math.abs(normalTurn) > 0.001) throw new Error('investida normal não deveria perseguir');
  if (Math.abs(hardTurn) < 0.1) throw new Error('investida do modo difícil não persegue');
  g.newGame(false);
});

function chimeraDuel(opts) {
  const e = chimeraOf(true);
  g.__thayla.setState('play');
  const p = g.player;
  p.x = opts.px; p.y = opts.py;
  p.hp = 100; p.maxhp = 100; p.inv = 0; p.dodge = 0; p.pullT = 0;
  e.x = opts.ex === undefined ? 720 : opts.ex;
  e.y = opts.ey === undefined ? 250 : opts.ey;
  e.awake = true; e.roarT = 0; e.stun = 0;
  e.atkWind = 0; e.dash = 0; e.charging = false;
  e.tailWind = 0; e.tailT = 0; e.leapWind = 0; e.leapT = 0;
  e.atkCd = opts.atkCd || 0;
  e.chargeCd = opts.chargeCd === undefined ? 999 : opts.chargeCd;
  e.tailCd = opts.tailCd === undefined ? 999 : opts.tailCd;
  e.leapCd = opts.leapCd === undefined ? 999 : opts.leapCd;
  return { e, p };
}

check('rabo da Quimera acerta e puxa a jogadora', () => {
  const { e, p } = chimeraDuel({ px: 620, py: 250, tailCd: 0 });
  let hit = false;
  for (let i = 0; i < 200; i++) {
    g.updateChimera(e, 1 / 60);
    if (p.pullT > 0) { hit = true; break; }
  }
  if (!hit) throw new Error('rabo não acertou a jogadora');
  if (p.hp >= 100) throw new Error('rabo não causou dano');
  const before = g.dist(p.x, p.y, e.x, e.y);
  for (let i = 0; i < 8; i++) g.updatePlay(1 / 60);
  const after = g.dist(p.x, p.y, e.x, e.y);
  if (after >= before - 5) throw new Error('jogadora não foi puxada para perto');
});

check('salto da Quimera cai e causa dano em área', () => {
  const { e, p } = chimeraDuel({ px: 500, py: 250, leapCd: 0 });
  let launched = false, landed = false;
  for (let i = 0; i < 240; i++) {
    g.updateChimera(e, 1 / 60);
    if (e.leapT > 0) launched = true;
    if (launched && e.leapT <= 0 && e.airOff === 0) { landed = true; break; }
  }
  if (!launched) throw new Error('salto não começou');
  if (!landed) throw new Error('salto não terminou');
  if (p.hp >= 100) throw new Error('queda do salto não causou dano');
  if (!e.leapTX || !e.leapTY) throw new Error('ponto de queda não foi marcado');
});

check('habilidades novas ficam desligadas no modo normal', () => {
  const { e } = chimeraDuel({ px: 620, py: 250, tailCd: 0, leapCd: 0 });
  g.__thayla.setThaylaMode(false);
  for (let i = 0; i < 300; i++) g.updateChimera(e, 1 / 60);
  if (e.tailWind > 0 || e.tailT > 0) throw new Error('rabo apareceu no modo normal');
  if (e.leapWind > 0 || e.leapT > 0) throw new Error('salto apareceu no modo normal');
  g.newGame(false);
});

/* ---- MODO THAYLA: outras criaturas ---- */

function thaylaRoom(id, pos) {
  g.newGame(true);
  g.loadRoom(id, pos || { x: 300, y: 300 });
  g.__thayla.setState('play');
  return g.__thayla.getRoom();
}

check('zumbi comum fica bem mais rápido no modo Thayla', () => {
  g.newGame(false);
  g.loadRoom('praca', { x: 300, y: 300 });
  const normal = g.__thayla.getRoom().enemies.find(e => e.type === 'walker');
  const room = thaylaRoom('praca', { x: 300, y: 300 });
  const hard = room.enemies.find(e => e.type === 'walker');
  if (!normal || !hard) throw new Error('zumbi não carregou');
  if (hard.speed < normal.speed * 2) {
    throw new Error('zumbi do modo Thayla não ficou bem mais rápido: ' + hard.speed);
  }
  g.newGame(false);
});

check('zumbi do modo Thayla desvia das duas primeiras balas', () => {
  const room = thaylaRoom('praca', { x: 300, y: 300 });
  const w = room.enemies.find(e => e.type === 'walker');
  const p = g.player;
  p.x = 200; p.y = 500; p.hp = 1000; p.maxhp = 1000; p.inv = 0;
  room.enemies.forEach(en => { if (en !== w) en.dead = true; });

  let spot = { x: 500, y: 300 };
  for (let y = 120; y < 460 && !spot.free; y += 20) {
    for (let x = 120; x < 900; x += 20) {
      if (!g.pointInSolid(x, y) && !g.pointInSolid(x - 12, y)) {
        spot = { x, y, free: true }; break;
      }
    }
  }
  w.x = spot.x; w.y = spot.y; w.awake = true; w.hp = w.maxhp; w.bulletDodges = 2;
  w.dodgeT = 0; w.atkCd = 999;

  function shootAt() {
    g.bullets.length = 0;
    g.bullets.push({ x: w.x - 8, y: w.y, vx: 360, vy: 0, life: 1, dmg: 20 });
    for (let i = 0; i < 6; i++) g.updateBullets(1 / 60);
  }

  const hp0 = w.hp;
  shootAt();
  if (w.hp !== hp0) throw new Error('primeira bala não foi desviada');
  if (w.bulletDodges !== 1) throw new Error('esquiva não consumiu a primeira bala');
  w.dodgeT = 0;
  shootAt();
  if (w.hp !== hp0) throw new Error('segunda bala não foi desviada');
  if (w.bulletDodges !== 0) throw new Error('esquiva não consumiu a segunda bala');
  w.dodgeT = 0;
  shootAt();
  if (w.hp >= hp0) throw new Error('terceira bala deveria acertar');

  g.__thayla.setThaylaMode(false);
  const nw = w;
  nw.hp = nw.maxhp; nw.bulletDodges = 2; nw.dodgeT = 0; nw.dead = false;
  g.bullets.length = 0;
  g.bullets.push({ x: nw.x - 8, y: nw.y, vx: 360, vy: 0, life: 1, dmg: 20 });
  const nhp = nw.hp;
  for (let i = 0; i < 6; i++) g.updateBullets(1 / 60);
  if (nw.hp >= nhp) throw new Error('zumbi normal não deveria desviar');
  g.newGame(false);
});

check('cão zumbi mutante fica mais rápido e forte no MODO THAYLA', () => {
  g.newGame(false);
  g.loadRoom('beco', { x: 200, y: 300 });
  const normal = g.__thayla.getRoom().enemies.find(e => e.type === 'dog');
  const room = thaylaRoom('beco', { x: 200, y: 300 });
  const hard = room.enemies.find(e => e.type === 'dog');
  if (!normal || !hard) throw new Error('cachorro mutante não carregou');
  if (hard.speed <= normal.speed * 1.15) throw new Error('cachorro do modo Thayla não ficou mais rápido');
  if (hard.hp <= normal.hp) throw new Error('cachorro do modo Thayla não ficou mais resistente');
  if (hard.dmg <= normal.dmg) throw new Error('mordida do cachorro não ficou mais forte');
  g.newGame(false);
});

check('cão zumbi mutante uiva, investe e morde', () => {
  const room = thaylaRoom('beco', { x: 200, y: 300 });
  const dog = room.enemies.find(e => e.type === 'dog');
  if (!dog) throw new Error('cachorro mutante não carregou');
  const p = g.player;
  p.x = 590; p.y = 250; p.hp = 100000; p.maxhp = 100000; p.inv = 0;
  dog.x = 500; dog.y = 250;
  dog.awake = false; dog.howled = false; dog.atkCd = 0; dog.pounceCd = 0;
  dog.atkWind = 0; dog.charging = false; dog.dash = 0; dog.stun = 0; dog.touchCd = 0;
  room.enemies.forEach(en => { if (en !== dog) en.dead = true; });

  let sawWind = false, sawDash = false;
  for (let i = 0; i < 120; i++) {
    g.updateBasicEnemy(dog, 1 / 60);
    if (dog.atkWind > 0) sawWind = true;
    if (dog.dash > 0) sawDash = true;
  }
  if (!dog.awake) throw new Error('cachorro não acordou');
  if (!sawWind) throw new Error('cachorro não preparou a investida');
  if (!sawDash) throw new Error('cachorro não investiu');
  if (p.hp >= 100000) throw new Error('investida do cachorro não mordeu');
  g.newGame(false);
});

check('cuspidor do modo Thayla cria poça de ácido que fere', () => {
  const room = thaylaRoom('hospital', { x: 400, y: 200 });
  const sp = room.enemies.find(e => e.type === 'spitter');
  if (!sp) throw new Error('cuspidor não carregou');
  const p = g.player;
  p.x = 400; p.y = 250; p.hp = 100; p.maxhp = 100; p.inv = 0;
  sp.x = 380; sp.y = 220; sp.volley = 1;
  g.ebullets.length = 0;
  g.__thayla.getAcidPools().length = 0;
  g.spitterSpit(sp);
  const glob = g.ebullets.find(b => b.kind === 'glob');
  if (!glob) throw new Error('cuspidor não cuspiu a bolha de ácido');
  g.updateEbullets(glob.dur + 0.05);
  const pools = g.__thayla.getAcidPools();
  if (!pools.length) throw new Error('poça de ácido não nasceu');
  p.x = pools[0].x; p.y = pools[0].y; p.hp = 100; p.inv = 0;
  for (let i = 0; i < 120; i++) g.updateAcidPools(1 / 60);
  if (p.hp >= 100) throw new Error('poça de ácido não causou dano');

  g.__thayla.setThaylaMode(false);
  g.ebullets.length = 0;
  g.__thayla.getAcidPools().length = 0;
  sp.volley = 1;
  g.spitterSpit(sp);
  if (g.ebullets.some(b => b.kind === 'glob')) throw new Error('poça apareceu no modo normal');
  if (g.__thayla.getAcidPools().length) throw new Error('poça nasceu no modo normal');
  g.newGame(false);
});

check('mutante explode ao morrer no modo Thayla', () => {
  const room = thaylaRoom('praca', { x: 600, y: 560 });
  const brute = room.enemies.find(e => e.type === 'brute');
  if (!brute) throw new Error('brute não carregou');
  const p = g.player;
  p.hp = 100; p.maxhp = 100; p.inv = 0;
  p.x = brute.x + 20; p.y = brute.y;
  brute.mutateChance = 1;
  g.__thayla.getShockwaves().length = 0;
  const originalRandom = Math.random;
  try {
    Math.random = () => 0;
    g.hurtEnemy(brute, 999, 1, 0);
    if (!brute.transformPending) throw new Error('brute não iniciou a mutação');
    g.updateEnemies(0.6);
  } finally {
    Math.random = originalRandom;
  }
  if (!g.__thayla.getShockwaves().length) throw new Error('explosão não aconteceu');
  if (p.hp >= 100) throw new Error('explosão não feriu a jogadora');
  g.updateEnemies(0.3);
  if (!brute.transformed) throw new Error('brute não reviveu depois da explosão');
  if (brute.maxhp < 300) throw new Error('mutante do modo Thayla não ficou mais forte');

  g.__thayla.setThaylaMode(false);
  g.__thayla.getShockwaves().length = 0;
  const b2 = g.__thayla.getRoom().enemies.find(e => e.type === 'brute' && !e.dead);
  if (b2) {
    b2.mutateChance = 1; b2.fuseT = 0;
    const hpBefore = p.hp;
    g.hurtEnemy(b2, 999, 1, 0);
    g.updateEnemies(1);
    if (g.__thayla.getShockwaves().length) throw new Error('explosão apareceu no modo normal');
    if (p.hp < hpBefore) throw new Error('explosão feriu no modo normal');
  }
  g.newGame(false);
});

check('tutorial PC completo', () => {
  g.beginTutorial('menu');
  step(2);
  if (g.__thayla.getState() !== 'tutorial') throw new Error('tutorial não abriu');
  for (let i = 0; i < g.TUT_STEPS.length; i++) {
    const s = g.TUT_STEPS[i];
    step(20);
    if (s.action === 'hold') {
      hold('KeyD', true); step(2); hold('KeyD', false);
    } else if (s.action === 'moveMouse') {
      g.Input.mouse.cx = (g.Input.mouse.x + 70) * g.Render.scale + g.Render.ox;
      g.Input.mouse.cy = (g.Input.mouse.y + 40) * g.Render.scale + g.Render.oy;
      step(2);
    } else if (s.action === 'click') {
      g.Input.mouse.clicked = true; step(1);
    } else if (s.action === 'hit') {
      press(s.key); step(1);
    }
    step(48);
    if (g.__thayla.getState() === 'title' && i < g.TUT_STEPS.length - 1) {
      throw new Error('tutorial saiu no passo ' + i);
    }
  }
  if (g.__thayla.getState() !== 'title') throw new Error('não voltou ao título: ' + g.__thayla.getState());
  if (!g.localStorage.getItem('thayla_tut_done')) throw new Error('conclusão não foi salva');
});
check('abertura narrada inicia e libera o controle', () => {
  g.backToTitle();
  g.titleChoose('new');
  step(2);
  if (g.__thayla.getState() !== 'opening') throw new Error('abertura não abriu: ' + g.__thayla.getState());
  for (let i = 0; i < g.LORE.opening.length; i++) { press('Enter'); step(2); }
  if (g.__thayla.getState() !== 'play') throw new Error('abertura não liberou o jogo: ' + g.__thayla.getState());
  if (g.__thayla.getRoom().id !== 'rua') throw new Error('jogo não começou na rua');
});

check('new game', () => g.newGame());
check('intro dialogue frames', () => step(10));

check('tela preenchida em diferentes proporções', () => {
  g.innerWidth = 1600;
  g.innerHeight = 720;
  g.resizeCanvas();
  step(2);
  if (g.VIEW_W <= 480 || g.VIEW_H !== 270) throw new Error('viewport lógico não expandiu: ' + g.VIEW_W + 'x' + g.VIEW_H);
  if (g.Render.ox !== 0 || g.Render.oy !== 0) throw new Error('render ainda possui barras');
  if (g.Render.scale * g.VIEW_W < g.innerWidth || g.Render.scale * g.VIEW_H < g.innerHeight) {
    throw new Error('render não cobre a tela');
  }
  g.innerWidth = 720;
  g.innerHeight = 900;
  g.resizeCanvas();
  step(2);
  if (g.VIEW_W !== 480 || g.VIEW_H <= 270) throw new Error('viewport lógico não expandiu na vertical: ' + g.VIEW_W + 'x' + g.VIEW_H);
  if (g.Render.ox !== 0 || g.Render.oy !== 0) throw new Error('render ainda possui barras no formato vertical');
  if (g.Render.scale * g.VIEW_W < g.innerWidth || g.Render.scale * g.VIEW_H < g.innerHeight) {
    throw new Error('render não cobre a tela no formato vertical');
  }
  g.innerWidth = 1280;
  g.innerHeight = 720;
  g.resizeCanvas();
  step(1);
});

log('estado:', g.__thayla.getState(), '| sala:', g.__thayla.getRoom() && g.__thayla.getRoom().id);

// avança diálogo inicial
for (let i = 0; i < 40; i++) {
  press('KeyE');
  step(1);
  press('Space');
  step(1);
}
check('dialogo inicial termina', () => {
  if (g.__thayla.getState() !== 'play') throw new Error('estado=' + g.__thayla.getState());
});

const p = g.__thayla.player;
const startX = p.x;

check('HUD mostra vida como percentual da vida máxima', () => {
  const oldHp = p.hp, oldMaxHp = p.maxhp;
  const drawn = [];
  const originalFillText = g.GCTX.fillText;
  try {
    p.maxhp = 120;
    p.hp = 120;
    g.GCTX.fillText = text => drawn.push(String(text));
    g.drawHUD(g.GCTX);
  } finally {
    p.hp = oldHp;
    p.maxhp = oldMaxHp;
    g.GCTX.fillText = originalFillText;
  }
  if (!drawn.includes('100%')) throw new Error('vida cheia não foi mostrada como 100%');
  if (drawn.includes('120%')) throw new Error('vida máxima foi mostrada como 120%');
});

check('movimento', () => {
  const originalFootstep = g.Sfx.footstep;
  let footstepCount = 0;
  g.Sfx.footstep = () => { footstepCount++; };
  hold('KeyD', true);
  step(60);
  hold('KeyD', false);
  g.Sfx.footstep = originalFootstep;
  if (!(p.x > startX + 20)) throw new Error('x não avançou: ' + p.x);
  if (footstepCount < 2) throw new Error('passos não tocaram durante o movimento');
});

check('controles touch', () => {
  const before = p.x;
  g.Input.touch.moveX = -1;
  step(30);
  g.Input.touch.moveX = 0;
  if (!(p.x < before - 20)) throw new Error('analógico não moveu: ' + p.x);

  g.Input.touch.down.KeyF = true;
  g.Input.touch.pressed.KeyF = true;
  if (!g.Input.key('KeyF') || !g.Input.hit('KeyF')) throw new Error('ação touch não foi reconhecida');
  g.Input.touch.down.KeyF = false;
  g.Input.touch.pressed = {};
});

check('tiro', () => {
  const before = g.__thayla.inv().ammo9;
  g.__canvas.dispatchEvent({
    type: 'pointerdown', pointerType: 'touch', pointerId: 1,
    clientX: 640, clientY: 360, preventDefault() {}
  });
  step(20);
  g.__canvas.dispatchEvent({ type: 'pointerup', pointerId: 1 });
  if (g.__thayla.inv().ammo9 >= before) throw new Error('munição não baixou');
});
step(30);

check('inventário abre/fecha', () => {
  press('Tab'); step(1); g.Input.pressed = {};
  if (g.__thayla.getState() !== 'inv') throw new Error('não abriu: ' + g.__thayla.getState());
  press('Tab'); step(1);
  if (g.__thayla.getState() !== 'play') throw new Error('não fechou: ' + g.__thayla.getState());
});

check('inventário centralizado e fecha por toque', () => {
  g.openInventory();
  step(1);
  if (!g.invPanel || Math.abs(g.invPanel.x + g.invPanel.w / 2 - g.VIEW_W / 2) > 1 ||
      Math.abs(g.invPanel.y + g.invPanel.h / 2 - g.VIEW_H / 2) > 1) {
    throw new Error('inventário fora do centro');
  }
  g.Input.mouse.cx = (g.invCloseRect.x + g.invCloseRect.w / 2) * g.Render.scale + g.Render.ox;
  g.Input.mouse.cy = (g.invCloseRect.y + g.invCloseRect.h / 2) * g.Render.scale + g.Render.oy;
  g.Input.mouse.clicked = true;
  step(1);
  g.Input.mouse.clicked = false;
  if (g.__thayla.getState() !== 'play') throw new Error('toque não fechou o inventário');
});

check('mapa abre, marca salas e fecha', () => {
  g.loadRoom('rua', { x: 300, y: 390 });
  g.__thayla.setState('play');
  press('KeyM'); step(1);
  if (g.__thayla.getState() !== 'map') throw new Error('mapa não abriu');
  g.loadRoom('praca', { x: 600, y: 560 });
  g.openMap();
  g.render();
  if (!g.visitedRooms || !g.visitedRooms.rua || !g.visitedRooms.praca) {
    throw new Error('mapa não registrou as salas visitadas');
  }
  press('Escape'); step(1);
  if (g.__thayla.getState() !== 'play') throw new Error('mapa não fechou');
});

check('mapa lista todas as salas e rotas', () => {
  const roomIds = Object.keys(g.ROOMS);
  const nodeIds = Object.keys(g.MAP_NODES);
  if (nodeIds.length !== roomIds.length) {
    throw new Error('mapa com ' + nodeIds.length + ' nós para ' + roomIds.length + ' salas');
  }
  for (const id of roomIds) {
    const node = g.MAP_NODES[id];
    if (!node) throw new Error('sala fora do mapa: ' + id);
    if (node.x < 0 || node.x > 1 || node.y < 0 || node.y > 1) {
      throw new Error('nó fora da área: ' + id);
    }
    for (const door of (g.ROOMS[id].doors || [])) {
      if (!g.MAP_NODES[door.to]) throw new Error('rota sem destino: ' + id + ' -> ' + door.to);
      const back = g.ROOMS[door.to].doors.find(d => d.id === door.toDoor);
      if (!back || back.to !== id) throw new Error('rota sem retorno: ' + id + ' -> ' + door.to);
    }
  }

  g.loadRoom('rua', { x: 300, y: 390 });
  g.openMap();
  g.render();
  if (g.mapNodeRects.length < 4) throw new Error('mapa não marcou a sala e os vizinhos');

  const rect = g.mapNodeRects.find(r => r.id === 'delegacia');
  if (!rect) throw new Error('delegacia não apareceu no mapa');
  const oldCx = g.Input.mouse.cx, oldCy = g.Input.mouse.cy;
  g.Input.mouse.cx = (rect.x + rect.w / 2) * g.Render.scale + g.Render.ox;
  g.Input.mouse.cy = (rect.y + rect.h / 2) * g.Render.scale + g.Render.oy;
  step(1);
  if (g.mapSelected !== 'delegacia') throw new Error('mouse não selecionou a sala');

  g.Input.mouse.cx = oldCx;
  g.Input.mouse.cy = oldCy;
  press('Escape'); step(1);
  if (g.__thayla.getState() !== 'play') throw new Error('mapa não fechou');
});

check('pausa, volume, mudo e controles', () => {
  const originalVolume = g.Sfx.getVolume();
  g.__thayla.setState('play');
  press('Escape'); step(1);
  if (g.__thayla.getState() !== 'pause') throw new Error('Esc não abriu a pausa');

  const x = p.x;
  hold('KeyD', true); step(20); hold('KeyD', false);
  if (p.x !== x) throw new Error('jogo continuou rodando pausado');

  press('ArrowDown'); step(1);
  press('ArrowRight'); step(1);
  if (g.Sfx.getVolume() <= originalVolume) throw new Error('volume não aumentou');
  press('ArrowDown'); step(1);
  press('Enter'); step(1);
  if (!g.Sfx.isMuted()) throw new Error('opção mudo não funcionou');
  press('Escape'); step(1);
  if (g.__thayla.getState() !== 'play') throw new Error('Esc não retomou o jogo');

  g.Sfx.setMuted(false);
  g.Sfx.setVolume(originalVolume);
});

log('--- salas ---');
const rooms = ['delegacia', 'arquivo', 'praca', 'farmacia', 'hospital', 'tunel', 'esgoto', 'estacao', 'laboratorio', 'terraco', 'beco', 'galpao'];
for (const r of rooms) {
  check('carrega/renderiza ' + r, () => {
    g.loadRoom(r, null);
    g.__thayla.setState('play');
    step(6);
    if (!g.__thayla.getRoom() || g.__thayla.getRoom().id !== r) throw new Error('sala errada');
  });
  // fecha diálogos da sala
  for (let i = 0; i < 24; i++) {
    press('KeyE'); step(1);
    press('Space'); step(1);
  }
}

check('rotas de exploração conectadas e depósito trancado', () => {
  const routes = [
    ['rua', 'rua_beco', 'beco', 'beco_rua'],
    ['beco', 'beco_praca', 'praca', 'praca_beco'],
    ['beco', 'beco_galpao', 'galpao', 'galpao_beco']
  ];
  for (const [fromId, doorId, toId, returnId] of routes) {
    const door = g.ROOMS[fromId].doors.find(d => d.id === doorId);
    const reverse = g.ROOMS[toId].doors.find(d => d.id === returnId);
    if (!door || !reverse || door.to !== toId || door.toDoor !== returnId ||
        reverse.to !== fromId || reverse.toDoor !== doorId) {
      throw new Error('rota incompleta: ' + fromId + ' -> ' + toId);
    }
  }
  if (g.ROOMS.beco.doors.find(d => d.id === 'beco_galpao').lock !== 'crowbar') {
    throw new Error('depósito deveria exigir pé de cabra');
  }
  g.loadRoom('beco', { x: 400, y: 200 });
  g.__thayla.setState('play');
  g.__thayla.flags().crowbar = false;
  const depotDoor = g.ROOMS.beco.doors.find(d => d.id === 'beco_galpao');
  g.useDoor(depotDoor);
  if (g.__thayla.getRoom().id !== 'beco') throw new Error('depósito abriu sem pé de cabra');
  g.__thayla.flags().crowbar = true;
  g.useDoor(depotDoor);
  step(50);
  if (g.__thayla.getRoom().id !== 'galpao') throw new Error('rota não entrou no depósito');
  g.useDoor(g.ROOMS.galpao.doors[0]);
  step(50);
  if (g.__thayla.getRoom().id !== 'beco') throw new Error('saída do depósito não funcionou');
});

check('novas rotas: arquivo e estação de tratamento', () => {
  const routes = [
    ['delegacia', 'delegacia_arquivo', 'arquivo', 'arquivo_delegacia'],
    ['rua', 'rua_delegacia', 'delegacia', 'delegacia_rua'],
    ['delegacia', 'delegacia_hospital', 'hospital', 'hospital_delegacia'],
    ['esgoto', 'esgoto_estacao', 'estacao', 'estacao_esgoto'],
    ['estacao', 'estacao_lab', 'laboratorio', 'lab_estacao'],
    ['hospital', 'hospital_tunnel', 'tunel', 'tunel_hospital'],
    ['tunel', 'tunel_estacao', 'estacao', 'estacao_tunel']
  ];
  for (const [fromId, doorId, toId, returnId] of routes) {
    const door = g.ROOMS[fromId].doors.find(d => d.id === doorId);
    const reverse = g.ROOMS[toId].doors.find(d => d.id === returnId);
    if (!door || !reverse || door.to !== toId || door.toDoor !== returnId ||
        reverse.to !== fromId || reverse.toDoor !== doorId) {
      throw new Error('rota incompleta: ' + fromId + ' -> ' + toId);
    }
  }
  for (const [roomId, room] of Object.entries(g.ROOMS)) {
    for (const door of room.doors || []) {
      for (const wall of room.walls) {
        const overlaps = door.x < wall[0] + wall[2] && door.x + door.w > wall[0] &&
          door.y < wall[1] + wall[3] && door.y + door.h > wall[1];
        if (overlaps) throw new Error('porta bloqueada pela parede: ' + roomId + '/' + door.id);
      }
    }
  }
  if (g.ROOMS.rua.doors.some(d => d.to === 'hospital')) {
    throw new Error('o hospital deve ser acessado pela delegacia');
  }

  const mainRoute = [
    ['rua', 'rua_delegacia', 'delegacia'],
    ['delegacia', 'delegacia_hospital', 'hospital'],
    ['hospital', 'hospital_tunnel', 'tunel'],
    ['tunel', 'tunel_estacao', 'estacao'],
    ['estacao', 'estacao_lab', 'laboratorio']
  ];
  const flags = g.__thayla.flags();
  flags.hospital_radio = flags.pump_on = flags.keycard = true;
  for (const [fromId, doorId, toId] of mainRoute) {
    g.loadRoom(fromId, null);
    g.__thayla.setState('play');
    const door = g.ROOMS[fromId].doors.find(d => d.id === doorId);
    g.useDoor(door);
    step(50);
    if (g.__thayla.getRoom().id !== toId) {
      throw new Error('trajeto principal desviou: ' + fromId + ' -> ' + toId);
    }
  }

  const f = g.__thayla.flags();
  g.loadRoom('hospital', { x: 400, y: 430 });
  g.__thayla.setState('play');
  f.hospital_radio = false;
  g.useInteract({ t: 'radio' });
  if (!f.hospital_radio) throw new Error('central de emergência não liberou o túnel');
  for (let i = 0; i < 20 && g.__thayla.getState() === 'doc'; i++) {
    press('KeyE'); step(1);
  }
  g.__thayla.setState('play');

  g.loadRoom('estacao', { x: 480, y: 300 });
  g.__thayla.setState('play');
  f.pump_on = false;
  f.keycard = false;
  const labDoor = g.ROOMS.estacao.doors.find(d => d.id === 'estacao_lab');
  g.useDoor(labDoor);
  step(50);
  if (g.__thayla.getRoom().id !== 'estacao') throw new Error('comporta abriu sem purga');

  g.useInteract({ t: 'pump' });
  if (!f.pump_on) throw new Error('bomba de purga não ativou');
  for (let i = 0; i < 20 && g.__thayla.getState() === 'dialogue'; i++) {
    press('KeyE'); step(1);
  }
  g.__thayla.setState('play');
  g.loadRoom('estacao', { x: 480, y: 300 });
  f.pump_on = true; f.keycard = false;
  g.useDoor(labDoor);
  step(50);
  if (g.__thayla.getRoom().id !== 'estacao') throw new Error('comporta abriu sem cartão');

  f.keycard = true;
  g.useDoor(labDoor);
  step(60);
  if (g.__thayla.getRoom().id !== 'laboratorio') throw new Error('comporta não abriu com purga e cartão');
});

log('--- guia de missão ---');
check('guia aponta para a delegacia no início e desenha a seta', () => {
  g.backToTitle();
  g.newGame();
  g.__thayla.setState('play');
  const target = g.missionTarget();
  if (!target || target.room !== 'delegacia') throw new Error('alvo inicial errado');
  const wp = g.guideWaypoint(target);
  const door = g.ROOMS.rua.doors.find(d => d.id === 'rua_delegacia');
  if (!wp || wp.x !== door.ix || wp.y !== door.iy) throw new Error('seta não aponta para a porta da delegacia');

  const drawn = [];
  const originalFillText = g.CTX.fillText;
  g.CTX.fillText = text => drawn.push(String(text));
  try { g.render(); }
  finally { g.CTX.fillText = originalFillText; }
  if (!drawn.some(text => text.indexOf('DELEGACIA') >= 0)) throw new Error('rótulo do guia não foi desenhado');
});

check('guia acompanha cartão, chave, senha e armário', () => {
  const f = g.__thayla.flags();
  g.loadRoom('delegacia', { x: 480, y: 400 });
  g.__thayla.setState('play');
  f.seen_delegacia = true;
  f.keycard = false;
  f.key_farmacia = false;
  f.reagent = false;
  f.locker_open = false;
  delete g.docs.senha;

  let target = g.missionTarget();
  if (!target || target.label !== 'CARTÃO R.P.D.') throw new Error('guia não apontou para o cartão');
  let wp = g.guideWaypoint(target);
  if (!wp || wp.x !== 726 || wp.y !== 342) throw new Error('coordenada do cartão errada');

  f.keycard = true;
  target = g.missionTarget();
  if (!target || target.label !== 'CHAVE DA FARMÁCIA') throw new Error('guia não apontou para a chave');
  wp = g.guideWaypoint(target);
  if (!wp || wp.x !== 900 || wp.y !== 226) throw new Error('coordenada da chave errada');

  f.key_farmacia = true;
  target = g.missionTarget();
  if (!target || target.label !== 'ANOTAÇÃO NO MONITOR') throw new Error('guia não apontou para a senha');

  g.docs.senha = true;
  target = g.missionTarget();
  if (!target || target.label !== 'ARMÁRIO DE EVIDÊNCIAS') throw new Error('guia não apontou para o armário');

  f.locker_open = true;
  target = g.missionTarget();
  if (!target || target.label !== 'CENTRAL DE EMERGÊNCIA') throw new Error('guia não apontou para o rádio');
  wp = g.guideWaypoint(target);
  if (!wp || !wp.door || wp.door.id !== 'delegacia_hospital') throw new Error('rota até o hospital errada');
});

check('guia acompanha energia, sangue, reagente, núcleo e síntese', () => {
  const f = g.__thayla.flags();
  f.keycard = true;
  f.key_farmacia = true;
  f.reagent = false;
  f.locker_open = true;
  f.hospital_radio = true;
  f.seen_estacao = true;
  f.pump_on = true;
  f.power = false;
  f.fuse = true;
  f.blood = false;
  f.core = false;
  f.cure = false;
  f.raul_done = false;
  f.seen_lab = true;

  g.loadRoom('laboratorio', { x: 400, y: 400 });
  g.__thayla.setState('play');

  let target = g.missionTarget();
  if (!target || target.label !== 'QUADRO DE FUSÍVEIS') throw new Error('guia não apontou para os fusíveis');

  f.power = true;
  target = g.missionTarget();
  if (!target || target.label !== 'CÂMARA FRIA') throw new Error('guia não apontou para a câmara fria');

  f.blood = true;
  target = g.missionTarget();
  if (!target || target.label !== 'REAGENTE A-3') throw new Error('guia não apontou para o reagente');
  let wp = g.guideWaypoint(target);
  if (!wp || !wp.door || wp.door.id !== 'lab_estacao') throw new Error('rota até a farmácia errada');

  f.reagent = true;
  target = g.missionTarget();
  if (!target || target.label !== 'NÚCLEO DA RAINHA') throw new Error('guia não apontou para o núcleo');
  wp = g.guideWaypoint(target);
  if (!wp || !wp.door || wp.door.id !== 'lab_estacao') throw new Error('rota até o esgoto errada');

  f.core = true;
  target = g.missionTarget();
  if (!target || target.label !== 'CENTRÍFUGA') throw new Error('guia não apontou para a centrífuga');
  wp = g.guideWaypoint(target);
  if (!wp || wp.x !== 475 || wp.y !== 274) throw new Error('coordenada da centrífuga errada');

  f.cure = true;
  target = g.missionTarget();
  if (!target || target.label !== 'ELEVADOR') throw new Error('guia não apontou para o elevador');
  wp = g.guideWaypoint(target);
  if (!wp || wp.x !== 894 || wp.y !== 128) throw new Error('coordenada do elevador errada');
});

check('guia evita porta trancada e escolhe rota curta quando liberada', () => {
  const f = g.__thayla.flags();
  f.seen_delegacia = true;
  f.keycard = true;
  f.key_farmacia = true;
  f.locker_open = true;
  f.hospital_radio = true;
  f.seen_estacao = true;
  f.pump_on = true;
  f.power = false;
  f.fuse = true;
  f.crowbar = false;

  g.loadRoom('rua', { x: 110, y: 340 });
  g.__thayla.setState('play');
  const lab = { room: 'laboratorio', x: 77, y: 66, label: 'TESTE' };

  let wp = g.guideWaypoint(lab);
  if (!wp || !wp.door || wp.door.id !== 'rua_delegacia') {
    throw new Error('guia deveria evitar o bueiro trancado');
  }

  f.crowbar = true;
  wp = g.guideWaypoint(lab);
  if (!wp || !wp.door || wp.door.id !== 'rua_praca') {
    throw new Error('guia deveria usar a rota curta pelo bueiro');
  }
});

check('guia aponta para Raul no terraço', () => {
  const f = g.__thayla.flags();
  f.cure = true;
  f.raul_done = false;
  f.raul_intro = true;
  g.loadRoom('terraco', { x: 400, y: 400 });
  g.__thayla.setState('play');
  const raul = g.__thayla.getRoom().enemies.find(e => e.type === 'raul' && !e.dead);
  if (!raul) throw new Error('Raul não nasceu no terraço');
  const target = g.missionTarget();
  if (!target || target.label !== 'RAUL') throw new Error('guia não apontou para Raul');
  const wp = g.guideWaypoint(target);
  if (!wp || wp.x !== raul.x || wp.y !== raul.y) throw new Error('coordenada de Raul errada');
});

check('caixote derrubado por tiro, loot e persistência', () => {
  g.loadRoom('rua', { x: 300, y: 390 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const crate = room.breakables.find(c => c.crateId === 'rua_supplies');
  if (!crate) throw new Error('caixote não carregou');
  crate.hp = 1;
  g.bullets.push({
    x: crate.x - 4, y: crate.y + crate.h / 2,
    vx: 100, vy: 0, life: 1, dmg: 20
  });
  g.updateBullets(0.1);
  if (!crate.broken) throw new Error('tiro não quebrou o caixote');
  const drop = room.items.find(it => it.uid === 'drop_rua_supplies');
  if (!drop || drop.t !== 'ammo9') throw new Error('munição não apareceu');
  const ammoBefore = g.__thayla.inv().ammo9;
  g.loadRoom('delegacia', { x: 480, y: 400 });
  g.loadRoom('rua', { x: 300, y: 390 });
  const persistedDrop = g.__thayla.getRoom().items.find(it => it.uid === 'drop_rua_supplies');
  if (!g.__thayla.getRoom().breakables.find(c => c.crateId === 'rua_supplies').broken || !persistedDrop) {
    throw new Error('caixote ou munição não persistiu ao trocar de sala');
  }
  g.takeItem(persistedDrop);
  if (g.__thayla.inv().ammo9 !== ammoBefore + persistedDrop.n) {
    throw new Error('munição não foi coletada');
  }
  g.saveGame();
  g.backToTitle();
  g.loadGame();
  if (g.__thayla.getRoom().items.some(it => it.uid === 'drop_rua_supplies')) {
    throw new Error('loot coletado reapareceu após save/load');
  }
});

log('--- armas e bosses ---');
check('M14 é coletada na delegacia, troca com Q e gasta 7.62', () => {
  g.newGame(false);
  g.loadRoom('delegacia', { x: 610, y: 300 });
  g.__thayla.setState('play');
  const pickup = g.__thayla.getRoom().items.find(it => it.t === 'm14');
  if (!pickup) throw new Error('M14 não apareceu na delegacia');

  const inv = g.__thayla.inv();
  const ammoBefore = inv.ammo762;
  g.takeItem(pickup);
  if (!inv.m14 || inv.weapon !== 'm14') throw new Error('M14 não foi equipada ao coletar');
  if (inv.ammo762 < ammoBefore + 30) throw new Error('M14 não trouxe munição 7.62');

  press('KeyQ'); step(1); g.Input.pressed = {};
  if (inv.weapon !== 'gun') throw new Error('Q não alternou para a pistola');
  press('KeyQ'); step(1); g.Input.pressed = {};
  if (inv.weapon !== 'm14') throw new Error('Q não voltou para a M14');

  const ammo = inv.ammo762;
  g.bullets.length = 0;
  g.player.shootCd = 0;
  g.shoot();
  if (inv.ammo762 !== ammo - 1) throw new Error('tiro da M14 não gastou munição 7.62');
  if (!g.bullets.some(b => b.dmg === 58)) throw new Error('dano da M14 está errado');
  g.newGame(false);
});

check('caixote de 7.62 rende munição extra', () => {
  g.newGame(false);
  g.loadRoom('hospital', { x: 470, y: 300 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const crate = room.breakables.find(c => c.crateId === 'hospital_supplies_2');
  if (!crate) throw new Error('caixote de 7.62 não carregou');
  crate.hp = 1;
  g.bullets.push({
    x: crate.x - 4, y: crate.y + crate.h / 2,
    vx: 100, vy: 0, life: 1, dmg: 20
  });
  g.updateBullets(0.1);
  const drop = room.items.find(it => it.uid === 'drop_hospital_supplies_2');
  if (!drop || drop.t !== 'ammo762') throw new Error('loot 7.62 não apareceu');
  if (drop.n !== Math.ceil(18 * g.CRATE_AMMO_MULT)) {
    throw new Error('loot 7.62 sem o multiplicador de munição: ' + drop.n);
  }
  g.newGame(false);
});

check('bazuca do terraço tem um foguete e explode em área', () => {
  g.newGame(false);
  g.loadRoom('terraco', { x: 400, y: 404 });
  g.__thayla.setState('play');
  const pickup = g.__thayla.getRoom().items.find(it => it.uid === 'terraco_bazooka');
  if (!pickup || pickup.t !== 'bazooka' || pickup.n !== 1) {
    throw new Error('bazuca não apareceu no terraço');
  }

  const inv = g.__thayla.inv();
  g.takeItem(pickup);
  if (!inv.bazooka || inv.rocket !== 1) throw new Error('bazuca não deu exatamente 1 foguete');

  inv.weapon = 'bazooka';
  g.bullets.length = 0;
  g.player.shootCd = 0;
  g.shoot();
  if (inv.rocket !== 0) throw new Error('disparo da bazuca não gastou o foguete');
  if (!g.bullets.some(b => b.kind === 'rocket' && b.explosive)) {
    throw new Error('bazuca não gerou um foguete explosivo');
  }

  g.loadRoom('delegacia', { x: 480, y: 400 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const walkers = room.enemies.filter(e => e.type === 'walker');
  if (walkers.length < 2) throw new Error('faltam zumbis para o teste de área');
  walkers[0].x = 300; walkers[0].y = 300;
  walkers[0].hp = walkers[0].maxhp = 500;
  walkers[1].x = 620; walkers[1].y = 300;
  walkers[1].hp = walkers[1].maxhp = 500;
  const farHp = walkers[1].hp;

  g.rocketExplode(300, 300, { radius: 104, dmg: 280, min: 120 });
  if (walkers[0].hp >= 500) throw new Error('explosão não feriu o zumbi próximo');
  if (walkers[1].hp !== farHp) throw new Error('explosão feriu fora do raio');
  g.newGame(false);
});

check('rainha e Raul têm vida alta', () => {
  g.newGame(false);
  g.loadRoom('esgoto', { x: 512, y: 400 });
  const queen = g.__thayla.getRoom().enemies.find(e => e.type === 'queen');
  if (!queen || queen.maxhp < 3000) throw new Error('vida da rainha não foi aumentada');

  g.loadRoom('terraco', { x: 400, y: 404 });
  const raul = g.__thayla.getRoom().enemies.find(e => e.type === 'raul' && !e.dead);
  if (!raul || raul.form !== 'human' || raul.maxhp < 3000) {
    throw new Error('vida do Raul humano não foi aumentada');
  }
  g.newGame(false);
});

check('retry nas arenas reabastece munição e devolve o foguete', () => {
  g.newGame(false);
  const f = g.__thayla.flags();
  f.raul_done = false;
  f.raul_intro = true;
  f.raul_fight = true;
  f.raul_transformed = false;
  g.loadRoom('terraco', { x: 400, y: 400 });
  g.__thayla.setState('play');

  const inv = g.__thayla.inv();
  inv.m14 = true;
  inv.bazooka = true;
  inv.ammo9 = 0;
  inv.shell = 0;
  inv.ammo762 = 0;
  inv.rocket = 0;
  inv.herb = 0;

  g.retry();
  if (inv.ammo9 < 54 || inv.shell < 16 || inv.ammo762 < 36) {
    throw new Error('retry não reabasteceu munição');
  }
  if (inv.rocket !== 1) throw new Error('retry não devolveu o foguete');
  if (inv.herb < 2) throw new Error('retry não devolveu ervas');
  if (f.raul_fight || f.raul_transformed) {
    throw new Error('retry não reiniciou os flags do Raul');
  }
  g.newGame(false);
});

log('--- quimera ---');
check('inimigos e itens não nascem dentro de sólidos', () => {
  for (const id of Object.keys(g.ROOMS)) {
    g.loadRoom(id, null);
    const r = g.__thayla.getRoom();
    for (const e of r.enemies) {
      const box = { x: e.x - e.hw, y: e.y - e.hh, w: e.hw * 2, h: e.hh * 2 };
      for (const s of r.solids) {
        if (box.x < s.x + s.w && box.x + box.w > s.x &&
          box.y < s.y + s.h && box.y + box.h > s.y) {
          throw new Error(id + ': ' + e.type + ' nasce em sólido');
        }
      }
    }
    for (const it of r.items) {
      const box = { x: it.x - 2, y: it.y - 2, w: 4, h: 4 };
      for (const s of r.solids) {
        if (box.x < s.x + s.w && box.x + box.w > s.x &&
          box.y < s.y + s.h && box.y + box.h > s.y) {
          throw new Error(id + ': item ' + it.t + ' (' + it.uid + ') nasce em sólido');
        }
      }
    }
  }
});

check('save v1 da delegacia migra sem perder chaves', () => {
  const save = {
    v: 1, roomId: 'delegacia', x: 480, y: 400, hp: 100, maxhp: 100,
    flags: { keycard: true, key_farmacia: false },
    inv: { ammo9: 12, shell: 0, herb: 0, weapon: 'gun', shotgun: false },
    docs: {}, objective: '',
    world: { delegacia: { taken: { i0: true, i2: true, i5: true }, killed: {}, broken: {} } },
    visitedRooms: {}
  };
  g.localStorage.setItem('thayla_save', JSON.stringify(save));
  g.loadGame();
  const r = g.__thayla.getRoom();
  if (r.items.some(it => it.uid === 'd_keycard')) throw new Error('cartão já obtido reapareceu');
  if (!r.items.some(it => it.uid === 'd_keyfarm')) throw new Error('chave da farmácia sumiu');
  if (r.items.some(it => it.uid === 'd_ammo9_a')) throw new Error('munição já coletada reapareceu');
  if (!r.items.some(it => it.uid === 'd_herb')) throw new Error('erva sumiu');
  g.localStorage.removeItem('thayla_save');
});

check('quimera dropa soro e persiste', () => {
  g.loadRoom('delegacia', { x: 480, y: 468 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const ch = room.enemies.find(e => e.type === 'chimera');
  if (!ch) throw new Error('quimera não spawnou');
  if (ch.maxhp !== 620 || ch.hw !== 17) throw new Error('stats da quimera errados');
  ch.awake = true;
  for (let i = 0; i < 8 && !ch.dead; i++) g.hurtEnemy(ch, 120, 1, 0);
  if (!ch.dead) throw new Error('quimera não morreu');
  if (!g.__thayla.flags().chimera_dead) throw new Error('flag da quimera ausente');
  const drop = room.items.find(it => it.uid === 'chimera_loot');
  if (!drop || drop.t !== 'serum') throw new Error('soro não apareceu');
  const maxBefore = p.maxhp;
  const ammoBefore = g.__thayla.inv().ammo9;
  g.takeItem(drop);
  if (p.maxhp !== maxBefore + 20) throw new Error('soro não aumentou a vida máxima');
  if (g.__thayla.inv().ammo9 !== ammoBefore + 24) throw new Error('soro não deu munição');
  g.loadRoom('rua', { x: 110, y: 340 });
  g.loadRoom('delegacia', { x: 480, y: 468 });
  const again = g.__thayla.getRoom();
  if (again.enemies.some(e => e.type === 'chimera')) throw new Error('quimera respawnou');
  if (again.items.some(it => it.uid === 'chimera_loot')) throw new Error('soro reapareceu');
  g.saveGame();
  g.backToTitle();
  g.loadGame();
  if (p.maxhp !== maxBefore + 20) throw new Error('vida máxima não persistiu');
});

log('--- documentos ---');
check('abre e fecha doc', () => {
  g.openDoc('boletim', 'play');
  step(4);
  press('Escape'); step(1);
  if (g.__thayla.getState() !== 'play') throw new Error('doc não fechou');
});

check('toque no X fecha documento', () => {
  g.openDoc('boletim', 'play');
  step(1);
  g.Input.touch.tap = true;
  g.Input.mouse.clicked = true;
  g.Input.mouse.cx = (g.docCloseRect.x + g.docCloseRect.w / 2) * g.Render.scale + g.Render.ox;
  g.Input.mouse.cy = (g.docCloseRect.y + g.docCloseRect.h / 2) * g.Render.scale + g.Render.oy;
  step(1);
  if (g.__thayla.getState() !== 'play') throw new Error('toque não fechou o documento');
});

log('--- teclado ---');
check('código errado e certo', () => {
  g.keypadOpen();
  step(2);
  g.Input.pressed = {};
  // erra
  press('Digit1'); press('Digit2'); press('Digit3'); step(1);
  press('Enter'); step(1);
  if (g.__thayla.flags().locker_open) throw new Error('abriu com senha errada');
  // acerta
  g.Input.pressed = {};
  press('Digit4'); step(1);
  press('Digit2'); step(1);
  press('Digit7'); step(1);
  press('Enter'); step(1);
  if (!g.__thayla.flags().locker_open) throw new Error('não abriu com 427');
  if (!g.__thayla.inv().shotgun) throw new Error('sem escopeta');
});

log('--- combate ---');
check('zumbi morre', () => {
  g.loadRoom('rua', { x: 400, y: 300 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const z = room.enemies[0];
  if (!z) throw new Error('sem zumbi');
  z.x = p.x + 20; z.y = p.y;
  step(2);
  for (let i = 0; i < 12; i++) { g.hurtEnemy(z, 30, 1, 0); }
  if (!z.dead) throw new Error('não morreu');
});

check('zumbis gemem e fazem passos', () => {
  g.loadRoom('rua', { x: 400, y: 300 });
  g.__thayla.setState('play');
  const z = g.__thayla.getRoom().enemies.find(e => e.type === 'walker');
  z.x = p.x + 100; z.y = p.y; z.awake = true; z.groanCd = 0.05; z.stepCd = 0.05;
  const originalGroan = g.Sfx.zombieGroan;
  const originalStep = g.Sfx.zombieStep;
  let groans = 0, steps = 0;
  g.Sfx.zombieGroan = () => { groans++; };
  g.Sfx.zombieStep = () => { steps++; };
  g.updateBasicEnemy(z, 0.1);
  g.Sfx.zombieGroan = originalGroan;
  g.Sfx.zombieStep = originalStep;
  if (!groans || !steps) throw new Error('som de zumbi ausente');
});

check('ataque toca impacto e dor', () => {
  const originalHit = g.Sfx.hit;
  const originalHurt = g.Sfx.hurt;
  let hit = 0, hurt = 0;
  g.Sfx.hit = () => { hit++; };
  g.Sfx.hurt = () => { hurt++; };
  p.hp = 100; p.dead = false; p.inv = 0; p.dodge = 0;
  g.__thayla.setState('play');
  g.damagePlayer(1, p.x + 1, p.y);
  g.Sfx.hit = originalHit;
  g.Sfx.hurt = originalHurt;
  if (!hit || !hurt) throw new Error('efeitos do ataque não tocaram');
});

check('rainha e raul existem', () => {
  g.loadRoom('esgoto', { x: 500, y: 400 });
  g.__thayla.setState('play');
  if (!g.__thayla.getRoom().enemies.some(e => e.type === 'queen')) throw new Error('sem rainha');
  g.loadRoom('terraco', { x: 400, y: 400 });
  g.__thayla.setState('play');
  if (!g.__thayla.getRoom().enemies.some(e => e.type === 'raul')) throw new Error('sem raul');
});

check('aranha-rainha usa teia e desacelera a jogadora', () => {
  g.newGame(true);
  g.__thayla.flags().seen_esgoto = true;
  g.loadRoom('esgoto', { x: 512, y: 400 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const q = room.enemies.find(e => e.type === 'queen');
  if (!q) throw new Error('rainha não carregou');
  room.enemies.forEach(e => { if (e !== q) e.dead = true; });
  const p = g.player;
  q.x = 380; q.y = 300;
  p.x = 520; p.y = 300; p.hp = 500; p.maxhp = 500;
  p.inv = 0; p.dodge = 0; p.slowT = 0; p.slowMul = 1;
  q.qAim = Math.atan2(p.y - q.y, p.x - q.x);
  g.ebullets.length = 0;
  g.queenWeb(q);
  for (let i = 0; i < 60; i++) g.updateEbullets(1 / 60);
  if (p.slowT <= 0) throw new Error('teia não desacelerou');
  if (p.slowMul >= 1) throw new Error('multiplicador de lentidão não aplicado');
});

check('salto da aranha-rainha causa dano em área', () => {
  g.newGame(true);
  g.__thayla.flags().seen_esgoto = true;
  g.loadRoom('esgoto', { x: 512, y: 400 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const q = room.enemies.find(e => e.type === 'queen');
  if (!q) throw new Error('rainha não carregou');
  room.enemies.forEach(e => { if (e !== q) e.dead = true; });
  const p = g.player;
  q.x = 380; q.y = 300;
  p.x = 560; p.y = 300; p.hp = 1000; p.maxhp = 1000;
  p.inv = 0; p.dodge = 0;
  g.queenPounceStart(q);
  if (q.qLeapT <= 0) throw new Error('salto não iniciou');
  for (let i = 0; i < 60; i++) g.updateQueen(q, 1 / 60);
  if (q.qLeapT > 0) throw new Error('salto não terminou');
  if (p.hp >= 1000) throw new Error('queda não feriu a jogadora');
});

check('aranha-rainha enfurece e chama o ninho com limite', () => {
  g.newGame(true);
  g.__thayla.flags().seen_esgoto = true;
  g.loadRoom('esgoto', { x: 512, y: 400 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const q = room.enemies.find(e => e.type === 'queen');
  if (!q) throw new Error('rainha não carregou');
  room.enemies.forEach(e => { if (e !== q) e.dead = true; });
  q.hp = Math.ceil(q.maxhp * 0.4);
  const speed0 = q.speed;
  g.updateQueen(q, 1 / 60);
  if (!q.qEnraged) throw new Error('rainha não enfureceu');
  if (q.speed <= speed0) throw new Error('rainha não acelerou na fúria');
  q.spawnCd = 0;
  for (let i = 0; i < 6; i++) { q.spawnCd = 0; g.queenSummon(q); }
  const ticks = room.enemies.filter(e => e.type === 'tick' && !e.dead).length;
  if (ticks <= 0) throw new Error('rainha não chamou filhotes');
  if (ticks > 6) throw new Error('passou do limite de filhotes: ' + ticks);
});

check('luta da aranha-rainha roda 900 quadros', () => {
  g.newGame(true);
  g.__thayla.flags().seen_esgoto = true;
  g.loadRoom('esgoto', { x: 512, y: 400 });
  g.__thayla.setState('play');
  const p = g.player;
  p.maxhp = 100000; p.hp = 100000; p.dead = false;
  const q = g.__thayla.getRoom().enemies.find(e => e.type === 'queen');
  q.hp = Math.ceil(q.maxhp * 0.5);
  for (let i = 0; i < 900; i++) {
    g.Input.down['KeyW'] = i % 80 < 20;
    g.Input.down['KeyD'] = i % 60 < 25;
    g.Input.down['KeyA'] = i % 90 < 15;
    g.update(1 / 60);
    g.render();
    if (g.ebullets.length > 200) throw new Error('projéteis da rainha acumulando');
    const ticks = g.__thayla.getRoom().enemies.filter(e => e.type === 'tick' && !e.dead).length;
    if (ticks > 6) throw new Error('filhotes passaram do limite');
    if (g.__thayla.getAcidPools().length > 30) throw new Error('poças acumulando');
  }
  g.Input.down['KeyW'] = false; g.Input.down['KeyD'] = false; g.Input.down['KeyA'] = false;
  g.newGame(false);
});

check('telegrafias e projéteis da rainha renderizam', () => {
  g.newGame(true);
  g.__thayla.flags().seen_esgoto = true;
  g.loadRoom('esgoto', { x: 512, y: 400 });
  g.__thayla.setState('play');
  const q = g.__thayla.getRoom().enemies.find(e => e.type === 'queen');
  const p = g.player;
  p.slowT = 1; p.slowMul = 0.4;
  for (const kind of ['acid', 'web', 'pounce', 'summon']) {
    q.qKind = kind; q.atkWind = 0.3; q.qAim = 1;
    g.render();
  }
  q.qKind = ''; q.atkWind = 0;
  q.qLeapT = 0.2; q.qLeapDur = 0.4; q.qLeapTX = 500; q.qLeapTY = 340; q.airOff = 20;
  g.render();
  q.qLeapT = 0; q.airOff = 0;
  g.ebullets.push({ kind: 'web', x: 500, y: 300, vx: 100, vy: 0, r: 5, life: 2 });
  g.render();
  q.qEnraged = true;
  g.render();
  p.slowT = 0; p.slowMul = 1;
  g.newGame(false);
});

check('teia da rainha é evitada na esquiva e não causa dano', () => {
  g.newGame(true);
  g.__thayla.flags().seen_esgoto = true;
  g.loadRoom('esgoto', { x: 512, y: 400 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const q = room.enemies.find(e => e.type === 'queen');
  room.enemies.forEach(e => { if (e !== q) e.dead = true; });
  const p = g.player;
  p.x = 500; p.y = 300; p.hp = 100; p.maxhp = 100;
  p.inv = 0; p.dodge = 0.2; p.slowT = 0; p.slowMul = 1;
  g.ebullets.length = 0;
  g.ebullets.push({ kind: 'web', x: 500, y: 300, vx: 0, vy: 0, r: 5, life: 2, slowT: 2.4, slowMul: 0.4 });
  g.updateEbullets(1 / 60);
  if (p.slowT > 0) throw new Error('teia pegou durante a esquiva');
  if (p.hp !== 100) throw new Error('teia causou dano');
  p.dodge = 0;
  g.updateEbullets(1 / 60);
  if (p.slowT <= 0) throw new Error('teia não pegou depois da esquiva');
  g.newGame(false);
});

check('lentidão da teia expira e o passo volta ao normal', () => {
  g.newGame(true);
  g.__thayla.setState('play');
  const p = g.player;
  p.slowT = 0.5;
  p.slowMul = 0.4;
  for (let i = 0; i < 40; i++) g.update(1 / 60);
  if (p.slowT > 0) throw new Error('lentidão não expirou');
  if (p.slowMul !== 1) throw new Error('multiplicador não voltou ao normal');
  g.newGame(false);
});

check('fúria da rainha não acumula velocidade', () => {
  g.newGame(true);
  g.__thayla.flags().seen_esgoto = true;
  g.loadRoom('esgoto', { x: 512, y: 400 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const q = room.enemies.find(e => e.type === 'queen');
  room.enemies.forEach(e => { if (e !== q) e.dead = true; });
  q.hp = Math.ceil(q.maxhp * 0.4);
  const base = q.speed;
  for (let i = 0; i < 60; i++) g.updateQueen(q, 1 / 60);
  if (!q.qEnraged) throw new Error('rainha não enfureceu');
  if (Math.abs(q.speed - base * 1.35) > 0.01) {
    throw new Error('velocidade da fúria acumulou: ' + q.speed);
  }
  g.newGame(false);
});

check('salto da rainha cai em ponto livre', () => {
  g.newGame(true);
  g.__thayla.flags().seen_esgoto = true;
  g.loadRoom('esgoto', { x: 512, y: 400 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const q = room.enemies.find(e => e.type === 'queen');
  room.enemies.forEach(e => { if (e !== q) e.dead = true; });
  const p = g.player;
  p.x = 220; p.y = 150;
  q.x = 400; q.y = 300;
  g.queenPounceStart(q);
  if (q.qLeapT <= 0) throw new Error('salto não iniciou');
  if (g.pointInSolid(q.qLeapTX, q.qLeapTY)) throw new Error('salto marcou ponto sólido');
  g.newGame(false);
});

check('rainha morre, solta o núcleo e limpa o ataque', () => {
  g.newGame(true);
  g.__thayla.flags().seen_esgoto = true;
  g.loadRoom('esgoto', { x: 512, y: 400 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const q = room.enemies.find(e => e.type === 'queen');
  room.enemies.forEach(e => { if (e !== q) e.dead = true; });
  q.qKind = 'pounce';
  q.qLeapT = 0.3;
  g.hurtEnemy(q, q.maxhp + 100, 1, 0);
  if (!q.dead) throw new Error('rainha não morreu');
  if (!g.__thayla.flags().queen_dead) throw new Error('morte da rainha não marcada');
  if (q.qLeapT !== 0 || q.qKind !== '') throw new Error('ataque não foi limpo na morte');
  if (!room.items.some(it => it.t === 'core')) throw new Error('núcleo não foi solto');
  g.newGame(false);
});

check('ácido da rainha na fúria cria poça', () => {
  g.newGame(true);
  g.__thayla.flags().seen_esgoto = true;
  g.loadRoom('esgoto', { x: 512, y: 400 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const q = room.enemies.find(e => e.type === 'queen');
  room.enemies.forEach(e => { if (e !== q) e.dead = true; });
  q.hp = Math.ceil(q.maxhp * 0.4);
  q.qAim = 0;
  g.ebullets.length = 0;
  g.queenAcid(q);
  if (!g.ebullets.some(b => b.kind === 'glob')) throw new Error('fúria não gerou bolha de ácido');
  for (let i = 0; i < 70; i++) g.updateEbullets(1 / 60);
  if (g.__thayla.getAcidPools().length <= 0) throw new Error('bolha não formou poça');
  g.newGame(false);
});

check('rainha dispara mais ácido no modo Thayla', () => {
  function shots(hard) {
    g.newGame(hard);
    g.__thayla.flags().seen_esgoto = true;
    g.loadRoom('esgoto', { x: 512, y: 400 });
    g.__thayla.setState('play');
    const room = g.__thayla.getRoom();
    const q = room.enemies.find(e => e.type === 'queen');
    room.enemies.forEach(e => { if (e !== q) e.dead = true; });
    q.hp = q.maxhp;
    q.qAim = 0;
    g.ebullets.length = 0;
    g.queenAcid(q);
    return g.ebullets.filter(b => b.kind === 'bile').length;
  }
  const normal = shots(false);
  const hard = shots(true);
  if (normal !== 3) throw new Error('ácido normal deveria ter 3 tiros: ' + normal);
  if (hard !== 4) throw new Error('ácido Thayla deveria ter 4 tiros: ' + hard);
  g.newGame(false);
});

check('Raul humano arremessa frasco e recua quando encurralado', () => {
  g.newGame(false);
  const f = g.__thayla.flags();
  f.raul_done = false; f.raul_intro = true; f.raul_transformed = false; f.raul_fight = true;
  g.loadRoom('terraco', { x: 400, y: 400 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const raul = room.enemies.find(e => e.type === 'raul');
  room.enemies.forEach(e => { if (e !== raul) e.dead = true; });
  const p = g.player;
  p.maxhp = 1000; p.hp = 1000; p.inv = 0; p.dodge = 0;
  raul.x = 400; raul.y = 300;
  p.x = 220; p.y = 300;
  raul.atkCd = 0; raul.rFlaskCd = 0;
  g.raulBegin(raul, 'flask');
  if (raul.rKind !== 'flask' || raul.atkWind <= 0) throw new Error('frasco não começou');
  for (let i = 0; i < 50; i++) g.updateRaul(raul, 1 / 60);
  if (!g.ebullets.some(b => b.kind === 'glob')) throw new Error('frasco não foi arremessado');
  for (let i = 0; i < 90; i++) g.updateEbullets(1 / 60);
  if (g.__thayla.getAcidPools().length <= 0) throw new Error('frasco não deixou poça');

  g.ebullets.length = 0;
  g.acidPools.length = 0;
  p.x = raul.x + 20; p.y = raul.y;
  raul.atkCd = 0; raul.atkWind = 0; raul.wind = 0; raul.dash = 0;
  raul.rBackT = 0; raul.rBackCd = 0;
  const bx = raul.x;
  g.updateRaul(raul, 1 / 60);
  if (raul.rBackT <= 0) throw new Error('recuo não começou');
  for (let i = 0; i < 40; i++) g.updateRaul(raul, 1 / 60);
  if (Math.abs(raul.x - bx) < 4) throw new Error('Raul não recuou');
  g.newGame(false);
});

check('Raul monstruoso usa impacto e salto com área', () => {
  g.newGame(false);
  const f = g.__thayla.flags();
  f.raul_done = false; f.raul_intro = true; f.raul_transformed = true; f.raul_fight = true;
  g.loadRoom('terraco', { x: 400, y: 400 });
  g.__thayla.setState('play');
  const room = g.__thayla.getRoom();
  const raul = room.enemies.find(e => e.type === 'raul');
  if (!raul || raul.form !== 'monster') throw new Error('Raul mutante não carregou');
  room.enemies.forEach(e => { if (e !== raul) e.dead = true; });
  const p = g.player;
  p.maxhp = 1000; p.hp = 1000; p.inv = 0; p.dodge = 0; p.dead = false;
  raul.x = 400; raul.y = 300;
  p.x = 440; p.y = 300;
  g.shockwaves.length = 0;
  g.raulBegin(raul, 'slam');
  for (let i = 0; i < 50; i++) g.updateRaul(raul, 1 / 60);
  if (g.shockwaves.length <= 0) throw new Error('impacto não gerou onda');
  if (p.hp >= 1000) throw new Error('impacto não feriu a jogadora');

  p.hp = 1000; p.inv = 0; p.dodge = 0;
  p.x = 640; p.y = 300;
  raul.x = 320; raul.y = 300;
  raul.atkCd = 0; raul.atkWind = 0; raul.rLeapT = 0;
  g.shockwaves.length = 0;
  g.raulBegin(raul, 'leap');
  let jumped = false;
  for (let i = 0; i < 140; i++) {
    g.updateRaul(raul, 1 / 60);
    if (raul.rLeapT > 0) jumped = true;
  }
  if (!jumped) throw new Error('salto não iniciou');
  if (raul.rLeapT > 0) throw new Error('salto não terminou');
  if (g.shockwaves.length <= 0) throw new Error('salto não gerou onda');
  if (p.hp >= 1000) throw new Error('salto não feriu a jogadora');
  g.newGame(false);
});

check('Raul monstruoso enfurece uma vez sem acumular velocidade', () => {
  g.newGame(false);
  const f = g.__thayla.flags();
  f.raul_done = false; f.raul_intro = true; f.raul_transformed = true; f.raul_fight = true;
  g.loadRoom('terraco', { x: 400, y: 400 });
  g.__thayla.setState('play');
  const raul = g.__thayla.getRoom().enemies.find(e => e.type === 'raul');
  const p = g.player;
  p.maxhp = 1000; p.hp = 1000;
  raul.hp = Math.ceil(raul.maxhp * 0.3);
  const base = raul.speed;
  g.updateRaul(raul, 1 / 60);
  if (!raul.rEnraged) throw new Error('Raul não enfureceu');
  const boosted = raul.speed;
  if (boosted <= base) throw new Error('fúria não acelerou');
  for (let i = 0; i < 30; i++) g.updateRaul(raul, 1 / 60);
  if (Math.abs(raul.speed - boosted) > 0.001) throw new Error('velocidade da fúria acumulou');
  g.newGame(false);
});

check('telegrafias do Raul renderizam nas duas fases', () => {
  g.newGame(false);
  const f = g.__thayla.flags();
  f.raul_done = false; f.raul_intro = true; f.raul_transformed = true; f.raul_fight = true;
  g.loadRoom('terraco', { x: 400, y: 400 });
  g.__thayla.setState('play');
  const raul = g.__thayla.getRoom().enemies.find(e => e.type === 'raul');
  for (const kind of ['dash', 'volley', 'flask', 'slam', 'leap']) {
    raul.rKind = kind;
    raul.atkWind = 0.3;
    raul.rWindMax = 0.3;
    raul.rAim = 1;
    raul.wind = kind === 'dash' ? 0.3 : 0;
    g.render();
  }
  raul.rKind = ''; raul.atkWind = 0; raul.wind = 0;
  raul.rLeapT = 0.2; raul.rLeapDur = 0.4; raul.rLeapTX = 500; raul.rLeapTY = 340;
  raul.airOff = 24;
  g.render();
  raul.rLeapT = 0; raul.airOff = 0;
  raul.rEnraged = true;
  g.render();
  g.newGame(false);
});

check('morte do Raul durante a transição não trava nem duplica o final', () => {
  g.newGame(false);
  const f = g.__thayla.flags();
  f.raul_done = false; f.raul_intro = true; f.raul_transformed = false; f.raul_fight = true;
  g.loadRoom('terraco', { x: 400, y: 400 });
  g.__thayla.setState('play');
  const raul = g.__thayla.getRoom().enemies.find(e => e.type === 'raul');
  const p = g.player;
  p.maxhp = 1000; p.hp = 1000;
  raul.hp = Math.ceil(raul.maxhp * 0.5) + 1;
  g.hurtEnemy(raul, 5, 1, 0);
  if (!raul.transforming) throw new Error('transição não começou');

  /* cenário extremo: ele morre no meio da transformação */
  raul.invuln = false;
  raul.hp = 0;
  g.killEnemy(raul);
  if (!raul.dead || !f.raul_done) throw new Error('morte na transição não concluiu');
  if (raul.transforming || raul.invuln) throw new Error('estado da transição ficou preso');
  const dlgBefore = g.dlg && g.dlg.lines;
  g.defeatRaul(raul);
  if (g.dlg && g.dlg.lines !== dlgBefore) throw new Error('derrota duplicou o diálogo');
  for (let i = 0; i < 40 && g.__thayla.getState() === 'dialogue'; i++) {
    press('KeyE'); step(1);
  }
  if (g.__thayla.getState() !== 'choice') throw new Error('escolha final não abriu: ' + g.__thayla.getState());
  g.backToTitle();
});

check('morte na segunda forma limpa projéteis e poças', () => {
  g.newGame(true);
  const f = g.__thayla.flags();
  f.raul_done = false; f.raul_intro = true; f.raul_transformed = true; f.raul_fight = true;
  g.loadRoom('terraco', { x: 400, y: 400 });
  g.__thayla.setState('play');
  const raul = g.__thayla.getRoom().enemies.find(e => e.type === 'raul');
  raul.hp = 10;
  g.spawnAcidPool(raul.x, raul.y + 10);
  g.ebullets.push({ x: raul.x, y: raul.y, vx: 10, vy: 0, r: 4, life: 2, dmg: 9 });
  for (let i = 0; i < 60; i++) g.bullets.push({ x: raul.x, y: raul.y, vx: 40, vy: 0, life: 1, dmg: 50 });
  g.updateBullets(1 / 60);
  if (!raul.dead) throw new Error('Raul não morreu');
  if (g.ebullets.length !== 0) throw new Error('projéteis inimigos não limparam');
  if (g.acidPools.some(pp => pp.life > 0)) throw new Error('poças não limparam');
  g.backToTitle();
});

check('luta final do Raul roda 900 quadros nas duas fases', () => {
  for (const phase of [1, 2]) {
    g.newGame(true);
    const f = g.__thayla.flags();
    f.raul_done = false; f.raul_intro = true; f.raul_transformed = phase === 2; f.raul_fight = true;
    g.loadRoom('terraco', { x: 400, y: 400 });
    g.__thayla.setState('play');
    const p = g.player;
    p.maxhp = 100000; p.hp = 100000; p.dead = false;
    for (let i = 0; i < 900; i++) {
      g.Input.down['KeyW'] = i % 70 < 18;
      g.Input.down['KeyD'] = i % 55 < 22;
      g.Input.down['KeyA'] = i % 90 < 16;
      g.update(1 / 60);
      g.render();
      if (g.ebullets.length > 200) throw new Error('projéteis do Raul acumulando na fase ' + phase);
      if (g.acidPools.length > 40) throw new Error('poças acumulando na fase ' + phase);
      if (g.__thayla.getState() !== 'play') throw new Error('fase ' + phase + ' saiu do combate: ' + g.__thayla.getState());
    }
    g.Input.down['KeyW'] = false; g.Input.down['KeyD'] = false; g.Input.down['KeyA'] = false;
  }
  g.newGame(false);
});

check('brute muta e permanece mutante ao reentrar', () => {
  g.loadRoom('praca', { x: 600, y: 560 });
  g.__thayla.setState('play');
  const brute = g.__thayla.getRoom().enemies.find(e => e.type === 'brute');
  if (!brute) throw new Error('brute não carregou');
  brute.mutateChance = 1;
  const originalRandom = Math.random;
  try {
    Math.random = () => 0;
    g.hurtEnemy(brute, 999, 1, 0);
    if (!brute.transformPending) throw new Error('morte não iniciou transformação');
    g.updateEnemies(1);
  } finally {
    Math.random = originalRandom;
  }
  if (!brute.transformed || brute.dead) throw new Error('brute não voltou como mutante');
  g.loadRoom('rua', { x: 500, y: 300 });
  g.loadRoom('praca', { x: 600, y: 560 });
  const mutant = g.__thayla.getRoom().enemies.find(e => e.uid === brute.uid);
  if (!mutant || !mutant.transformed) throw new Error('mutação não persistiu');
  g.hurtEnemy(mutant, 999, 1, 0);
  if (!mutant.dead || !g.world.praca.killed[mutant.uid]) throw new Error('morte final não persistiu');
});

log('--- síntese e finais ---');
check('síntese do soro', () => {
  const f = g.__thayla.flags();
  f.power = true; f.reagent = true; f.core = true; f.blood = true;
  g.loadRoom('laboratorio', { x: 475, y: 270 });
  g.__thayla.setState('play');
  g.useInteract({ t: 'synth' });
  if (!f.cure) throw new Error('soro não sintetizado');
});

check('final da cura revela, acelera e volta ao menu', () => {
  g.showEnding('cure');
  step(20);
  if (g.__thayla.getState() !== 'ending') throw new Error('final não abriu');
  press('Enter'); step(2);
  if (g.__thayla.getState() !== 'ending') throw new Error('primeiro Enter não apenas acelerou');
  press('Enter'); step(2);
  if (g.__thayla.getState() !== 'letter') throw new Error('carta não abriu: ' + g.__thayla.getState());
  let guard = 0;
  while (g.__thayla.getState() !== 'title' && guard++ < 5) { press('Enter'); step(2); }
  if (g.__thayla.getState() !== 'title') throw new Error('carta não voltou ao menu');
});

check('carta final registra a ordem e traz o texto do final', () => {
  try { g.localStorage.removeItem('thayla_letters_v1'); } catch (e) {}
  g.showEnding('cure');
  step(2);
  g.ending.t = g.endingTotal('cure');
  press('Enter'); step(2);
  if (g.__thayla.getState() !== 'letter') throw new Error('carta da cura não abriu');
  if (g.letter.ordinal !== 1) throw new Error('primeira ordem errada: ' + g.letter.ordinal);
  if (!g.LORE.endings.cure.letter) throw new Error('texto da carta da cura ausente');
  let guard = 0;
  while (g.__thayla.getState() !== 'title' && guard++ < 5) { press('Enter'); step(2); }

  g.showEnding('shoot');
  step(2);
  g.ending.t = g.endingTotal('shoot');
  press('Enter'); step(2);
  if (g.__thayla.getState() !== 'letter') throw new Error('carta do tiro não abriu');
  if (g.letter.ordinal !== 2) throw new Error('segunda ordem errada: ' + g.letter.ordinal);
  guard = 0;
  while (g.__thayla.getState() !== 'title' && guard++ < 5) { press('Enter'); step(2); }
  if (g.__thayla.getState() !== 'title') throw new Error('segunda carta não fechou');
});

check('transformação do Raul e diálogo de resgate', () => {
  const f = g.__thayla.flags();
  f.raul_intro = true;
  f.raul_fight = true;
  g.loadRoom('terraco', { x: 400, y: 400 });
  g.__thayla.setState('play');
  const raul = g.__thayla.getRoom().enemies.find(e => e.type === 'raul');
  g.hurtEnemy(raul, 1600, 1, 0);
  if (!f.raul_transformed || !raul.transforming) throw new Error('transformação não iniciou');
  step(80);
  if (raul.form !== 'monster') throw new Error('Raul não mudou de forma no meio da transformação');
  step(120);
  if (g.__thayla.getState() !== 'dialogue') throw new Error('transformação não iniciou o diálogo');
  if (raul.form !== 'monster' || !f.raul_transformed) throw new Error('Raul não mudou de forma');
  for (let i = 0; i < 20 && g.__thayla.getState() === 'dialogue'; i++) {
    press('KeyE'); step(1);
  }
  if (!f.raul_fight) throw new Error('confronto não retomou após a fala');

  g.loadRoom('terraco', { x: 400, y: 400 });
  const again = g.__thayla.getRoom().enemies.find(e => e.type === 'raul');
  if (!again || again.form !== 'monster' || again.hp <= 0 || again.maxhp !== 3000) {
    throw new Error('fase monstruosa não persistiu ao reentrar');
  }
  if (!f.raul_fight) throw new Error('luta monstruosa não retomou ao reentrar');

  g.defeatRaul(again);
  if (again.form !== 'human' || !again.kneeling) throw new Error('Raul não voltou à forma humana');
  if (f.raul_transformed) throw new Error('flag monstruosa não foi limpa após a derrota');
  for (let i = 0; i < 30 && g.__thayla.getState() === 'dialogue'; i++) {
    press('KeyE'); step(1);
  }
  if (g.__thayla.getState() !== 'choice') throw new Error('derrota não abriu a escolha final');
});

check('derrota do Raul com vários projéteis não trava', () => {
  const f = g.__thayla.flags();
  f.raul_done = false;
  f.raul_intro = true;
  f.raul_transformed = true;
  f.raul_fight = true;
  g.loadRoom('terraco', { x: 400, y: 400 });
  g.__thayla.setState('play');
  const raul = g.__thayla.getRoom().enemies.find(e => e.type === 'raul');
  if (!raul || raul.form !== 'monster') throw new Error('Raul mutante não carregou');
  raul.hp = 10;
  g.bullets.push({ x: raul.x, y: raul.y, vx: 40, vy: 0, life: 1, dmg: 5 });
  g.bullets.push({ x: raul.x, y: raul.y, vx: 40, vy: 0, life: 1, dmg: 50 });
  g.updateBullets(1 / 60);
  if (!raul.dead) throw new Error('Raul não foi derrotado');
  if (!f.raul_done) throw new Error('final não foi liberado');
  if (g.bullets.length !== 0) throw new Error('projéteis restantes: ' + g.bullets.length);
  for (let i = 0; i < 30 && g.__thayla.getState() === 'dialogue'; i++) {
    press('KeyE'); step(1);
  }
  if (g.__thayla.getState() !== 'choice') throw new Error('escolha final não abriu: ' + g.__thayla.getState());
  g.backToTitle();
});

check('escolhas levam aos três finais', () => {
  const f = g.__thayla.flags();
  f.cure = false;
  g.showFinalChoice();
  step(1);
  press('Enter'); step(1);
  if (g.__thayla.getState() !== 'choice') throw new Error('cura indisponível foi aceita');
  press('ArrowDown'); step(1);
  press('Enter'); step(1);
  if (g.__thayla.getState() !== 'ending' || g.ending.id !== 'shoot') {
    throw new Error('opção de atirar não iniciou o final');
  }
  g.backToTitle();

  f.cure = true;
  const routes = [
    { index: 0, id: 'cure' },
    { index: 1, id: 'shoot' },
    { index: 2, id: 'leave' }
  ];
  for (const route of routes) {
    g.showFinalChoice();
    step(1);
    for (let i = 0; i < route.index; i++) { press('ArrowDown'); step(1); }
    press('Enter'); step(1);
    if (route.id === 'cure') {
      let guard = 0;
      while (g.__thayla.getState() === 'dialogue' && guard++ < 40) {
        press('KeyE'); step(1);
      }
    }
    if (g.__thayla.getState() !== 'ending' || g.ending.id !== route.id) {
      throw new Error(route.id + ' não abriu: ' + g.__thayla.getState());
    }
    step(900);
    let guard = 0;
    while (g.__thayla.getState() !== 'title' && guard++ < 6) {
      press('Enter'); step(2);
    }
    if (g.__thayla.getState() !== 'title') throw new Error(route.id + ' não voltou ao menu');
  }
});

check('escolha final por toque/clique', () => {
  g.showFinalChoice();
  step(1);
  const rect = g.choiceRects[2];
  g.Input.mouse.cx = (rect.x + rect.w / 2) * g.Render.scale + g.Render.ox;
  g.Input.mouse.cy = (rect.y + rect.h / 2) * g.Render.scale + g.Render.oy;
  g.Input.mouse.clicked = true;
  step(1);
  if (g.__thayla.getState() !== 'ending' || g.ending.id !== 'leave') {
    throw new Error('clique não iniciou o final');
  }
  g.backToTitle();
});

check('retry no terraço reinicia o confronto em forma humana', () => {
  const f = g.__thayla.flags();
  f.raul_done = false;
  f.raul_intro = true;
  f.raul_transformed = true;
  f.raul_fight = true;
  g.loadRoom('terraco', { x: 400, y: 400 });
  const monster = g.__thayla.getRoom().enemies.find(e => e.type === 'raul');
  if (!monster || monster.form !== 'monster') throw new Error('cenário monstruoso não montou');
  const oldMaxHp = p.maxhp, oldHp = p.hp;
  let retryHp;
  try {
    p.maxhp = 120;
    p.hp = 0;
    p.dead = true;
    g.retry();
    retryHp = p.hp;
  } finally {
    p.maxhp = oldMaxHp;
    p.hp = oldHp;
  }
  if (retryHp !== 72) throw new Error('retry não restaurou 60% da vida máxima: ' + retryHp);
  const human = g.__thayla.getRoom().enemies.find(e => e.type === 'raul');
  if (!human || human.form !== 'human') throw new Error('retry não devolveu Raul humano');
  if (f.raul_transformed || f.raul_fight) throw new Error('flags do confronto não foram reiniciadas');
  for (let i = 0; i < 20 && g.__thayla.getState() === 'dialogue'; i++) {
    press('KeyE'); step(1);
  }
  g.backToTitle();
});

check('cuspidor carrega e dispara bile à distância', () => {
  g.loadRoom('hospital', { x: 400, y: 200 });
  g.__thayla.setState('play');
  const sp = g.__thayla.getRoom().enemies.find(e => e.type === 'spitter');
  if (!sp) throw new Error('cuspidor ausente no hospital');
  sp.x = p.x + 200; sp.y = p.y;
  sp.awake = true; sp.acidCd = 0; sp.atkWind = 0;
  g.ebullets.length = 0;
  g.updateEnemies(0.02);
  if (sp.atkWind <= 0) throw new Error('cuspidor não carregou o ataque');
  g.updateEnemies(1);
  if (!g.ebullets.length) throw new Error('cuspidor não disparou');
  if (!g.ebullets.every(b => b.kind === 'bile' && b.dmg > 0)) {
    throw new Error('bile sem tipo ou dano');
  }
});

log('--- montaria ---');
check('gato mutante vira montaria no beco', () => {
  g.newGame();
  g.loadRoom('beco', { x: 620, y: 405 });
  g.__thayla.setState('play');
  const ic = g.__thayla.getRoom().interacts.find(i => i.t === 'mount');
  if (!ic) throw new Error('gato mutante ausente no beco');
  g.useInteract(ic);
  if (!g.__thayla.flags().mount) throw new Error('montaria não foi adquirida');
  if (!g.player.mounted) throw new Error('jogador não montou');
  for (let i = 0; i < 20 && g.__thayla.getState() === 'dialogue'; i++) {
    press('KeyE'); step(1);
  }
  if (g.__thayla.getState() !== 'play') throw new Error('diálogo da montaria não fechou');
});

check('R alterna a montaria e o save preserva', () => {
  g.__thayla.setState('play');
  press('KeyR'); step(1);
  if (g.player.mounted) throw new Error('R não desmontou');
  press('KeyR'); step(1);
  if (!g.player.mounted) throw new Error('R não montou de novo');
  g.saveGame();
  g.backToTitle();
  g.loadGame();
  if (!g.player.mounted) throw new Error('estado da montaria não foi salvo');
});

check('salto da montaria fere inimigos', () => {
  g.loadRoom('beco', { x: 400, y: 300 });
  g.__thayla.setState('play');
  g.__thayla.flags().mount = true;
  g.setMounted(true, true);
  const enemy = g.__thayla.getRoom().enemies.find(e => e.type === 'walker');
  enemy.x = g.player.x + 42;
  enemy.y = g.player.y;
  enemy.awake = true;
  const hp = enemy.hp;
  hold('KeyD', true);
  press('Space');
  step(10);
  hold('KeyD', false);
  if (enemy.hp >= hp) throw new Error('salto não causou dano');
});

log('--- save/load ---');
check('save e load', () => {
  g.newGame();
  for (let i = 0; i < 40; i++) { press('KeyE'); step(1); press('Space'); step(1); }
  g.__thayla.flags().keycard = true;
  g.saveGame();
  g.backToTitle();
  step(2);
  g.loadGame();
  if (!g.__thayla.flags().keycard) throw new Error('flag perdida');
  step(5);
});

check('save com sala inválida volta ao jogo novo', () => {
  g.localStorage.setItem('thayla_save', JSON.stringify({
    v: 2, roomId: 'sala_inexistente', x: 100, y: 100,
    hp: 100, maxhp: 100, flags: {}, inv: {}, docs: {}, world: {}
  }));
  g.loadGame();
  if (g.__thayla.getState() !== 'play') throw new Error('jogo novo não iniciou');
  if (g.__thayla.getRoom().id !== 'rua') throw new Error('sala padrão não foi carregada');
  g.localStorage.removeItem('thayla_save');
});

check('save com vida zero abre a tela de morte', () => {
  g.localStorage.setItem('thayla_save', JSON.stringify({
    v: 2, roomId: 'rua', x: 110, y: 340,
    hp: 0, maxhp: 100, flags: {}, inv: {}, docs: {}, world: {}
  }));
  g.loadGame();
  if (!g.player.dead) throw new Error('jogador não ficou marcado como morto');
  if (g.__thayla.getState() !== 'dead') throw new Error('tela de morte não abriu');
  g.localStorage.removeItem('thayla_save');
});

check('save com coordenadas inválidas usa spawn seguro', () => {
  g.localStorage.setItem('thayla_save', JSON.stringify({
    v: 2, roomId: 'rua', x: 'invalido', y: null,
    hp: 100, maxhp: 100, flags: {}, inv: {}, docs: {}, world: {}
  }));
  g.loadGame();
  if (!isFinite(g.player.x) || !isFinite(g.player.y)) {
    throw new Error('coordenadas invalidas foram restauradas');
  }
  if (g.player.x < 5 || g.player.y < 6) {
    throw new Error('jogador ficou fora da área segura');
  }
  g.localStorage.removeItem('thayla_save');
});

check('erro do loop recupera estado seguro', () => {
  g.newGame();
  g.__thayla.setState('choice');
  g.choiceUI = { index: 0, options: [] };
  g.trans = { t: 1, phase: 'out' };
  g.bullets.push({ x: 1, y: 1, life: 1 });
  g.ebullets.push({ x: 1, y: 1, life: 1 });
  g.__thayla.recoverFromFrameError(new Error('teste de recuperação'));
  if (g.__thayla.getState() !== 'play') throw new Error('estado seguro não foi restaurado');
  if (g.choiceUI !== null || g.trans !== null) throw new Error('UI transitória não foi limpa');
  if (g.bullets.length !== 0 || g.ebullets.length !== 0) throw new Error('projéteis não foram limpos');
  g.__thayla.recoverFromFrameError(new Error('segunda exceção'));
  if (g.__thayla.getState() !== 'play') throw new Error('segunda exceção não foi recuperada');
});

log('--- estresse ---');
check('500 quadros variados', () => {
  g.setState = null;
  g.loadRoom('praca', null);
  g.__thayla.setState('play');
  for (let i = 0; i < 500; i++) {
    hold('KeyW', i % 40 < 12);
    hold('KeyD', i % 60 < 20);
    hold('KeyA', i % 80 < 10);
    g.Input.mouse.down = i % 7 === 0;
    g.Input.mouse.x = 200 + Math.sin(i / 20) * 100;
    g.Input.mouse.y = 120 + Math.cos(i / 30) * 60;
    step(1);
  }
  g.Input.mouse.down = false;
  hold('KeyW', false); hold('KeyD', false); hold('KeyA', false);
});

check('modo Thayla roda com esquivas, poças e explosões', () => {
  g.newGame(true);
  g.__thayla.setState('play');
  g.loadRoom('praca', { x: 600, y: 560 });
  g.__thayla.setState('play');
  g.player.maxhp = 100000;
  g.player.hp = 100000;
  const room = g.__thayla.getRoom();
  const brute = room.enemies.find(e => e.type === 'brute');
  brute.mutateChance = 1;
  for (let i = 0; i < 500; i++) {
    g.Input.mouse.down = i % 4 === 0;
    g.Input.mouse.x = 240 + Math.sin(i / 15) * 120;
    g.Input.mouse.y = 140 + Math.cos(i / 20) * 80;
    if (i === 90 || i === 300) g.hurtEnemy(brute, 9999, 1, 0);
    step(1);
    if (g.bullets.length > 200) throw new Error('balas acumulando');
    if (g.ebullets.length > 200) throw new Error('projéteis inimigos acumulando');
    if (g.__thayla.getAcidPools().length > 40) throw new Error('poças acumulando');
  }
  g.Input.mouse.down = false;
  g.newGame(false);
});

log(failures === 0 ? '\nTODOS OS TESTES PASSARAM' : '\n' + failures + ' FALHA(S)');
process.exit(failures === 0 ? 0 : 1);
