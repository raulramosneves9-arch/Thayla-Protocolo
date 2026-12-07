/* =========================================================
   THAYLA — Protocolo Guarannapuava
   Núcleo do jogo: estado, salas, combate, interação.
   ========================================================= */

var WEAPONS = {
  gun: {
    name: 'Pistola .40', ammo: 'ammo9', dmg: 34, rate: 0.26, speed: 560,
    spread: 0.03, pellets: 1, life: 0.72, shake: 1.5, sfx: 'shoot'
  },
  shotgun: {
    name: 'Escopeta 12', ammo: 'shell', dmg: 22, rate: 0.84, speed: 520,
    spread: 0.21, pellets: 7, life: 0.34, shake: 5, sfx: 'shotgun'
  },
  m14: {
    name: 'M14 7.62', ammo: 'ammo762', dmg: 58, rate: 0.34, speed: 760,
    spread: 0.018, pellets: 1, life: 0.9, shake: 2.1, sfx: 'rifle'
  },
  bazooka: {
    name: 'Bazuca', ammo: 'rocket', dmg: 0, rate: 1.5, speed: 360,
    spread: 0, pellets: 1, life: 1.8, shake: 9, sfx: 'bazooka',
    explosive: { radius: 104, dmg: 280, min: 120 }
  }
};

/* caixotes rendem mais munição para acompanhar a vida maior dos bosses */
var CRATE_AMMO_MULT = 1.35;

function baseInventory() {
  return {
    ammo9: 12, shell: 0, ammo762: 0, rocket: 0, herb: 0,
    weapon: 'gun', shotgun: false, m14: false, bazooka: false
  };
}

function normalizeInventory(src) {
  var out = baseInventory();
  if (src) {
    for (var k in out) {
      if (src[k] !== undefined) out[k] = src[k];
    }
  }
  out.ammo9 = Math.max(0, out.ammo9 | 0);
  out.shell = Math.max(0, out.shell | 0);
  out.ammo762 = Math.max(0, out.ammo762 | 0);
  out.rocket = Math.max(0, out.rocket | 0);
  out.herb = Math.max(0, out.herb | 0);
  out.shotgun = !!out.shotgun;
  out.m14 = !!out.m14;
  out.bazooka = !!out.bazooka;
  if (!WEAPONS[out.weapon] || (out.weapon !== 'gun' && !out[out.weapon])) {
    out.weapon = 'gun';
  }
  return out;
}

function weaponOrder() {
  var list = ['gun'];
  if (inv.shotgun) list.push('shotgun');
  if (inv.m14) list.push('m14');
  if (inv.bazooka) list.push('bazooka');
  return list;
}

var KEYNAMES = {
  keycard: 'Cartão R.P.D.',
  key_farmacia: 'Chave da Farmácia',
  crowbar: 'Pé de Cabra',
  fuse: 'Fusível 20A',
  reagent: 'Reagente A-3',
  blood: 'Sangue S-0',
  core: 'Núcleo da Rainha',
  cure: 'Soro R-7'
};

/* ---------------- estado ---------------- */

var state = 'title';
var room = null, roomId = null;
var world = {};
var flags = {}, inv = baseInventory(), docs = {};
var objective = '';
var cam = { x: 0, y: 0 };
var shake = 0, shakeX = 0, shakeY = 0;
var fadeA = 0, trans = null;
var vignette = 0, flash = 0;
var tGlobal = 0;
var thaylaMode = false;
var nextRunThayla = false;
var roomName = '', roomNameT = 0;
var toastMsg = null;
var nearest = null;
var lastEntry = null;
var saveExists = false;
var baseCache = {};
var visitedRooms = {};
var booted = false;

var player = {
  x: 0, y: 0, hw: 5, hh: 6,
  hp: 100, maxhp: 100,
  aim: 0, face: 1, speed: 84, walkT: 0, moving: false,
  footstepCd: 0,
  shootCd: 0, knifeCd: 0, dodge: 0, dodgeCd: 0, dodgeX: 0, dodgeY: 0,
  pullT: 0, pullX: 0, pullY: 0,
  slowT: 0, slowMul: 1,
  inv: 0, hurt: 0, muzzle: 0, dead: false,
  mounted: false, pounce: false, pounceHits: null
};

var bullets = [], ebullets = [], parts = [], floaters = [];
var acidPools = [], shockwaves = [];

/* ---------------- utilidades ---------------- */

function showToast(txt) { toastMsg = { txt: txt, t: 2.4 }; }
function setObjective(txt) { objective = txt; }

function setMounted(on, silent) {
  player.mounted = !!on;
  player.hw = on ? 6 : 5;
  player.hh = on ? 7 : 6;
  player.pounce = false;
  player.pounceHits = null;
  if (!on) player.dodge = 0;
  if (!silent) {
    Sfx.mount();
    showToast(on ? 'CARVÃO — MONTARIA ATIVA' : 'VOCÊ DESMONTOU');
  }
}

function toggleMount() {
  if (!flags.mount) {
    showToast('Nenhuma montaria por perto.');
    return;
  }
  setMounted(!player.mounted);
}

function itemName(t) {
  return {
    ammo9: 'Munição 9mm', ammo762: 'Munição 7.62', shell: 'Cartuchos 12',
    rocket: 'Foguete explosivo', herb: 'Erva medicinal',
    m14: 'Fuzil M14', bazooka: 'Bazuca',
    keycard: 'Cartão R.P.D.', key_farmacia: 'Chave da Farmácia',
    reagent: 'Reagente A-3', core: 'Núcleo da Rainha', blood: 'Sangue S-0',
    serum: 'Soro da Quimera'
  }[t] || 'Item';
}

/* Ajustes de dificuldade do MODO THAYLA por criatura. */
var THAYLA_ENEMY = {
  walker: { hp: 120, speed: 64, dmg: 12, reach: 15, windup: 0.26 },
  dog: { hp: 190, speed: 98, dmg: 18, reach: 18, windup: 0.22 },
  spitter: { hp: 120, speed: 30, dmg: 11, reach: 14, windup: 0.48 },
  brute: { hp: 380, dmg: 26 },
  chimera: { hp: 720, speed: 48, dmg: 30, reach: 32, windup: 0.42 }
};

function makeEnemy(type, x, y, uid, mutateChance) {
  var S = {
    walker: { hp: 105, speed: 26, dmg: 10, reach: 14, windup: 0.34, hw: 6, hh: 7 },
    dog: { hp: 130, speed: 78, dmg: 14, reach: 16, windup: 0.3, hw: 11, hh: 6 },
    crawler: { hp: 70, speed: 46, dmg: 8, reach: 12, windup: 0.26, hw: 7, hh: 4 },
    tick: { hp: 24, speed: 60, dmg: 5, reach: 9, windup: 0.16, hw: 4, hh: 3 },
    spitter: { hp: 90, speed: 24, dmg: 9, reach: 14, windup: 0.62, hw: 7, hh: 6 },
    brute: { hp: 320, speed: 22, dmg: 22, reach: 20, windup: 0.58, hw: 11, hh: 11 },
    chimera: { hp: 620, speed: 30, dmg: 26, reach: 30, windup: 0.58, hw: 17, hh: 16 },
    queen: { hp: 3000, speed: 22, dmg: 14, reach: 28, windup: 0.5, hw: 20, hh: 14 },
    raul: { hp: 3000, speed: 54, dmg: 16, reach: 16, windup: 0.35, hw: 6, hh: 7 }
  }[type] || { hp: 100, speed: 24, dmg: 10, reach: 14, windup: 0.34, hw: 6, hh: 7 };

  var hard = thaylaMode && THAYLA_ENEMY[type];
  if (hard) {
    for (var sk in hard) S[sk] = hard[sk];
  }

  return {
    type: type, uid: uid || null, x: x, y: y, hw: S.hw, hh: S.hh,
    hp: S.hp, maxhp: S.hp, speed: S.speed, dmg: S.dmg,
    reach: S.reach, windup: S.windup,
    walkT: rand(0, 6), seed: rand(0, 6.28), aim: 0,
    flash: 0, stun: 0, atkCd: rand(0.3, 1.2), atkWind: 0,
    dead: false, deadT: 0, awake: false, touchCd: 0,
    stepCd: rand(0.2, 0.6), groanCd: rand(2.5, 5),
    dash: 0, dashDir: 0, wind: 0, acidCd: 3.5, spawnCd: 6, kneeling: false,
    qKind: '', qSeq: 0, qAim: 0, qEnraged: false,
    qWebCd: rand(4.0, 5.2), qPounceCd: rand(4.6, 6.2),
    qLeapT: 0, qLeapDur: 0.5, qLeapSX: 0, qLeapSY: 0, qLeapTX: 0, qLeapTY: 0,
    roarT: 0, chargeCd: 0, tail: 0,
    tailCd: rand(0.8, 1.4), tailWind: 0, tailT: 0, tailDir: 0, tailHit: false,
    leapCd: rand(4.5, 6.5), leapWind: 0, leapT: 0, leapDur: 0.5,
    leapSX: 0, leapSY: 0, leapTX: 0, leapTY: 0, airOff: 0,
    mutateChance: mutateChance === undefined ? (type === 'brute' ? 0.4 : 0) : mutateChance,
    transformPending: false, transformT: 0, transformed: false, charging: false,
    form: 'human', transforming: false, defeated: false,
    rKind: '', rSeq: 0, rAim: 0, rWindMax: 0, rTX: 0, rTY: 0,
    rFlaskCd: rand(4.5, 6.5), rSlamCd: rand(5.5, 7.5), rLeapCd: rand(6.0, 8.0),
    rBackCd: rand(2.5, 4.0), rBackT: 0, rBackDir: 0,
    rLeapT: 0, rLeapDur: 0.55, rLeapSX: 0, rLeapSY: 0, rLeapTX: 0, rLeapTY: 0,
    rEnraged: false,
    bulletDodges: type === 'walker' ? 2 : 0, dodgeT: 0, dodgeDir: 0,
    pounceCd: rand(1.2, 2.4), howled: false,
    fuseT: 0, fuseMax: 0.55, exploded: false, volley: 0
  };
}

/* ---------------- construção de sala ---------------- */

function loadRoom(id, pos) {
  var def = ROOMS[id];
  if (!def) return;

  roomId = id;
  if (!visitedRooms) visitedRooms = {};
  visitedRooms[id] = true;
  var ws = world[id];
  if (!ws) ws = world[id] = { taken: {}, killed: {}, broken: {}, blood: [], coreX: 0, coreY: 0 };
  if (!ws.taken) ws.taken = {};
  if (!ws.killed) ws.killed = {};
  if (!ws.broken) ws.broken = {};
  if (!ws.mutated) ws.mutated = {};
  if (!ws.blood) ws.blood = [];

  room = {
    id: id, def: def, w: def.w, h: def.h, theme: def.theme,
    dark: def.dark === undefined ? 0.6 : def.dark,
    rain: !!def.rain,
    walls: def.walls, solids: [], props: def.props || [], breakables: [],
    doors: [], items: [], notes: [], enemies: [], interacts: [],
    lights: def.lights || [], blood: ws.blood, base: null
  };

  var i, k;
  for (i = 0; i < def.walls.length; i++) {
    var wl = def.walls[i];
    room.solids.push({ x: wl[0], y: wl[1], w: wl[2], h: wl[3] });
  }
  for (i = 0; i < room.props.length; i++) {
    var pr = room.props[i];
    var broken = pr.breakable && ws.broken[pr.crateId];
    if (pr.breakable) {
      var br = {};
      for (k in pr) br[k] = pr[k];
      br.hp = pr.hp || 4;
      br.broken = !!broken;
      room.breakables.push(br);
    }
    if (pr.solid && !broken) {
      room.solids.push({ x: pr.x, y: pr.y, w: pr.w, h: pr.h,
        breakableId: pr.breakable ? pr.crateId : null });
    }
  }

  for (i = 0; i < (def.doors || []).length; i++) room.doors.push(def.doors[i]);

  for (i = 0; i < (def.items || []).length; i++) {
    var itemKey = def.items[i].uid || ('i' + i);
    if (ws.taken[itemKey]) continue;
    var it = {};
    for (k in def.items[i]) it[k] = def.items[i][k];
    it.uid = itemKey;
    it.bob = rand(0, TAU);
    room.items.push(it);
  }
  for (i = 0; i < room.breakables.length; i++) {
    var storedCrate = room.breakables[i];
    var dropId = 'drop_' + storedCrate.crateId;
    if (storedCrate.broken && !ws.taken[dropId]) {
      room.items.push({
        t: storedCrate.loot || 'ammo9',
        x: storedCrate.x + storedCrate.w / 2,
        y: storedCrate.y + storedCrate.h / 2,
        n: Math.max(1, Math.ceil((storedCrate.ammo || 8) * CRATE_AMMO_MULT)),
        uid: dropId, bob: 0
      });
    }
  }

  for (i = 0; i < (def.notes || []).length; i++) {
    if (ws.taken['n' + i]) continue;
    var nt = {};
    for (k in def.notes[i]) nt[k] = def.notes[i][k];
    nt.uid = 'n' + i;
    room.notes.push(nt);
  }

  for (i = 0; i < (def.interacts || []).length; i++) room.interacts.push(def.interacts[i]);

  for (i = 0; i < (def.enemies || []).length; i++) {
    if (ws.killed['e' + i]) continue;
    if (def.enemies[i].t === 'chimera' && flags.chimera_dead) continue;
    var enemy = makeEnemy(def.enemies[i].t, def.enemies[i].x, def.enemies[i].y,
      'e' + i, def.enemies[i].mutateChance);
    var mutation = ws.mutated[enemy.uid];
    if (mutation) {
      enemy.x = mutation.x;
      enemy.y = mutation.y;
      transformBrute(enemy, true);
      enemy.hp = mutation.hp || enemy.maxhp;
    }
    room.enemies.push(enemy);
  }

  if (id === 'esgoto' && flags.queen_dead && !flags.core_taken) {
    room.items.push({
      t: 'core', x: ws.coreX || 512, y: ws.coreY || 330,
      take: true, uid: 'core_drop', bob: 0
    });
  }
  if (id === 'esgoto' && !flags.queen_dead) {
    room.enemies.push(makeEnemy('queen', 512, 300, 'queen'));
  }
  if (id === 'terraco' && !flags.raul_done) {
    var raul = makeEnemy('raul', 400, 170, 'raul');
    if (flags.raul_transformed) {
      applyRaulMonster(raul, true);
      flags.raul_fight = true;
    }
    room.enemies.push(raul);
  }
  if (flags.chimera_dead && !flags.chimera_serum &&
    ws.chimeraX !== undefined && !ws.taken.chimera_loot) {
    room.items.push({
      t: 'serum', x: ws.chimeraX, y: ws.chimeraY,
      take: true, uid: 'chimera_loot', bob: 0
    });
  }

  if (!baseCache[id]) baseCache[id] = Art.buildBase(room);
  room.base = baseCache[id];

  var fallback = def.spawn || { x: def.w / 2, y: def.h / 2 };
  var start = pos && typeof pos.x === 'number' && isFinite(pos.x) &&
    typeof pos.y === 'number' && isFinite(pos.y) ? pos : fallback;
  player.x = clamp(start.x, player.hw, def.w - player.hw);
  player.y = clamp(start.y, player.hh, def.h - player.hh);
  player.dodge = 0;
  player.pullT = 0;
  player.slowT = 0;
  player.slowMul = 1;
  player.footstepCd = 0;
  player.walkT = 0;
  lastEntry = { x: start.x, y: start.y };

  bullets.length = 0;
  ebullets.length = 0;
  acidPools.length = 0;
  shockwaves.length = 0;
  nearest = null;

  roomName = def.name;
  roomNameT = 3.2;

  cam.x = clamp(player.x - VIEW_W / 2, 0, Math.max(0, room.w - VIEW_W));
  cam.y = clamp(player.y - VIEW_H / 2, 0, Math.max(0, room.h - VIEW_H));
  if (room.w < VIEW_W) cam.x = (room.w - VIEW_W) / 2;
  if (room.h < VIEW_H) cam.y = (room.h - VIEW_H) / 2;

  Sfx.setRain(def.rain ? 1 : 0);
  onEnterRoom(id);
}

