/* =========================================================
   THAYLA — finais cinematográficos
   Cenas animadas em canvas, sem assets externos.
   ========================================================= */

var Ending = (function () {

  var spriteBuf = null, spriteCtx = null;

  /* ---------------- tempo ---------------- */

  function total(id) {
    var data = LORE.endings[id];
    return 1.6 + (data ? data.lines.length : 0) * 1.55 + 2.2;
  }

  function withFrame(g, fn) {
    var vw = VIEW_W, vh = VIEW_H;
    var scale = Math.min(vw / 480, vh / 270);
    var ox = (vw - 480 * scale) / 2;
    var oy = (vh - 270 * scale) / 2;

    g.save();
    g.globalAlpha = 1;
    g.fillStyle = '#000';
    g.fillRect(0, 0, vw, vh);

    g.translate(ox, oy);
    g.scale(scale, scale);
    g.beginPath();
    g.rect(0, 0, 480, 270);
    g.clip();

    VIEW_W = 480;
    VIEW_H = 270;
    try {
      fn();
    } finally {
      VIEW_W = vw;
      VIEW_H = vh;
      g.restore();
    }
  }

  function draw(g, state) {
    if (!state) return;
    var data = LORE.endings[state.id];
    if (!data) return;
    var t = state.t || 0;
    var totalT = total(state.id);
    var done = t >= totalT;

    withFrame(g, function () {
      g.fillStyle = '#020407';
      g.fillRect(0, 0, VIEW_W, VIEW_H);

      var caption = drawArt(g, state.id, t);
      drawGrade(g, state.id, t);
      drawLetterbox(g);
      drawText(g, state.id, t, data, totalT, done, caption, state.preview);
    });
  }

  /* ---------------- texto ---------------- */

  function drawText(g, id, t, data, totalT, done, caption, preview) {
    var accent = id === 'cure' ? '#9fe0c0' : (id === 'shoot' ? '#e07a62' : '#9ab8cc');
    var body = id === 'cure' ? '#e4f6ee' : (id === 'shoot' ? '#f0e2e2' : '#d4e2ea');
    var label = id === 'cure' ? 'FINAL 01' : (id === 'shoot' ? 'FINAL 02' : 'FINAL 03');

    var inA = clamp(t / 1.2, 0, 1);
    g.globalAlpha = inA;
    spacedText(g, label, 26, 25, 5.4, accent, 1.8, 'left');
    text(g, data.title, 26, 46, 19, accent, 'left', true);
    g.fillStyle = 'rgba(180,210,220,0.4)';
    g.fillRect(26, 53, 78, 1);
    g.globalAlpha = 1;

    if (caption) {
      g.globalAlpha = 0.85;
      spacedText(g, caption, VIEW_W - 26, 25, 5.2, 'rgba(210,230,240,0.9)', 1.2, 'right');
      g.globalAlpha = 0.3 + 0.35 * Math.sin(t * 4);
      fillCircle(g, VIEW_W - 34, 35, 1.6, '#d05a4a');
      g.globalAlpha = 1;
    }

    var grd = g.createLinearGradient(0, 180, 0, VIEW_H);
    grd.addColorStop(0, 'rgba(2,4,8,0)');
    grd.addColorStop(0.4, 'rgba(2,4,8,0.70)');
    grd.addColorStop(1, 'rgba(2,4,8,0.97)');
    g.fillStyle = grd;
    g.fillRect(0, 180, VIEW_W, VIEW_H - 180);

    g.globalAlpha = 0.75;
    spacedText(g, 'REGISTRO', 28, 194, 5.2, accent, 1.6, 'left');
    g.globalAlpha = 1;

    var rows = [];
    var start = 1.45, gap = 1.55;
    for (var i = 0; i < data.lines.length; i++) {
      var t0 = start + i * gap;
      if (t < t0) break;
      var a = clamp((t - t0) / 0.55, 0, 1);
      var wrapped = wrapLines(g, data.lines[i], 300, 7.0);
      for (var j = 0; j < wrapped.length; j++) {
        rows.push({ text: wrapped[j], alpha: a });
      }
    }
    if (rows.length > 6) rows = rows.slice(rows.length - 6);
    var baseY = 251 - (rows.length - 1) * 9.4;

    g.strokeStyle = accent;
    g.globalAlpha = 0.4;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(21, baseY - 3);
    g.lineTo(21, 253);
    g.stroke();
    g.globalAlpha = 1;

    for (var r = 0; r < rows.length; r++) {
      var age = rows.length - 1 - r;
      g.globalAlpha = rows[r].alpha * (age === 0 ? 1 : (age === 1 ? 0.74 : 0.5));
      text(g, rows[r].text, 28, baseY + r * 9.4, 7.0, body, 'left');
      g.globalAlpha = 1;
    }

    if (!preview) {
      var prompt = done ? '[ENTER] LER A CARTA' : '[ENTER] ACELERAR';
      g.globalAlpha = done ? 0.5 + 0.35 * Math.sin(t * 4) : 0.34 + 0.18 * Math.sin(t * 3);
      text(g, prompt, VIEW_W - 26, VIEW_H - 4, 5.8, 'rgba(175,198,212,0.95)', 'right');
      g.globalAlpha = 1;
    }
  }

  /* ---------------- acabamento ---------------- */

  function drawGrade(g, id, t) {
    var tint = id === 'cure' ? 'rgba(30,120,100,0.07)'
      : (id === 'shoot' ? 'rgba(120,24,20,0.09)' : 'rgba(30,70,100,0.09)');
    g.fillStyle = tint;
    g.fillRect(0, 0, VIEW_W, VIEW_H);

    var grd = g.createRadialGradient(VIEW_W / 2, VIEW_H * 0.46, VIEW_H * 0.24,
      VIEW_W / 2, VIEW_H * 0.46, VIEW_H * 0.86);
    grd.addColorStop(0, 'rgba(0,0,0,0)');
    grd.addColorStop(1, 'rgba(0,0,0,0.66)');
    g.fillStyle = grd;
    g.fillRect(0, 0, VIEW_W, VIEW_H);

    if (id === 'cure') {
      endRadial(g, 430, 20, 120, 'rgba(255,190,110,0.10)', 'rgba(255,190,110,0)');
    } else if (id === 'shoot') {
      endRadial(g, 470, 120, 120, 'rgba(220,60,50,0.10)', 'rgba(220,60,50,0)');
      endRadial(g, 10, 140, 120, 'rgba(60,110,180,0.08)', 'rgba(60,110,180,0)');
    } else {
      endRadial(g, 240, 260, 160, 'rgba(180,90,50,0.08)', 'rgba(180,90,50,0)');
    }

    endGrain(g, t, 0.026);
  }

  function drawLetterbox(g) {
    g.fillStyle = '#000';
    g.fillRect(0, 0, VIEW_W, 10);
    g.fillRect(0, VIEW_H - 10, VIEW_W, 10);
    g.fillStyle = 'rgba(255,255,255,0.05)';
    g.fillRect(0, 10, VIEW_W, 1);
    g.fillRect(0, VIEW_H - 11, VIEW_W, 1);
  }

  function endGrain(g, t, alpha) {
    var frame = Math.floor(t * 20);
    var rnd = makeRng(9173 + frame * 131);
    g.fillStyle = 'rgba(235,245,255,' + alpha + ')';
    for (var i = 0; i < 110; i++) g.fillRect((rnd() * VIEW_W) | 0, (rnd() * VIEW_H) | 0, 1, 1);
    g.fillStyle = 'rgba(0,0,0,' + (alpha * 0.8) + ')';
    for (var j = 0; j < 70; j++) g.fillRect((rnd() * VIEW_W) | 0, (rnd() * VIEW_H) | 0, 1, 1);
  }

  /* ---------------- câmera e cenário ---------------- */

  function endCamera(g, zoom, panX, panY) {
    g.save();
    var cx = VIEW_W / 2, cy = VIEW_H / 2;
    g.translate(cx + (panX || 0), cy + (panY || 0));
    g.scale(zoom || 1, zoom || 1);
    g.translate(-cx, -cy);
  }

  function endSky(g, stops) {
    var grd = g.createLinearGradient(0, 0, 0, VIEW_H);
    for (var i = 0; i < stops.length; i++) grd.addColorStop(stops[i][0], stops[i][1]);
    g.fillStyle = grd;
    g.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  function endRadial(g, x, y, r, c0, c1) {
    var grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, c0);
    grd.addColorStop(1, c1);
    g.fillStyle = grd;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function endCity(g, baseY, seed, opts, t) {
    opts = opts || {};
    var rnd = makeRng(seed);
    var color = opts.color || '#0a1016';
    var lit = opts.lit === undefined ? 0.12 : opts.lit;
    var x = -30;
    var i = 0;
    while (x < VIEW_W + 30) {
      var w = 16 + rnd() * 34;
      var h = 24 + rnd() * 90;
      var y = baseY - h;
      g.fillStyle = color;
      g.fillRect(x, y, w, h + 12);
      if (rnd() < 0.35) g.fillRect(x + w * 0.3, y - 4, 2, 4);
      for (var wy = y + 5; wy < baseY - 3; wy += 7) {
        for (var wx = x + 3; wx < x + w - 3; wx += 5) {
          if (rnd() < lit) {
            var on = Math.sin(t * 1.4 + i * 3.1 + wy * 0.7) > -0.5;
            if (on) {
              g.fillStyle = opts.warm ? '#e8c27a' : '#8fc8d8';
              g.fillRect(wx, wy, 2, 2);
            }
          }
        }
      }
      x += w + 3 + rnd() * 10;
      i++;
    }
  }

  function endRooftop(g, t, opts) {
    opts = opts || {};
    var floorY = opts.floorY || 188;
    var grd = g.createLinearGradient(0, floorY, 0, VIEW_H);
    grd.addColorStop(0, opts.dawn ? '#2a3038' : '#101820');
    grd.addColorStop(1, opts.dawn ? '#171c22' : '#060a0e');
    g.fillStyle = grd;
    g.fillRect(0, floorY, VIEW_W, VIEW_H - floorY);

    g.strokeStyle = 'rgba(120,150,170,0.08)';
    g.lineWidth = 1;
    for (var i = 0; i < 8; i++) {
      var x = i * 70 - 40;
      g.beginPath();
      g.moveTo(x, floorY);
      g.lineTo(x + 20, VIEW_H);
      g.stroke();
    }
    for (var y = floorY + 12; y < VIEW_H; y += 16) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(VIEW_W, y);
      g.stroke();
    }

    g.fillStyle = 'rgba(90,130,150,0.10)';
    fillEllipse(g, 120, 230, 50, 8, 'rgba(90,130,150,0.10)');
    fillEllipse(g, 360, 242, 64, 9, 'rgba(90,130,150,0.08)');

    g.strokeStyle = 'rgba(80,105,125,0.6)';
    g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(0, floorY); g.lineTo(VIEW_W, floorY); g.stroke();
    for (var x2 = 6; x2 < VIEW_W; x2 += 16) {
      g.beginPath(); g.moveTo(x2, floorY); g.lineTo(x2, floorY - 18); g.stroke();
    }
    g.beginPath(); g.moveTo(0, floorY - 18); g.lineTo(VIEW_W, floorY - 18); g.stroke();

    if (opts.tower) {
      g.fillStyle = 'rgba(12,18,24,0.85)';
      g.fillRect(392, 108, 34, 38);
      g.fillRect(396, 146, 3, 42);
      g.fillRect(418, 146, 3, 42);
      g.fillRect(392, 104, 34, 5);
      g.beginPath();
      g.moveTo(392, 108); g.lineTo(409, 96); g.lineTo(426, 108);
      g.closePath(); g.fill();
    }

    if (opts.door) {
      g.fillStyle = '#0c1116';
      g.fillRect(38, 148, 36, 44);
      g.fillStyle = 'rgba(255,190,110,0.16)';
      g.fillRect(42, 152, 28, 40);
      g.fillStyle = '#05080b';
      g.fillRect(44, 154, 24, 38);
      g.fillStyle = 'rgba(255,190,110,0.28)';
      g.fillRect(46, 156, 20, 34);
    }
  }

  function endRain(g, t, intensity, alpha, wind) {
    if (intensity <= 0) return;
    var n = Math.floor(120 * intensity);
    g.strokeStyle = 'rgba(170,198,220,' + alpha + ')';
    g.lineWidth = 1;
    g.beginPath();
    for (var i = 0; i < n; i++) {
      var x = (i * 83 + t * (60 + (wind || 0) * 30)) % (VIEW_W + 60) - 30;
      var y = (i * 47 + t * 300) % (VIEW_H + 40) - 20;
      g.moveTo(x, y);
      g.lineTo(x + 2, y - 7);
    }
    g.stroke();

    g.fillStyle = 'rgba(170,198,220,' + (alpha * 0.5) + ')';
    for (var s = 0; s < 10; s++) {
      var sx = (s * 67 + t * 20) % VIEW_W;
      var sy = 208 + (s * 13) % 50;
      g.fillRect(sx, sy, 2, 1);
    }
  }

  function endBokeh(g, t, count, c1, c2) {
    for (var i = 0; i < count; i++) {
      var x = (i * 83 + Math.sin(t * 0.3 + i) * 12 + VIEW_W) % VIEW_W;
      var y = 20 + ((i * 47 + Math.sin(t * 0.5 + i * 2) * 8 + 120) % 120);
      var r = 1.5 + (i % 4);
      fillCircle(g, x, y, r, i % 2 ? c1 : c2);
    }
  }

  function endParticles(g, t, count, opts) {
    opts = opts || {};
    var color = opts.color || 'rgba(255,255,255,0.5)';
    var size = opts.size || 1;
    var alpha = opts.alpha === undefined ? 0.6 : opts.alpha;
    var speed = opts.speed || 10;
    var dir = opts.dir || 1;
    var drift = opts.drift || 0;
    g.fillStyle = color;
    for (var i = 0; i < count; i++) {
      var x = (i * 97 + Math.sin(t * 0.7 + i * 1.3) * drift + t * (opts.vx || 0)) % VIEW_W;
      if (x < 0) x += VIEW_W;
      var y = (i * 53 + t * speed * dir) % VIEW_H;
      if (y < 0) y += VIEW_H;
      g.globalAlpha = alpha * (0.5 + 0.5 * Math.sin(t * 2 + i));
      g.fillRect(x, y, size, size);
    }
    g.globalAlpha = 1;
  }

  function endBlood(g, x, y, r, t) {
    fillEllipse(g, x, y, r, r * 0.34, 'rgba(70,8,12,0.65)');
    fillEllipse(g, x - r * 0.4, y - 2, r * 0.5, r * 0.16, 'rgba(120,16,22,0.55)');
    fillEllipse(g, x + r * 0.5, y + 1, r * 0.35, r * 0.12, 'rgba(120,16,22,0.45)');
    g.strokeStyle = 'rgba(160,30,36,0.25)';
    g.lineWidth = 0.8;
    for (var i = 0; i < 3; i++) {
      var rr = (t * 0.5 + i * 0.4) % 1;
      g.globalAlpha = (1 - rr) * 0.4;
      g.beginPath();
      g.ellipse(x, y, r * (0.4 + rr), r * 0.14 * (1 + rr), 0, 0, TAU);
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  function endBirds(g, t) {
    g.strokeStyle = 'rgba(30,30,34,0.7)';
    g.lineWidth = 1;
    for (var i = 0; i < 6; i++) {
      var x = (i * 80 + t * 8) % (VIEW_W + 40) - 20;
      var y = 44 + (i % 3) * 8 + Math.sin(t * 1.4 + i) * 2;
      g.beginPath();
      g.moveTo(x - 3, y);
      g.lineTo(x, y - 2);
      g.lineTo(x + 3, y);
      g.stroke();
    }
  }

  /* ---------------- sprites ---------------- */

  function endSprite(g, kind, opts, x, y, scale, alpha, rotation) {
    if (!spriteBuf) {
      spriteBuf = document.createElement('canvas');
      spriteBuf.width = 160;
      spriteBuf.height = 160;
      spriteCtx = spriteBuf.getContext('2d');
      if (spriteCtx.imageSmoothingEnabled !== undefined) spriteCtx.imageSmoothingEnabled = false;
    }
    var b = spriteCtx;
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.clearRect(0, 0, 160, 160);
    b.save();
    b.translate(80, 118);
    if (kind === 'thayla') {
      var p = {
        x: 0, y: 0, face: opts.face || 1, moving: !!opts.moving,
        walkT: opts.walkT || 0, aim: opts.aim || 0, inv: 0, dodge: 0
      };
      Art.drawThayla(b, p, opts.t || 0, { aiming: !!opts.aiming });
    } else {
      var form = opts.form || 'human';
      var e = {
        x: 0, y: 0, walkT: opts.walkT || 0, seed: opts.seed || 1,
        flash: opts.flash || 0, aim: opts.aim || 0, moving: !!opts.moving,
        form: form, transforming: false, transformT: 0, transformTime: 2.7,
        wind: 0, dash: 0, hp: opts.hp || 1000, maxhp: 1000,
        hh: form === 'monster' ? 14 : 7
      };
      Art.drawRaul(b, e, opts.t || 0, !!opts.kneeling);
    }
    b.restore();

    g.save();
    g.globalAlpha = alpha === undefined ? 1 : alpha;
    g.translate(x, y);
    if (rotation) g.rotate(rotation);
    g.scale(scale || 1, scale || 1);
    g.drawImage(spriteBuf, -80, -118);
    g.restore();
  }

  /* ---------------- sequência de planos ---------------- */

  function playShots(g, t, shots, drawFn) {
    var s = shots[0];
    for (var i = 0; i < shots.length; i++) {
      if (t >= shots[i].t0) s = shots[i];
    }
    var local = t - s.t0;
    var dur = s.t1 - s.t0;
    drawFn(g, s, local, dur, t);

    var fade = 0;
    if (local < 0.2) fade = 1 - local / 0.2;
    if (dur - local < 0.2) fade = Math.max(fade, 1 - (dur - local) / 0.2);
    if (fade > 0) {
      g.fillStyle = 'rgba(2,4,7,' + (fade * 0.8) + ')';
      g.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    return s.cap;
  }

  function drawArt(g, id, t) {
    if (id === 'cure') return drawCure(g, t);
    if (id === 'shoot') return drawShoot(g, t);
    return drawLeave(g, t);
  }

  /* =====================================================
     FINAL 01 — A CURA
     ===================================================== */

  function drawCure(g, t) {
    var shots = [
      { t0: 0, t1: 4.4, cap: 'TERRAÇO — 05:12', fn: cureInjection },
      { t0: 4.4, t1: 8.8, cap: 'TERRAÇO — 05:14', fn: cureRevert },
      { t0: 8.8, t1: 999, cap: 'GUARANNAPUAVA — 06:03', fn: cureDawn }
    ];
    return playShots(g, t, shots, function (g, s, local, dur, tt) {
      s.fn(g, local, dur, tt);
    });
  }

  function cureInjection(g, local, dur, t) {
    var p = clamp(local / dur, 0, 1);
    endCamera(g, 1.04 + p * 0.09, Math.sin(t * 0.7) * 1.5, -2);
    endSky(g, [[0, '#071018'], [0.55, '#0a1c22'], [1, '#12302f']]);
    endBokeh(g, t, 22, 'rgba(140,220,200,0.10)', 'rgba(220,190,140,0.07)');

    g.globalAlpha = 0.4;
    fillEllipse(g, 380, 100, 58, 44, 'rgba(16,4,26,0.9)');
    fillEllipse(g, 398, 88, 34, 28, 'rgba(26,8,40,0.75)');
    g.globalAlpha = 0.18;
    fillEllipse(g, 380, 92, 44, 30, '#6a1424');
    fillEllipse(g, 380, 92, 22, 20, '#d84a4a');
    fillEllipse(g, 380, 92, 5, 17, '#120004');
    g.globalAlpha = 1;

    g.lineCap = 'round';
    g.strokeStyle = '#1a0a20'; g.lineWidth = 48;
    g.beginPath(); g.moveTo(-50, 300); g.quadraticCurveTo(120, 232, 320, 180); g.stroke();
    g.strokeStyle = '#3a1646'; g.lineWidth = 39;
    g.beginPath(); g.moveTo(-50, 300); g.quadraticCurveTo(120, 232, 320, 180); g.stroke();
    g.strokeStyle = '#5e2a68'; g.lineWidth = 28;
    g.beginPath(); g.moveTo(-50, 300); g.quadraticCurveTo(120, 232, 320, 180); g.stroke();
    g.strokeStyle = '#8a4a92'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(-40, 284); g.quadraticCurveTo(115, 218, 315, 168); g.stroke();

    g.strokeStyle = 'rgba(190,60,90,0.7)'; g.lineWidth = 1.4;
    for (var v = 0; v < 5; v++) {
      g.beginPath();
      g.moveTo(40 + v * 36, 258 - v * 13);
      g.quadraticCurveTo(80 + v * 30, 236 - v * 12, 110 + v * 28, 232 - v * 12);
      g.stroke();
    }

    var pulse = 0.55 + 0.45 * Math.sin(t * 9);
    endRadial(g, 213, 203, 30 + pulse * 10, 'rgba(120,255,190,0.50)', 'rgba(120,255,190,0)');
    fillCircle(g, 213, 203, 2.4, '#d8ffe8');

    g.save();
    g.translate(234, 190);
    g.rotate(-0.55);
    g.strokeStyle = '#c8d8e0'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-22, 0); g.lineTo(0, 0); g.stroke();
    g.fillStyle = '#d8e8e8'; g.fillRect(0, -4, 28, 8);
    g.fillStyle = '#8fe0c0'; g.fillRect(2, -3, 18, 6);
    g.fillStyle = '#5aa88a'; g.fillRect(2, -3, 10, 6);
    g.fillStyle = '#e8f4f0'; g.fillRect(0, -4, 28, 1);
    g.fillStyle = '#9aa8b0'; g.fillRect(28, -3, 3, 6);
    g.fillRect(31, -1.5, 9, 3);
    fillEllipse(g, 15, 2, 7.5, 5.5, '#c89a78');
    fillEllipse(g, 17, -3, 3, 2.2, '#d8aa88');
    g.fillStyle = '#b88868';
    g.fillRect(8, 1, 3, 2);
    g.fillRect(13, 1, 3, 2);
    g.fillRect(18, 1, 3, 2);
    g.restore();

    var q = clamp((local - 1.0) / 1.8, 0, 1);
    if (q > 0 && q < 1) {
      var px = lerp(213, 55, q);
      var py = lerp(203, 252, q);
      endRadial(g, px, py, 16, 'rgba(150,255,210,0.45)', 'rgba(150,255,210,0)');
      fillCircle(g, px, py, 1.8, '#e0fff0');
    }

    endRain(g, t, 0.7, 0.14, 1);

    if (local > 0.8 && local < 1.35) {
      var f = 1 - Math.abs(local - 1.05) / 0.3;
      g.fillStyle = 'rgba(160,255,210,' + (f * 0.35) + ')';
      g.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    g.restore();
  }

  function cureRevert(g, local, dur, t) {
    var p = clamp(local / dur, 0, 1);
    endCamera(g, 1.02 + p * 0.03, 0, 0);
    endSky(g, [[0, '#071422'], [0.42, '#12303a'], [0.62, '#7a4a3a'], [0.8, '#d08a4a']]);
    endRadial(g, 330, 158, 110, 'rgba(255,170,90,0.35)', 'rgba(255,170,90,0)');
    fillCircle(g, 330, 158, 16, '#ffd8a0');
    endCity(g, 172, 41, { color: '#081014', lit: 0.08, warm: true }, t);
    endRooftop(g, t, { floorY: 188, dawn: true, tower: true });
    endRadial(g, 330, 174, 150, 'rgba(255,160,80,0.16)', 'rgba(255,160,80,0)');

    var revert = clamp((local - 0.4) / 2.8, 0, 1);
    var mScale = 1.45 * (1 - revert * 0.35);
    if (revert < 0.95) {
      endSprite(g, 'raul', { form: 'monster', t: t, moving: false, aim: 0, walkT: 1.2 },
        220, 204, mScale, 1, 0);
    }
    var hAlpha = clamp((revert - 0.25) / 0.55, 0, 1);
    if (hAlpha > 0) {
      endSprite(g, 'raul', { form: 'human', t: t, kneeling: true, hp: 0, aim: 0 },
        220, 204, 1.3, hAlpha, 0);
    }
    endSprite(g, 'thayla', { t: t, face: -1, moving: false, walkT: 1.2, aim: 0 },
      270, 205, 1.35, 1, 0);

    endParticles(g, t, 26, {
      color: 'rgba(140,255,200,0.7)', speed: 18, dir: -1, size: 1.4, alpha: 0.7, drift: 10
    });
    endRain(g, t, 0.45 * (1 - p), 0.12, 1);

    var flash = clamp(1 - Math.abs(revert - 0.45) / 0.2, 0, 1);
    if (flash > 0) {
      g.fillStyle = 'rgba(140,255,200,' + (flash * 0.30) + ')';
      g.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    g.restore();
  }

  function cureDawn(g, local, dur, t) {
    endCamera(g, 1.03 + local * 0.003, -local * 1.2, 0);
    endSky(g, [[0, '#12243a'], [0.45, '#3a5a6a'], [0.72, '#d08a5a'], [1, '#f0c080']]);
    endRadial(g, 360, 150, 130, 'rgba(255,190,110,0.35)', 'rgba(255,190,110,0)');
    fillCircle(g, 360, 150, 18, '#ffe0a8');
    endCity(g, 178, 73, { color: '#101a1e', lit: 0.05, warm: true }, t);
    endRooftop(g, t, { floorY: 188, dawn: true, tower: true });

    g.fillStyle = '#1a1c1e';
    g.fillRect(38, 150, 30, 44);
    g.fillStyle = 'rgba(255,190,110,0.22)';
    g.fillRect(42, 154, 22, 40);

    var walk = Math.min(local * 2.2, 10);
    endSprite(g, 'thayla', { t: t, face: -1, moving: true, walkT: t * 0.7, aim: 0 },
      330 - walk, 186, 1.25, 1, 0);
    endSprite(g, 'raul', { form: 'human', t: t, moving: true, walkT: t * 0.7 + 0.5, aim: 0 },
      356 - walk, 186, 1.25, 1, 0);

    g.fillStyle = 'rgba(220,230,240,0.5)';
    g.fillRect(343 - walk, 178, 3, 1);

    endBirds(g, t);
    endParticles(g, t, 18, {
      color: 'rgba(255,220,160,0.55)', speed: 8, dir: -1, size: 1, alpha: 0.5, drift: 6
    });
    g.restore();
  }

  /* =====================================================
     FINAL 02 — SILÊNCIO
     ===================================================== */

  function drawShoot(g, t) {
    var shots = [
      { t0: 0, t1: 3.8, cap: 'TERRAÇO — 05:41', fn: shootFire },
      { t0: 3.8, t1: 7.6, cap: 'TERRAÇO — 05:41', fn: shootFall },
      { t0: 7.6, t1: 999, cap: 'DELEGACIA — 07:10', fn: shootCasing }
    ];
    return playShots(g, t, shots, function (g, s, local, dur, tt) {
      s.fn(g, local, dur, tt);
    });
  }

  function shootFire(g, local, dur, t) {
    var shake = (local > 0.65 && local < 1.5) ? Math.sin(t * 80) * 2.2 : 0;
    endCamera(g, 1.08, shake, shake * 0.6);
    endSky(g, [[0, '#050a12'], [0.6, '#0a141e'], [1, '#14202a']]);
    endBokeh(g, t, 20, 'rgba(120,170,200,0.08)', 'rgba(220,120,90,0.06)');

    endSprite(g, 'raul', { form: 'human', t: t, kneeling: true, hp: 0, aim: 0 },
      118, 196, 1.35, 0.55, 0);
    endRadial(g, 118, 186, 42, 'rgba(220,70,50,0.18)', 'rgba(220,70,50,0)');

    g.save();
    g.translate(330, 190);
    g.rotate(-0.08);
    g.strokeStyle = '#141e2c'; g.lineWidth = 22; g.lineCap = 'round';
    g.beginPath(); g.moveTo(80, 60); g.lineTo(10, 6); g.stroke();
    g.strokeStyle = '#25344a'; g.lineWidth = 15;
    g.beginPath(); g.moveTo(80, 60); g.lineTo(10, 6); g.stroke();
    fillEllipse(g, 6, 4, 9, 6, '#c89a78');
    fillEllipse(g, 0, 2, 4, 3, '#d8aa88');
    g.fillStyle = '#0a0d12'; g.fillRect(-30, -4, 40, 8);
    g.fillStyle = '#2a3442'; g.fillRect(-30, -4, 40, 2);
    g.fillStyle = '#0a0d12'; g.fillRect(0, 2, 9, 16);
    g.fillStyle = '#1a222c'; g.fillRect(-32, -2, 4, 4);
    g.restore();

    var flash = local > 0.62 && local < 1.3 ? 1 - Math.abs(local - 0.96) / 0.34 : 0;
    if (flash > 0) {
      var fx = 300, fy = 188;
      endRadial(g, fx, fy, 32, 'rgba(255,230,160,0.55)', 'rgba(255,230,160,0)');
      g.fillStyle = 'rgba(255,250,220,' + (0.8 * flash) + ')';
      for (var i = 0; i < 6; i++) {
        var a = i * TAU / 6 + 0.3;
        g.beginPath();
        g.moveTo(fx, fy);
        g.lineTo(fx + Math.cos(a) * (14 + flash * 14), fy + Math.sin(a) * (6 + flash * 8));
        g.lineTo(fx + Math.cos(a + 0.3) * 5, fy + Math.sin(a + 0.3) * 4);
        g.closePath();
        g.fill();
      }
      fillCircle(g, fx, fy, 5 + flash * 3, '#fff8d8');
    }

    if (local > 0.75 && local < 1.6) {
      var bt = clamp((local - 0.75) / 0.8, 0, 1);
      g.strokeStyle = 'rgba(255,240,190,' + ((1 - bt) * 0.8) + ')';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(300, 188);
      g.lineTo(lerp(300, 120, bt), lerp(188, 196, bt));
      g.stroke();
    }

    for (var s = 0; s < 4; s++) {
      var sa = local * 0.7 + s * 0.4;
      g.globalAlpha = 0.08;
      fillCircle(g, 300 + Math.cos(sa) * (10 + s * 4), 184 + Math.sin(sa) * 6, 6 + s * 2, '#b8c8d0');
    }
    g.globalAlpha = 1;
    endRain(g, t, 0.9, 0.16, 1);

    if (local > 0.85 && local < 1.1) {
      g.fillStyle = 'rgba(255,240,210,' + (0.22 * flash) + ')';
      g.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    g.restore();
  }

  function shootFall(g, local, dur, t) {
    var p = clamp(local / dur, 0, 1);
    endCamera(g, 1.0 + p * 0.02, 0, 0);
    endSky(g, [[0, '#04080e'], [0.55, '#0a141e'], [1, '#141e26']]);
    endRadial(g, 300, 120, 140, 'rgba(120,150,180,0.06)', 'rgba(120,150,180,0)');
    endCity(g, 178, 91, { color: '#080e14', lit: 0.06 }, t);
    endRooftop(g, t, { floorY: 188, tower: true });

    var fall = clamp(local / 2.2, 0, 1);
    var angle = -0.15 - fall * 1.25;
    var y = 198 + fall * 14;
    endSprite(g, 'raul', { form: 'human', t: t, kneeling: true, hp: 0, aim: 0 },
      206, y, 1.35, 1, angle);
    endBlood(g, 222, 226, 10 + fall * 20, t);

    endSprite(g, 'thayla', {
      t: t, face: -1, moving: false, walkT: 1.2, aiming: local < 2.4, aim: Math.PI
    }, 332, 206, 1.25, 1, 0);

    if (Math.sin(t * 2.3) > 0.92) {
      g.fillStyle = 'rgba(180,210,240,0.16)';
      g.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    endRain(g, t, 1.2, 0.2, 1);
    g.restore();
  }

  function shootCasing(g, local, dur, t) {
    var p = clamp(local / dur, 0, 1);
    endCamera(g, 1.05 + p * 0.05, 0, 0);
    endSky(g, [[0, '#04080c'], [0.55, '#0b1319'], [1, '#0f1a20']]);
    endRadial(g, 450, 26, 120, 'rgba(255,200,140,0.10)', 'rgba(255,200,140,0)');

    g.strokeStyle = 'rgba(90,120,140,0.10)';
    g.lineWidth = 1;
    for (var wx = 30; wx < VIEW_W; wx += 58) {
      g.beginPath(); g.moveTo(wx, 0); g.lineTo(wx, 192); g.stroke();
    }
    g.beginPath(); g.moveTo(0, 66); g.lineTo(VIEW_W, 66); g.stroke();
    g.beginPath(); g.moveTo(0, 130); g.lineTo(VIEW_W, 130); g.stroke();

    for (var b = 0; b < 6; b++) {
      var bx = 236 + b * 40;
      g.fillStyle = 'rgba(160,200,220,0.035)';
      g.beginPath();
      g.moveTo(bx, 0);
      g.lineTo(bx + 22, 0);
      g.lineTo(bx + 22 - 74, 192);
      g.lineTo(bx - 74, 192);
      g.closePath();
      g.fill();
    }

    g.fillStyle = '#05090d';
    g.fillRect(394, 34, 80, 106);
    g.fillStyle = 'rgba(96,140,166,0.09)';
    g.fillRect(397, 37, 74, 100);
    g.fillStyle = 'rgba(220,170,110,0.18)';
    g.fillRect(408, 112, 3, 3);
    g.fillRect(432, 118, 2, 2);
    g.fillRect(452, 108, 3, 3);
    g.strokeStyle = 'rgba(130,160,180,0.32)';
    g.lineWidth = 1;
    g.strokeRect(394.5, 34.5, 79, 105);
    g.beginPath(); g.moveTo(434, 34); g.lineTo(434, 139); g.stroke();
    g.beginPath(); g.moveTo(394, 86); g.lineTo(474, 86); g.stroke();
    g.strokeStyle = 'rgba(170,200,220,0.16)';
    for (var rw = 0; rw < 12; rw++) {
      var rx = 398 + ((rw * 23 + t * 9) % 72);
      var ry = 40 + ((rw * 37 + t * 120) % 96);
      g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + 1, ry + 5); g.stroke();
    }

    var grd = g.createLinearGradient(0, 192, 0, VIEW_H);
    grd.addColorStop(0, '#1b262e');
    grd.addColorStop(0.2, '#121a20');
    grd.addColorStop(1, '#04070a');
    g.fillStyle = grd;
    g.fillRect(0, 192, VIEW_W, VIEW_H - 192);
    g.fillStyle = 'rgba(150,190,210,0.35)';
    g.fillRect(0, 192, VIEW_W, 1.5);
    g.fillStyle = 'rgba(255,190,120,0.05)';
    g.fillRect(0, 193.5, VIEW_W, 6);

    g.save();
    g.translate(398, 218);
    g.rotate(-0.07);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(-32, -18, 70, 44);
    g.fillStyle = '#c9c2ae';
    g.fillRect(-32, -20, 66, 42);
    g.fillStyle = '#e2dcc8';
    g.fillRect(-32, -20, 66, 3);
    g.strokeStyle = 'rgba(60,55,45,0.5)';
    g.lineWidth = 0.7;
    for (var ln = 0; ln < 5; ln++) {
      g.beginPath();
      g.moveTo(-26, -12 + ln * 7);
      g.lineTo(24 - (ln % 2) * 8, -12 + ln * 7);
      g.stroke();
    }
    g.strokeStyle = 'rgba(150,40,34,0.55)';
    g.lineWidth = 1;
    g.strokeRect(11, 6, 17, 11);
    text(g, '07', 19.5, 14.5, 6, 'rgba(150,40,34,0.7)', 'center', true);
    g.restore();

    g.save();
    g.translate(346, 203);
    g.rotate(-0.18);
    fillEllipse(g, 0, 6, 17, 3.2, 'rgba(0,0,0,0.5)');
    g.fillStyle = '#6b5320';
    g.fillRect(-13, -4, 26, 8);
    g.fillStyle = '#c9a24a';
    g.fillRect(-12.5, -3.5, 25, 7);
    g.fillStyle = '#f0d68c';
    g.fillRect(-12.5, -3.5, 25, 1.6);
    g.fillStyle = '#8f7130';
    g.fillRect(-13, -4, 2.6, 8);
    g.fillStyle = '#b8933f';
    g.fillRect(11.6, -3.2, 2, 6.4);
    g.fillStyle = '#5a4a20';
    g.fillRect(-12.5, 3.2, 25, 1);
    fillCircle(g, -7, -1.6, 1.4, '#f8e8b0');
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.fillRect(-2, -2.8, 8, 0.8);
    g.restore();

    g.strokeStyle = 'rgba(200,200,180,0.45)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(336, 206);
    g.quadraticCurveTo(326, 214, 316, 217);
    g.stroke();
    g.save();
    g.translate(309, 218);
    g.rotate(0.22);
    g.fillStyle = '#d8d0b8';
    g.fillRect(-8, -4.5, 16, 9);
    g.fillStyle = 'rgba(60,50,40,0.6)';
    g.fillRect(-5, -1.5, 10, 0.8);
    text(g, '07', 0, 3.6, 4.6, '#5a4a3a', 'center', true);
    g.restore();

    g.save();
    g.translate(438, 250);
    g.rotate(-0.5);
    g.fillStyle = 'rgba(10,12,16,0.92)';
    fillEllipse(g, 0, 0, 26, 15, 'rgba(10,12,16,0.92)');
    fillEllipse(g, -16, -8, 12, 7, 'rgba(12,14,18,0.92)');
    fillEllipse(g, -24, -16, 5, 4, 'rgba(14,16,20,0.92)');
    g.fillStyle = '#2a3440';
    g.fillRect(-40, -22, 24, 3.4);
    g.fillStyle = '#c8a050';
    g.fillRect(-40, -22, 4, 3.4);
    g.restore();

    endParticles(g, t, 18, {
      color: 'rgba(220,230,235,0.4)', speed: 4, dir: -1, size: 1, alpha: 0.35, drift: 8
    });
    g.restore();
  }

  /* =====================================================
     FINAL 03 — CINZAS
     ===================================================== */

  function drawLeave(g, t) {
    var shots = [
      { t0: 0, t1: 3.8, cap: 'TERRAÇO — 05:58', fn: leaveDoor },
      { t0: 3.8, t1: 7.2, cap: 'TERRAÇO — 06:01', fn: leaveVial },
      { t0: 7.2, t1: 999, cap: 'GUARANNAPUAVA — 06:44', fn: leaveAshes }
    ];
    return playShots(g, t, shots, function (g, s, local, dur, tt) {
      s.fn(g, local, dur, tt);
    });
  }

  function leaveDoor(g, local, dur, t) {
    endCamera(g, 1.02, -local * 1.2, 0);
    endSky(g, [[0, '#050a12'], [0.6, '#0a1420'], [1, '#101c26']]);
    endCity(g, 176, 53, { color: '#070d12', lit: 0.07 }, t);
    endRooftop(g, t, { floorY: 188, door: true, tower: true });

    var doorOpen = clamp((local - 1.8) / 1.2, 0, 1);
    g.fillStyle = 'rgba(255,190,110,' + (0.18 + doorOpen * 0.2) + ')';
    g.fillRect(42, 152, 26 + doorOpen * 6, 38);

    endSprite(g, 'thayla', { t: t, face: -1, moving: true, walkT: t * 0.6, aim: 0 },
      330 - local * 4, 206, 1.15, 1, 0);
    endSprite(g, 'raul', { form: 'human', t: t, kneeling: true, hp: 0, aim: 0 },
      404, 232, 2.0, 1, 0);
    endRain(g, t, 0.9, 0.16, 1);
    g.restore();
  }

  function leaveVial(g, local, dur, t) {
    var p = clamp(local / dur, 0, 1);
    endCamera(g, 1.06 + p * 0.06, 0, 0);
    endSky(g, [[0, '#04080e'], [0.55, '#0a141e'], [1, '#121c26']]);
    endBokeh(g, t, 24, 'rgba(120,180,200,0.08)', 'rgba(140,220,180,0.05)');
    endCity(g, 150, 29, { color: '#070c12', lit: 0.06 }, t);

    g.fillStyle = '#0a0f14';
    g.fillRect(0, 196, VIEW_W, 74);
    g.fillStyle = '#141c24';
    g.fillRect(0, 196, VIEW_W, 4);
    g.fillStyle = 'rgba(120,160,180,0.10)';
    g.fillRect(0, 200, VIEW_W, 2);

    var pulse = 0.6 + 0.4 * Math.sin(t * 4);
    endRadial(g, 240, 180, 44 + pulse * 8, 'rgba(80,255,180,0.28)', 'rgba(80,255,180,0)');

    g.save();
    g.translate(240, 190);
    g.fillStyle = 'rgba(190,230,220,0.20)'; g.fillRect(-7, -30, 14, 30);
    g.fillStyle = 'rgba(80,220,160,0.55)'; g.fillRect(-6, -28, 12, 26);
    g.fillStyle = '#4fe0b0'; g.fillRect(-6, -14, 12, 12);
    g.fillStyle = '#8a9aa0'; g.fillRect(-8, -34, 16, 5);
    g.fillStyle = '#b8c8cc'; g.fillRect(-8, -34, 16, 1.5);
    g.fillStyle = '#d8e8e0'; g.fillRect(-6, -10, 12, 5);
    text(g, 'R-7', 0, -6, 3.4, '#2a4a40', 'center', true);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-5, -29, 1.4, 24);
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(-4, -32, 3, 1);
    g.restore();

    g.strokeStyle = 'rgba(170,210,220,0.25)';
    g.lineWidth = 0.8;
    for (var r = 0; r < 3; r++) {
      var rt = (t * 1.2 + r * 0.5) % 1;
      g.globalAlpha = (1 - rt) * 0.5;
      g.beginPath();
      g.ellipse(240 + (r - 1) * 12, 202, 2 + rt * 10, 1 + rt * 3, 0, 0, TAU);
      g.stroke();
    }
    g.globalAlpha = 1;

    endSprite(g, 'thayla', { t: t, face: 1, moving: true, walkT: t * 0.5, aim: 0 },
      330, 158, 0.7, 0.28, 0);
    endSprite(g, 'raul', { form: 'human', t: t, kneeling: true, hp: 0, aim: 0 },
      380, 160, 0.6, 0.22, 0);
    endRain(g, t, 0.8, 0.14, 1);
    g.restore();
  }

  function leaveAshes(g, local, dur, t) {
    var p = clamp(local / dur, 0, 1);
    endCamera(g, 1.02, 0, -p * 2);
    endSky(g, [[0, '#0a0608'], [0.55, '#160c10'], [1, '#2a1410']]);
    endRadial(g, 90, 190, 100, 'rgba(220,90,40,0.18)', 'rgba(220,90,40,0)');
    endCity(g, 190, 61, { color: '#06080c', lit: 0.10 * (1 - p * 0.8), warm: true }, t);

    g.strokeStyle = 'rgba(60,70,80,0.8)';
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, 210); g.lineTo(VIEW_W, 210); g.stroke();
    for (var x = 6; x < VIEW_W; x += 18) {
      g.beginPath(); g.moveTo(x, 210); g.lineTo(x, 198); g.stroke();
    }
    g.beginPath(); g.moveTo(0, 198); g.lineTo(VIEW_W, 198); g.stroke();

    endSprite(g, 'thayla', { t: t, face: 1, moving: true, walkT: t * 0.4, aim: 0 },
      370 + local * 0.8, 206, 0.6, 0.5, 0);

    endParticles(g, t, 44, {
      color: 'rgba(220,160,120,0.55)', speed: 16, dir: 1, size: 1.2, alpha: 0.6, drift: 12
    });
    endParticles(g, t, 18, {
      color: 'rgba(255,140,60,0.7)', speed: 10, dir: -1, size: 1, alpha: 0.5, drift: 8
    });
    g.restore();
  }

  /* =====================================================
     CARTA FINAL
     ===================================================== */

  function letterReveal(id) {
    return 4.2;
  }

  function letterHeart(g, x, y, s, color) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(x, y + s * 0.95);
    g.bezierCurveTo(x - s * 1.7, y - s * 0.25, x - s * 0.95, y - s * 1.35, x, y - s * 0.4);
    g.bezierCurveTo(x + s * 0.95, y - s * 1.35, x + s * 1.7, y - s * 0.25, x, y + s * 0.95);
    g.closePath();
    g.fill();
  }

  function drawLetter(g, state) {
    if (!state) return;
    var data = LORE.endings[state.id];
    if (!data || !data.letter) return;

    var t = state.t || 0;
    var preview = !!state.preview;
    var header = state.repeated ? 'MAIS UMA VEZ, MEU BEM'
      : (state.ordinal === 2 ? 'SEGUNDO FINAL COMPLETADO'
        : (state.ordinal === 3 ? 'TERCEIRO FINAL COMPLETADO' : 'PRIMEIRO FINAL COMPLETADO'));
    var accent = state.id === 'cure' ? '#3f7f68' : (state.id === 'shoot' ? '#8a3a34' : '#3f5f80');
    var place = state.id === 'cure' ? 'Guarannapuava, 06:03'
      : (state.id === 'shoot' ? 'Delegacia, 07:10' : 'Guarannapuava, 06:44');

    var px = 88, py = 30, pw = 304, ph = 212;
    var inP = clamp(t / 0.55, 0, 1);
    var ease = inP * inP * (3 - 2 * inP);
    var lift = (1 - ease) * 12;

    withFrame(g, function () {
      g.fillStyle = '#02050a';
      g.fillRect(0, 0, VIEW_W, VIEW_H);
      endRadial(g, 240, 132, 210, 'rgba(36,72,124,0.20)', 'rgba(2,5,10,0)');
      endBokeh(g, t, 16, 'rgba(120,170,230,0.05)', 'rgba(220,200,160,0.05)');
      endGrain(g, t, 0.018);

      g.save();
      g.globalAlpha = ease;
      g.translate(240, py + lift + ph / 2);
      g.rotate(-0.012);
      g.translate(-240, -(py + ph / 2));

      g.fillStyle = 'rgba(0,0,0,0.5)';
      g.fillRect(px + 6, py + 8, pw, ph);
      g.fillStyle = '#cdc1a6';
      g.fillRect(px, py, pw, ph);
      g.fillStyle = '#e9e0c8';
      g.fillRect(px + 2, py + 2, pw - 4, ph - 4);

      g.fillStyle = 'rgba(120,100,70,0.05)';
      for (var f = 0; f < 22; f++) {
        var fy = py + 8 + (f * 37) % (ph - 16);
        g.fillRect(px + 8, fy, pw - 16, 1);
      }

      g.strokeStyle = 'rgba(130,95,55,0.10)';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(px + pw - 44, py + 62, 20, 16, 0.2, 0, TAU);
      g.stroke();

      g.fillStyle = 'rgba(90,80,60,0.08)';
      g.fillRect(px + 2, py + ph * 0.52, pw - 4, 1);

      spacedText(g, 'PARA THAYLA', px + 24, py + 25, 5.6, 'rgba(55,75,110,0.9)', 1.8, 'left');
      g.globalAlpha = ease * 0.85;
      spacedText(g, header, px + pw - 24, py + 25, 5.2, accent, 1.2, 'right');
      g.globalAlpha = ease;

      g.fillStyle = 'rgba(60,80,110,0.28)';
      g.fillRect(px + 24, py + 32, pw - 48, 1);

      var lines = [];
      for (var i = 0; i < data.letter.length; i++) {
        var wrapped = wrapLines(g, data.letter[i], pw - 48, 8.4);
        for (var j = 0; j < wrapped.length; j++) {
          lines.push({ text: wrapped[j], para: i });
        }
      }

      var totalLines = Math.max(1, lines.length);
      var pace = Math.min(0.17, 2.2 / totalLines);
      var y = py + 48;
      for (var k = 0; k < lines.length; k++) {
        var a = clamp((t - 0.72 - k * pace) / 0.32, 0, 1);
        g.globalAlpha = ease * a;
        text(g, lines[k].text, px + 24, y, 8.4, '#26344e', 'left');
        y += 12;
        if (k + 1 < lines.length && lines[k + 1].para !== lines[k].para) y += 7;
      }

      var sigAt = 0.9 + totalLines * pace + 0.2;
      var sigA = clamp((t - sigAt) / 0.5, 0, 1);
      if (sigA > 0) {
        g.globalAlpha = ease * sigA;
        text(g, place, px + 24, py + ph - 20, 5.2, 'rgba(70,90,120,0.65)', 'left');
        g.font = 'italic 13px Georgia, "Times New Roman", serif';
        g.fillStyle = accent;
        g.textAlign = 'right';
        g.fillText('Meu Bem', px + pw - 34, py + ph - 18);
        g.textAlign = 'left';
        letterHeart(g, px + pw - 26, py + ph - 23, 4.2, accent);
      }

      g.restore();

      if (!preview) {
        var done = t >= letterReveal(state.id);
        g.globalAlpha = done ? 0.55 + 0.3 * Math.sin(t * 4) : 0.32 + 0.14 * Math.sin(t * 3);
        text(g, done ? '[ENTER] GUARDAR A CARTA' : '[ENTER] REVELAR',
          VIEW_W / 2, VIEW_H - 9, 5.4, 'rgba(175,198,212,0.9)', 'center');
        g.globalAlpha = 1;
      }
    });
  }

  return {
    total: total,
    draw: draw,
    drawArt: drawArt,
    drawLetter: drawLetter,
    letterReveal: letterReveal
  };
})();
