/* =========================================================
   THAYLA — renderização da cena
   ========================================================= */

var rainDrops = [];
var lightCanvas = null, lctx = null;

function initRain() {
  rainDrops = [];
  for (var i = 0; i < 120; i++) {
    rainDrops.push({
      x: rand(0, VIEW_W), y: rand(0, VIEW_H),
      s: rand(230, 360), l: rand(3, 9)
    });
  }
}

function updateRain(dt) {
  if (!room || !room.rain) return;
  for (var i = 0; i < rainDrops.length; i++) {
    var d = rainDrops[i];
    d.y += d.s * dt;
    d.x -= d.s * 0.24 * dt;
    if (d.y > VIEW_H + 6) { d.y = -10; d.x = rand(-30, VIEW_W + 30); }
    if (d.x < -30) d.x = VIEW_W + 30;
  }
}

function drawRain(g) {
  if (!room || !room.rain) return;
  g.strokeStyle = 'rgba(170,198,220,0.20)';
  g.lineWidth = 1;
  g.beginPath();
  for (var i = 0; i < rainDrops.length; i++) {
    var d = rainDrops[i];
    g.moveTo(d.x, d.y);
    g.lineTo(d.x + d.l * 0.24, d.y - d.l);
  }
  g.stroke();

  g.fillStyle = 'rgba(170,198,220,0.10)';
  for (var j = 0; j < 22; j++) {
    var sx = (j * 73 + (tGlobal * 40) % VIEW_W) % VIEW_W;
    var sy = (j * 47 + (tGlobal * 70) % VIEW_H) % VIEW_H;
    g.fillRect(sx, sy, 1, 1);
  }
}

/* =========================================================
   CENA
   ========================================================= */