function onEnterRoom(id) {
  if (id === 'hospital' && !flags.seen_hospital) {
    flags.seen_hospital = true;
    setObjective(LORE.objectives.hospital);
    dialogueStart(LORE.dialogue.hospital);
  } else if (id === 'tunel' && !flags.seen_tunel) {
    flags.seen_tunel = true;
    setObjective(LORE.objectives.tunnel);
    dialogueStart(LORE.dialogue.tunnel);
  } else if (id === 'delegacia' && !flags.seen_delegacia) {
    flags.seen_delegacia = true;
    setObjective(LORE.objectives.delegacia);
    dialogueStart(LORE.dialogue.delegacia);
  } else if (id === 'praca' && !flags.seen_praca) {
    flags.seen_praca = true;
    dialogueStart(LORE.dialogue.praca);
  } else if (id === 'farmacia' && !flags.seen_farmacia) {
    flags.seen_farmacia = true;
    dialogueStart(LORE.dialogue.farmacia);
  } else if (id === 'esgoto' && !flags.seen_esgoto) {
    flags.seen_esgoto = true;
    dialogueStart(LORE.dialogue.esgoto, function () {
      if (!flags.queen_dead) dialogueStart(LORE.dialogue.queen);
    });
  } else if (id === 'laboratorio' && !flags.seen_lab) {
    flags.seen_lab = true;
    dialogueStart(LORE.dialogue.lab);
  } else if (id === 'beco' && !flags.seen_beco) {
    flags.seen_beco = true;
    dialogueStart(LORE.dialogue.beco);
  } else if (id === 'galpao' && !flags.seen_galpao) {
    flags.seen_galpao = true;
    dialogueStart(LORE.dialogue.galpao);
  } else if (id === 'arquivo' && !flags.seen_arquivo) {
    flags.seen_arquivo = true;
    showToast('OBJETIVO OPCIONAL: RELATÓRIO 0471');
    dialogueStart(LORE.dialogue.arquivo);
  } else if (id === 'estacao' && !flags.seen_estacao) {
    flags.seen_estacao = true;
    setObjective(flags.pump_on ? LORE.objectives.lab : LORE.objectives.purga);
    dialogueStart(LORE.dialogue.estacao);
  } else if (id === 'terraco' && !flags.raul_intro) {
    flags.raul_intro = true;
    dialogueStart(LORE.dialogue.raul, function () {
      flags.raul_fight = true;
    });
  }
}

/* ---------------- movimento ---------------- */

function moveWithCollision(e, dx, dy) {
  if (!room) return;
  var solids = room.solids, i, s;

  if (dx) {
    e.x += dx;
    for (i = 0; i < solids.length; i++) {
      s = solids[i];
      if (e.x + e.hw > s.x && e.x - e.hw < s.x + s.w &&
        e.y + e.hh > s.y && e.y - e.hh < s.y + s.h) {
        if (dx > 0) e.x = s.x - e.hw;
        else e.x = s.x + s.w + e.hw;
      }
    }
  }
  if (dy) {
    e.y += dy;
    for (i = 0; i < solids.length; i++) {
      s = solids[i];
      if (e.x + e.hw > s.x && e.x - e.hw < s.x + s.w &&
        e.y + e.hh > s.y && e.y - e.hh < s.y + s.h) {
        if (dy > 0) e.y = s.y - e.hh;
        else e.y = s.y + s.h + e.hh;
      }
    }
  }

  e.x = clamp(e.x, e.hw, room.w - e.hw);
  e.y = clamp(e.y, e.hh, room.h - e.hh);
}

function pointInSolid(x, y) {
  if (!room) return false;
  var solids = room.solids;
  for (var i = 0; i < solids.length; i++) {
    var s = solids[i];
    if (x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h) return true;
  }
  return false;
}

function hasLineOfSight(ax, ay, bx, by) {
  var steps = Math.ceil(dist(ax, ay, bx, by) / 7);
  for (var i = 1; i < steps; i++) {
    var t = i / steps;
    if (pointInSolid(ax + (bx - ax) * t, ay + (by - ay) * t)) return false;
  }
  return true;
}

/* ---------------- partículas ---------------- */

function bloodBurst(x, y, n, c) {
  for (var i = 0; i < n; i++) {
    var a = rand(0, TAU), sp = rand(18, 95);
    parts.push({
      x: x, y: y - 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - rand(0, 26),
      life: rand(0.25, 0.75), max: 0.75, r: rand(0.7, 2.2),
      c: c || '#6b1414', grav: 140, shape: 'dot'
    });
  }
}

function acidSplash(x, y) {
  for (var i = 0; i < 5; i++) {
    var a = rand(0, TAU), sp = rand(10, 50);
    parts.push({
      x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: rand(0.2, 0.5), max: 0.5, r: rand(0.8, 1.8),
      c: '#7fe08a', grav: 90, shape: 'dot'
    });
  }
}

function spark(x, y) {
  for (var i = 0; i < 4; i++) {
    var a = rand(0, TAU), sp = rand(20, 70);
    parts.push({
      x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: rand(0.12, 0.3), max: 0.3, r: rand(0.5, 1.2),
      c: '#ffd890', grav: 0, shape: 'dot'
    });
  }
}

/* ponto livre mais próximo (usado por projéteis que caem no chão) */
function freeSpotNear(x, y, pad) {
  pad = pad || 0;
  var tx = clamp(x, 18 + pad, room.w - 18 - pad);
  var ty = clamp(y, 18 + pad, room.h - 18 - pad);
  if (!pointInSolid(tx, ty)) return { x: tx, y: ty };
  var rings = [26, 48, 74];
  for (var r = 0; r < rings.length; r++) {
    for (var i = 0; i < 16; i++) {
      var a = i * TAU / 16;
      var nx = clamp(tx + Math.cos(a) * rings[r], 18 + pad, room.w - 18 - pad);
      var ny = clamp(ty + Math.sin(a) * rings[r], 18 + pad, room.h - 18 - pad);
      if (!pointInSolid(nx, ny)) return { x: nx, y: ny };
    }
  }
  return { x: tx, y: ty };
}

function spawnAcidPool(x, y) {
  var spot = freeSpotNear(x, y, 10);
  acidPools.push({
    x: spot.x, y: spot.y, r: 25, grow: 0.15,
    life: 6.2, max: 6.2, tick: 0, seed: rand(0, TAU)
  });
  Sfx.acid();
  acidSplash(spot.x, spot.y);
  shake = Math.max(shake, 2.4);
  for (var i = 0; i < 8; i++) {
    var a = rand(0, TAU), sp = rand(8, 40);
    parts.push({
      x: spot.x, y: spot.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - rand(4, 20),
      life: rand(0.3, 0.8), max: 0.8, r: rand(1, 2.2),
      c: pick(['#b8ea5c', '#7fe08a', '#5e8c2c']), grav: 30, shape: 'dot'
    });
  }
  return acidPools[acidPools.length - 1];
}

function webSplat(x, y) {
  for (var i = 0; i < 9; i++) {
    var a = rand(0, TAU), sp = rand(16, 64);
    parts.push({
      x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - rand(4, 16),
      life: rand(0.25, 0.55), max: 0.55, r: rand(0.7, 1.4),
      c: 'rgba(228,238,252,0.85)', grav: 24, shape: 'line'
    });
  }
  for (var j = 0; j < 6; j++) {
    parts.push({
      x: x + rand(-7, 7), y: y + rand(-7, 7),
      vx: rand(-4, 4), vy: -rand(2, 10),
      life: rand(0.4, 0.9), max: 0.9, r: rand(0.8, 1.8),
      c: '#e8f0fa', grav: -2, shape: 'dot'
    });
  }
}

function updateAcidPools(dt) {
  for (var i = acidPools.length - 1; i >= 0; i--) {
    var P = acidPools[i];
    P.life -= dt;
    P.grow = Math.min(1, P.grow + dt * 4.5);
    P.tick = Math.max(0, P.tick - dt);
    if (P.life <= 0) { acidPools.splice(i, 1); continue; }

    if (Math.random() < dt * 7) {
      var ba = rand(0, TAU), br = Math.sqrt(Math.random()) * P.r * 0.75 * P.grow;
      parts.push({
        x: P.x + Math.cos(ba) * br, y: P.y + Math.sin(ba) * br * 0.55,
        vx: rand(-3, 3), vy: -rand(4, 13),
        life: rand(0.25, 0.6), max: 0.6, r: rand(0.6, 1.6),
        c: 'rgba(190,240,110,0.85)', grav: -6, shape: 'dot'
      });
    }

    if (P.grow < 0.55 || P.tick > 0) continue;
    if (dist(player.x, player.y, P.x, P.y) < P.r * 0.92 + player.hw) {
      if (damagePlayer(thaylaMode ? 6 : 4, P.x, P.y)) P.tick = 0.7;
    }
  }
}

function updateShockwaves(dt) {
  for (var i = shockwaves.length - 1; i >= 0; i--) {
    var w = shockwaves[i];
    w.life -= dt;
    var k = 1 - clamp(w.life / w.maxLife, 0, 1);
    w.r = w.max * k;
    if (w.life <= 0) shockwaves.splice(i, 1);
  }
}

function addBlood(x, y, r) {
  if (!room) return;
  room.blood.push({
    x: x + rand(-4, 4), y: y + rand(-2, 4),
    r: r * rand(0.7, 1.25), a: rand(0.35, 0.6)
  });
  if (room.blood.length > 70) room.blood.shift();
}

function updateParticles(dt) {
  for (var i = parts.length - 1; i >= 0; i--) {
    var p = parts[i];
    p.life -= dt;
    p.vy += (p.grav || 0) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life <= 0) parts.splice(i, 1);
  }
  for (var j = floaters.length - 1; j >= 0; j--) {
    var f = floaters[j];
    f.life -= dt;
    f.y -= 16 * dt;
    if (f.life <= 0) floaters.splice(j, 1);
  }
}

function damageBreakable(crate, damage) {
  if (!crate || crate.broken) return;
  crate.hp -= damage;
  Sfx.crateHit();
  spark(crate.x + crate.w / 2, crate.y + crate.h / 2);
  if (crate.hp > 0) return;

  crate.broken = true;
  var ws = world[roomId];
  if (ws) ws.broken[crate.crateId] = true;
  for (var i = room.solids.length - 1; i >= 0; i--) {
    if (room.solids[i].breakableId === crate.crateId) room.solids.splice(i, 1);
  }

  var dropId = 'drop_' + crate.crateId;
  if (!ws || !ws.taken[dropId]) {
    room.items.push({
      t: crate.loot || 'ammo9',
      x: crate.x + crate.w / 2, y: crate.y + crate.h / 2,
      n: Math.max(1, Math.ceil((crate.ammo || 8) * CRATE_AMMO_MULT)),
      uid: dropId, bob: 0
    });
  }
  for (var p = 0; p < 10; p++) {
    parts.push({
      x: crate.x + crate.w / 2, y: crate.y + crate.h / 2,
      vx: rand(-70, 70), vy: rand(-80, 20),
      life: rand(0.18, 0.42), max: 0.42, r: rand(1, 2.4),
      c: pick(['#765638', '#9a7448', '#b08a55']), grav: 120, shape: 'dot'
    });
  }
  Sfx.crateBreak();
  showToast('CAIXOTE QUEBRADO · SUPRIMENTOS');
}

/* ---------------- combate ---------------- */

function damagePlayer(n, sx, sy) {
  if (!player || player.dead || player.inv > 0 || player.dodge > 0) return false;
  if (state !== 'play' || trans) return false;

  player.hp -= n;
  player.inv = 0.85;
  player.hurt = 0.4;
  vignette = Math.min(1, vignette + 0.8);
  shake = Math.max(shake, 3.5);
  Sfx.hit();
  Sfx.hurt();
  bloodBurst(player.x, player.y, 4);

  if (sx !== undefined) {
    var a = Math.atan2(player.y - sy, player.x - sx);
    moveWithCollision(player, Math.cos(a) * 9, Math.sin(a) * 9);
  }

  if (player.hp <= 0) {
    player.hp = 0;
    player.dead = true;
    state = 'dead';
    Sfx.roar();
  }
  return true;
}

function hurtEnemy(e, dmg, vx, vy) {
  if (e.dead) return;
  if (e.invuln) {
    e.flash = Math.max(e.flash, 0.05);
    return;
  }
  e.hp -= dmg;
  e.flash = 0.09;
  e.stun = Math.max(e.stun, 0.07);
  Sfx.enemyHurt();
  bloodBurst(e.x, e.y, 3);
  shake = Math.max(shake, 1.6);
  if (vx || vy) {
    var a = Math.atan2(vy, vx);
    e.x += Math.cos(a) * 1.6;
    e.y += Math.sin(a) * 1.6;
  }
  if (e.type === 'raul' && !flags.raul_transformed && e.hp <= e.maxhp * 0.5) {
    e.hp = Math.round(e.maxhp * 0.5);
    maybeTransformRaul(e);
    return;
  }
  if (e.hp <= 0) killEnemy(e);
}

var RAUL_TRANSFORM_TIME = 2.7;

function applyRaulMonster(e, silent) {
  e.form = 'monster';
  e.transformed = true;
  e.transforming = false;
  e.invuln = false;
  e.maxhp = 3000;
  e.hp = 3000;
  e.hw = 20;
  e.hh = 21;
  e.speed = 66;
  e.dmg = 24;
  e.reach = 32;
  e.rKind = '';
  e.rSeq = 0;
  e.rAim = 0;
  e.rEnraged = false;
  e.rLeapT = 0;
  e.rBackT = 0;
  e.airOff = 0;
  e.rSlamCd = rand(3.5, 5.0);
  e.rLeapCd = rand(4.5, 6.0);
  e.rBackCd = rand(2.0, 3.2);
  if (!silent) {
    e.flash = 0.5;
    e.atkCd = 0.8;
    e.acidCd = 2.2;
  }
}

function maybeTransformRaul(e) {
  if (!e || e.dead || e.defeated || flags.raul_transformed || flags.raul_done) return;
  flags.raul_transformed = true;
  flags.raul_fight = false;
  e.transforming = true;
  e.transformTime = RAUL_TRANSFORM_TIME;
  e.transformT = RAUL_TRANSFORM_TIME;
  e.transformBurst = false;
  e.invuln = true;
  e.dash = 0;
  e.wind = 0;
  e.atkWind = 0;
  e.rKind = '';
  e.rBackT = 0;
  e.rLeapT = 0;
  e.airOff = 0;
  e.moving = false;
  Sfx.mutate();
  bloodBurst(e.x, e.y, 8, '#784078');
  shake = Math.max(shake, 5);
  setObjective(LORE.objectives.raul_monster);
  showToast('RAUL ESTÁ MUDANDO...');
}

function updateRaulTransform(e, dt) {
  var total = e.transformTime || RAUL_TRANSFORM_TIME;
  e.transformT -= dt;
  e.moving = false;
  var p = clamp(1 - e.transformT / total, 0, 1);

  if (Math.random() < dt * 14) {
    bloodBurst(e.x + rand(-6, 6), e.y - rand(0, 14), 1, '#7a2a7a');
  }
  shake = Math.max(shake, 1.5 + p * 5);

  if (!e.transformBurst && p >= 0.42) {
    e.transformBurst = true;
    applyRaulMonster(e, true);
    e.transforming = true;
    e.transformTime = total;
    e.transformT = Math.max(0.01, total * (1 - 0.42));
    e.invuln = true;
    Sfx.roar();
    bloodBurst(e.x, e.y, 26, '#8a2a7a');
    addBlood(e.x, e.y, 18);
    shake = Math.max(shake, 12);
  }

  if (e.transformT <= 0) {
    e.transforming = false;
    e.invuln = false;
    e.flash = 0.25;
    if (e.dead || e.defeated || flags.raul_done) return;
    e.atkCd = 0.9;
    e.acidCd = 2.4;
    e.rSlamCd = Math.max(e.rSlamCd, 2.0);
    e.rLeapCd = Math.max(e.rLeapCd, 2.6);
    flags.raul_fight = true;
    dialogueStart(LORE.dialogue.raul_transform, function () {
      flags.raul_fight = true;
    });
  }
}

function bruteExplode(e) {
  var radius = 68;
  var dmg = thaylaMode ? 26 : 20;
  Sfx.boom();
  shake = Math.max(shake, 11);
  shockwaves.push({
    x: e.x, y: e.y, r: 8, max: radius + 10,
    life: 0.5, maxLife: 0.5, c: '#b0504a'
  });
  for (var i = 0; i < 26; i++) {
    var a = i * TAU / 26 + rand(-0.1, 0.1);
    var sp = rand(60, 190);
    parts.push({
      x: e.x, y: e.y - 4,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - rand(10, 40),
      life: rand(0.3, 0.8), max: 0.8, r: rand(1.2, 3.2),
      c: pick(['#8a2a3a', '#c04a3a', '#e07a4a', '#5a2030']),
      grav: 150, shape: 'dot'
    });
  }
  for (var k = 0; k < 10; k++) {
    parts.push({
      x: e.x + rand(-8, 8), y: e.y - rand(2, 14),
      vx: rand(-18, 18), vy: -rand(20, 70),
      life: rand(0.3, 0.7), max: 0.7, r: rand(1.5, 3),
      c: 'rgba(255,170,90,0.85)', grav: -20, shape: 'dot'
    });
  }
  addBlood(e.x, e.y, 20);

  if (dist(player.x, player.y, e.x, e.y) < radius + player.hw) {
    damagePlayer(dmg, e.x, e.y);
  }

  for (var j = 0; j < room.enemies.length; j++) {
    var o = room.enemies[j];
    if (o === e || o.dead) continue;
    if (o.type === 'raul' || o.type === 'queen' || o.type === 'chimera') continue;
    if (dist(o.x, o.y, e.x, e.y) < radius) {
      var oa = Math.atan2(o.y - e.y, o.x - e.x);
      hurtEnemy(o, 22, Math.cos(oa), Math.sin(oa));
    }
  }
}

function killEnemy(e) {
  if (e.type === 'raul') { defeatRaul(e); return; }

  if (e.type === 'brute' && !e.transformed && Math.random() < e.mutateChance) {
    e.dead = true;
    e.transformPending = true;
    e.transformT = 0.85;
    e.deadT = 0;
    if (thaylaMode) { e.fuseT = 0.55; e.fuseMax = 0.55; e.exploded = false; }
    Sfx.splat();
    addBlood(e.x, e.y, 16);
    shake = Math.max(shake, 5);
    showToast('A CARCAÇA ESTÁ SE MOVENDO...');
    return;
  }

  e.dead = true;
  e.deadT = 0;
  e.airOff = 0;
  e.leapT = 0;
  e.leapWind = 0;
  e.tailT = 0;
  e.tailWind = 0;
  e.qKind = '';
  e.qLeapT = 0;
  if (thaylaMode && e.type === 'brute') {
    e.fuseT = 0.45;
    e.fuseMax = 0.45;
    e.exploded = false;
  }
  Sfx.splat();
  bloodBurst(e.x, e.y, 12);
  addBlood(e.x, e.y, e.type === 'queen' ? 26 : 10);
  shake = Math.max(shake, e.type === 'queen' ? 9 : 2.5);

  if (e.uid && e.uid.charAt(0) === 'e') world[roomId].killed[e.uid] = true;
  if (e.uid && world[roomId].mutated) delete world[roomId].mutated[e.uid];

  if (e.type === 'queen') {
    flags.queen_dead = true;
    if (world.esgoto) { world.esgoto.coreX = e.x; world.esgoto.coreY = e.y; }
    room.items.push({ t: 'core', x: e.x, y: e.y, take: true, uid: 'core_drop', bob: 0 });
    setObjective('Leve o núcleo ao laboratório subterrâneo.');
    dialogueStart([{ who: 'THAYLA', text: 'O núcleo está na minha mão. Pulsando. Ainda vivo.' }]);
  }

  if (e.type === 'chimera') {
    flags.chimera_dead = true;
    player.pullT = 0;
    var chimeraWs = world[roomId];
    if (chimeraWs) {
      chimeraWs.chimeraX = e.x;
      chimeraWs.chimeraY = e.y;
    }
    room.items.push({ t: 'serum', x: e.x, y: e.y, take: true, uid: 'chimera_loot', bob: 0 });
    Sfx.chimeraRoar();
    showToast('QUIMERA ABATIDA — RECOLHA O SORO');
  }
}

function transformBrute(e, silent) {
  e.dead = false;
  e.transformPending = false;
  e.transformed = true;
  e.form = 'abomination';
  e.fuseT = 0;
  e.exploded = false;
  var hard = !!thaylaMode;
  e.hp = hard ? 320 : 260;
  e.maxhp = e.hp;
  e.speed = hard ? 48 : 42;
  e.dmg = hard ? 38 : 32;
  e.reach = hard ? 29 : 27;
  e.hw = hard ? 15 : 14;
  e.hh = hard ? 15 : 14;
  e.atkCd = 0.7;
  e.stun = silent ? 0.25 : 0.8;
  e.awake = true;
  if (!silent) {
    world[roomId].mutated[e.uid] = { x: e.x, y: e.y, hp: e.hp };
    Sfx.mutate();
    bloodBurst(e.x, e.y, 20, '#784078');
    shake = Math.max(shake, 8);
    showToast('MUTANTE: CONTINUE ATIRANDO');
  }
}

function defeatRaul(e) {
  if (!e || e.defeated || flags.raul_done) return;
  e.defeated = true;
  e.hp = 0;
  e.dead = true;
  e.kneeling = true;
  e.deadT = 0;
  e.form = 'human';
  e.transformed = false;
  e.transforming = false;
  e.invuln = false;
  e.dash = 0;
  e.wind = 0;
  e.atkWind = 0;
  e.rKind = '';
  e.rBackT = 0;
  e.rLeapT = 0;
  e.airOff = 0;
  flags.raul_done = true;
  flags.raul_fight = false;
  flags.raul_transformed = false;
  ebullets.length = 0;
  for (var pi = 0; pi < acidPools.length; pi++) acidPools[pi].life = 0;
  /* não zera o array de balas durante a iteração de updateBullets:
     marca cada projétil para ser removido com segurança no mesmo quadro */
  for (var i = 0; i < bullets.length; i++) bullets[i].life = 0;
  Sfx.splat();
  Sfx.revert();
  bloodBurst(e.x, e.y, 8, '#784078');
  addBlood(e.x, e.y, 14);
  shake = 6;
  setObjective(LORE.objectives.final);
  dialogueStart(LORE.dialogue.raul_defeat, showFinalChoice);
}

function shoot() {
  var w = WEAPONS[inv.weapon];
  if (!w || player.shootCd > 0 || state !== 'play' || player.dead) return;

  if (inv[w.ammo] <= 0) {
    Sfx.dry();
    player.shootCd = 0.3;
    showToast('SEM MUNIÇÃO');
    return;
  }

  inv[w.ammo]--;
  player.shootCd = w.rate;
  player.muzzle = 0.06;
  shake = Math.max(shake, w.shake);
  Sfx[w.sfx]();

  var bx = player.x + Math.cos(player.aim) * 9;
  var by = player.y - 4 + Math.sin(player.aim) * 9;

  for (var i = 0; i < w.pellets; i++) {
    var a = player.aim + rand(-w.spread, w.spread);
    var shot = {
      x: bx, y: by,
      vx: Math.cos(a) * w.speed, vy: Math.sin(a) * w.speed,
      life: w.life, dmg: w.dmg
    };
    if (w.explosive) {
      shot.kind = 'rocket';
      shot.explosive = w.explosive;
    }
    bullets.push(shot);
  }

  parts.push({
    x: bx, y: by,
    vx: Math.cos(player.aim + 1.6) * rand(20, 55),
    vy: Math.sin(player.aim + 1.6) * rand(20, 55) - 20,
    life: 0.45, max: 0.45, r: 0.9, c: '#c8a860', grav: 200, shape: 'dot'
  });
}

function melee() {
  if (player.knifeCd > 0 || state !== 'play') return;
  player.knifeCd = 0.42;
  Sfx.knife();

  var dmg = flags.crowbar ? 58 : 42;
  for (var i = 0; i < room.enemies.length; i++) {
    var e = room.enemies[i];
    if (e.dead) continue;
    var d = dist(player.x, player.y, e.x, e.y);
    if (d < e.hw + 23) {
      var a = Math.atan2(e.y - player.y, e.x - player.x);
      if (Math.abs(angDiff(player.aim, a)) < 0.95) {
        hurtEnemy(e, dmg, Math.cos(a), Math.sin(a));
      }
    }
  }

  for (var c = 0; c < room.breakables.length; c++) {
    var crate = room.breakables[c];
    if (crate.broken) continue;
    var cx = crate.x + crate.w / 2, cy = crate.y + crate.h / 2;
    var crateDist = dist(player.x, player.y, cx, cy);
    if (crateDist < Math.max(crate.w, crate.h) / 2 + 20) {
      var crateAngle = Math.atan2(cy - player.y, cx - player.x);
      if (Math.abs(angDiff(player.aim, crateAngle)) < 0.95) {
        damageBreakable(crate, crate.hp);
      }
    }
  }

  for (var s = 0; s < 5; s++) {
    var aa = player.aim + rand(-0.55, 0.55);
    parts.push({
      x: player.x + Math.cos(aa) * 12, y: player.y - 4 + Math.sin(aa) * 12,
      vx: Math.cos(aa) * rand(40, 90), vy: Math.sin(aa) * rand(40, 90),
      life: 0.18, max: 0.18, r: 0.8, c: '#c8d8e8', grav: 0, shape: 'dot'
    });
  }
}

/* ---------------- inimigos ---------------- */

function separate(e) {
  for (var i = 0; i < room.enemies.length; i++) {
    var o = room.enemies[i];
    if (o === e || o.dead) continue;
    var dx = o.x - e.x, dy = o.y - e.y;
    var d = Math.sqrt(dx * dx + dy * dy);
    var min = (e.hw + o.hw) * 0.85;
    if (d > 0.001 && d < min) {
      e.x -= (dx / d) * (min - d) * 0.4;
      e.y -= (dy / d) * (min - d) * 0.4;
    }
  }
}

/* zumbi rápido do modo Thayla: desvia das duas primeiras balas */
function walkerDodgeBullet(e, b) {
  if (e.dodgeT > 0) return false;
  if ((e.bulletDodges || 0) <= 0) return false;
  var sp = Math.hypot(b.vx, b.vy);
  if (sp < 0.001) return false;
  var px = -b.vy / sp, py = b.vx / sp;
  var sideA = pointInSolid(e.x + px * 18, e.y + py * 18);
  var sideB = pointInSolid(e.x - px * 18, e.y - py * 18);
  if (sideA && !sideB) { px = -px; py = -py; }
  else if (!sideA && !sideB && Math.random() < 0.5) { px = -px; py = -py; }

  e.bulletDodges = Math.max(0, (e.bulletDodges || 0) - 1);
  e.dodgeT = 0.2;
  e.dodgeDir = Math.atan2(py, px);
  e.stepCd = Math.min(e.stepCd, 0.12);
  Sfx.zombieStep();
  for (var i = 0; i < 7; i++) {
    parts.push({
      x: e.x + rand(-4, 4), y: e.y - rand(0, 9),
      vx: -px * rand(20, 60) + rand(-12, 12), vy: -py * rand(20, 60) + rand(-12, 12),
      life: rand(0.18, 0.4), max: 0.4, r: rand(0.6, 1.5),
      c: 'rgba(150,160,150,0.7)', grav: 10, shape: 'dot'
    });
  }
  return true;
}

/* uivo do cão mutante: acorda a matilha e outros mortos por perto */
function dogHowl(e) {
  Sfx.dogHowl();
  for (var i = 0; i < room.enemies.length; i++) {
    var o = room.enemies[i];
    if (o === e || o.dead) continue;
    if (o.type === 'queen' || o.type === 'raul' || o.type === 'chimera') continue;
    if (dist(o.x, o.y, e.x, e.y) < 320) o.awake = true;
  }
  for (var p = 0; p < 10; p++) {
    parts.push({
      x: e.x + rand(-6, 6), y: e.y + rand(1, 5),
      vx: rand(-24, 24), vy: -rand(6, 22),
      life: rand(0.22, 0.5), max: 0.5, r: rand(0.7, 1.8),
      c: 'rgba(150,140,120,0.6)', grav: 12, shape: 'dot'
    });
  }
}

function updateBasicEnemy(e, dt) {
  e.atkCd = Math.max(0, e.atkCd - dt);
  if (e.type === 'dog') e.pounceCd = Math.max(0, e.pounceCd - dt);
  var d = dist(e.x, e.y, player.x, player.y);

  if (!e.awake) {
    if (d < (e.type === 'dog' ? 380 : 310) || e.type === 'tick') {
      e.awake = true;
      if (e.type === 'dog' && !e.howled) {
        e.howled = true;
        dogHowl(e);
        e.groanCd = rand(3.5, 6.5);
      } else if (e.type === 'walker' || e.type === 'crawler') {
        Sfx.zombieGroan();
        e.groanCd = rand(5, 9);
      }
    } else return;
  }
  if (e.stun > 0) return;

  /* esquiva lateral rápida (modo Thayla) */
  if (e.dodgeT > 0) {
    e.dodgeT = Math.max(0, e.dodgeT - dt);
    moveWithCollision(e, Math.cos(e.dodgeDir) * e.speed * 4.2 * dt,
      Math.sin(e.dodgeDir) * e.speed * 4.2 * dt);
    e.moving = true;
    return;
  }

  if (e.type === 'brute' && e.dash > 0) {
    e.dash = Math.max(0, e.dash - dt);
    moveWithCollision(e, Math.cos(e.dashDir) * e.speed * 4 * dt,
      Math.sin(e.dashDir) * e.speed * 4 * dt);
    if (dist(e.x, e.y, player.x, player.y) < e.reach + 12 && e.touchCd <= 0) {
      damagePlayer(e.dmg, e.x, e.y);
      e.touchCd = 1;
    }
    return;
  }

  /* investida do cão mutante: passa reto e morde no caminho */
  if (e.type === 'dog' && e.dash > 0) {
    e.dash = Math.max(0, e.dash - dt);
    var dogX0 = e.x, dogY0 = e.y;
    moveWithCollision(e, Math.cos(e.dashDir) * e.speed * 3.4 * dt,
      Math.sin(e.dashDir) * e.speed * 3.4 * dt);
    e.moving = true;
    if (dist(e.x, e.y, player.x, player.y) < e.reach + 7 && e.touchCd <= 0) {
      if (damagePlayer(e.dmg, e.x, e.y)) {
        Sfx.dogBite();
        addBlood(player.x, player.y, 7);
        shake = Math.max(shake, 2.8);
      }
      e.touchCd = 0.9;
    }
    /* se bateu na parede, encerra a investida e fica atordoado */
    if (dist(e.x, e.y, dogX0, dogY0) < e.speed * 3.4 * dt * 0.35) {
      e.dash = 0;
      e.stun = Math.max(e.stun, 0.28);
      e.pounceCd = Math.max(e.pounceCd, 0.8);
    }
    return;
  }

  if (e.type === 'walker' || e.type === 'crawler' || e.type === 'dog') {
    e.stepCd = Math.max(0, e.stepCd - dt);
    e.groanCd -= dt;
    if (d < 260 && e.groanCd <= 0) {
      if (e.type === 'dog') Sfx.dogGrowl(); else Sfx.zombieGroan();
      e.groanCd = e.type === 'dog' ? rand(3.5, 6.5) : rand(5, 9);
    }
  }

  if (e.atkWind > 0) {
    e.atkWind -= dt;
    if (e.atkWind <= 0) {
      if (e.type === 'dog' && e.charging) {
        e.dash = 0.38;
        e.dashDir = e.aim;
        e.charging = false;
        e.pounceCd = 2.8;
        Sfx.dogBark();
      } else if (e.type === 'brute' && e.charging) {
        e.dash = 0.32;
        e.dashDir = e.aim;
        e.charging = false;
        Sfx.roar();
      } else if (dist(e.x, e.y, player.x, player.y) < e.reach + 9) {
        if (damagePlayer(e.dmg, e.x, e.y) && e.type === 'dog') Sfx.dogBite();
      }
      e.atkCd = 1.05;
    }
    return;
  }

  if (d < e.reach + 2) {
    if (e.atkCd <= 0) {
      e.atkWind = e.windup;
      if (e.type === 'walker' || e.type === 'crawler') Sfx.zombieAttack();
      else if (e.type === 'dog') Sfx.dogBark();
      else if (e.type !== 'tick') Sfx.growl();
    }
    return;
  }

  if (e.type === 'dog' && e.pounceCd <= 0 && e.atkCd <= 0 && d > 80 && d < 220 &&
      hasLineOfSight(e.x, e.y, player.x, player.y)) {
    e.atkWind = e.windup;
    e.atkCd = 2.2;
    e.pounceCd = 3.2;
    e.charging = true;
    Sfx.dogGrowl();
    return;
  }

  if (e.type === 'brute' && d < 165 && e.atkCd <= 0) {
    e.atkWind = 0.72;
    e.atkCd = 2.8;
    e.charging = true;
    Sfx.growl();
    return;
  }

  var ang = Math.atan2(player.y - e.y, player.x - e.x) + Math.sin(e.walkT * 2 + e.seed) * 0.22;
  var oldX = e.x, oldY = e.y;
  moveWithCollision(e, Math.cos(ang) * e.speed * dt, Math.sin(ang) * e.speed * dt);
  if (e.stepCd <= 0 && d < 240 &&
      (e.type === 'walker' || e.type === 'crawler' || e.type === 'dog') &&
      dist(e.x, e.y, oldX, oldY) > 0.1) {
    Sfx.zombieStep();
    e.stepCd = e.type === 'dog' ? rand(0.2, 0.32)
      : e.type === 'crawler' ? rand(0.38, 0.55)
      : (thaylaMode ? rand(0.34, 0.48) : rand(0.62, 0.88));
  }
}