function render() {
  var g = GCTX;
  if (document.body && document.body.classList) {
    document.body.classList.toggle('touch-modal',
      state === 'dialogue' || state === 'doc' || state === 'inv' || state === 'pause');
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#04060a';
  g.fillRect(0, 0, VIEW_W, VIEW_H);

  if (state === 'title') {
    drawTitleGame(g, false);
  } else if (state === 'tutorial' || state === 'opening') {
    drawTitleGame(g, true);
  } else if (state === 'ending' || state === 'letter') {
    g.fillStyle = '#04060a';
    g.fillRect(0, 0, VIEW_W, VIEW_H);
  } else if (room) {
    drawScene(g);
  }

  blitGame();
  drawOverlayUI(CTX);
}

function blitGame() {
  CTX.setTransform(1, 0, 0, 1, 0, 0);
  CTX.fillStyle = '#000';
  CTX.fillRect(0, 0, CANVAS.width, CANVAS.height);
  CTX.imageSmoothingEnabled = false;
  CTX.setTransform(Render.scale, 0, 0, Render.scale, Render.ox, Render.oy);
  CTX.drawImage(GAME_CANVAS, 0, 0);
}

function drawScene(g) {
  g.save();
  g.translate(-Math.round(cam.x) + Math.round(shakeX), -Math.round(cam.y) + Math.round(shakeY));

  if (room.base) g.drawImage(room.base, 0, 0);
  else { g.fillStyle = '#101318'; g.fillRect(0, 0, room.w, room.h); }

  drawBreakables(g);
  drawBlood(g);
  drawAcidPools(g);
  drawDoorFrames(g);
  drawNotes(g);
  drawItems(g);
  drawMountCat(g);
  drawEnemies(g);
  drawPlayerLayer(g);
  drawBullets(g);
  drawParticles(g);
  drawShockwaves(g);
  drawFloaters(g);

  g.restore();

  drawLighting(g);
  drawRain(g);
  if (flash > 0) {
    g.fillStyle = 'rgba(190,215,255,' + (flash * 0.28) + ')';
    g.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  drawVignette(g);
}

function drawBreakables(g) {
  if (!room.breakables) return;
  for (var i = 0; i < room.breakables.length; i++) {
    var crate = room.breakables[i];
    if (!crate.broken) continue;
    fillRect(g, crate.x - 1, crate.y - 1, crate.w + 2, crate.h + 2, '#171819');
    fillRect(g, crate.x + 3, crate.y + crate.h * 0.3, crate.w - 6, 4, '#765638');
    fillRect(g, crate.x + 6, crate.y + crate.h * 0.62, crate.w - 12, 3, '#9a7448');
    fillRect(g, crate.x + crate.w * 0.45, crate.y + 3, 3, crate.h - 6, '#5c4430');
  }
}

function drawBlood(g) {
  if (!room.blood) return;
  for (var i = 0; i < room.blood.length; i++) {
    var b = room.blood[i];
    g.globalAlpha = b.a;
    fillEllipse(g, b.x, b.y, b.r, b.r * 0.45, '#5a1010');
    fillEllipse(g, b.x + b.r * 0.3, b.y + 2, b.r * 0.5, b.r * 0.2, '#3d0a0a');
    g.globalAlpha = 1;
  }
}

function drawAcidPools(g) {
  for (var i = 0; i < acidPools.length; i++) {
    var P = acidPools[i];
    var gr = clamp(P.grow || 1, 0, 1);
    var fade = clamp(P.life / 1.2, 0, 1);
    var r = P.r * (0.55 + gr * 0.45);
    var pulse = 0.5 + 0.5 * Math.sin(tGlobal * 4 + P.seed);

    g.globalAlpha = 0.32 * fade;
    fillEllipse(g, P.x, P.y, r + 3.5, (r + 3.5) * 0.56, '#1d2a12');
    g.globalAlpha = (0.5 + pulse * 0.18) * fade;
    fillEllipse(g, P.x, P.y, r, r * 0.56, '#4f7a26');
    g.globalAlpha = (0.42 + pulse * 0.22) * fade;
    fillEllipse(g, P.x - r * 0.16, P.y - 1, r * 0.66, r * 0.34, '#8fd03a');
    g.globalAlpha = (0.35 + pulse * 0.25) * fade;
    fillEllipse(g, P.x + r * 0.22, P.y + 1.5, r * 0.3, r * 0.16, '#c8f06a');

    for (var b = 0; b < 4; b++) {
      var ang = P.seed + b * 1.7 + tGlobal * (0.5 + b * 0.13);
      var br = r * (0.25 + 0.5 * ((b * 37) % 10) / 10);
      var bx = P.x + Math.cos(ang) * br;
      var by = P.y + Math.sin(ang) * br * 0.55;
      g.globalAlpha = (0.3 + 0.3 * Math.sin(tGlobal * 6 + b)) * fade;
      fillCircle(g, bx, by, 1.3 + 0.6 * Math.sin(tGlobal * 5 + b), '#d8ff90');
    }
    g.globalAlpha = 1;
  }
}

function drawShockwaves(g) {
  for (var i = 0; i < shockwaves.length; i++) {
    var w = shockwaves[i];
    var a = clamp(w.life / w.maxLife, 0, 1);
    g.globalAlpha = a * 0.35;
    fillCircle(g, w.x, w.y, w.r, w.c || '#c04a3a');
    g.globalAlpha = a * 0.85;
    g.strokeStyle = w.c || '#e07a5a';
    g.lineWidth = 2.2 * a + 0.6;
    g.beginPath(); g.arc(w.x, w.y, w.r, 0, TAU); g.stroke();
    g.globalAlpha = 1;
  }
}

function drawDoorFrames(g) {
  if (!room.doors) return;
  for (var i = 0; i < room.doors.length; i++) {
    var d = room.doors[i];
    if (d.noFrame) continue;
    var locked = doorLocked(d);
    var near = nearest && nearest.kind === 'door' && nearest.obj === d;

    fillRect(g, d.x, d.y, d.w, d.h, '#0a0d11');
    fillRect(g, d.x + 2, d.y + 2, d.w - 4, d.h - 4, near ? '#33414f' : '#222b34');
    /* batente */
    if (d.w > d.h) {
      fillRect(g, d.x, d.y, d.w, 3, '#39434d');
      fillRect(g, d.x, d.y + d.h - 3, d.w, 3, '#39434d');
      fillRect(g, d.x + d.w * 0.48, d.y + 4, 3, d.h - 8, '#141a20');
      fillCircle(g, d.x + d.w * 0.42, d.y + d.h / 2, 1.6, '#9aa4ac');
    } else {
      fillRect(g, d.x, d.y, 3, d.h, '#39434d');
      fillRect(g, d.x + d.w - 3, d.y, 3, d.h, '#39434d');
      fillRect(g, d.x + 4, d.y + d.h * 0.48, d.w - 8, 3, '#141a20');
      fillCircle(g, d.x + d.w / 2, d.y + d.h * 0.42, 1.6, '#9aa4ac');
    }
    /* luz de trava */
    fillCircle(g, d.x + d.w - 5, d.y + 5, 2, locked ? '#c04030' : '#4ad07a');
    if (near) {
      g.globalAlpha = 0.5;
      fillCircle(g, d.ix, d.iy, 10, 'rgba(140,200,255,0.10)');
      g.globalAlpha = 1;
    }
  }
}

function drawItems(g) {
  if (!room.items) return;
  for (var i = 0; i < room.items.length; i++) {
    var it = room.items[i];
    var bob = Math.sin(tGlobal * 2.4 + (it.bob || 0)) * 1.3;
    var x = it.x, y = it.y + bob;
    var near = nearest && nearest.kind === 'item' && nearest.obj === it;
    var glow = 0.16 + 0.08 * Math.sin(tGlobal * 4 + i);

    var col = '#c8d8e8';
    if (it.t === 'herb') col = '#6ad06a';
    else if (it.t === 'reagent') col = '#6ad0d0';
    else if (it.t === 'serum') col = '#ff7a8a';
    else if (it.t === 'core') col = '#ff6a5a';
    else if (it.t === 'keycard') col = '#e0c860';
    else if (it.t === 'ammo762') col = '#d8b060';
    else if (it.t === 'm14') col = '#8ab8d8';
    else if (it.t === 'bazooka') col = '#c07a4a';
    else if (it.t.indexOf('key') === 0) col = '#e0c860';

    g.globalAlpha = glow + (near ? 0.25 : 0);
    fillCircle(g, x, y, 9, col);
    g.globalAlpha = 1;

    if (it.t === 'ammo9') {
      fillRect(g, x - 4, y - 3, 8, 6, '#4a5142');
      fillRect(g, x - 3, y - 2, 6, 4, '#6a7358');
      fillRect(g, x - 3, y - 2, 6, 1, '#c8c070');
    } else if (it.t === 'shell') {
      fillRect(g, x - 4, y - 3, 8, 6, '#5a2a2a');
      fillRect(g, x - 3, y - 2, 2, 4, '#c04a3a');
      fillRect(g, x - 0.5, y - 2, 2, 4, '#c04a3a');
      fillRect(g, x + 2, y - 2, 2, 4, '#c04a3a');
    } else if (it.t === 'ammo762') {
      fillRect(g, x - 5, y - 3, 10, 6, '#4a4230');
      fillRect(g, x - 4, y - 2, 2.6, 4, '#c8a050');
      fillRect(g, x - 0.6, y - 2, 2.6, 4, '#c8a050');
      fillRect(g, x + 2.8, y - 2, 2.6, 4, '#c8a050');
    } else if (it.t === 'm14') {
      fillRect(g, x - 8, y - 1, 16, 2.6, '#3a2a22');
      fillRect(g, x - 8, y - 2.6, 4, 5.2, '#7a5a3a');
      fillRect(g, x + 2, y - 3.4, 5, 2.2, '#8a949c');
      fillRect(g, x - 1, y + 1.4, 2.4, 4, '#2a2220');
    } else if (it.t === 'bazooka') {
      fillRect(g, x - 8, y - 2, 14, 4, '#4a3a30');
      fillRect(g, x - 8, y - 2.8, 14, 1.4, '#8a6a50');
      fillRect(g, x + 5, y - 3.6, 4, 7.2, '#7a5a40');
      fillRect(g, x + 2, y + 2, 2.2, 3.4, '#2a2220');
    } else if (it.t === 'herb') {
      fillCircle(g, x, y, 4, '#3f8a4a');
      fillCircle(g, x - 2, y - 2, 2.4, '#6ad06a');
      fillCircle(g, x + 2, y + 1, 2.2, '#56b060');
    } else if (it.t === 'keycard') {
      fillRect(g, x - 4, y - 3, 8, 6, '#e0c860');
      fillRect(g, x - 3, y - 1, 5, 1, '#6a5a20');
      fillRect(g, x - 3, y + 1, 3, 1, '#6a5a20');
    } else if (it.t === 'reagent') {
      fillRect(g, x - 2.5, y - 4, 5, 8, '#8adede');
      fillRect(g, x - 3, y - 5, 6, 2, '#c8d0d0');
    } else if (it.t === 'serum') {
      fillRect(g, x - 2.6, y - 5, 5.2, 10, '#c8d2da');
      fillRect(g, x - 1.8, y - 1, 3.6, 5.4, '#a02a3a');
      fillRect(g, x - 1.8, y - 1, 3.6, 1.2, '#e05a6a');
      fillRect(g, x - 3.2, y - 6, 6.4, 2, '#d8e0e8');
      fillRect(g, x - 3.2, y + 4.4, 6.4, 1.4, '#8a949c');
      g.globalAlpha = 0.45 + 0.25 * Math.sin(tGlobal * 6);
      fillCircle(g, x, y, 7, '#ff8a9a');
      g.globalAlpha = 1;
    } else if (it.t === 'core') {
      fillCircle(g, x, y, 5, '#a01a1a');
      fillCircle(g, x, y, 3, '#ff6a5a');
      g.globalAlpha = 0.5 + 0.3 * Math.sin(tGlobal * 6);
      fillCircle(g, x, y, 7, '#ff8a6a');
      g.globalAlpha = 1;
    } else {
      /* chaves */
      fillCircle(g, x - 2, y - 1, 2.4, '#e0c860');
      fillRect(g, x, y - 1, 5, 1.6, '#e0c860');
      fillRect(g, x + 3, y, 1.6, 2, '#e0c860');
    }
  }
}

function drawNotes(g) {
  if (!room.notes) return;
  for (var i = 0; i < room.notes.length; i++) {
    var n = room.notes[i];
    var near = nearest && nearest.kind === 'note' && nearest.obj === n;
    var bob = Math.sin(tGlobal * 2 + i) * 0.8;
    g.globalAlpha = 0.18 + (near ? 0.18 : 0);
    fillCircle(g, n.x, n.y, 8, '#dfe6e0');
    g.globalAlpha = 1;
    fillRect(g, n.x - 3, n.y - 4 + bob, 6, 8, '#d8d2bc');
    fillRect(g, n.x - 2, n.y - 3 + bob, 4, 1, '#8a8270');
    fillRect(g, n.x - 2, n.y - 1 + bob, 4, 1, '#8a8270');
    fillRect(g, n.x - 2, n.y + 1 + bob, 3, 1, '#8a8270');
  }
}

function drawMountCat(g) {
  if (!room || room.id !== 'beco' || flags.mount) return;
  var mx = 620, my = 405;
  Art.drawCatIdle(g, mx, my, tGlobal);
  if (nearest && nearest.kind === 'int' && nearest.obj && nearest.obj.t === 'mount') {
    g.globalAlpha = 0.16 + 0.1 * Math.sin(tGlobal * 5);
    fillEllipse(g, mx, my - 2, 26, 13, '#c8e08a');
    g.globalAlpha = 1;
  }
}

function drawChimeraLeapMarker(g, e, t) {
  if (e.type !== 'chimera' || e.leapT <= 0) return;
  var prog = 1 - e.leapT / e.leapDur;
  g.globalAlpha = 0.45 + 0.3 * Math.sin(t * 22);
  g.strokeStyle = '#e07a5a';
  g.lineWidth = 1.6;
  g.beginPath(); g.arc(e.leapTX, e.leapTY, 56, 0, TAU); g.stroke();
  g.globalAlpha = 0.2 + 0.18 * Math.sin(t * 22);
  g.fillStyle = '#a03a2a';
  g.beginPath(); g.arc(e.leapTX, e.leapTY, 56 * clamp(prog, 0, 1), 0, TAU); g.fill();
  g.globalAlpha = 1;
}

function drawChimeraTailStrike(g, e, t) {
  if (e.tailT <= 0) return;
  var ox = e.x, oy = e.y - 10;
  var a = e.tailDir;
  var len = 150;
  var nx = -Math.sin(a), ny = Math.cos(a);
  var whip = Math.sin(t * 34) * 6;
  var mx = ox + Math.cos(a) * len * 0.55 + nx * whip;
  var my = oy + Math.sin(a) * len * 0.55 + ny * whip;
  var tx = ox + Math.cos(a) * len + nx * whip * 0.5;
  var ty = oy + Math.sin(a) * len + ny * whip * 0.5;

  g.lineCap = 'round';
  g.strokeStyle = 'rgba(140,40,55,0.25)';
  g.lineWidth = 10;
  g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(mx, my, tx, ty); g.stroke();
  g.strokeStyle = '#0b080b'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(mx, my, tx, ty); g.stroke();
  g.strokeStyle = '#4c1320'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(mx, my, tx, ty); g.stroke();
  g.strokeStyle = '#892638'; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(mx, my, tx, ty); g.stroke();

  g.fillStyle = '#c9b89f';
  for (var i = 1; i <= 4; i++) {
    var p = i / 5;
    var sx = ox + (mx - ox) * p * 1.2;
    var sy = oy + (my - oy) * p * 1.2;
    g.beginPath();
    g.moveTo(sx - nx * 1.2, sy - ny * 1.2);
    g.lineTo(sx + nx * 5.5 + Math.cos(a) * 1.5, sy + ny * 5.5 + Math.sin(a) * 1.5);
    g.lineTo(sx + nx * 1.2, sy + ny * 1.2);
    g.closePath();
    g.fill();
  }

  g.fillStyle = '#d4c3a9';
  g.beginPath();
  g.moveTo(tx, ty);
  g.lineTo(tx + Math.cos(a + 0.95) * 13, ty + Math.sin(a + 0.95) * 13);
  g.lineTo(tx + Math.cos(a - 0.2) * 9, ty + Math.sin(a - 0.2) * 9);
  g.closePath();
  g.fill();
  g.strokeStyle = '#0b080b'; g.lineWidth = 1; g.stroke();
}

function drawBruteFuse(g, e) {
  var k = 1 - clamp(e.fuseT / (e.fuseMax || 0.55), 0, 1);
  var pulse = 0.5 + 0.5 * Math.sin(tGlobal * 38);
  g.globalAlpha = 0.22 + pulse * 0.32;
  fillCircle(g, e.x, e.y - 4, 12 + k * 12, '#ff5a4a');
  g.globalAlpha = 0.45 + pulse * 0.45;
  g.strokeStyle = '#ffb08a'; g.lineWidth = 1.6;
  g.beginPath(); g.arc(e.x, e.y - 2, 18 + k * 54, 0, TAU); g.stroke();
  g.globalAlpha = 1;
}

function drawEnemies(g) {
  if (!room.enemies) return;
  for (var i = 0; i < room.enemies.length; i++) {
    var e = room.enemies[i];
    if (e.dead) {
      if (e.transformPending) {
        Art.drawBrute(g, e, tGlobal);
        if (e.fuseT > 0) drawBruteFuse(g, e);
        continue;
      }
      if (e.type === 'raul' && e.kneeling) {
        Art.drawRaul(g, e, tGlobal, true);
        continue;
      }
      Art.drawCorpse(g, e, tGlobal);
      continue;
    }

    if (e.type === 'walker') Art.drawZombie(g, e, tGlobal);
    else if (e.type === 'dog') Art.drawZombieDog(g, e, tGlobal);
    else if (e.type === 'crawler') Art.drawCrawler(g, e, tGlobal);
    else if (e.type === 'tick') Art.drawTick(g, e, tGlobal);
    else if (e.type === 'spitter') Art.drawSpitter(g, e, tGlobal);
    else if (e.type === 'queen') Art.drawQueen(g, e, tGlobal);
    else if (e.type === 'brute') Art.drawBrute(g, e, tGlobal);
    else if (e.type === 'chimera') {
      drawChimeraLeapMarker(g, e, tGlobal);
      Art.drawChimera(g, e, tGlobal);
      drawChimeraTailStrike(g, e, tGlobal);
    }
    else if (e.type === 'raul') Art.drawRaul(g, e, tGlobal, false);

    /* rastro da esquiva do zumbi rápido */
    if (e.type === 'walker' && e.dodgeT > 0) {
      var dk = e.dodgeT / 0.2;
      g.globalAlpha = 0.28 * dk;
      fillEllipse(g, e.x - Math.cos(e.dodgeDir) * 9, e.y - 5, e.hw + 2.5, e.hh + 4, '#9aa49a');
      g.globalAlpha = 0.16 * dk;
      fillEllipse(g, e.x - Math.cos(e.dodgeDir) * 17, e.y - 5, e.hw + 1.5, e.hh + 3, '#7a847a');
      g.globalAlpha = 1;
    }

    /* telegrafia de ataque */
    if (e.atkWind > 0 || e.wind > 0) {
      var teleC = e.type === 'spitter' ? '#c8f06a'
        : (e.type === 'queen' ? (e.qKind === 'web' ? '#dfe8ff' : e.qKind === 'summon' ? '#c58ae0' : '#ff8a6a') : '#ff8a6a');
      var teleR = e.hw + 6 + (e.type === 'spitter' ? 2 + Math.sin(tGlobal * 30) * 1.5 : 0);
      g.globalAlpha = 0.5 + 0.4 * Math.sin(tGlobal * 30);
      g.strokeStyle = teleC; g.lineWidth = 1;
      g.beginPath(); g.arc(e.x, e.y, teleR, 0, TAU); g.stroke();
      g.globalAlpha = 1;
    }

    /* marcação do salto da rainha */
    /* investida do cão mutante */
    if (e.type === 'dog') {
      if (e.atkWind > 0) {
        var dw = 1 - clamp(e.atkWind / Math.max(0.01, e.windup || 0.3), 0, 1);
        g.globalAlpha = 0.32 + 0.2 * Math.sin(tGlobal * 28);
        g.strokeStyle = '#ff7a4a'; g.lineWidth = 1.3;
        g.setLineDash([5, 4]);
        g.beginPath();
        g.moveTo(e.x, e.y - 3);
        g.lineTo(e.x + Math.cos(e.aim) * 118, e.y - 3 + Math.sin(e.aim) * 118);
        g.stroke();
        g.setLineDash([]);
        g.globalAlpha = 0.12 + 0.12 * Math.sin(tGlobal * 18);
        g.fillStyle = 'rgba(255,110,70,0.28)';
        g.beginPath();
        g.ellipse(player.x, player.y + 4, 18 + dw * 6, 8 + dw * 3, 0, 0, TAU);
        g.fill();
        g.globalAlpha = 1;
      }
      if (e.dash > 0) {
        g.globalAlpha = 0.24;
        fillEllipse(g, e.x - Math.cos(e.dashDir) * 10, e.y - 4, 9, 3.4, '#6a5442');
        g.globalAlpha = 0.14;
        fillEllipse(g, e.x - Math.cos(e.dashDir) * 18, e.y - 4, 7.5, 3, '#5a4432');
        g.globalAlpha = 1;
      }
    }

    if (e.type === 'queen') {
      if (e.qKind === 'pounce' && e.atkWind > 0) {
        var pw = 1 - clamp(e.atkWind / (thaylaMode ? 0.56 : 0.76), 0, 1);
        g.globalAlpha = 0.18 + 0.2 * Math.sin(tGlobal * 16);
        g.strokeStyle = '#e0b8ee'; g.lineWidth = 1.6;
        g.beginPath(); g.ellipse(player.x, player.y + 4, 30 + pw * 10, 14 + pw * 5, 0, 0, TAU); g.stroke();
        g.globalAlpha = 0.5;
        g.setLineDash([4, 5]);
        g.beginPath(); g.moveTo(e.x, e.y - 4); g.lineTo(player.x, player.y); g.stroke();
        g.setLineDash([]);
        g.globalAlpha = 1;
      }
      if (e.qLeapT > 0) {
        var lk = 1 - clamp(e.qLeapT / Math.max(0.01, e.qLeapDur), 0, 1);
        g.globalAlpha = 0.22 + lk * 0.5;
        g.fillStyle = 'rgba(200,140,220,0.2)';
        g.beginPath(); g.ellipse(e.qLeapTX, e.qLeapTY + 4, 30, 14, 0, 0, TAU); g.fill();
        g.strokeStyle = '#e0b8ee'; g.lineWidth = 2;
        g.beginPath(); g.arc(e.qLeapTX, e.qLeapTY + 4, 32, 0, TAU); g.stroke();
        g.globalAlpha = 1;
      }
      if (e.qKind === 'summon' && e.atkWind > 0) {
        g.globalAlpha = 0.16 + 0.16 * Math.sin(tGlobal * 18);
        g.strokeStyle = '#c58ae0'; g.lineWidth = 1.4;
        g.beginPath(); g.arc(e.x, e.y, 28 + Math.sin(tGlobal * 9) * 5, 0, TAU); g.stroke();
        g.beginPath(); g.arc(e.x, e.y, 38 + Math.sin(tGlobal * 9 + 1) * 5, 0, TAU); g.stroke();
        g.globalAlpha = 1;
      }
      if (e.qKind === 'web' && e.atkWind > 0) {
        g.globalAlpha = 0.38 + 0.18 * Math.sin(tGlobal * 26);
        g.strokeStyle = 'rgba(228,238,252,0.85)'; g.lineWidth = 1;
        for (var wv = -1; wv <= 1; wv++) {
          var wa = e.qAim + wv * 0.16;
          g.beginPath();
          g.moveTo(e.x + Math.cos(wa) * 20, e.y - 2 + Math.sin(wa) * 20);
          g.lineTo(e.x + Math.cos(wa) * 58, e.y - 2 + Math.sin(wa) * 58);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
    }

    /* telegrafias do Raul (duas fases) */
    if (e.type === 'raul') {
      if (e.wind > 0) {
        var da = e.rKind === 'dash' ? e.rAim : e.aim;
        g.globalAlpha = 0.36 + 0.24 * Math.sin(tGlobal * 26);
        g.strokeStyle = '#ff8a6a'; g.lineWidth = 1.4;
        g.setLineDash([6, 4]);
        g.beginPath();
        g.moveTo(e.x, e.y - 4);
        g.lineTo(e.x + Math.cos(da) * 118, e.y - 4 + Math.sin(da) * 118);
        g.stroke();
        g.setLineDash([]);
        g.globalAlpha = 1;
      }
      if (e.atkWind > 0 && e.rKind) {
        var rp = 1 - clamp(e.atkWind / Math.max(0.01, e.rWindMax || 0.56), 0, 1);
        if (e.rKind === 'volley') {
          g.globalAlpha = 0.36 + 0.2 * Math.sin(tGlobal * 24);
          g.strokeStyle = '#c8f06a'; g.lineWidth = 1;
          for (var rv = -1; rv <= 1; rv++) {
            var rva = e.rAim + rv * 0.22;
            g.beginPath();
            g.moveTo(e.x + Math.cos(rva) * 16, e.y - 2 + Math.sin(rva) * 16);
            g.lineTo(e.x + Math.cos(rva) * 64, e.y - 2 + Math.sin(rva) * 64);
            g.stroke();
          }
          g.globalAlpha = 1;
        } else if (e.rKind === 'flask') {
          g.globalAlpha = 0.18 + 0.18 * Math.sin(tGlobal * 18);
          g.fillStyle = 'rgba(150,220,90,0.22)';
          g.beginPath(); g.ellipse(e.rTX, e.rTY, 17 + rp * 8, 10 + rp * 5, 0, 0, TAU); g.fill();
          g.strokeStyle = '#c8f06a'; g.lineWidth = 1.4;
          g.beginPath(); g.ellipse(e.rTX, e.rTY, 17 + rp * 8, 10 + rp * 5, 0, 0, TAU); g.stroke();
          g.globalAlpha = 0.5;
          g.setLineDash([4, 5]);
          g.beginPath(); g.moveTo(e.x, e.y - 4); g.lineTo(e.rTX, e.rTY); g.stroke();
          g.setLineDash([]);
          g.globalAlpha = 1;
        } else if (e.rKind === 'slam') {
          var sr = (e.rEnraged ? 96 : 86);
          g.globalAlpha = 0.14 + 0.16 * Math.sin(tGlobal * 16);
          g.fillStyle = 'rgba(200,90,70,0.22)';
          g.beginPath(); g.arc(e.x, e.y + 4, sr * rp, 0, TAU); g.fill();
          g.strokeStyle = '#ff8a6a'; g.lineWidth = 1.8;
          g.beginPath(); g.arc(e.x, e.y + 4, sr, 0, TAU); g.stroke();
          g.globalAlpha = 1;
        } else if (e.rKind === 'leap') {
          g.globalAlpha = 0.18 + 0.2 * Math.sin(tGlobal * 16);
          g.strokeStyle = '#ff8a6a'; g.lineWidth = 1.6;
          g.beginPath(); g.ellipse(player.x, player.y + 4, 28 + rp * 8, 13 + rp * 4, 0, 0, TAU); g.stroke();
          g.globalAlpha = 0.5;
          g.setLineDash([4, 5]);
          g.beginPath(); g.moveTo(e.x, e.y - 4); g.lineTo(player.x, player.y); g.stroke();
          g.setLineDash([]);
          g.globalAlpha = 1;
        }
      }
      if (e.rLeapT > 0) {
        var rlk = 1 - clamp(e.rLeapT / Math.max(0.01, e.rLeapDur), 0, 1);
        g.globalAlpha = 0.2 + rlk * 0.5;
        g.fillStyle = 'rgba(220,110,80,0.22)';
        g.beginPath(); g.ellipse(e.rLeapTX, e.rLeapTY + 4, 32, 15, 0, 0, TAU); g.fill();
        g.strokeStyle = '#ff8a6a'; g.lineWidth = 2;
        g.beginPath(); g.arc(e.rLeapTX, e.rLeapTY + 4, 34, 0, TAU); g.stroke();
        g.globalAlpha = 1;
      }
      if (e.rEnraged) {
        g.globalAlpha = 0.12 + 0.08 * Math.sin(tGlobal * 9);
        g.strokeStyle = '#ff6a4a'; g.lineWidth = 2;
        g.beginPath(); g.arc(e.x, e.y - 2, e.hw + 12 + Math.sin(tGlobal * 7) * 3, 0, TAU); g.stroke();
        g.globalAlpha = 1;
      }
    }

    /* aviso do golpe de rabo */
    if (e.type === 'chimera' && e.tailWind > 0) {
      g.globalAlpha = 0.2 + 0.2 * Math.sin(tGlobal * 30);
      g.strokeStyle = '#ff6a5a'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(e.x, e.y - 10);
      g.lineTo(e.x + Math.cos(e.aim) * 100, e.y - 10 + Math.sin(e.aim) * 100);
      g.stroke();
      g.globalAlpha = 1;
    }

    /* barra de vida de chefe */
    if (e.type === 'queen' || e.type === 'raul' || e.type === 'brute' || e.type === 'chimera') {
      var bossChimera = e.type === 'chimera';
      if (e.hp < e.maxhp || (bossChimera && e.awake)) {
        var bw = bossChimera ? 96 : 56;
        var bx = e.x - bw / 2;
        var by = e.y - (e.airOff || 0) - e.hh - (bossChimera ? 38 : 18);
        fillRect(g, bx - 1, by - 1, bw + 2, 5, 'rgba(0,0,0,0.7)');
        fillRect(g, bx, by, bw * clamp(e.hp / e.maxhp, 0, 1), 3, '#b03a3a');
        fillRect(g, bx, by, bw * clamp(e.hp / e.maxhp, 0, 1), 1, '#e06a5a');
        if (bossChimera) {
          text(g, 'QUIMERA MUTANTE', bx + bw / 2, by - 5, 5.4, '#e8a0a0', 'center', true);
        } else if (e.type === 'raul') {
          var raulLabel = e.rEnraged ? 'RAUL — FÚRIA' : (e.form === 'monster' ? 'RAUL — MUTANTE' : 'RAUL');
          text(g, raulLabel, bx + bw / 2, by - 4, 5.2,
            e.rEnraged ? '#e0a0f0' : '#d8b060', 'center', true);
        } else if (e.type === 'queen') {
          text(g, e.qEnraged ? 'RAINHA FURIOSA' : 'RAINHA DO NINHO',
            bx + bw / 2, by - 4, 5.2, e.qEnraged ? '#e0a0f0' : '#d8b8e8', 'center', true);
        }
      }
    }
  }
}

function drawPlayerLayer(g) {
  if (!player || player.dead) return;
  if (player.mounted) Art.drawMount(g, player, tGlobal);
  else Art.drawThayla(g, player, tGlobal, { aiming: true });

  /* teia presa nos pés: mostra a lentidão */
  if (player.slowT > 0) {
    var sa = Math.min(1, player.slowT * 1.4) * 0.62;
    g.globalAlpha = sa;
    g.strokeStyle = '#e8f0fa'; g.lineWidth = 0.9;
    for (var wi = 0; wi < 6; wi++) {
      var wa = wi * TAU / 6 + tGlobal * 0.7;
      g.beginPath();
      g.moveTo(player.x, player.y + 4);
      g.lineTo(player.x + Math.cos(wa) * (7 + (wi % 2) * 4),
        player.y + 4 + Math.sin(wa) * (4 + (wi % 2) * 2));
      g.stroke();
    }
    g.globalAlpha = 1;
  }
}

function drawBullets(g) {
  for (var i = 0; i < bullets.length; i++) {
    var b = bullets[i];
    if (b.kind === 'rocket') {
      var ra = Math.atan2(b.vy, b.vx);
      g.save();
      g.translate(b.x, b.y);
      g.rotate(ra);
      g.globalAlpha = 0.35;
      fillCircle(g, -10, 0, 5.5, '#ff9a3a');
      g.globalAlpha = 1;
      fillRect(g, -14, -1.4, 8, 2.8, '#ffcf6a');
      fillRect(g, -8, -2.4, 12, 4.8, '#4a4238');
      fillRect(g, 4, -2, 4, 4, '#9a8a70');
      fillCircle(g, 9, 0, 2.2, '#ff6a2a');
      g.restore();
      continue;
    }
    g.strokeStyle = 'rgba(255,230,150,0.85)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(b.x, b.y);
    g.lineTo(b.x - b.vx * 0.012, b.y - b.vy * 0.012);
    g.stroke();
    fillCircle(g, b.x, b.y, 1.1, '#fff0c0');
  }
  for (var j = 0; j < ebullets.length; j++) {
    var e = ebullets[j];
    if (e.kind === 'glob') {
      var h = e.h || 0;
      g.globalAlpha = 0.3;
      fillEllipse(g, e.x, e.y + 1, 5 - h * 0.04, 2.1, '#0b1206');
      g.globalAlpha = 0.42;
      fillCircle(g, e.x, e.y - h, e.r + 3, '#a8e04a');
      g.globalAlpha = 1;
      fillCircle(g, e.x, e.y - h, e.r, '#d8f06a');
      fillCircle(g, e.x - 1.2, e.y - h - 1.2, e.r * 0.45, '#f4ffc0');
      continue;
    }
    if (e.kind === 'web') {
      g.globalAlpha = 0.3;
      fillCircle(g, e.x, e.y, e.r + 2.5, 'rgba(210,228,250,0.7)');
      g.globalAlpha = 1;
      fillCircle(g, e.x, e.y, e.r * 0.75, '#e8f0fa');
      g.strokeStyle = 'rgba(228,238,252,0.85)'; g.lineWidth = 0.8;
      for (var wb = 0; wb < 4; wb++) {
        var wba = wb * TAU / 4 + tGlobal * 3;
        g.beginPath();
        g.moveTo(e.x, e.y);
        g.lineTo(e.x + Math.cos(wba) * (e.r + 3), e.y + Math.sin(wba) * (e.r + 3));
        g.stroke();
      }
      continue;
    }
    var bile = e.kind === 'bile';
    g.globalAlpha = 0.35;
    fillCircle(g, e.x, e.y, e.r + 2.5, bile ? '#d8f060' : '#7fe08a');
    g.globalAlpha = 1;
    fillCircle(g, e.x, e.y, e.r, bile ? '#f2ffa8' : '#a8f0a0');
    fillCircle(g, e.x - 1, e.y - 1, e.r * 0.5, bile ? '#fbffe0' : '#e0ffe0');
  }
}

function drawParticles(g) {
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i];
    var a = clamp(p.life / p.max, 0, 1);
    g.globalAlpha = a;
    if (p.shape === 'line') {
      g.strokeStyle = p.c; g.lineWidth = p.r;
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x - p.vx * 0.02, p.y - p.vy * 0.02);
      g.stroke();
    } else {
      fillCircle(g, p.x, p.y, p.r * (0.4 + a * 0.6), p.c);
    }
  }
  g.globalAlpha = 1;
}

function drawFloaters(g) {
  for (var i = 0; i < floaters.length; i++) {
    var f = floaters[i];
    var a = clamp(f.life / f.max, 0, 1);
    g.globalAlpha = a;
    textShadow(g, f.txt, f.x, f.y, 7, f.c, 'center', true);
  }
  g.globalAlpha = 1;
}

/* =========================================================
   ILUMINAÇÃO
   ========================================================= */

function ensureLight() {
  if (!lightCanvas) {
    lightCanvas = document.createElement('canvas');
  }
  if (lightCanvas.width !== VIEW_W || lightCanvas.height !== VIEW_H) {
    lightCanvas.width = VIEW_W;
    lightCanvas.height = VIEW_H;
    lctx = lightCanvas.getContext('2d');
  }
}

function punchLight(x, y, r, alpha) {
  var grd = lctx.createRadialGradient(x, y, 2, x, y, r);
  grd.addColorStop(0, 'rgba(0,0,0,' + alpha + ')');
  grd.addColorStop(0.55, 'rgba(0,0,0,' + (alpha * 0.6) + ')');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  lctx.fillStyle = grd;
  lctx.beginPath();
  lctx.arc(x, y, r, 0, TAU);
  lctx.fill();
}

function drawLighting(g) {
  if (!room) return;
  ensureLight();

  var dark = room.dark;
  if (roomId === 'laboratorio' && flags.power) dark = 0.42;

  lctx.setTransform(1, 0, 0, 1, 0, 0);
  lctx.globalCompositeOperation = 'source-over';
  lctx.clearRect(0, 0, VIEW_W, VIEW_H);
  lctx.fillStyle = 'rgba(3,5,9,' + dark + ')';
  lctx.fillRect(0, 0, VIEW_W, VIEW_H);
  lctx.globalCompositeOperation = 'destination-out';

  var px = player.x - cam.x + shakeX;
  var py = player.y - cam.y + shakeY;

  punchLight(px, py, 78, 0.95);

  var cg = lctx.createRadialGradient(px, py, 6, px, py, 185);
  cg.addColorStop(0, 'rgba(0,0,0,0.92)');
  cg.addColorStop(0.5, 'rgba(0,0,0,0.66)');
  cg.addColorStop(1, 'rgba(0,0,0,0)');
  lctx.fillStyle = cg;
  lctx.beginPath();
  lctx.moveTo(px, py);
  lctx.arc(px, py, 170, player.aim - 0.46, player.aim + 0.46);
  lctx.closePath();
  lctx.fill();

  for (var i = 0; i < (room.lights || []).length; i++) {
    var L = room.lights[i];
    punchLight(L.x - cam.x + shakeX, L.y - cam.y + shakeY, L.r, 0.9);
  }

  if (player.muzzle > 0) {
    var mx = px + Math.cos(player.aim) * 14;
    var my = py + Math.sin(player.aim) * 14;
    punchLight(mx, my, 46, 0.9);
  }

  if (player.hurt > 0) {
    lctx.fillStyle = 'rgba(0,0,0,0)';
  }

  lctx.globalCompositeOperation = 'source-over';
  g.drawImage(lightCanvas, 0, 0);

  /* brilho colorido aditivo */
  g.globalCompositeOperation = 'lighter';
  for (var j = 0; j < (room.lights || []).length; j++) {
    var L2 = room.lights[j];
    var lx = L2.x - cam.x + shakeX, ly = L2.y - cam.y + shakeY;
    var grd = g.createRadialGradient(lx, ly, 2, lx, ly, L2.r * 0.8);
    grd.addColorStop(0, hexA(L2.c, 0.13));
    grd.addColorStop(1, hexA(L2.c, 0));
    g.fillStyle = grd;
    g.beginPath(); g.arc(lx, ly, L2.r * 0.8, 0, TAU); g.fill();
  }
  if (player.muzzle > 0) {
    var mg = g.createRadialGradient(px, py, 2, px, py, 60);
    mg.addColorStop(0, 'rgba(255,220,140,0.30)');
    mg.addColorStop(1, 'rgba(255,220,140,0)');
    g.fillStyle = mg;
    g.beginPath(); g.arc(px, py, 60, 0, TAU); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
}

function hexA(hex, a) {
  if (!hex) return 'rgba(200,220,255,' + a + ')';
  var r = parseInt(hex.substr(1, 2), 16) || 200;
  var g2 = parseInt(hex.substr(3, 2), 16) || 220;
  var b = parseInt(hex.substr(5, 2), 16) || 255;
  return 'rgba(' + r + ',' + g2 + ',' + b + ',' + a + ')';
}

function drawVignette(g) {
  var low = player.hp <= 30 && !player.dead ? 0.28 + Math.sin(tGlobal * 4) * 0.1 : 0;
  var v = Math.max(vignette * 0.55, low);
  if (v <= 0.01) return;
  var grd = g.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.34, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.98);
  grd.addColorStop(0, 'rgba(120,0,0,0)');
  grd.addColorStop(1, 'rgba(120,0,0,' + v + ')');
  g.fillStyle = grd;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
}