function chimeraTailHits(e) {
  var ox = e.x, oy = e.y - 10;
  var len = 150;
  var dx = Math.cos(e.tailDir), dy = Math.sin(e.tailDir);
  var px = player.x - ox, py = player.y - oy;
  var proj = px * dx + py * dy;
  if (proj < 6 || proj > len) return false;
  var perp = Math.abs(px * -dy + py * dx);
  if (perp > 10 + player.hw) return false;
  return hasLineOfSight(ox, oy, player.x, player.y);
}

function chimeraLandingSpot() {
  var tx = clamp(player.x, 26, room.w - 26);
  var ty = clamp(player.y, 26, room.h - 26);
  if (!pointInSolid(tx, ty)) return { x: tx, y: ty };
  for (var i = 0; i < 16; i++) {
    var a = i * TAU / 16;
    var nx = clamp(tx + Math.cos(a) * 34, 26, room.w - 26);
    var ny = clamp(ty + Math.sin(a) * 34, 26, room.h - 26);
    if (!pointInSolid(nx, ny)) return { x: nx, y: ny };
  }
  return { x: tx, y: ty };
}

function chimeraLand(e) {
  e.airOff = 0;
  shake = Math.max(shake, 10);
  Sfx.roar();
  for (var i = 0; i < 18; i++) {
    var a = i * TAU / 18;
    parts.push({
      x: e.x, y: e.y + 2,
      vx: Math.cos(a) * rand(50, 130), vy: Math.sin(a) * rand(18, 55),
      life: rand(0.3, 0.6), max: 0.6, r: rand(1.2, 2.6),
      c: pick(['#7a6a52', '#9a7448', '#b08a55']), grav: 120, shape: 'dot'
    });
  }
  if (dist(e.x, e.y, player.x, player.y) < 56 + player.hw) {
    damagePlayer(thaylaMode ? 24 : 18, e.x, e.y);
  }
  e.atkCd = thaylaMode ? 0.9 : 1.2;
}

function updateChimera(e, dt) {
  var hard = thaylaMode;
  e.atkCd = Math.max(0, e.atkCd - dt);
  e.chargeCd = Math.max(0, (e.chargeCd || 0) - dt);
  e.touchCd = Math.max(0, e.touchCd - dt);
  e.tailCd = Math.max(0, (e.tailCd || 0) - dt);
  e.leapCd = Math.max(0, (e.leapCd || 0) - dt);
  var d = dist(e.x, e.y, player.x, player.y);
  var los = hasLineOfSight(e.x, e.y, player.x, player.y);

  if (!e.awake) {
    if ((d < (hard ? 250 : 205) && los) || e.flash > 0) {
      e.awake = true;
      e.roarT = 1.15;
      e.atkCd = hard ? 0.7 : 1.3;
      e.chargeCd = hard ? 2.4 : 1.4;
      e.leapCd = hard ? Math.max(e.leapCd, 3.6) : e.leapCd;
      Sfx.chimeraRoar();
      shake = Math.max(shake, 8);
      showToast('QUIMERA MUTANTE — NÃO DEIXE ELA CHEGAR PERTO');
    } else {
      return;
    }
  }

  if (e.roarT > 0) {
    e.roarT -= dt;
    e.moving = false;
    return;
  }
  if (e.stun > 0) return;

  /* salto em andamento: sobe em arco e cai no ponto marcado */
  if (e.leapT > 0) {
    e.leapT = Math.max(0, e.leapT - dt);
    var prog = 1 - e.leapT / e.leapDur;
    e.x = e.leapSX + (e.leapTX - e.leapSX) * prog;
    e.y = e.leapSY + (e.leapTY - e.leapSY) * prog;
    e.airOff = Math.sin(Math.PI * clamp(prog, 0, 1)) * 46;
    e.moving = true;
    if (e.leapT <= 0) {
      e.x = e.leapTX;
      e.y = e.leapTY;
      chimeraLand(e);
    }
    return;
  }

  /* agachada antes do salto */
  if (e.leapWind > 0) {
    e.leapWind -= dt;
    e.moving = false;
    if (e.leapWind <= 0) {
      e.leapSX = e.x;
      e.leapSY = e.y;
      var spot = chimeraLandingSpot();
      e.leapTX = spot.x;
      e.leapTY = spot.y;
      e.leapDur = hard ? 0.5 : 0.6;
      e.leapT = e.leapDur;
      Sfx.roar();
      shake = Math.max(shake, 4);
    }
    return;
  }

  /* rabo estendido: acerta e puxa a jogadora */
  if (e.tailT > 0) {
    e.tailT = Math.max(0, e.tailT - dt);
    e.moving = false;
    if (!e.tailHit && chimeraTailHits(e)) {
      e.tailHit = true;
      if (damagePlayer(hard ? 16 : 12, e.x, e.y)) {
        player.pullT = 0.3;
        player.pullX = e.x;
        player.pullY = e.y;
      }
      shake = Math.max(shake, 5);
    }
    return;
  }

  /* preparando o golpe de rabo */
  if (e.tailWind > 0) {
    e.tailWind -= dt;
    e.moving = false;
    if (e.tailWind <= 0) {
      e.tailDir = Math.atan2(player.y - (e.y - 10), player.x - e.x);
      e.tailT = 0.26;
      e.tailHit = false;
      Sfx.growl();
      shake = Math.max(shake, 3);
    }
    return;
  }

  if (e.dash > 0) {
    e.dash = Math.max(0, e.dash - dt);
    if (hard) {
      var track = Math.atan2(player.y - e.y, player.x - e.x);
      e.dashDir += clamp(angDiff(e.dashDir, track), -2.6 * dt, 2.6 * dt);
    }
    moveWithCollision(e, Math.cos(e.dashDir) * e.speed * (hard ? 5.8 : 4.2) * dt,
      Math.sin(e.dashDir) * e.speed * (hard ? 5.8 : 4.2) * dt);
    if (dist(e.x, e.y, player.x, player.y) < e.reach + (hard ? 14 : 8) && e.touchCd <= 0 &&
      hasLineOfSight(e.x, e.y, player.x, player.y)) {
      damagePlayer(e.dmg + (hard ? 6 : 4), e.x, e.y);
      e.touchCd = hard ? 0.85 : 1.1;
    }
    return;
  }

  if (e.atkWind > 0) {
    e.atkWind -= dt;
    if (e.atkWind <= 0) {
      if (e.charging) {
        e.dash = hard ? 0.55 : 0.42;
        e.dashDir = e.aim;
        e.charging = false;
        Sfx.roar();
        shake = Math.max(shake, hard ? 7 : 5);
      } else if (dist(e.x, e.y, player.x, player.y) < e.reach + (hard ? 16 : 13) &&
        hasLineOfSight(e.x, e.y, player.x, player.y)) {
        damagePlayer(e.dmg, e.x, e.y);
      }
      e.atkCd = hard ? 0.85 : 1.15;
    }
    return;
  }

  if (d < e.reach + 4 && los) {
    if (e.atkCd <= 0) {
      e.atkWind = hard ? 0.34 : 0.5;
      Sfx.growl();
    }
    return;
  }

  /* rabo: chicoteia na direção da jogadora e a puxa */
  if (hard && d > 55 && d < 140 && los && e.tailCd <= 0 && e.atkCd <= 0) {
    e.tailWind = 0.34;
    e.atkCd = 1.2;
    e.tailCd = 5.2;
    Sfx.growl();
    return;
  }

  /* salto: pula para cima da jogadora e causa dano na queda */
  if (hard && d > 110 && d < 360 && los && e.leapCd <= 0 && e.atkCd <= 0) {
    e.leapWind = 0.42;
    e.atkCd = 1.6;
    e.leapCd = 7.0;
    Sfx.growl();
    return;
  }

  if (d > (hard ? 55 : 95) && d < (hard ? 300 : 225) && los &&
    e.chargeCd <= 0 && e.atkCd <= 0) {
    e.atkWind = hard ? 0.4 : 0.68;
    e.atkCd = hard ? 2.0 : 3.2;
    e.chargeCd = hard ? 3.4 : 5.4;
    e.charging = true;
    Sfx.growl();
    return;
  }

  var ang = Math.atan2(player.y - e.y, player.x - e.x) +
    Math.sin(e.walkT * 2.1 + e.seed) * (hard ? 0.07 : 0.14);
  var sp = e.speed * (d < (hard ? 80 : 72) ? (hard ? 0.78 : 0.62) : 1);
  moveWithCollision(e, Math.cos(ang) * sp * dt, Math.sin(ang) * sp * dt);

  if (Math.random() < dt * (hard ? 2.4 : 1.6) && d < 260) {
    parts.push({
      x: e.x + rand(-8, 8), y: e.y - rand(4, 18),
      vx: rand(-6, 6), vy: rand(-14, -4),
      life: rand(0.3, 0.6), max: 0.6, r: rand(0.5, 1.1),
      c: 'rgba(190,60,70,0.8)', grav: 8, shape: 'dot'
    });
  }
}

function queenTickCount() {
  var n = 0;
  for (var i = 0; i < room.enemies.length; i++) {
    var o = room.enemies[i];
    if (!o.dead && o.type === 'tick') n++;
  }
  return n;
}

function spawnTicks(e, count) {
  count = count || 2;
  for (var i = 0; i < count; i++) {
    var a = rand(0, TAU), rr = rand(22, 34);
    var spot = freeSpotNear(e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr, 6);
    var t = makeEnemy('tick', spot.x, spot.y, null);
    t.awake = true;
    t.dodgeT = 0;
    room.enemies.push(t);
    for (var j = 0; j < 5; j++) {
      parts.push({
        x: spot.x, y: spot.y, vx: rand(-30, 30), vy: rand(-34, -8),
        life: rand(0.25, 0.6), max: 0.6, r: rand(1, 2),
        c: pick(['#8a5a6a', '#5e8c2c', '#3a2342']), grav: 90, shape: 'dot'
      });
    }
  }
  Sfx.growl();
  shake = Math.max(shake, 3);
}

function spitterAcidGlob(e) {
  /* cospe uma bolha que cai no chão e deixa uma poça corrosiva */
  var spot = freeSpotNear(player.x + rand(-12, 12), player.y + rand(-10, 10), 12);
  ebullets.push({
    kind: 'glob', x: e.x, y: e.y - 2, sx: e.x, sy: e.y - 2,
    tx: spot.x, ty: spot.y, t: 0, dur: 0.82, h: 0,
    r: 5, life: 3, dmg: e.dmg
  });
  Sfx.spit();
}

function spitterSpit(e) {
  Sfx.spit();
  var hard = thaylaMode;
  var low = e.hp < e.maxhp * 0.45;
  var shots = hard ? (low ? 4 : 3) : (low ? 3 : 2);
  for (var i = 0; i < shots; i++) {
    var a = e.aim + (i - (shots - 1) / 2) * (hard ? 0.13 : 0.15);
    ebullets.push({
      x: e.x + Math.cos(a) * 11, y: e.y - 2 + Math.sin(a) * 11,
      vx: Math.cos(a) * (hard ? 188 : 168), vy: Math.sin(a) * (hard ? 188 : 168),
      r: 4.2, life: 2.6, dmg: e.dmg, kind: 'bile'
    });
  }
  if (hard) {
    e.volley = (e.volley || 0) + 1;
    if (e.volley % 2 === 0) spitterAcidGlob(e);
  }
}

function updateSpitter(e, dt) {
  e.atkCd = Math.max(0, e.atkCd - dt);
  e.acidCd = Math.max(0, e.acidCd - dt);
  var d = dist(e.x, e.y, player.x, player.y);

  if (!e.awake) {
    if (d < 360) {
      e.awake = true;
      e.acidCd = rand(1.1, 2.0);
      Sfx.spitCharge();
    } else return;
  }
  if (e.stun > 0) return;

  if (e.atkWind > 0) {
    e.atkWind -= dt;
    if (e.atkWind <= 0) {
      e.atkWind = 0;
      spitterSpit(e);
    }
    return;
  }

  /* mantém distância: recua, aproxima ou contorna */
  if (d < 118) {
    var away = e.aim + Math.PI;
    moveWithCollision(e, Math.cos(away) * e.speed * 0.95 * dt,
      Math.sin(away) * e.speed * 0.95 * dt);
  } else if (d > 255) {
    moveWithCollision(e, Math.cos(e.aim) * e.speed * dt,
      Math.sin(e.aim) * e.speed * dt);
  } else {
    var side = e.seed > 3.14 ? 1 : -1;
    var strafe = e.aim + side * Math.PI / 2;
    moveWithCollision(e, Math.cos(strafe) * e.speed * 0.42 * dt,
      Math.sin(strafe) * e.speed * 0.42 * dt);
  }

  if (e.acidCd <= 0 && d < 320) {
    e.atkWind = e.windup;
    e.acidCd = rand(2.4, 3.5);
    Sfx.spitCharge();
    return;
  }

  if (d < e.reach && e.touchCd <= 0) {
    damagePlayer(e.dmg, e.x, e.y);
    e.touchCd = 1.2;
  }
}

function queenAimNow(e) {
  return Math.atan2(player.y - e.y, player.x - e.x);
}

function queenBegin(e, kind) {
  var hard = !!thaylaMode;
  var phase2 = e.hp <= e.maxhp * 0.5;
  e.qKind = kind;

  if (kind === 'acid') {
    e.qAim = queenAimNow(e);
    e.atkWind = hard ? 0.42 : 0.58;
    if (phase2) e.atkWind *= 0.82;
    e.acidCd = hard ? 2.4 : 3.2;
    e.atkCd = hard ? 0.45 : 0.7;
    Sfx.spitCharge();
  } else if (kind === 'web') {
    e.qAim = queenAimNow(e);
    e.atkWind = hard ? 0.44 : 0.6;
    if (phase2) e.atkWind *= 0.85;
    e.qWebCd = hard ? 4.4 : 5.8;
    e.atkCd = hard ? 0.5 : 0.75;
    Sfx.spitCharge();
  } else if (kind === 'pounce') {
    e.atkWind = hard ? 0.56 : 0.76;
    if (phase2) e.atkWind *= 0.85;
    e.qPounceCd = hard ? 5.0 : 6.8;
    e.atkCd = hard ? 0.55 : 0.8;
    Sfx.growl();
  } else {
    e.atkWind = hard ? 0.68 : 0.88;
    e.spawnCd = hard ? 8.5 : 11.0;
    e.atkCd = hard ? 0.6 : 0.9;
    Sfx.growl();
  }
}

function queenAcid(e) {
  Sfx.acid();
  var hard = !!thaylaMode;
  var phase2 = e.hp <= e.maxhp * 0.5;
  var shots = hard ? (phase2 ? 5 : 4) : (phase2 ? 5 : 3);
  var spread = phase2 ? 0.24 : 0.2;
  var sp = hard ? 172 : 150;

  for (var i = 0; i < shots; i++) {
    var a = e.qAim + (i - (shots - 1) / 2) * spread;
    ebullets.push({
      x: e.x + Math.cos(a) * 18, y: e.y - 2 + Math.sin(a) * 18,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4.2, life: 3,
      dmg: e.dmg, kind: 'bile'
    });
  }

  /* na fúria, cospe também bolhas que deixam poça no chão */
  if (phase2) {
    queenAcidGlob(e, 0);
    if (hard) queenAcidGlob(e, 24);
  }
}

function queenAcidGlob(e, off) {
  off = off || 0;
  var spot = freeSpotNear(player.x + rand(-14, 14) + off, player.y + rand(-12, 12), 12);
  ebullets.push({
    kind: 'glob', x: e.x, y: e.y - 2, sx: e.x, sy: e.y - 2,
    tx: spot.x, ty: spot.y, t: 0, dur: 0.85, h: 0,
    r: 6, life: 3, dmg: e.dmg
  });
}

function queenWeb(e) {
  Sfx.web();
  var hard = !!thaylaMode;
  var phase2 = e.hp <= e.maxhp * 0.5;
  var shots = phase2 ? (hard ? 3 : 2) : 1;
  var sp = hard ? 150 : 132;

  for (var i = 0; i < shots; i++) {
    var a = e.qAim + (i - (shots - 1) / 2) * 0.17;
    ebullets.push({
      kind: 'web', x: e.x + Math.cos(a) * 18, y: e.y - 2 + Math.sin(a) * 18,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 5, life: 2.8,
      dmg: 0, slowT: hard ? 2.8 : 2.2, slowMul: hard ? 0.4 : 0.5
    });
  }
}

function queenPounceStart(e) {
  e.qLeapSX = e.x;
  e.qLeapSY = e.y;
  var spot = chimeraLandingSpot();
  e.qLeapTX = spot.x;
  e.qLeapTY = spot.y;
  e.qLeapDur = thaylaMode ? 0.4 : 0.5;
  e.qLeapT = e.qLeapDur;
  e.airOff = 0;
  Sfx.roar();
  shake = Math.max(shake, 4);
}

function queenLand(e) {
  var hard = !!thaylaMode;
  e.airOff = 0;
  shake = Math.max(shake, hard ? 10 : 8);
  Sfx.boom();
  shockwaves.push({
    x: e.x, y: e.y, r: 8, max: 60,
    life: 0.45, maxLife: 0.45, c: '#c8a0d8'
  });
  for (var i = 0; i < 20; i++) {
    var a = i * TAU / 20 + rand(-0.12, 0.12);
    parts.push({
      x: e.x, y: e.y + 3,
      vx: Math.cos(a) * rand(40, 120), vy: Math.sin(a) * rand(12, 46),
      life: rand(0.3, 0.6), max: 0.6, r: rand(1, 2.4),
      c: pick(['#4a3a52', '#63406e', '#2a1a30']), grav: 110, shape: 'dot'
    });
  }
  if (dist(e.x, e.y, player.x, player.y) < 54 + player.hw) {
    damagePlayer(hard ? 24 : 18, e.x, e.y);
  }
  e.atkCd = hard ? 0.7 : 0.95;
}

function queenSummon(e) {
  var hard = !!thaylaMode;
  var cap = hard ? 6 : 4;
  var alive = queenTickCount();
  if (alive >= cap) { e.spawnCd = 3; return; }
  spawnTicks(e, Math.min(hard ? 3 : 2, cap - alive));
}

function updateQueen(e, dt) {
  var hard = !!thaylaMode;
  var phase2 = e.hp <= e.maxhp * 0.5;

  /* fase de fúria: acelera e encurta as esperas */
  if (phase2 && !e.qEnraged) {
    e.qEnraged = true;
    e.speed *= hard ? 1.35 : 1.2;
    e.atkCd = 0;
    e.acidCd = Math.min(e.acidCd, 0.5);
    e.qWebCd = Math.min(e.qWebCd, 1.0);
    e.qPounceCd = Math.min(e.qPounceCd, 1.4);
    e.spawnCd = Math.min(e.spawnCd, 1.8);
    Sfx.roar();
    shake = Math.max(shake, 7);
    showToast('A RAINHA DO NINHO ESTÁ FURIOSA');
    for (var ri = 0; ri < 22; ri++) {
      var ra = ri * TAU / 22;
      parts.push({
        x: e.x, y: e.y - 4,
        vx: Math.cos(ra) * rand(40, 110), vy: Math.sin(ra) * rand(20, 70),
        life: rand(0.35, 0.7), max: 0.7, r: rand(1, 2.2),
        c: pick(['#c58ae0', '#e0b8ee', '#7a3352']), grav: 40, shape: 'dot'
      });
    }
  }

  e.atkCd = Math.max(0, e.atkCd - dt);
  e.spawnCd -= dt;
  e.acidCd -= dt;
  e.qWebCd -= dt;
  e.qPounceCd -= dt;

  /* salto em andamento: arco até o ponto marcado */
  if (e.qLeapT > 0) {
    e.qLeapT = Math.max(0, e.qLeapT - dt);
    var prog = 1 - e.qLeapT / Math.max(0.01, e.qLeapDur);
    e.x = e.qLeapSX + (e.qLeapTX - e.qLeapSX) * prog;
    e.y = e.qLeapSY + (e.qLeapTY - e.qLeapSY) * prog;
    e.airOff = Math.sin(Math.PI * clamp(prog, 0, 1)) * (hard ? 52 : 44);
    e.moving = true;
    if (e.qLeapT <= 0) {
      e.x = e.qLeapTX;
      e.y = e.qLeapTY;
      queenLand(e);
    }
    return;
  }

  /* preparando o próximo ataque */
  if (e.atkWind > 0) {
    e.atkWind -= dt;
    e.moving = false;
    if (e.atkWind <= 0) {
      var kind = e.qKind;
      e.qKind = '';
      if (kind === 'acid') queenAcid(e);
      else if (kind === 'web') queenWeb(e);
      else if (kind === 'pounce') queenPounceStart(e);
      else if (kind === 'summon') queenSummon(e);
    }
    return;
  }

  if (e.stun > 0) return;

  var d = dist(e.x, e.y, player.x, player.y);
  e.moving = d > 76;
  if (d > 76) {
    moveWithCollision(e, Math.cos(e.aim) * e.speed * dt, Math.sin(e.aim) * e.speed * dt);
  }

  if (d < e.reach && e.touchCd <= 0) {
    damagePlayer(e.dmg + (hard ? 2 : 0), e.x, e.y);
    e.touchCd = hard ? 0.8 : 1.0;
  }

  if (e.atkCd > 0) return;

  var los = hasLineOfSight(e.x, e.y, player.x, player.y);
  var ready = {};
  if (los && d < 360 && e.acidCd <= 0) ready.acid = true;
  if (los && d > 34 && d < 330 && e.qWebCd <= 0) ready.web = true;
  if (los && d > 54 && d < 330 && e.qPounceCd <= 0) ready.pounce = true;
  if (e.spawnCd <= 0 && queenTickCount() < (hard ? 6 : 4)) ready.summon = true;

  var order = phase2 ? ['pounce', 'web', 'acid', 'summon'] : ['acid', 'web', 'summon', 'pounce'];
  for (var oi = 0; oi < order.length; oi++) {
    var key = order[(e.qSeq + oi) % order.length];
    if (!ready[key]) continue;
    e.qSeq = (e.qSeq + oi + 1) % order.length;
    queenBegin(e, key);
    return;
  }
}

function raulBegin(e, kind) {
  var hard = !!thaylaMode;
  var monster = e.form === 'monster';
  var enraged = !!e.rEnraged;
  e.rKind = kind;

  if (kind === 'dash') {
    /* trava a direção no início: a telegrafia mostra exatamente onde ele vai passar */
    e.rAim = Math.atan2(player.y - e.y, player.x - e.x);
    e.wind = monster ? (hard ? 0.26 : 0.34) : (hard ? 0.36 : 0.46);
    if (enraged) e.wind *= 0.82;
    e.atkCd = monster ? 2.1 : 2.7;
    Sfx.growl();
  } else if (kind === 'volley') {
    e.rAim = Math.atan2(player.y - e.y, player.x - e.x);
    e.atkWind = monster ? (hard ? 0.32 : 0.42) : (hard ? 0.44 : 0.54);
    if (enraged) e.atkWind *= 0.82;
    e.rWindMax = e.atkWind;
    e.acidCd = monster ? (hard ? 2.4 : 3.2) : (hard ? 3.4 : 4.4);
    e.atkCd = monster ? 0.45 : 0.6;
    Sfx.spitCharge();
  } else if (kind === 'flask') {
    var spot = freeSpotNear(player.x + rand(-18, 18), player.y + rand(-16, 16), 14);
    e.rTX = spot.x;
    e.rTY = spot.y;
    e.atkWind = hard ? 0.42 : 0.56;
    e.rWindMax = e.atkWind;
    e.rFlaskCd = hard ? 4.8 : 6.2;
    e.atkCd = 0.55;
    Sfx.spitCharge();
  } else if (kind === 'slam') {
    e.atkWind = hard ? 0.44 : 0.58;
    if (enraged) e.atkWind *= 0.85;
    e.rWindMax = e.atkWind;
    e.rSlamCd = hard ? 4.8 : 6.4;
    e.atkCd = 0.6;
    Sfx.growl();
  } else if (kind === 'leap') {
    e.atkWind = hard ? 0.46 : 0.60;
    if (enraged) e.atkWind *= 0.85;
    e.rWindMax = e.atkWind;
    e.rLeapCd = hard ? 5.6 : 7.6;
    e.atkCd = 0.7;
    Sfx.growl();
  }
}

function raulGlob(e, tx, ty) {
  var monster = e.form === 'monster';
  var hard = !!thaylaMode;
  var spot = freeSpotNear(tx, ty, 12);
  var d = dist(e.x, e.y, spot.x, spot.y);
  ebullets.push({
    kind: 'glob', x: e.x, y: e.y - 2, sx: e.x, sy: e.y - 2,
    tx: spot.x, ty: spot.y, t: 0, dur: clamp(d / 170, 0.45, 0.95), h: 0,
    r: monster ? 6.5 : 5.5, life: 3,
    dmg: monster ? (hard ? 18 : 14) : (hard ? 12 : 9)
  });
}

function raulSpit(e) {
  Sfx.acid();
  var hard = !!thaylaMode;
  var monster = e.form === 'monster';
  var enraged = !!e.rEnraged;
  var shots = monster ? (hard ? 6 : 4) + (enraged ? 1 : 0) : (hard ? 4 : 3);
  var spread = monster ? 0.14 : 0.17;
  var sp = monster ? (hard ? 176 : 152) : (hard ? 150 : 132);
  var aim = e.rKind === 'volley' ? e.rAim : e.aim;
  var dmg = monster ? (hard ? 16 : 13) : (hard ? 11 : 9);

  for (var i = 0; i < shots; i++) {
    var a = aim + (i - (shots - 1) / 2) * spread;
    ebullets.push({
      x: e.x + Math.cos(a) * 12, y: e.y - 2 + Math.sin(a) * 12,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      r: 3.5, life: 3, dmg: dmg, kind: 'bile'
    });
  }

  /* na fúria, o mutante também arremessa frascos que deixam poça */
  if (monster && enraged) {
    raulGlob(e, player.x + rand(-16, 16), player.y + rand(-14, 14));
    if (hard) raulGlob(e, player.x + rand(-30, 30), player.y + rand(-26, 26));
  }
}

function raulFlaskFire(e) {
  var hard = !!thaylaMode;
  var count = hard ? 2 : 1;
  raulGlob(e, e.rTX, e.rTY);
  if (count > 1) raulGlob(e, player.x + rand(-24, 24), player.y + rand(-20, 20));
  Sfx.spit();
}

function raulSlam(e) {
  var hard = !!thaylaMode;
  var enraged = !!e.rEnraged;
  var radius = enraged ? 96 : 86;
  var dmg = enraged ? (hard ? 30 : 24) : (hard ? 26 : 20);

  Sfx.boom();
  shake = Math.max(shake, enraged ? 12 : 10);
  shockwaves.push({
    x: e.x, y: e.y, r: 8, max: radius + 8,
    life: 0.5, maxLife: 0.5, c: '#c86a5a'
  });
  for (var i = 0; i < 24; i++) {
    var a = i * TAU / 24 + rand(-0.1, 0.1);
    parts.push({
      x: e.x, y: e.y + 4,
      vx: Math.cos(a) * rand(50, 140), vy: Math.sin(a) * rand(16, 54),
      life: rand(0.28, 0.62), max: 0.62, r: rand(1, 2.4),
      c: pick(['#5a2a62', '#7a3352', '#3a2040']), grav: 110, shape: 'dot'
    });
  }
  if (dist(e.x, e.y, player.x, player.y) < radius + player.hw) {
    damagePlayer(dmg, e.x, e.y);
  }
  e.atkCd = enraged ? 0.45 : 0.75;
}

function raulLeapStart(e) {
  var hard = !!thaylaMode;
  e.rLeapSX = e.x;
  e.rLeapSY = e.y;
  var spot = chimeraLandingSpot();
  e.rLeapTX = spot.x;
  e.rLeapTY = spot.y;
  e.rLeapDur = e.rEnraged ? (hard ? 0.34 : 0.40) : (hard ? 0.40 : 0.48);
  e.rLeapT = e.rLeapDur;
  e.airOff = 0;
  e.rKind = '';
  e.atkWind = 0;
  Sfx.roar();
  shake = Math.max(shake, 4);
}

function raulLeapLand(e) {
  var hard = !!thaylaMode;
  var enraged = !!e.rEnraged;
  var radius = enraged ? 72 : 62;
  var dmg = enraged ? (hard ? 30 : 24) : (hard ? 24 : 19);

  e.airOff = 0;
  e.rLeapT = 0;
  Sfx.boom();
  shake = Math.max(shake, enraged ? 11 : 9);
  shockwaves.push({
    x: e.x, y: e.y, r: 6, max: radius + 8,
    life: 0.42, maxLife: 0.42, c: '#c86a5a'
  });
  for (var i = 0; i < 18; i++) {
    var a = i * TAU / 18 + rand(-0.12, 0.12);
    parts.push({
      x: e.x, y: e.y + 3,
      vx: Math.cos(a) * rand(40, 120), vy: Math.sin(a) * rand(14, 44),
      life: rand(0.26, 0.56), max: 0.56, r: rand(1, 2.2),
      c: pick(['#5a2a62', '#7a3352', '#3a2040']), grav: 110, shape: 'dot'
    });
  }
  if (dist(e.x, e.y, player.x, player.y) < radius + player.hw) {
    damagePlayer(dmg, e.x, e.y);
  }
  e.atkCd = enraged ? 0.5 : 0.85;
}

function updateRaul(e, dt) {
  if (!flags.raul_fight) { e.moving = false; e.airOff = 0; return; }
  var hard = !!thaylaMode;
  var monster = e.form === 'monster';
  var d = dist(e.x, e.y, player.x, player.y);
  e.atkCd = Math.max(0, e.atkCd - dt);
  e.acidCd -= dt;
  e.rFlaskCd -= dt;
  e.rSlamCd -= dt;
  e.rLeapCd -= dt;
  e.rBackCd = Math.max(0, e.rBackCd - dt);

  /* segunda explosão de fúria, só na forma monstruosa */
  if (monster && !e.rEnraged && e.hp <= e.maxhp * 0.35) {
    e.rEnraged = true;
    e.speed *= hard ? 1.32 : 1.20;
    e.atkCd = 0;
    e.acidCd = Math.min(e.acidCd, 0.8);
    e.rSlamCd = Math.min(e.rSlamCd, 1.2);
    e.rLeapCd = Math.min(e.rLeapCd, 1.2);
    Sfx.roar();
    shake = Math.max(shake, 8);
    showToast('RAUL PERDEU O CONTROLE');
    for (var ri = 0; ri < 20; ri++) {
      var ra = ri * TAU / 20;
      parts.push({
        x: e.x, y: e.y - 6,
        vx: Math.cos(ra) * rand(40, 110), vy: Math.sin(ra) * rand(18, 64),
        life: rand(0.32, 0.68), max: 0.68, r: rand(1, 2.2),
        c: pick(['#c23856', '#e05a2a', '#7a3352']), grav: 40, shape: 'dot'
      });
    }
  }

  /* salto em arco até o ponto marcado */
  if (e.rLeapT > 0) {
    e.rLeapT = Math.max(0, e.rLeapT - dt);
    var prog = 1 - e.rLeapT / Math.max(0.01, e.rLeapDur);
    e.x = e.rLeapSX + (e.rLeapTX - e.rLeapSX) * prog;
    e.y = e.rLeapSY + (e.rLeapTY - e.rLeapSY) * prog;
    e.airOff = Math.sin(Math.PI * clamp(prog, 0, 1)) * (e.rEnraged ? 58 : 50);
    e.moving = true;
    if (e.rLeapT <= 0) {
      e.x = e.rLeapTX;
      e.y = e.rLeapTY;
      raulLeapLand(e);
    }
    return;
  }

  if (e.dash > 0) {
    e.dash -= dt;
    moveWithCollision(e, Math.cos(e.dashDir) * (monster ? 320 : 250) * dt,
      Math.sin(e.dashDir) * (monster ? 320 : 250) * dt);
    if (d < e.reach + 5 && e.touchCd <= 0) {
      damagePlayer(e.dmg + (hard ? 2 : 0), e.x, e.y);
      e.touchCd = monster ? 0.7 : 0.9;
    }
    return;
  }
  if (e.wind > 0) {
    e.wind -= dt;
    e.moving = false;
    if (e.wind <= 0) {
      e.dash = monster ? (e.rEnraged ? 0.44 : 0.4) : 0.34;
      e.dashDir = e.rAim;
      e.rKind = '';
      Sfx.roar();
    }
    return;
  }
  if (e.atkWind > 0) {
    e.atkWind -= dt;
    e.moving = false;
    if (e.atkWind <= 0) {
      var kind = e.rKind;
      e.atkWind = 0;
      if (kind === 'volley') { raulSpit(e); e.rKind = ''; }
      else if (kind === 'flask') { raulFlaskFire(e); e.rKind = ''; }
      else if (kind === 'slam') { e.rKind = ''; raulSlam(e); }
      else if (kind === 'leap') { raulLeapStart(e); }
      else e.rKind = '';
    }
    return;
  }

  /* recuo tático quando a jogadora cola nele */
  if (d < (monster ? 46 : 56) && e.rBackCd <= 0 && e.atkCd <= 0) {
    e.rBackT = monster ? 0.18 : 0.20;
    e.rBackDir = e.aim + Math.PI;
    e.rBackCd = hard ? 2.4 : 3.6;
    e.rKind = '';
    Sfx.knife();
    for (var bp = 0; bp < 7; bp++) {
      parts.push({
        x: e.x, y: e.y + rand(-2, 6),
        vx: -Math.cos(e.rBackDir) * rand(20, 60) + rand(-12, 12),
        vy: -Math.sin(e.rBackDir) * rand(8, 26),
        life: rand(0.18, 0.36), max: 0.36, r: rand(0.8, 1.6),
        c: pick(['#9a968c', '#d2cec0', '#5a5660']), grav: 0, shape: 'dot'
      });
    }
    return;
  }
  if (e.rBackT > 0) {
    e.rBackT = Math.max(0, e.rBackT - dt);
    e.moving = true;
    moveWithCollision(e, Math.cos(e.rBackDir) * e.speed * 2.8 * dt,
      Math.sin(e.rBackDir) * e.speed * 2.8 * dt);
    if (e.rBackT <= 0) {
      e.atkCd = Math.min(e.atkCd, 0.3);
      e.acidCd = Math.min(e.acidCd, 1.0);
    }
    return;
  }

  var stop = monster ? 52 : 44;
  e.moving = d > stop;
  if (d > stop) {
    moveWithCollision(e, Math.cos(e.aim) * e.speed * dt, Math.sin(e.aim) * e.speed * dt);
  } else if (d < (monster ? 30 : 26)) {
    moveWithCollision(e, -Math.cos(e.aim) * e.speed * 0.5 * dt, -Math.sin(e.aim) * e.speed * 0.5 * dt);
  }

  if (d < e.reach + 2 && e.touchCd <= 0) {
    damagePlayer(e.dmg + (hard ? 2 : 0), e.x, e.y);
    e.touchCd = monster ? 0.85 : 1.0;
  }

  if (e.atkCd > 0) return;

  var los = hasLineOfSight(e.x, e.y, player.x, player.y);
  var ready = {};
  if (los && d > 38 && d < 280) ready.dash = true;
  if (los && d < 340 && e.acidCd <= 0) ready.volley = true;
  if (!monster && los && d < 340 && e.rFlaskCd <= 0) ready.flask = true;
  if (monster && d < 120 && e.rSlamCd <= 0) ready.slam = true;
  if (monster && los && d > 112 && d < 360 && e.rLeapCd <= 0) ready.leap = true;

  var order = monster
    ? (e.rEnraged ? ['leap', 'slam', 'dash', 'volley'] : ['dash', 'slam', 'volley', 'leap'])
    : ['dash', 'volley', 'flask'];
  for (var oi = 0; oi < order.length; oi++) {
    var key = order[(e.rSeq + oi) % order.length];
    if (!ready[key]) continue;
    e.rSeq = (e.rSeq + oi + 1) % order.length;
    raulBegin(e, key);
    return;
  }
}

function updateEnemies(dt) {
  for (var i = 0; i < room.enemies.length; i++) {
    var e = room.enemies[i];
    if (e.dead) {
      e.deadT += dt;
      if (e.fuseT > 0) {
        e.fuseT -= dt;
        if (e.fuseT <= 0 && !e.exploded) {
          e.exploded = true;
          bruteExplode(e);
        }
      }
      if (e.transformPending) {
        e.transformT -= dt;
        if (e.transformT <= 0) transformBrute(e);
      }
      continue;
    }
    e.flash = Math.max(0, e.flash - dt);
    e.stun = Math.max(0, e.stun - dt);
    e.touchCd = Math.max(0, e.touchCd - dt);
    e.aim = Math.atan2(player.y - e.y, player.x - e.x);
    e.walkT += dt;

    if (e.type === 'raul' && e.transforming) { updateRaulTransform(e, dt); continue; }
    if (e.type === 'queen') { updateQueen(e, dt); continue; }
    if (e.type === 'raul') { updateRaul(e, dt); continue; }
    if (e.type === 'chimera') { updateChimera(e, dt); separate(e); continue; }
    if (e.type === 'spitter') { updateSpitter(e, dt); separate(e); continue; }

    updateBasicEnemy(e, dt);
    separate(e);
  }
}

function rocketExplode(x, y, cfg) {
  cfg = cfg || {};
  var radius = cfg.radius || 100;
  var maxDmg = cfg.dmg || 260;
  var minDmg = cfg.min || 90;

  Sfx.boom();
  shake = Math.max(shake, 13);
  shockwaves.push({
    x: x, y: y, r: 10, max: radius + 14,
    life: 0.58, maxLife: 0.58, c: '#ffb060'
  });

  for (var i = 0; i < 38; i++) {
    var a = i * TAU / 38 + rand(-0.08, 0.08);
    var sp = rand(60, 240);
    parts.push({
      x: x, y: y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - rand(6, 38),
      life: rand(0.28, 0.8), max: 0.8, r: rand(1.2, 3.2),
      c: pick(['#ffe08a', '#ff9a3a', '#e05a2a', '#5a2a20']),
      grav: 120, shape: 'dot'
    });
  }
  for (var s = 0; s < 14; s++) {
    parts.push({
      x: x + rand(-12, 12), y: y + rand(-10, 10),
      vx: rand(-30, 30), vy: -rand(20, 80),
      life: rand(0.4, 1.0), max: 1.0, r: rand(2, 4.5),
      c: pick(['#4a4038', '#6a5a4a', '#8a7a68']),
      grav: -20, shape: 'dot'
    });
  }

  for (var j = 0; j < room.enemies.length; j++) {
    var e = room.enemies[j];
    if (e.dead) continue;
    var d = dist(x, y, e.x, e.y);
    if (d > radius + e.hw) continue;
    var f = 1 - clamp(d / radius, 0, 1);
    var dmg = Math.round(minDmg + (maxDmg - minDmg) * f);
    var hj = Math.atan2(e.y - y, e.x - x);
    hurtEnemy(e, dmg, Math.cos(hj) * 2.4, Math.sin(hj) * 2.4);
  }

  for (var c = 0; c < room.breakables.length; c++) {
    var crate = room.breakables[c];
    if (crate.broken) continue;
    var cx = crate.x + crate.w / 2, cy = crate.y + crate.h / 2;
    if (dist(x, y, cx, cy) < radius + Math.max(crate.w, crate.h) * 0.35) {
      damageBreakable(crate, crate.hp);
    }
  }
}

function updateBullets(dt) {
  for (var i = bullets.length - 1; i >= 0; i--) {
    var b = bullets[i];
    if (!b) continue;
    var dead = false;

    for (var s = 0; s < 2; s++) {
      b.x += b.vx * dt * 0.5;
      b.y += b.vy * dt * 0.5;

      for (var c = 0; c < room.breakables.length; c++) {
        var crate = room.breakables[c];
        if (!crate.broken && boxHit({ x: b.x, y: b.y, hw: 1.5, hh: 1.5 }, crate)) {
          damageBreakable(crate, 1);
          dead = true;
          break;
        }
      }
      if (dead) break;
      if (pointInSolid(b.x, b.y)) { spark(b.x, b.y); dead = true; break; }

      for (var j = 0; j < room.enemies.length; j++) {
        var e = room.enemies[j];
        if (e.dead) continue;
        if (dist(b.x, b.y, e.x, e.y) < e.hw + 3) {
          if (b.dodged && b.dodged.indexOf(e) >= 0) continue;
          if (thaylaMode && e.type === 'walker' && walkerDodgeBullet(e, b)) {
            if (!b.dodged) b.dodged = [];
            b.dodged.push(e);
            continue;
          }
          if (b.explosive) { dead = true; break; }
          hurtEnemy(e, b.dmg, b.vx, b.vy);
          dead = true;
          break;
        }
      }
      if (dead) break;
    }

    b.life -= dt;
    if (dead || b.life <= 0) {
      if (b.explosive) rocketExplode(b.x, b.y, b.explosive);
      bullets.splice(i, 1);
    }
  }
}

function updateEbullets(dt) {
  for (var i = ebullets.length - 1; i >= 0; i--) {
    var b = ebullets[i];

    if (b.kind === 'glob') {
      b.t += dt;
      var pr = clamp(b.t / b.dur, 0, 1);
      b.x = b.sx + (b.tx - b.sx) * pr;
      b.y = b.sy + (b.ty - b.sy) * pr;
      b.h = Math.sin(Math.PI * pr) * 30;
      if (pr >= 1) {
        spawnAcidPool(b.tx, b.ty);
        ebullets.splice(i, 1);
      }
      continue;
    }

    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;

    if (pointInSolid(b.x, b.y) || b.life <= 0) {
      if (b.kind === 'web') webSplat(b.x, b.y);
      else acidSplash(b.x, b.y);
      ebullets.splice(i, 1);
      continue;
    }
    if (dist(b.x, b.y, player.x, player.y) < 9) {
      if (b.kind === 'web') {
        if (player.dodge > 0) continue;
        player.slowT = Math.max(player.slowT, b.slowT || 2.4);
        player.slowMul = Math.min(player.slowMul || 1, b.slowMul || 0.45);
        webSplat(b.x, b.y);
        Sfx.web();
        ebullets.splice(i, 1);
        continue;
      }
      damagePlayer(b.dmg || 11, b.x, b.y);
      acidSplash(b.x, b.y);
      ebullets.splice(i, 1);
    }
  }
}

/* ---------------- interação ---------------- */

function doorLocked(d) {
  return !!((d.lock && !flags[d.lock]) || (d.lock2 && !flags[d.lock2]));
}

function doorLockMsg(d) {
  if (!doorLocked(d)) return '';
  return d.lockMsg || 'Trancada.';
}

/* ---------------- guia de missão ---------------- */

function guideItemTarget(id, type, label) {
  var def = ROOMS[id];
  if (!def) return null;
  var items = def.items || [];
  for (var i = 0; i < items.length; i++) {
    if (items[i].t === type) {
      return { room: id, x: items[i].x, y: items[i].y, label: label };
    }
  }
  return null;
}

function guideInteractTarget(id, type, label) {
  var def = ROOMS[id];
  if (!def) return null;
  var list = def.interacts || [];
  for (var i = 0; i < list.length; i++) {
    if (list[i].t === type) {
      return { room: id, x: list[i].x, y: list[i].y, label: label };
    }
  }
  return null;
}

function guideNoteTarget(id, noteId, label) {
  var def = ROOMS[id];
  if (!def) return null;
  var list = def.notes || [];
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === noteId) {
      return { room: id, x: list[i].x, y: list[i].y, label: label };
    }
  }
  return null;
}

function guideRoomTarget(id, label) {
  var def = ROOMS[id];
  if (!def) return null;
  var spawn = def.spawn || { x: def.w / 2, y: def.h / 2 };
  return { room: id, x: spawn.x, y: spawn.y, label: label };
}

function guideCoreTarget() {
  if (roomId === 'esgoto' && room) {
    for (var i = 0; i < room.items.length; i++) {
      if (room.items[i].uid === 'core_drop') {
        return { room: 'esgoto', x: room.items[i].x, y: room.items[i].y, label: 'NÚCLEO DA RAINHA' };
      }
    }
    for (var j = 0; j < room.enemies.length; j++) {
      if (room.enemies[j].type === 'queen' && !room.enemies[j].dead) {
        return { room: 'esgoto', x: room.enemies[j].x, y: room.enemies[j].y, label: 'RAINHA' };
      }
    }
  }
  return { room: 'esgoto', x: 512, y: 300, label: 'NÚCLEO DA RAINHA' };
}

/* Próximo passo real da missão, considerando o que já foi feito. */
function missionTarget() {
  if (!room) return null;
  if (flags.raul_done) return null;

  if (roomId === 'terraco') {
    for (var i = 0; i < room.enemies.length; i++) {
      var e = room.enemies[i];
      if (e.type === 'raul' && !e.dead) {
        return { room: 'terraco', x: e.x, y: e.y, label: 'RAUL' };
      }
    }
  }

  if (flags.cure) return guideInteractTarget('laboratorio', 'elevator', 'ELEVADOR');

  if (flags.power) {
    if (!flags.blood) return guideInteractTarget('laboratorio', 'cold', 'CÂMARA FRIA');
    if (!flags.reagent) return guideItemTarget('farmacia', 'reagent', 'REAGENTE A-3');
    if (!flags.core) return guideCoreTarget();
    return guideInteractTarget('laboratorio', 'synth', 'CENTRÍFUGA');
  }

  if (!flags.seen_delegacia) return guideRoomTarget('delegacia', 'DELEGACIA');
  if (!flags.keycard) return guideItemTarget('delegacia', 'keycard', 'CARTÃO R.P.D.');
  if (!flags.key_farmacia && !flags.reagent) {
    return guideItemTarget('delegacia', 'key_farmacia', 'CHAVE DA FARMÁCIA');
  }
  if (!flags.locker_open) {
    if (!docs.senha) return guideNoteTarget('delegacia', 'senha', 'ANOTAÇÃO NO MONITOR');
    return guideInteractTarget('delegacia', 'keypad', 'ARMÁRIO DE EVIDÊNCIAS');
  }
  if (!flags.hospital_radio) return guideInteractTarget('hospital', 'radio', 'CENTRAL DE EMERGÊNCIA');
  if (!flags.seen_estacao) return guideRoomTarget('estacao', 'ESTAÇÃO');
  if (!flags.pump_on) return guideInteractTarget('estacao', 'pump', 'BOMBA DE PURGA');
  return guideInteractTarget('laboratorio', 'fuse', 'QUADRO DE FUSÍVEIS');
}

/* Primeira porta do caminho até a sala do objetivo. */
function guideDoorToward(fromId, toId, ignoreLocks) {
  if (!fromId || !toId || fromId === toId) return null;
  var queue = [fromId];
  var seen = {}, prev = {};
  seen[fromId] = true;

  while (queue.length) {
    var cur = queue.shift();
    var def = ROOMS[cur];
    if (!def) continue;
    var doors = def.doors || [];
    for (var i = 0; i < doors.length; i++) {
      var d = doors[i];
      if (!ignoreLocks && doorLocked(d)) continue;
      var next = d.to;
      if (!ROOMS[next] || seen[next]) continue;
      seen[next] = true;
      prev[next] = { from: cur, door: d };
      if (next === toId) {
        var node = toId;
        while (prev[node] && prev[node].from !== fromId) node = prev[node].from;
        return prev[node] ? prev[node].door : null;
      }
      queue.push(next);
    }
  }
  return null;
}

/* Ponto imediato para onde a seta deve apontar. */
function guideWaypoint(target) {
  if (!target || !room) return null;
  if (target.room === roomId) {
    return { x: target.x, y: target.y, label: target.label, sameRoom: true };
  }
  var door = guideDoorToward(roomId, target.room, false) ||
    guideDoorToward(roomId, target.room, true);
  if (!door) return null;
  return { x: door.ix, y: door.iy, label: target.label, door: door };
}

function findNearest() {
  if (!room) return null;
  var best = null, bd = 1e9, i, dd, d;

  for (i = 0; i < room.doors.length; i++) {
    d = room.doors[i];
    dd = dist(player.x, player.y, d.ix, d.iy);
    if (dd < 34 && dd < bd) {
      bd = dd;
      var locked = doorLocked(d);
      best = { kind: 'door', obj: d, label: locked ? (d.label + ' — trancada') : d.label };
    }
  }
  for (i = 0; i < room.notes.length; i++) {
    var n = room.notes[i];
    dd = dist(player.x, player.y, n.x, n.y);
    if (dd < 27 && dd < bd) {
      bd = dd;
      var ni = LORE.notes[n.id];
      best = { kind: 'note', obj: n, label: 'Ler: ' + (ni ? ni.label : 'Documento') };
    }
  }
  for (i = 0; i < room.items.length; i++) {
    var it = room.items[i];
    if (!it.take) continue;
    dd = dist(player.x, player.y, it.x, it.y);
    if (dd < 27 && dd < bd) {
      bd = dd;
      best = { kind: 'item', obj: it, label: 'Pegar: ' + itemName(it.t) };
    }
  }
  for (i = 0; i < room.interacts.length; i++) {
    var ic = room.interacts[i];
    dd = dist(player.x, player.y, ic.x, ic.y);
    if (dd < 31 && dd < bd) {
      bd = dd;
      var icLabel = ic.label;
      if (ic.t === 'mount') {
        icLabel = flags.mount
          ? 'Carvão — R para montar/desmontar'
          : 'Acalmar o gato mutante';
      }
      best = { kind: 'int', obj: ic, label: icLabel };
    }
  }
  for (i = 0; i < room.breakables.length; i++) {
    var crate = room.breakables[i];
    if (crate.broken) continue;
    dd = dist(player.x, player.y, crate.x + crate.w / 2, crate.y + crate.h / 2);
    if (dd < 38 && dd < bd) {
      bd = dd;
      best = { kind: 'crate', obj: crate, label: 'Caixote de suprimentos — F/tiro' };
    }
  }
  return best;
}

function doInteract() {
  if (!nearest) return;
  var k = nearest.kind, o = nearest.obj;

  if (k === 'door') useDoor(o);
  else if (k === 'note') openDoc(o.id, 'play');
  else if (k === 'item') takeItem(o);
  else if (k === 'int') useInteract(o);
  else if (k === 'crate') showToast('Quebre com F, pé de cabra ou tiros.');
}

function useDoor(d) {
  if (doorLocked(d)) {
    Sfx.locked();
    showToast(doorLockMsg(d));
    return;
  }
  var target = ROOMS[d.to];
  if (!target) return;

  var targetDoor = null;
  for (var i = 0; i < (target.doors || []).length; i++) {
    if (target.doors[i].id === d.toDoor) {
      targetDoor = target.doors[i];
      break;
    }
  }
  if (!targetDoor) {
    showToast('Porta sem retorno configurado.');
    return;
  }

  var arrive = getDoorArrival(target, targetDoor);

  transitionTo(d.to, arrive);
}

function getDoorArrival(target, d) {
  var x = d.ix, y = d.iy;
  var offset = 26;
  if (d.w > d.h) {
    y = d.y < target.h / 2 ? d.iy + offset : d.iy - offset;
  } else {
    x = d.x < target.w / 2 ? d.ix + offset : d.ix - offset;
  }
  x = clamp(x, 24, target.w - 24);
  y = clamp(y, 24, target.h - 24);
  return { x: x, y: y };
}

function transitionTo(id, pos) {
  if (trans) return;
  persistMutatedEnemies();
  trans = {
    t: 0, phase: 'out',
    fn: function () { loadRoom(id, pos); }
  };
  Sfx.door();
  player.inv = Math.max(player.inv, 0.5);
}

function useInteract(ic) {
  if (ic.t === 'mount') {
    if (!flags.mount) {
      flags.mount = true;
      setMounted(true, true);
      Sfx.mount();
      showToast('CARVÃO — MONTARIA ADQUIRIDA');
      dialogueStart(LORE.dialogue.mount);
      return;
    }
    toggleMount();
    return;
  }

  if (ic.t === 'radio') {
    if (flags.hospital_radio) {
      showToast('O canal 6 já está gravado.');
      return;
    }
    flags.hospital_radio = true;
    Sfx.key();
    showToast('SINAL REGISTRADO: PORTAO M-4 LIBERADO');
    setObjective(LORE.objectives.tunnel);
    openDoc('hospital_radio', 'play');
    return;
  }

  if (ic.t === 'keypad') {
    if (flags.locker_open) { showToast('O armário está vazio.'); return; }
    keypadOpen();
    return;
  }

  if (ic.t === 'save') {
    saveGame();
    Sfx.save();
    return;
  }

  if (ic.t === 'fuse') {
    if (flags.power) { showToast('A energia já está estável.'); return; }
    if (!flags.fuse) { Sfx.locked(); showToast('Falta um fusível de 20A.'); return; }
    flags.fuse = false;
    flags.power = true;
    Sfx.alarm();
    showToast('ENERGIA RESTAURADA');
    setObjective('Recupere a amostra de sangue na câmara fria.');
    dialogueStart(LORE.dialogue.power);
    return;
  }

  if (ic.t === 'cold') {
    if (!flags.power) { Sfx.locked(); showToast('A câmara fria está sem energia.'); return; }
    if (flags.blood) { showToast('A câmara está vazia.'); return; }
    flags.blood = true;
    flags.blood_taken = true;
    Sfx.key();
    showToast('OBTEVE: SANGUE S-0');
    setObjective(LORE.objectives.sintese);
    return;
  }

  if (ic.t === 'synth') {
    if (!flags.power) { Sfx.locked(); showToast('A centrífuga está sem energia.'); return; }
    if (flags.cure) { showToast('A cuba está vazia. Só havia uma dose.'); return; }
    if (!flags.reagent || !flags.core || !flags.blood) {
      var miss = [];
      if (!flags.reagent) miss.push('reagente A-3');
      if (!flags.core) miss.push('núcleo da rainha');
      if (!flags.blood) miss.push('sangue S-0');
      Sfx.locked();
      showToast('FALTAM: ' + miss.join(', ').toUpperCase() + '.');
      return;
    }
    flags.reagent = false;
    flags.core = false;
    flags.blood = false;
    flags.cure = true;
    Sfx.inject();
    setObjective(LORE.objectives.terraco);
    showToast('SORO R-7 SINTETIZADO — UMA DOSE');
    return;
  }

  if (ic.t === 'pump') {
    if (flags.pump_on) { showToast('A bomba já está em purga.'); return; }
    flags.pump_on = true;
    Sfx.alarm();
    Sfx.door();
    shake = Math.max(shake, 5);
    showToast('BOMBA DE PURGA ATIVADA');
    setObjective(LORE.objectives.lab);
    dialogueStart(LORE.dialogue.pump);
    return;
  }

  if (ic.t === 'elevator') {
    if (!flags.power) { Sfx.locked(); showToast('O elevador está sem energia.'); return; }
    if (!flags.keycard) { Sfx.locked(); showToast('O leitor exige o Cartão R.P.D.'); return; }
    transitionTo('terraco', { x: 400, y: 400 });
    return;
  }
}

function takeItem(it) {
  var ws = world[roomId];
  var idx = room.items.indexOf(it);
  if (idx >= 0) room.items.splice(idx, 1);

  if (it.uid === 'core_drop') {
    flags.core_taken = true;
    if (ws) ws.taken[it.uid] = true;
  }
  else if (it.uid && ws) ws.taken[it.uid] = true;

  if (it.t === 'ammo9') {
    inv.ammo9 += it.n || 8;
    Sfx.pickup();
    showToast('+ ' + (it.n || 8) + ' MUNIÇÃO 9MM');
  } else if (it.t === 'ammo762') {
    inv.ammo762 += it.n || 12;
    Sfx.pickup();
    showToast('+ ' + (it.n || 12) + ' MUNIÇÃO 7.62');
  } else if (it.t === 'shell') {
    inv.shell += it.n || 4;
    Sfx.pickup();
    showToast('+ ' + (it.n || 4) + ' CARTUCHOS 12');
  } else if (it.t === 'm14') {
    inv.m14 = true;
    inv.ammo762 += it.n || 24;
    if (inv.weapon === 'gun') inv.weapon = 'm14';
    Sfx.pickup();
    Sfx.ui();
    showToast('M14 7.62 · +' + (it.n || 24) + ' MUNIÇÕES · [Q] TROCAR');
  } else if (it.t === 'bazooka') {
    inv.bazooka = true;
    inv.rocket = Math.max(inv.rocket, it.n || 1);
    Sfx.pickup();
    Sfx.ui();
    showToast('BAZUCA · 1 FOGUETE EXPLOSIVO · [Q] TROCAR');
  } else if (it.t === 'herb') {
    inv.herb++;
    Sfx.pickup();
    showToast('+ ERVA MEDICINAL');
  } else if (it.t === 'serum') {
    if (flags.chimera_serum) {
      showToast('SORO JÁ ABSORVIDO');
    } else {
      player.maxhp += 20;
      player.hp = player.maxhp;
      inv.ammo9 += 24;
      inv.shell += 6;
      inv.herb++;
      flags.chimera_serum = true;
      Sfx.heal();
      Sfx.pickup();
      showToast('SORO DA QUIMERA · +20 VIDA MÁX · +24 MUNIÇÃO · +6 CARTUCHOS · +1 ERVA');
    }
  } else if (it.t === 'core') {
    giveKey('core');
    Sfx.key();
    showToast('OBTEVE: NÚCLEO DA RAINHA');
  } else {
    giveKey(it.t);
    Sfx.key();
    showToast('OBTEVE: ' + itemName(it.t).toUpperCase());
  }
}

function giveKey(t) {
  flags[t] = true;

  if (t === 'keycard') {
    if (!flags.key_farmacia) setObjective('Pegue a Chave da Farmácia e abra o armário de evidências.');
  }
  if (t === 'key_farmacia') setObjective(LORE.objectives.farmacia);
  if (t === 'reagent') setObjective(LORE.objectives.esgoto);
  if (t === 'core') setObjective(LORE.objectives.lab);
}

function onKeypadSuccess() {
  flags.locker_open = true;
  flags.fuse = true;
  flags.crowbar = true;
  inv.shotgun = true;
  inv.shell += 6;
  inv.ammo9 += 10;
  Sfx.save();
  showToast('ESCOPETA · FUSÍVEL · PÉ DE CABRA · MUNIÇÃO');
  if (!flags.key_farmacia) setObjective('Encontre a Chave da Farmácia.');
}

function useHerb() {
  if (inv.herb <= 0) { showToast('Sem ervas.'); return; }
  if (player.hp >= player.maxhp) { showToast('Você não precisa disso agora.'); return; }
  inv.herb--;
  player.hp = Math.min(player.maxhp, player.hp + 40);
  vignette = 0.25;
  Sfx.heal();
  showToast('+40 VIDA');
  if (state === 'inv') state = 'play';
}

/* ---------------- progresso / save ---------------- */

function saveGame() {
  if (!room) return;
  try {
    persistMutatedEnemies();
    var data = {
      v: 2, roomId: roomId, x: player.x, y: player.y, hp: player.hp,
      maxhp: player.maxhp,
      mounted: !!player.mounted,
      thayla: !!thaylaMode,
      flags: flags, inv: inv, docs: docs, objective: objective, world: world,
      visitedRooms: visitedRooms
    };
    localStorage.setItem('thayla_save', JSON.stringify(data));
    saveExists = true;
    showToast('PROGRESSO SALVO');
  } catch (e) {
    showToast('Não foi possível salvar.');
  }
}

function persistMutatedEnemies() {
  if (!room || !world[roomId]) return;
  var mutated = world[roomId].mutated;
  for (var i = 0; i < room.enemies.length; i++) {
    var enemy = room.enemies[i];
    if (enemy.transformed && !enemy.dead) {
      mutated[enemy.uid] = { x: enemy.x, y: enemy.y, hp: enemy.hp };
    }
  }
}

function checkSave() {
  try { saveExists = !!localStorage.getItem('thayla_save'); }
  catch (e) { saveExists = false; }
}

/* Saves v1 guardavam os itens da delegacia por índice, e a ordem mudou.
   Mantém só os dois primeiros (nunca mudaram) e recupera as chaves pela flag;
   munição e erva voltam uma vez para não correr o risco de sumirem. */
function migrateLegacyDelegacia(data) {
  var w = data.world && data.world.delegacia;
  if (!w || !w.taken) return;
  var t = w.taken;
  var f = data.flags || {};
  if (t.i0) t.d_ammo9_a = true;
  if (t.i1) t.d_ammo9_b = true;
  for (var i = 0; i < 8; i++) delete t['i' + i];
  t.d_keycard = !!f.keycard;
  t.d_keyfarm = !!f.key_farmacia;
}

function loadGame() {
  try {
    var raw = localStorage.getItem('thayla_save');
    if (!raw) { newGame(); return; }
    var data = JSON.parse(raw);
    if ((data.v || 1) < 2) migrateLegacyDelegacia(data);
    if (typeof data.roomId !== 'string' || !ROOMS[data.roomId]) {
      newGame();
      return;
    }

    flags = data.flags || {};
    inv = normalizeInventory(data.inv);
    thaylaMode = !!data.thayla;
    docs = data.docs || {};
    visitedRooms = data.visitedRooms || {};
    pauseUI = null;
    player.maxhp = (typeof data.maxhp === 'number' && isFinite(data.maxhp) && data.maxhp > 0)
      ? data.maxhp : 100;
    player.hp = (typeof data.hp === 'number' && isFinite(data.hp))
      ? clamp(data.hp, 0, player.maxhp) : player.maxhp;
    objective = data.objective || LORE.objectives.start;
    player.dead = player.hp <= 0;
    setMounted(!!data.mounted && !!flags.mount, true);

    world = data.world || {};
    baseCache = {};
    state = 'play';
    loadRoom(data.roomId, { x: data.x, y: data.y });
    if (player.dead) {
      dlg = null;
      trans = null;
      state = 'dead';
    }
    fadeA = 1;
    Sfx.ui();
  } catch (e) {
    newGame();
  }
}

/* =========================================================
   LOOP PRINCIPAL
   ========================================================= */

function startNewGame() {
  if (typeof beginOpening === 'function') {
    beginOpening();
    return;
  }
  if (tutorialSupported() && !tutorialWasDone()) {
    beginTutorial('new');
    return;
  }
  newGame();
}

function newGame(thayla) {
  if (thayla !== undefined) nextRunThayla = !!thayla;
  thaylaMode = nextRunThayla;
  nextRunThayla = false;
  flags = {};
  world = {};
  docs = {};
  visitedRooms = {};
  pauseUI = null;
  baseCache = {};
  inv = baseInventory();
  player.maxhp = 100;
  player.hp = 100;
  player.dead = false;
  player.inv = 0;
  player.hurt = 0;
  player.pullT = 0;
  player.slowT = 0;
  player.slowMul = 1;
  setMounted(false, true);
  objective = LORE.objectives.start;
  state = 'play';
  loadRoom('rua', { x: 110, y: 340 });
  fadeA = 1;
  Sfx.init();
  Sfx.setRain(1);
  showToast('ENCONTRE O DR. RAUL TICKMANN');
}

function retry() {
  state = 'play';
  player.dead = false;
  player.hp = Math.max(Math.ceil(player.maxhp * 0.6), player.hp);
  player.inv = 1.6;
  player.hurt = 0;
  player.pullT = 0;
  player.slowT = 0;
  player.slowMul = 1;
  bullets.length = 0;
  ebullets.length = 0;
  if (roomId === 'terraco' && !flags.raul_done) {
    flags.raul_intro = false;
    flags.raul_fight = false;
    flags.raul_transformed = false;
  }
  if ((roomId === 'terraco' && !flags.raul_done) ||
      (roomId === 'esgoto' && !flags.queen_dead)) {
    inv.ammo9 = Math.max(inv.ammo9, 54);
    inv.shell = Math.max(inv.shell, 16);
    if (inv.m14) inv.ammo762 = Math.max(inv.ammo762, 36);
    if (inv.bazooka) inv.rocket = Math.max(inv.rocket, 1);
    inv.herb = Math.max(inv.herb, 2);
  }
  loadRoom(roomId, lastEntry || null);
  fadeA = 1;
}

function backToTitle() {
  state = 'title';
  titleMenu = 0;
  pauseUI = null;
  ending = null;
  letter = null;
  dlg = null;
  doc = null;
  keypadUI = null;
  choiceUI = null;
  fadeA = 1;
  Sfx.setRain(0.32);
  checkSave();
  hideBoot();
}

function showFinalChoice() {
  showChoice([
    {
      label: 'Aplicar o Soro R-7', disabled: !flags.cure,
      note: flags.cure ? '' : 'Você não sintetizou o soro.',
      action: chooseCure
    },
    { label: 'Atirar em Raul', action: function () { showEnding('shoot'); } },
    { label: 'Deixar e ir embora', action: function () { showEnding('leave'); } }
  ]);
}

function chooseCure() {
  Sfx.inject();
  dialogueStart([
    { who: 'THAYLA', text: 'Raul. Olha para mim. Vai doer, mas eu estou aqui.' },
    { who: 'RAUL', text: 'Eu... eu ainda consigo ouvir você.' },
    { who: 'THAYLA', text: 'Então segura. Onze segundos. Só isso.' }
  ], function () {
    Sfx.heal();
    showEnding('cure');
  });
}

function updatePlay(dt) {
  var p = player;
  var i;

  p.shootCd = Math.max(0, p.shootCd - dt);
  p.knifeCd = Math.max(0, p.knifeCd - dt);
  p.dodgeCd = Math.max(0, p.dodgeCd - dt);
  p.footstepCd = Math.max(0, p.footstepCd - dt);
  p.inv = Math.max(0, p.inv - dt);
  p.hurt = Math.max(0, p.hurt - dt);
  p.muzzle = Math.max(0, p.muzzle - dt);
  p.slowT = Math.max(0, p.slowT - dt);
  if (p.slowT <= 0) p.slowMul = 1;

  /* mira */
  var wx = cam.x + Input.mouse.x, wy = cam.y + Input.mouse.y;
  if (Math.abs(wx - p.x) + Math.abs(wy - p.y) > 5) p.aim = Math.atan2(wy - p.y, wx - p.x);
  p.face = Math.cos(p.aim) < 0 ? -1 : 1;

  /* movimento */
  var mx = (Input.key('KeyD') || Input.key('ArrowRight') ? 1 : 0) -
    (Input.key('KeyA') || Input.key('ArrowLeft') ? 1 : 0) + Input.touch.moveX;
  var my = (Input.key('KeyS') || Input.key('ArrowDown') ? 1 : 0) -
    (Input.key('KeyW') || Input.key('ArrowUp') ? 1 : 0) + Input.touch.moveY;
  var len = Math.hypot(mx, my);
  if (len > 0) { mx /= len; my /= len; }

  if (Input.hit('Space') && p.dodgeCd <= 0) {
    var dx = len > 0 ? mx : Math.cos(p.aim);
    var dy = len > 0 ? my : Math.sin(p.aim);
    var leaping = p.mounted;
    p.pullT = 0;
    p.dodge = leaping ? 0.26 : 0.17;
    p.dodgeCd = leaping ? 1.15 : 0.8;
    p.dodgeX = dx;
    p.dodgeY = dy;
    p.pounce = leaping;
    p.pounceHits = leaping ? {} : null;
    if (leaping) Sfx.pounce(); else Sfx.knife();
    for (i = 0; i < (leaping ? 8 : 4); i++) {
      parts.push({
        x: p.x, y: p.y + 3, vx: -dx * rand(10, 45), vy: -dy * rand(10, 45),
        life: 0.3, max: 0.3, r: rand(1, 2),
        c: leaping ? '#7a6a52' : '#5a6a7a', grav: 0, shape: 'dot'
      });
    }
  }

  var oldX = p.x, oldY = p.y;
  if (p.dodge > 0) {
    p.dodge -= dt;
    p.moving = true;
    p.walkT += dt * (p.mounted ? 2.2 : 1.7);
    var dashSpeed = p.mounted ? 330 : 230;
    moveWithCollision(p, p.dodgeX * dashSpeed * dt, p.dodgeY * dashSpeed * dt);
    if (p.mounted && p.pounce) {
      for (i = 0; i < room.enemies.length; i++) {
        var pe = room.enemies[i];
        if (pe.dead) continue;
        var key = pe.uid || ('i' + i);
        if (p.pounceHits[key]) continue;
        if (dist(p.x, p.y, pe.x, pe.y) < 21 + pe.hw) {
          p.pounceHits[key] = 1;
          hurtEnemy(pe, 58, p.dodgeX, p.dodgeY);
          shake = Math.max(shake, 4);
          Sfx.hit();
        }
      }
    }
  } else if (p.pullT > 0) {
    p.pullT = Math.max(0, p.pullT - dt);
    if (dist(p.x, p.y, p.pullX, p.pullY) > 26) {
      var pullA = Math.atan2(p.pullY - p.y, p.pullX - p.x);
      p.moving = true;
      p.walkT += dt * 1.3;
      moveWithCollision(p, Math.cos(pullA) * 300 * dt, Math.sin(pullA) * 300 * dt);
    } else {
      p.pullT = 0;
    }
  } else if (len > 0) {
    p.moving = true;
    p.walkT += dt * (p.mounted ? 1.35 : 1);
    var moveSpeed = p.speed * (p.mounted ? 1.55 : 1) * (p.slowT > 0 ? p.slowMul : 1);
    moveWithCollision(p, mx * moveSpeed * dt, my * moveSpeed * dt);
  } else {
    p.moving = false;
  }

  if (p.moving && p.footstepCd <= 0 && dist(p.x, p.y, oldX, oldY) > 0.1) {
    if (p.mounted) {
      Sfx.mountStep();
      p.footstepCd = rand(0.2, 0.28);
    } else {
      Sfx.footstep();
      p.footstepCd = p.dodge > 0 ? 0.22 : rand(0.3, 0.4);
    }
  }

  if (Input.mouse.down) shoot();
  if (Input.hit('KeyF')) melee();

  if (Input.hit('Tab') || Input.hit('KeyI')) { openInventory(); return; }
  if (Input.hit('KeyM')) { openMap(); return; }
  if (Input.hit('Escape')) { openInventory(); return; }
  if (Input.hit('KeyE')) doInteract();
  if (Input.hit('KeyH')) useHerb();
  if (Input.hit('KeyQ')) {
    var owned = weaponOrder();
    if (owned.length > 1) {
      var wi = owned.indexOf(inv.weapon);
      inv.weapon = owned[(wi + 1) % owned.length];
      Sfx.ui();
      showToast(WEAPONS[inv.weapon].name.toUpperCase());
    }
  }
  if (Input.hit('KeyR') && flags.mount) toggleMount();

  updateEnemies(dt);
  updateBullets(dt);
  updateEbullets(dt);
  updateAcidPools(dt);

  /* itens automáticos */
  for (i = room.items.length - 1; i >= 0; i--) {
    var it = room.items[i];
    if (it.take) continue;
    if (dist(p.x, p.y, it.x, it.y) < 14) takeItem(it);
  }

  nearest = findNearest();

  if (room.rain && Math.random() < dt * 0.06) flash = 1;
}

function updateCamera(dt) {
  if (!room) return;
  var tx = clamp(player.x - VIEW_W / 2, 0, Math.max(0, room.w - VIEW_W));
  var ty = clamp(player.y - VIEW_H / 2, 0, Math.max(0, room.h - VIEW_H));
  if (room.w < VIEW_W) tx = (room.w - VIEW_W) / 2;
  if (room.h < VIEW_H) ty = (room.h - VIEW_H) / 2;
  cam.x = lerp(cam.x, tx, Math.min(1, dt * 9));
  cam.y = lerp(cam.y, ty, Math.min(1, dt * 9));
}

function updateTrans(dt) {
  if (!trans) return;
  trans.t += dt;
  if (trans.phase === 'out') {
    fadeA = clamp(trans.t / 0.3, 0, 1);
    if (trans.t >= 0.3) {
      trans.phase = 'in';
      trans.t = 0;
      trans.fn();
    }
  } else {
    fadeA = 1 - clamp(trans.t / 0.35, 0, 1);
    if (trans.t >= 0.35) {
      trans = null;
      fadeA = 0;
    }
  }
}

function update(dt) {
  tGlobal += dt;
  shake = Math.max(0, shake - dt * 16);
  shakeX = rand(-shake, shake);
  shakeY = rand(-shake, shake);
  vignette = Math.max(0, vignette - dt * 1.4);
  flash = Math.max(0, flash - dt * 2.5);
  if (roomNameT > 0) roomNameT -= dt;
  if (toastMsg) {
    toastMsg.t -= dt;
    if (toastMsg.t <= 0) toastMsg = null;
  }

  updateParticles(dt);
  updateShockwaves(dt);
  updateRain(dt);
  updateCamera(dt);
  if (trans) updateTrans(dt);

  switch (state) {
    case 'title': updateTitle(dt); break;
    case 'opening': updateOpening(dt); break;
    case 'tutorial': updateTutorial(dt); break;
    case 'play':
      if (Input.hit('Escape')) openPauseMenu();
      else if (!trans) updatePlay(dt);
      break;
    case 'pause': updatePause(dt); break;
    case 'dialogue': updateDialogue(dt); break;
    case 'doc': updateDoc(dt); break;
    case 'inv': updateInv(dt); break;
    case 'map': updateMap(dt); break;
    case 'keypad': updateKeypad(dt); break;
    case 'choice': updateChoice(dt); break;
    case 'dead': updateDead(dt); break;
    case 'ending': updateEnding(dt); break;
    case 'letter': updateLetter(dt); break;
  }

  if (!trans && fadeA > 0) {
    fadeA = Math.max(0, fadeA - dt * 2.4);
  }
}

var lastTs = 0;

function recoverFromFrameError(err) {
  if (!window.__thaylaLastError && window.console && console.error) {
    console.error('Erro recuperado no laço do jogo:', err);
  }
  window.__thaylaLastError = err;

  trans = null;
  fadeA = 0;
  dlg = null;
  doc = null;
  keypadUI = null;
  choiceUI = null;
  pauseUI = null;
  ending = null;
  letter = null;
  nearest = null;
  bullets.length = 0;
  ebullets.length = 0;
  acidPools.length = 0;
  shockwaves.length = 0;

  if (!room || !roomId || !ROOMS[roomId]) {
    backToTitle();
  } else if (player.hp <= 0) {
    player.hp = 0;
    player.dead = true;
    state = 'dead';
  } else {
    player.dead = false;
    state = 'play';
  }
}

function frame(ts) {
  if (!lastTs) lastTs = ts;
  var dt = (ts - lastTs) / 1000;
  lastTs = ts;
  if (!isFinite(dt) || dt <= 0) dt = 0.016;
  dt = Math.min(dt, 0.05);

  /* uma exceção isolada não pode parar o laço e congelar o jogo */
  try {
    Input.sync();
    update(dt);
    render();
  } catch (err) {
    recoverFromFrameError(err);
  }
  Input.endFrame();
  requestAnimationFrame(frame);
}

function boot() {
  if (booted) return;
  booted = true;
  engineInit();
  initRain();
  checkSave();
  Sfx.setRain(0.25);

  window.addEventListener('pointerdown', function () { Sfx.init(); hideBoot(); });
  window.addEventListener('keydown', function () { Sfx.init(); hideBoot(); });

  requestAnimationFrame(frame);
}

if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('load', boot);
}

/* hooks de teste / depuração */
window.__thayla = {
  boot: boot, newGame: newGame, loadRoom: loadRoom, update: update, render: render,
  recoverFromFrameError: recoverFromFrameError,
  player: player,
  getRoom: function () { return room; },
  getState: function () { return state; },
  setState: function (s) { state = s; },
  flags: function () { return flags; },
  inv: function () { return inv; },
  isThayla: function () { return !!thaylaMode; },
  setThaylaMode: function (v) { thaylaMode = !!v; },
  getAcidPools: function () { return acidPools; },
  getShockwaves: function () { return shockwaves; },
  spawnAcidPool: spawnAcidPool,
  updateAcidPools: updateAcidPools,
  updateBullets: updateBullets,
  updateEbullets: updateEbullets,
  hurtEnemy: hurtEnemy,
  killEnemy: killEnemy,
  E: function () { return room ? room.enemies : []; }
};
