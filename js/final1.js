/* Final 1 — Um Novo Começo
   Cena 1: introdução + pôr do sol.
   Visual de painel de LEDs (pontos luminosos), inspirado na referência em refs/. */
(function (global) {
  'use strict';

  var GW = 240, GH = 135;
  var BASE_PITCH = 4;
  var W = GW * BASE_PITCH;   /* 960 */
  var H = GH * BASE_PITCH;   /* 540 */
  var TAU = Math.PI * 2;

  /* Linha do tempo (segundos). Três memórias + encerramento. */
  var INTRO_END = 13.0;
  var FLASH_START = 26.5;
  var FLASH_FULL = 28.6;
  var PARK_START = 31.0;
  var PARK_WALK_END = 43.4;
  var EMBRACE_START = 45.2;
  var ORBIT_START = 49.2;
  var PARK_END = 57.8;
  var NYE_REVEAL_END = 63.0;
  var CLOCK_START = 77.0;
  var COUNTDOWN_START = 82.0;
  var MIDNIGHT = 88.0;
  var KISS_END = 92.2;
  var ROCKET_START = 92.2;
  var ROCKET_LAUNCH = 95.0;
  var HEART_START = 100.5;
  var HEART_FULL = 103.5;
  var HEART_END = 110.5;
  var FADE_START = 110.5;
  var FADE_BLACK = 118.0;
  var DURATION = 126.0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    var t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function lerp(a, b, t) { return a + (b - a) * t; }

  var cache = null;

  /* Cada cache renderiza a cena em uma resolução de LEDs (pitch 4 = 960x540,
     pitch 2 = 480x270). O jogo usa 2 para manter a grade nítida na tela. */
  function build(pitch) {
    var w = GW * pitch;
    var h = GH * pitch;
    var scale = pitch / BASE_PITCH;
    var scene = document.createElement('canvas');
    scene.width = GW; scene.height = GH;
    var dot = document.createElement('canvas');
    dot.width = w; dot.height = h;
    var bloom = document.createElement('canvas');
    bloom.width = w / 2; bloom.height = h / 2;
    var mask = document.createElement('canvas');
    mask.width = pitch; mask.height = pitch;

    var m = mask.getContext('2d');
    m.fillStyle = '#fff';
    m.beginPath();
    m.arc(pitch / 2, pitch / 2, pitch * 0.40, 0, TAU);
    m.fill();

    var vign = document.createElement('canvas');
    vign.width = w; vign.height = h;
    var vg = vign.getContext('2d');
    var rg = vg.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, h * 0.78);
    rg.addColorStop(0, 'rgba(0,0,0,0)');
    rg.addColorStop(1, 'rgba(2,3,8,0.72)');
    vg.fillStyle = rg;
    vg.fillRect(0, 0, w, h);

    var glow = document.createElement('canvas');
    glow.width = glow.height = 32;
    var gg = glow.getContext('2d');
    var gr = gg.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.25, 'rgba(255,255,255,0.85)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    gg.fillStyle = gr;
    gg.fillRect(0, 0, 32, 32);

    var out = document.createElement('canvas');
    out.width = w; out.height = h;
    var octx = out.getContext('2d');
    octx.imageSmoothingEnabled = false;

    var seed = 987654321;
    function rand() {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    }

    var stars = [];
    for (var i = 0; i < 120; i++) {
      stars.push({
        x: rand() * w,
        y: rand() * h * 0.94,
        r: 0.4 + rand() * 1.2,
        p: rand() * TAU,
        s: 0.5 + rand() * 1.8,
        warm: rand() < 0.4
      });
    }

    var motes = [];
    for (i = 0; i < 28; i++) {
      motes.push({
        x: rand() * w,
        y: rand() * h,
        s: 0.6 + rand() * 1.4,
        v: 4 + rand() * 10,
        p: rand() * TAU,
        d: 8 + rand() * 22
      });
    }

    var dctx = dot.getContext('2d');
    dctx.imageSmoothingEnabled = false;

    var cache = {
      w: w, h: h, pitch: pitch, scale: scale,
      scene: scene, sctx: scene.getContext('2d'),
      dot: dot, dctx: dctx,
      bloom: bloom, bctx: bloom.getContext('2d'),
      out: out, octx: octx,
      pattern: dctx.createPattern(mask, 'repeat'),
      vign: vign,
      glow: glow,
      stars: stars,
      motes: motes,
      fair: buildFair(),
      nye: buildNye()
    };
    return cache;
  }

  var caches = {};

  function getCache(pitch) {
    pitch = clamp(Math.round(pitch) || BASE_PITCH, 2, 8);
    if (!caches[pitch]) caches[pitch] = build(pitch);
    return caches[pitch];
  }

  /* ---------------- dados determinísticos das cenas ---------------- */

  function buildFair() {
    var seed = 192837465;
    function rnd() {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    }
    var lights = [];
    for (var i = 0; i < 90; i++) {
      lights.push({
        x: -180 + rnd() * 620,
        y: 24 + rnd() * 12,
        p: rnd() * TAU,
        s: 0.7 + rnd() * 1.6,
        c: rnd() < 0.36 ? '#ffd27a' : (rnd() < 0.55 ? '#ff8fc0' : '#8fe4ff')
      });
    }
    var crowd = [];
    for (i = 0; i < 26; i++) {
      crowd.push({
        x: -160 + rnd() * 600,
        y: 105 + rnd() * 5,
        h: 7 + rnd() * 5,
        p: rnd() * TAU,
        s: 0.8 + rnd() * 0.8,
        hat: rnd() < 0.18
      });
    }
    return { lights: lights, crowd: crowd };
  }

  function buildNye() {
    var seed = 556677889;
    function rnd() {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    }
    var crowd = [];
    for (var i = 0; i < 56; i++) {
      crowd.push({
        x: 4 + rnd() * 232,
        y: 112 + rnd() * 10,
        h: 7 + rnd() * 6,
        p: rnd() * TAU,
        s: 0.7 + rnd() * 1.1,
        hat: rnd() < 0.22,
        arms: rnd() < 0.55
      });
    }
    var confetti = [];
    for (i = 0; i < 70; i++) {
      confetti.push({
        x: rnd() * 240,
        y: rnd() * 135,
        v: 6 + rnd() * 13,
        p: rnd() * TAU,
        s: 0.5 + rnd() * 1.1,
        c: rnd() < 0.3 ? '#ffd27a' : (rnd() < 0.55 ? '#ff8fc0' : '#8fe4ff')
      });
    }
    var stars = [];
    for (i = 0; i < 60; i++) {
      stars.push({ x: rnd() * 240, y: 4 + rnd() * 64, s: 0.5 + rnd() * 1.2, p: rnd() * TAU });
    }
    return { crowd: crowd, confetti: confetti, stars: stars };
  }

  /* ---------------- desenho do cenário ---------------- */

  function drawIntro(g, t) {
    var push = 1 + 0.05 * smooth(0, INTRO_END, t);
    g.save();
    g.translate(GW / 2, GH * 0.66);
    g.scale(push, push);
    g.translate(-GW / 2, -GH * 0.66);

    var sky = g.createLinearGradient(0, 0, 0, GH);
    sky.addColorStop(0, '#050614');
    sky.addColorStop(0.40, '#0a0b1e');
    sky.addColorStop(0.68, '#14112c');
    sky.addColorStop(0.86, '#211635');
    sky.addColorStop(1, '#150f24');
    g.fillStyle = sky;
    g.fillRect(0, 0, GW, GH);

    /* brilho distante da cidade */
    var glow = g.createRadialGradient(120, 106, 0, 120, 106, 52);
    glow.addColorStop(0, 'rgba(255,146,104,0.20)');
    glow.addColorStop(0.42, 'rgba(196,84,116,0.10)');
    glow.addColorStop(1, 'rgba(110,50,120,0)');
    g.fillStyle = glow;
    g.fillRect(0, 54, GW, GH - 54);

    /* serras ao fundo */
    g.fillStyle = '#120f26';
    ridge(g, [[-30, 104], [16, 94], [44, 100], [72, 88], [104, 98],
      [132, 92], [160, 99], [190, 89], [218, 97], [248, 91], [272, 101]], GH);

    g.strokeStyle = 'rgba(196,120,160,0.16)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(16, 94); g.lineTo(44, 100); g.lineTo(72, 88);
    g.lineTo(104, 98); g.lineTo(132, 92); g.lineTo(160, 99);
    g.lineTo(190, 89); g.lineTo(218, 97);
    g.stroke();

    drawCity(g, t);

    /* estrada deixando a cidade para tras */
    var road = g.createLinearGradient(0, 108, 0, GH);
    road.addColorStop(0, '#0b0a18');
    road.addColorStop(1, '#151020');
    g.fillStyle = road;
    g.beginPath();
    g.moveTo(114, 108.5);
    g.lineTo(126, 108.5);
    g.lineTo(196, GH);
    g.lineTo(44, GH);
    g.closePath();
    g.fill();

    g.strokeStyle = 'rgba(255,170,120,0.22)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(114, 108.5); g.lineTo(44, GH);
    g.moveTo(126, 108.5); g.lineTo(196, GH);
    g.stroke();

    g.fillStyle = 'rgba(255,206,150,0.20)';
    for (var d = 0; d < 7; d++) {
      var k = d / 7;
      var yy = 110 + k * 25;
      var ww = 0.5 + k * 1.9;
      g.fillRect(120 - ww / 2, yy, ww, 1.0 + k * 2.4);
    }

    /* serras laterais em primeiro plano */
    g.fillStyle = '#090713';
    ridge(g, [[-30, 121], [10, 114], [34, 120], [56, 126], [70, GH + 4]], GH);
    ridge(g, [[272, 120], [232, 113], [208, 119], [186, 126], [172, GH + 4]], GH);

    g.strokeStyle = 'rgba(255,160,110,0.12)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(-30, 121); g.lineTo(10, 114); g.lineTo(34, 120); g.lineTo(56, 126);
    g.moveTo(272, 120); g.lineTo(232, 113); g.lineTo(208, 119); g.lineTo(186, 126);
    g.stroke();

    /* nevoa */
    g.fillStyle = 'rgba(92,52,104,0.10)';
    g.beginPath(); g.ellipse(76, 103, 44, 2.0, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(164, 106, 50, 1.7, 0, 0, TAU); g.fill();

    g.restore();
  }

  function drawCity(g, t) {
    var base = 110.0;
    var towers = [
      [79, 6.0, 5.2], [85.2, 9.6, 4.2], [90.2, 5.0, 5.8], [96.8, 12.2, 4.6],
      [102.2, 7.4, 3.8], [106.8, 14.2, 6.0], [113.6, 8.2, 4.8], [119.2, 11.4, 5.4],
      [125.4, 6.2, 4.2], [130.4, 12.8, 5.0], [136.2, 7.8, 5.2], [142.0, 10.0, 4.2],
      [146.8, 5.2, 5.6], [153.0, 9.0, 4.8]
    ];

    for (var i = 0; i < towers.length; i++) {
      var x = towers[i][0], h = towers[i][1], w = towers[i][2];
      g.fillStyle = '#100d1d';
      g.fillRect(x, base - h, w, h + 2);
      g.strokeStyle = 'rgba(255,168,124,0.38)';
      g.lineWidth = 0.45;
      g.beginPath();
      g.moveTo(x, base - h); g.lineTo(x + w, base - h);
      g.stroke();

      for (var wy = base - h + 1.6; wy < base - 0.8; wy += 2.3) {
        for (var wx = x + 0.9; wx < x + w - 0.8; wx += 2.0) {
          var tw = 0.38 + 0.62 * (0.5 + 0.5 * Math.sin(t * 0.5 + wx * 1.7 + wy * 0.9 + i));
          g.fillStyle = 'rgba(255,208,150,' + (0.24 + 0.46 * tw) + ')';
          g.fillRect(wx, wy, 1.1, 1.1);
        }
      }
    }

    /* luzes ao longo da estrada */
    var lamps = [[117.4, 111.2], [122.6, 111.2], [114.6, 114.6], [125.4, 114.6],
      [111.0, 118.8], [129.0, 118.8], [106.4, 124.0], [133.6, 124.0],
      [101.0, 130.0], [139.0, 130.0]];
    for (i = 0; i < lamps.length; i++) {
      var lp = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.6 + i * 2.1));
      g.fillStyle = 'rgba(255,196,132,' + (0.30 * lp) + ')';
      g.fillRect(lamps[i][0] - 1.2, lamps[i][1] - 1.2, 2.4, 2.4);
      g.fillStyle = 'rgba(255,228,180,' + (0.55 * lp) + ')';
      g.fillRect(lamps[i][0] - 0.5, lamps[i][1] - 0.5, 1.0, 1.0);
    }

    /* antenas com luzes vermelhas */
    var ant = [[91.6, base - 5.0, 4.6], [108.6, base - 14.2, 5.2], [131.8, base - 12.8, 4.8], [147.2, base - 5.2, 4.4]];
    for (i = 0; i < ant.length; i++) {
      var ax = ant[i][0], ay = ant[i][1] - ant[i][2];
      g.strokeStyle = 'rgba(180,110,120,0.5)';
      g.lineWidth = 0.4;
      g.beginPath(); g.moveTo(ax, ay + ant[i][2]); g.lineTo(ax, ay); g.stroke();
      var blink = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.9));
      g.fillStyle = 'rgba(255,86,96,' + (0.45 + 0.45 * blink) + ')';
      g.fillRect(ax - 0.5, ay - 0.5, 1.0, 1.0);
    }
  }

  function ridge(g, pts, bottom) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.lineTo(pts[pts.length - 1][0], bottom + 40);
    g.lineTo(pts[0][0], bottom + 40);
    g.closePath();
    g.fill();
  }

  function cameraAt(t) {
    var u1 = smooth(INTRO_END, 18.0, t);
    var u2 = smooth(18.0, 22.5, t);
    var u3 = smooth(22.5, FLASH_START, t);
    return {
      cx: 120,
      cy: 96 - 1.2 * u1 - 3.0 * u2 - 6.8 * u3,
      z: 1 + 0.20 * u1 + 0.95 * u2 + 5.3 * Math.pow(u3, 1.45),
      split: 17 * Math.pow(u3, 2.2)
    };
  }

  function drawSky(g) {
    var sky = g.createLinearGradient(0, 0, 0, GH);
    sky.addColorStop(0, '#06061a');
    sky.addColorStop(0.28, '#190d32');
    sky.addColorStop(0.45, '#3a1547');
    sky.addColorStop(0.56, '#5f1c4b');
    sky.addColorStop(0.63, '#932a50');
    sky.addColorStop(0.675, '#d24d45');
    sky.addColorStop(0.715, '#ff8c45');
    sky.addColorStop(0.745, '#ffd07a');
    sky.addColorStop(0.775, '#ff9a50');
    sky.addColorStop(0.80, '#7a2b45');
    sky.addColorStop(0.835, '#2a1030');
    sky.addColorStop(1, '#0e0917');
    g.fillStyle = sky;
    g.fillRect(-500, -400, 1240, 1000);
  }

  function drawSun(g, t) {
    var x = 120, y = 85;
    var halo = g.createRadialGradient(x, y, 0, x, y, 38);
    halo.addColorStop(0, 'rgba(255,224,160,0.50)');
    halo.addColorStop(0.35, 'rgba(255,160,88,0.24)');
    halo.addColorStop(1, 'rgba(255,100,60,0)');
    g.fillStyle = halo;
    g.beginPath(); g.arc(x, y, 38, 0, TAU); g.fill();

    g.fillStyle = '#ffd78a';
    g.beginPath(); g.arc(x, y, 7.8, 0, TAU); g.fill();
    g.fillStyle = '#fff2c9';
    g.beginPath(); g.arc(x, y, 6.0, 0, TAU); g.fill();
    g.fillStyle = '#fffdf2';
    g.beginPath(); g.arc(x, y, 3.9, 0, TAU); g.fill();

    g.globalAlpha = 0.10;
    g.fillStyle = '#ffcf88';
    for (var i = 0; i < 7; i++) {
      var a = i / 7 * TAU + Math.sin(t * 0.18) * 0.03;
      var r1 = 14, r2 = 28 + Math.sin(t * 0.5 + i * 1.7) * 4;
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillRect(r1, -0.7, r2 - r1, 1.4);
      g.restore();
    }
    g.globalAlpha = 1;
  }

  function drawClouds(g) {
    g.fillStyle = 'rgba(66,20,68,0.34)';
    g.beginPath(); g.ellipse(58, 81, 46, 2.6, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(176, 76, 54, 2.2, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,150,110,0.10)';
    g.beginPath(); g.ellipse(120, 93, 90, 2.0, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(34, 96, 40, 1.6, 0, 0, TAU); g.fill();
  }

  function drawMountains(g) {
    g.fillStyle = '#7a315f';
    ridge(g, [[-500, 108], [-400, 101], [-300, 105], [-230, 96], [-160, 103],
      [-100, 91], [-40, 100], [20, 95], [70, 89], [100, 97], [120, 100],
      [150, 96], [180, 92], [220, 99], [270, 95], [320, 102], [380, 97],
      [450, 104], [540, 99], [700, 105], [1000, 101]], GH);
    g.strokeStyle = 'rgba(255,182,112,0.65)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(-230, 96); g.lineTo(-160, 103); g.lineTo(-100, 91);
    g.lineTo(-40, 100); g.lineTo(20, 95); g.lineTo(70, 89);
    g.lineTo(100, 97); g.lineTo(120, 100); g.lineTo(150, 96);
    g.lineTo(180, 92); g.lineTo(220, 99); g.lineTo(270, 95);
    g.lineTo(320, 102); g.lineTo(380, 97); g.lineTo(450, 104);
    g.stroke();

    g.fillStyle = '#4a1d50';
    ridge(g, [[-500, 116], [-390, 109], [-290, 114], [-190, 107], [-90, 113],
      [-10, 106], [60, 112], [120, 108], [180, 113], [250, 107],
      [320, 113], [400, 108], [500, 114], [650, 109], [1000, 115]], GH);
    g.strokeStyle = 'rgba(255,152,96,0.45)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(-190, 107); g.lineTo(-90, 113); g.lineTo(-10, 106);
    g.lineTo(60, 112); g.lineTo(120, 108); g.lineTo(180, 113);
    g.lineTo(250, 107); g.lineTo(320, 113); g.lineTo(400, 108);
    g.stroke();

    g.fillStyle = '#2a1136';
    ridge(g, [[-500, 122], [-380, 117], [-260, 122], [-150, 115], [-40, 120],
      [60, 114], [100, 119], [160, 115], [240, 121], [330, 116],
      [430, 122], [560, 117], [1000, 122]], GH);
    g.strokeStyle = 'rgba(255,138,96,0.34)';
    g.lineWidth = 0.55;
    g.beginPath();
    g.moveTo(-380, 117); g.lineTo(-260, 122); g.lineTo(-150, 115);
    g.lineTo(-40, 120); g.lineTo(60, 114); g.lineTo(100, 119);
    g.lineTo(160, 115); g.lineTo(240, 121); g.lineTo(330, 116);
    g.stroke();

    g.fillStyle = '#0b0712';
    ridge(g, [[-500, 130], [-320, 125], [-160, 129], [0, 124],
      [160, 129], [320, 125], [520, 129], [1000, 126]], GH);

    /* plataforma onde o casal est? */
    g.fillStyle = '#0a0610';
    g.beginPath();
    g.moveTo(88, 135); g.lineTo(94, 122); g.lineTo(106, 120);
    g.lineTo(118, 121); g.lineTo(132, 120); g.lineTo(146, 122);
    g.lineTo(154, 135); g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(255,140,96,0.26)';
    g.lineWidth = 0.55;
    g.beginPath();
    g.moveTo(94, 122); g.lineTo(106, 120); g.lineTo(118, 121);
    g.lineTo(132, 120); g.lineTo(146, 122);
    g.stroke();
  }

  function drawBirds(g, t) {
    g.strokeStyle = 'rgba(44,16,42,0.85)';
    g.lineWidth = 0.7;
    for (var i = 0; i < 4; i++) {
      var x = 146 + i * 10 + Math.sin(t * 0.35 + i) * 2;
      var y = 69 + i * 2.4 + Math.sin(t * 0.7 + i * 1.9) * 1.4;
      g.beginPath();
      g.moveTo(x - 2.2, y);
      g.quadraticCurveTo(x - 1, y - 1.2, x, y - 0.1);
      g.quadraticCurveTo(x + 1, y - 1.2, x + 2.2, y);
      g.stroke();
    }
  }

  function drawThaylaBack(g, x, foot, t, lean) {
    var sway = Math.sin(t * 1.1) * 0.22;

    /* botas */
    g.fillStyle = '#0b0d15';
    g.fillRect(x - 3.0, foot - 3.4, 2.7, 3.4);
    g.fillRect(x + 0.4, foot - 3.4, 2.7, 3.4);
    g.fillStyle = '#07080e';
    g.fillRect(x - 3.2, foot - 0.9, 3.1, 1.2);
    g.fillRect(x + 0.2, foot - 0.9, 3.1, 1.2);

    /* calca jeans */
    g.fillStyle = '#182238';
    g.beginPath();
    g.moveTo(x - 3.6, foot - 17.2);
    g.lineTo(x - 0.3, foot - 17.2);
    g.lineTo(x - 0.5, foot - 3.2);
    g.lineTo(x - 3.0, foot - 3.2);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(x + 0.3, foot - 17.2);
    g.lineTo(x + 3.6, foot - 17.2);
    g.lineTo(x + 3.0, foot - 3.2);
    g.lineTo(x + 0.5, foot - 3.2);
    g.closePath();
    g.fill();
    g.fillStyle = '#22304d';
    g.fillRect(x - 3.1, foot - 16.9, 1.0, 12.9);
    g.fillRect(x + 2.1, foot - 16.9, 1.0, 12.9);

    /* casaco */
    g.fillStyle = '#101827';
    g.beginPath();
    g.moveTo(x - 4.5, foot - 27.2);
    g.quadraticCurveTo(x - 4.8, foot - 22, x - 4.4, foot - 16.2);
    g.lineTo(x - 3.9, foot - 15.4);
    g.lineTo(x + 3.9, foot - 15.4);
    g.lineTo(x + 4.4, foot - 16.2);
    g.quadraticCurveTo(x + 4.8, foot - 22, x + 4.5, foot - 27.2);
    g.quadraticCurveTo(x, foot - 28.2, x - 4.5, foot - 27.2);
    g.closePath();
    g.fill();

    g.fillStyle = '#1b2942';
    g.beginPath();
    g.moveTo(x + 1.2, foot - 27.4);
    g.quadraticCurveTo(x + 3.8, foot - 22, x + 4.4, foot - 16.2);
    g.lineTo(x + 3.9, foot - 15.4);
    g.lineTo(x + 1.4, foot - 15.4);
    g.closePath();
    g.fill();

    /* cinto */
    g.fillStyle = '#0a0d15';
    g.fillRect(x - 4.0, foot - 17.1, 8.0, 1.0);
    g.fillStyle = '#b79a55';
    g.fillRect(x - 0.8, foot - 17.1, 1.6, 1.0);

    /* mangas */
    g.fillStyle = '#0d1421';
    g.beginPath();
    g.moveTo(x - 4.6, foot - 27.0);
    g.quadraticCurveTo(x - 5.7, foot - 23, x - 5.5, foot - 18.2);
    g.lineTo(x - 4.4, foot - 18.2);
    g.quadraticCurveTo(x - 4.5, foot - 22.6, x - 3.9, foot - 26.6);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(x + 4.6, foot - 27.0);
    g.quadraticCurveTo(x + 5.5, foot - 23, x + 5.3, foot - 18.2);
    g.lineTo(x + 4.2, foot - 18.2);
    g.quadraticCurveTo(x + 4.4, foot - 22.6, x + 3.9, foot - 26.6);
    g.closePath();
    g.fill();

    g.fillStyle = '#8c5f4c';
    g.fillRect(x - 5.5, foot - 18.6, 1.2, 1.8);
    g.fillRect(x + 4.3, foot - 18.6, 1.2, 1.8);

    /* pescoco */
    g.fillStyle = '#8c5f4c';
    g.fillRect(x - 0.9, foot - 28.6, 1.8, 2.0);

    /* cabelo cacheado */
    var hx = x + lean * 1.15;
    g.fillStyle = '#241820';
    g.beginPath(); g.arc(hx, foot - 31.0, 4.0, 0, TAU); g.fill();
    g.beginPath(); g.arc(hx - 2.8 + sway, foot - 27.4, 2.9, 0, TAU); g.fill();
    g.beginPath(); g.arc(hx + 2.8 + sway * 0.7, foot - 27.6, 2.8, 0, TAU); g.fill();
    g.beginPath(); g.arc(hx - 3.2 + sway * 1.2, foot - 23.8, 2.4, 0, TAU); g.fill();
    g.beginPath(); g.arc(hx + 3.2 + sway, foot - 24.2, 2.3, 0, TAU); g.fill();
    g.beginPath(); g.arc(hx - 1.8 + sway * 0.8, foot - 25.4, 2.6, 0, TAU); g.fill();
    g.beginPath(); g.arc(hx + 1.7 + sway * 0.5, foot - 25.8, 2.5, 0, TAU); g.fill();

    g.fillStyle = '#3a2730';
    g.beginPath(); g.arc(hx - 1.4, foot - 32.2, 1.9, 0, TAU); g.fill();
    g.beginPath(); g.arc(hx - 3.0 + sway, foot - 26.0, 1.2, 0, TAU); g.fill();

    /* luz da tarde na borda */
    g.strokeStyle = 'rgba(255,178,110,0.75)';
    g.lineWidth = 0.55;
    g.beginPath();
    g.arc(hx, foot - 31.0, 4.0, -2.55, -0.2);
    g.stroke();
    g.beginPath();
    g.moveTo(x + 4.45, foot - 27.0);
    g.quadraticCurveTo(x + 4.75, foot - 22, x + 4.35, foot - 16.4);
    g.stroke();
    g.beginPath();
    g.moveTo(x + 5.2, foot - 24.4);
    g.lineTo(x + 4.5, foot - 19.0);
    g.stroke();
    g.beginPath();
    g.arc(hx + 3.0 + sway * 0.7, foot - 27.6, 2.8, -1.1, 0.5);
    g.stroke();
  }

  function drawRaulBack(g, x, foot, t, lean) {
    /* sapatos */
    g.fillStyle = '#0b0a10';
    g.fillRect(x - 3.0, foot - 2.2, 2.8, 2.2);
    g.fillRect(x + 0.4, foot - 2.2, 2.8, 2.2);
    g.fillStyle = '#060509';
    g.fillRect(x - 3.2, foot - 0.8, 3.1, 1.1);
    g.fillRect(x + 0.2, foot - 0.8, 3.1, 1.1);

    /* calca */
    g.fillStyle = '#191720';
    g.beginPath();
    g.moveTo(x - 3.7, foot - 14.6);
    g.lineTo(x - 0.3, foot - 14.6);
    g.lineTo(x - 0.5, foot - 2.0);
    g.lineTo(x - 3.1, foot - 2.0);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(x + 0.3, foot - 14.6);
    g.lineTo(x + 3.7, foot - 14.6);
    g.lineTo(x + 3.1, foot - 2.0);
    g.lineTo(x + 0.5, foot - 2.0);
    g.closePath();
    g.fill();

    /* jaleco claro, visto de costas */
    g.fillStyle = '#6e6350';
    g.beginPath();
    g.moveTo(x - 5.2, foot - 29.6);
    g.quadraticCurveTo(x - 5.5, foot - 22, x - 5.0, foot - 12.6);
    g.lineTo(x + 5.0, foot - 12.6);
    g.quadraticCurveTo(x + 5.5, foot - 22, x + 5.2, foot - 29.6);
    g.quadraticCurveTo(x, foot - 30.8, x - 5.2, foot - 29.6);
    g.closePath();
    g.fill();

    g.fillStyle = '#544b3c';
    g.beginPath();
    g.moveTo(x - 5.2, foot - 29.6);
    g.quadraticCurveTo(x - 5.5, foot - 22, x - 5.0, foot - 12.6);
    g.lineTo(x - 1.4, foot - 12.6);
    g.lineTo(x - 1.0, foot - 30.1);
    g.closePath();
    g.fill();

    g.fillStyle = '#877a62';
    g.beginPath();
    g.moveTo(x + 1.0, foot - 30.1);
    g.lineTo(x + 5.2, foot - 29.6);
    g.quadraticCurveTo(x + 5.5, foot - 22, x + 5.0, foot - 12.6);
    g.lineTo(x + 1.4, foot - 12.6);
    g.closePath();
    g.fill();

    /* abertura das costas */
    g.strokeStyle = 'rgba(30,25,20,0.65)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(x, foot - 29.4);
    g.lineTo(x, foot - 13.0);
    g.stroke();

    /* mangas */
    g.fillStyle = '#5b5242';
    g.beginPath();
    g.moveTo(x - 5.3, foot - 29.4);
    g.quadraticCurveTo(x - 6.5, foot - 25, x - 6.2, foot - 20.2);
    g.lineTo(x - 5.0, foot - 20.2);
    g.quadraticCurveTo(x - 5.1, foot - 24.6, x - 4.5, foot - 28.6);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(x + 5.3, foot - 29.4);
    g.quadraticCurveTo(x + 6.3, foot - 25, x + 6.0, foot - 20.2);
    g.lineTo(x + 4.8, foot - 20.2);
    g.quadraticCurveTo(x + 5.0, foot - 24.6, x + 4.5, foot - 28.6);
    g.closePath();
    g.fill();

    /* punhos e maos */
    g.fillStyle = '#8b7f68';
    g.fillRect(x - 6.2, foot - 18.4, 1.3, 1.2);
    g.fillRect(x + 4.9, foot - 18.4, 1.3, 1.2);
    g.fillStyle = '#a07a5c';
    g.fillRect(x - 6.1, foot - 17.6, 1.1, 1.7);
    g.fillRect(x + 5.0, foot - 17.6, 1.1, 1.7);

    /* pescoco */
    g.fillStyle = '#a07a5c';
    g.fillRect(x - 0.9, foot - 31.2, 1.8, 2.0);

    /* cabeca e cabelo curto */
    var hx = x - lean * 1.15;
    g.fillStyle = '#2b1e1d';
    g.beginPath(); g.arc(hx, foot - 33.4, 3.4, 0, TAU); g.fill();
    g.fillStyle = '#3b2a26';
    g.beginPath();
    g.arc(hx - 0.4, foot - 34.3, 2.6, Math.PI, TAU);
    g.fill();
    g.fillStyle = '#8d6a50';
    g.fillRect(hx + 2.2, foot - 34.6, 0.8, 1.5);

    /* luz da tarde na borda */
    g.strokeStyle = 'rgba(255,190,120,0.8)';
    g.lineWidth = 0.55;
    g.beginPath();
    g.arc(hx, foot - 33.4, 3.4, -2.3, -0.1);
    g.stroke();
    g.beginPath();
    g.moveTo(x + 5.2, foot - 29.4);
    g.quadraticCurveTo(x + 5.5, foot - 22, x + 5.0, foot - 12.8);
    g.stroke();
    g.beginPath();
    g.moveTo(x + 6.2, foot - 24.6);
    g.lineTo(x + 5.2, foot - 20.2);
    g.stroke();
  }

  function drawCouple(g, cam, t) {
    var breathe = Math.sin(t * 1.5) * 0.18;
    var lean = smooth(15.5, 21, t);

    var halo = g.createRadialGradient(120, 102, 1, 120, 102, 28);
    halo.addColorStop(0, 'rgba(255,172,102,0.22)');
    halo.addColorStop(1, 'rgba(255,140,90,0)');
    g.fillStyle = halo;
    g.beginPath(); g.arc(120, 102, 28, 0, TAU); g.fill();

    drawThaylaBack(g, 115 - cam.split, 121 + breathe, t, lean);
    drawRaulBack(g, 125 + cam.split, 121 + breathe * 0.8, t, lean);
  }

  function drawFlash(g, cam, t) {
    var f = smooth(FLASH_START, FLASH_FULL, t);
    if (f > 0) {
      var sx = (120 - cam.cx) * cam.z + GW / 2;
      var sy = (85 - cam.cy) * cam.z + GH / 2;
      var r = 8 + f * 300;
      var grad = g.createRadialGradient(sx, sy, 0, sx, sy, r);
      grad.addColorStop(0, 'rgba(255,250,232,' + (0.95 * f) + ')');
      grad.addColorStop(0.35, 'rgba(255,212,142,' + (0.86 * f) + ')');
      grad.addColorStop(0.7, 'rgba(255,152,82,' + (0.56 * f) + ')');
      grad.addColorStop(1, 'rgba(255,120,70,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, GW, GH);
      g.fillStyle = 'rgba(255,246,224,' + (f * f * 0.96) + ')';
      g.fillRect(0, 0, GW, GH);
    }
  }

  function drawSunset(g, t) {
    var cam = cameraAt(t);
    g.save();
    g.translate(GW / 2, GH / 2);
    g.scale(cam.z, cam.z);
    g.translate(-cam.cx, -cam.cy);
    drawSky(g);
    drawSun(g, t);
    drawClouds(g);
    drawMountains(g);
    drawBirds(g, t);
    drawCouple(g, cam, t);
    g.restore();
    drawFlash(g, cam, t);
  }

  /* =========================================================
     CENA 2 — PARQUE DE DIVERSÕES
     ========================================================= */

  function drawParkScene(g, t) {
    var walk = smooth(PARK_START + 0.8, PARK_WALK_END, t);
    var orbit = smooth(ORBIT_START, PARK_END, t);
    var pan = walk * 26 + orbit * 190;
    var zoom = 1 + walk * 0.04 + 0.16 * smooth(PARK_WALK_END, ORBIT_START, t) +
      10 * Math.pow(orbit, 2.55);
    var cx = 120, cy = 90;

    var sky = g.createLinearGradient(0, 0, 0, GH);
    sky.addColorStop(0, '#050514');
    sky.addColorStop(0.42, '#0c0a24');
    sky.addColorStop(0.72, '#241033');
    sky.addColorStop(0.90, '#4a1830');
    sky.addColorStop(1, '#140a18');
    g.fillStyle = sky;
    g.fillRect(0, 0, GW, GH);

    /* brilho quente do parque no horizonte */
    var halo = g.createRadialGradient(120, 92, 4, 120, 92, 92);
    halo.addColorStop(0, 'rgba(255,150,90,0.24)');
    halo.addColorStop(0.45, 'rgba(236,84,130,0.14)');
    halo.addColorStop(1, 'rgba(80,30,100,0)');
    g.fillStyle = halo;
    g.fillRect(0, 30, GW, GH - 30);

    /* estrelas */
    g.fillStyle = 'rgba(255,232,200,0.5)';
    for (var i = 0; i < 34; i++) {
      var sx = (i * 71 + 13) % 240;
      var sy = 6 + ((i * 37) % 58);
      var tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 1.4 + i));
      g.globalAlpha = tw * 0.55;
      g.fillRect(sx, sy, 0.8, 0.8);
    }
    g.globalAlpha = 1;

    g.save();
    g.translate(cx, cy);
    g.scale(zoom, zoom);
    g.translate(-cx, -cy);
    drawFairWorld(g, t, pan, orbit);
    drawParkCouple(g, t, orbit);
    g.restore();

    if (orbit > 0.12) drawOrbitStreaks(g, orbit, t);

    /* clarão quente que fecha a cena e troca o cenário */
    var flash = smooth(PARK_END - 0.85, PARK_END - 0.08, t);
    if (flash > 0) {
      g.fillStyle = 'rgba(255,226,186,' + (flash * 0.96) + ')';
      g.fillRect(0, 0, GW, GH);
    }
  }

  function drawFairWorld(g, t, pan, orbit) {
    var i;
    var off = -pan;

    /* serras e cidade distante */
    g.fillStyle = '#0b0a20';
    g.beginPath();
    g.moveTo(-220, 96);
    for (i = 0; i <= 20; i++) {
      var mx = -220 + i * 34 + off * 0.18;
      var my = 88 + Math.sin(i * 1.7) * 5 + Math.cos(i * 0.9) * 3;
      g.lineTo(mx, my);
    }
    g.lineTo(500, 140); g.lineTo(-220, 140); g.closePath(); g.fill();

    g.fillStyle = '#12102c';
    for (i = 0; i < 26; i++) {
      var bx = -120 + i * 21 + off * 0.26;
      var bh = 7 + ((i * 13) % 17);
      g.fillRect(bx, 94 - bh, 15, bh + 8);
      for (var wy = 94 - bh + 2; wy < 94; wy += 3) {
        if ((i + wy) % 4 === 0) {
          g.fillStyle = 'rgba(255,196,120,0.34)';
          g.fillRect(bx + 2, wy, 1.4, 1.2);
          g.fillStyle = '#12102c';
        }
      }
    }

    /* roda-gigante */
    drawFerrisWheel(g, 86 + off * 0.34, 66, 29, t);

    /* lona principal */
    drawTent(g, 250 + off * 0.72, 111, 58, 27, t);
    drawTent(g, 430 + off * 0.62, 111, 46, 21, t);

    /* carrossel */
    drawCarousel(g, 171 + off * 0.55, 108, t);

    /* barracas */
    drawStall(g, 24 + off * 0.94, 108, 32, 14, '#ff8fc0', t);
    drawStall(g, 123 + off * 0.88, 109, 27, 12, '#8fe4ff', t);
    drawStall(g, 330 + off * 0.78, 109, 34, 15, '#ffd27a', t);
    drawStall(g, 520 + off * 0.68, 110, 30, 13, '#c5a0ff', t);

    /* chão / calçada */
    g.fillStyle = '#0a0814';
    g.fillRect(-260, 108, 760, 40);
    g.fillStyle = '#120d20';
    g.fillRect(-260, 108, 760, 2);

    /* reflexos das luzes no chão */
    var lights = cache.fair.lights;
    for (i = 0; i < lights.length; i++) {
      var l = lights[i];
      var lx = l.x + off * 0.82;
      if (lx < -20 || lx > 260) continue;
      g.fillStyle = l.c;
      g.globalAlpha = 0.10 + 0.06 * (0.5 + 0.5 * Math.sin(t * 2 + l.p));
      g.fillRect(lx, 108, 0.7, 7 + (i % 5) * 2);
    }
    g.globalAlpha = 1;

    /* fios de luzes */
    for (i = -1; i < 4; i++) {
      var wx = i * 78 - (pan * 0.72) % 78;
      drawStringLights(g, wx, 27, wx + 78, 29, t, i % 2 ? '#ffd27a' : '#ff9ec8');
    }
    for (i = -1; i < 5; i++) {
      var wx2 = i * 62 - (pan * 0.9) % 62;
      drawStringLights(g, wx2, 38, wx2 + 62, 40, t + 0.7, i % 2 ? '#8fe4ff' : '#ffd27a');
    }

    /* multidão distante */
    var crowd = cache.fair.crowd;
    for (i = 0; i < crowd.length; i++) {
      var c = crowd[i];
      var cxx = c.x + off * 1.05;
      if (cxx < -8 || cxx > 248) continue;
      var bob = Math.sin(t * c.s + c.p) * 0.4;
      g.fillStyle = 'rgba(4,4,12,0.9)';
      g.beginPath();
      g.ellipse(cxx, c.y + bob, 1.9, c.h * 0.55, 0, 0, TAU);
      g.fill();
      g.beginPath();
      g.arc(cxx, c.y - c.h * 0.5 + bob, 1.25, 0, TAU);
      g.fill();
      if (c.hat) {
        g.fillRect(cxx - 1.7, c.y - c.h * 0.5 - 1.8 + bob, 3.4, 0.8);
      }
    }

    /* brilho que aumenta no movimento circular */
    if (orbit > 0) {
      g.fillStyle = 'rgba(255,170,140,' + (0.18 * orbit) + ')';
      g.fillRect(-80, -40, 420, 220);
    }
  }

  function drawFerrisWheel(g, x, y, r, t) {
    if (x < -r - 28 || x > GW + r + 28) return;
    var i, a;

    var halo = g.createRadialGradient(x, y, 0, x, y, r * 1.9);
    halo.addColorStop(0, 'rgba(255,170,210,0.16)');
    halo.addColorStop(0.5, 'rgba(255,140,180,0.07)');
    halo.addColorStop(1, 'rgba(255,120,180,0)');
    g.fillStyle = halo;
    g.beginPath(); g.arc(x, y, r * 1.9, 0, TAU); g.fill();

    /* pernas de sustentação */
    g.strokeStyle = 'rgba(120,106,150,0.8)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(x - r * 0.55, 108);
    g.lineTo(x, y);
    g.lineTo(x + r * 0.55, 108);
    g.stroke();
    g.lineWidth = 0.4;
    g.beginPath();
    g.moveTo(x - r * 0.3, 100); g.lineTo(x + r * 0.2, y + r * 0.4);
    g.moveTo(x + r * 0.3, 100); g.lineTo(x - r * 0.2, y + r * 0.4);
    g.stroke();

    /* aro */
    g.strokeStyle = 'rgba(255,206,150,0.72)';
    g.lineWidth = 0.55;
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(255,206,150,0.24)';
    g.beginPath(); g.arc(x, y, r - 2.4, 0, TAU); g.stroke();

    /* raios */
    g.strokeStyle = 'rgba(220,190,210,0.35)';
    g.lineWidth = 0.35;
    for (i = 0; i < 12; i++) {
      a = i / 12 * TAU + t * 0.12;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      g.stroke();
    }

    /* lâmpadas do aro */
    for (i = 0; i < 28; i++) {
      a = i / 28 * TAU + t * 0.12;
      var lx = x + Math.cos(a) * r;
      var ly = y + Math.sin(a) * r;
      var blink = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7));
      g.fillStyle = i % 3 === 0 ? 'rgba(143,228,255,' + blink + ')' : 'rgba(255,214,150,' + blink + ')';
      g.fillRect(lx - 0.7, ly - 0.7, 1.4, 1.4);
    }

    /* cabines */
    for (i = 0; i < 8; i++) {
      a = i / 8 * TAU + t * 0.12;
      var cabx = x + Math.cos(a) * r;
      var caby = y + Math.sin(a) * r;
      g.fillStyle = 'rgba(30,20,40,0.9)';
      g.fillRect(cabx - 2.2, caby + 0.4, 4.4, 3.4);
      g.fillStyle = i % 2 ? '#ff9ec8' : '#ffd27a';
      g.fillRect(cabx - 1.6, caby + 1.2, 3.2, 1.1);
      g.fillStyle = 'rgba(255,230,200,0.65)';
      g.fillRect(cabx - 0.5, caby + 0.2, 1, 0.8);
    }

    /* eixo */
    g.fillStyle = '#ffd9a0';
    g.beginPath(); g.arc(x, y, 1.8, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,180,210,0.8)';
    g.beginPath(); g.arc(x, y, 0.9, 0, TAU); g.fill();
  }

  function drawTent(g, x, base, w, h, t) {
    if (x < -w - 20 || x > GW + w + 20) return;
    var i;
    var top = base - h;

    /* corpo */
    g.fillStyle = '#1c0f28';
    g.beginPath();
    g.moveTo(x - w * 0.44, base);
    g.lineTo(x - w * 0.34, top + 5);
    g.quadraticCurveTo(x, top - 4, x + w * 0.34, top + 5);
    g.lineTo(x + w * 0.44, base);
    g.closePath();
    g.fill();

    /* gomos */
    for (i = 0; i < 7; i++) {
      var u0 = i / 7, u1 = (i + 1) / 7;
      var x0 = x - w * 0.34 + u0 * w * 0.68;
      var x1 = x - w * 0.34 + u1 * w * 0.68;
      g.fillStyle = i % 2 ? 'rgba(255,214,150,0.82)' : 'rgba(196,66,112,0.88)';
      g.beginPath();
      g.moveTo(x, top - 4);
      g.lineTo(x0, top + 5);
      g.lineTo(x0 + (i === 0 ? -w * 0.06 : 0), base);
      g.lineTo(x1 + (i === 6 ? w * 0.06 : 0), base);
      g.lineTo(x1, top + 5);
      g.closePath();
      g.fill();
    }

    /* sombra no topo */
    g.fillStyle = 'rgba(20,8,30,0.45)';
    g.beginPath();
    g.moveTo(x, top - 4);
    g.lineTo(x + w * 0.34, top + 5);
    g.lineTo(x + w * 0.16, top + 10);
    g.lineTo(x, top + 6);
    g.closePath();
    g.fill();

    /* entrada iluminada */
    var eg = g.createRadialGradient(x, base - 4, 0, x, base - 4, w * 0.3);
    eg.addColorStop(0, 'rgba(255,214,150,0.5)');
    eg.addColorStop(1, 'rgba(255,160,90,0)');
    g.fillStyle = eg;
    g.fillRect(x - w * 0.3, base - h * 0.45, w * 0.6, h * 0.45);
    g.fillStyle = '#120816';
    g.beginPath();
    g.moveTo(x - w * 0.14, base);
    g.lineTo(x - w * 0.11, base - h * 0.32);
    g.quadraticCurveTo(x, base - h * 0.42, x + w * 0.11, base - h * 0.32);
    g.lineTo(x + w * 0.14, base);
    g.closePath();
    g.fill();

    /* bandeirinha */
    g.strokeStyle = 'rgba(255,220,180,0.7)';
    g.lineWidth = 0.45;
    g.beginPath(); g.moveTo(x, top - 4); g.lineTo(x, top - 11); g.stroke();
    g.fillStyle = '#ff9ec8';
    g.beginPath();
    g.moveTo(x, top - 11);
    g.lineTo(x + 5 + Math.sin(t * 2) * 0.7, top - 9.2);
    g.lineTo(x, top - 7.4);
    g.closePath(); g.fill();

    /* lâmpadas da borda */
    for (i = 0; i <= 8; i++) {
      var u = i / 8;
      var bx = x - w * 0.34 + u * w * 0.68;
      var by = top + 5 + Math.sin(u * Math.PI) * 1.2;
      var bl = 0.5 + 0.5 * Math.sin(t * 3 + i);
      g.fillStyle = 'rgba(255,236,190,' + (0.55 + bl * 0.4) + ')';
      g.fillRect(bx - 0.5, by - 0.5, 1, 1);
    }
  }

  function drawCarousel(g, x, base, t) {
    if (x < -40 || x > GW + 40) return;
    var i;

    /* plataforma */
    g.fillStyle = '#160d22';
    g.fillRect(x - 15, base - 5, 30, 5);
    g.fillStyle = '#2a1838';
    g.fillRect(x - 16, base - 6, 32, 2);

    /* postes */
    g.strokeStyle = 'rgba(255,206,150,0.6)';
    g.lineWidth = 0.45;
    for (i = -1; i <= 1; i += 2) {
      g.beginPath();
      g.moveTo(x + i * 8, base - 6);
      g.lineTo(x + i * 8, base - 17);
      g.stroke();
    }

    /* cavalinhos */
    for (i = -1; i <= 1; i++) {
      var hx = x + i * 8;
      var hy = base - 9 + Math.sin(t * 2 + i * 1.3) * 1.4;
      g.fillStyle = i % 2 ? '#ffd9b0' : '#ffb0ce';
      g.beginPath();
      g.ellipse(hx, hy, 2.6, 1.5, 0, 0, TAU);
      g.fill();
      g.fillRect(hx - 1.8, hy + 1, 0.7, 2.4);
      g.fillRect(hx + 1.1, hy + 1, 0.7, 2.4);
      g.beginPath();
      g.arc(hx + 2.1, hy - 1.1, 1.1, 0, TAU);
      g.fill();
    }

    /* cobertura listrada */
    g.fillStyle = '#c84270';
    g.beginPath();
    g.moveTo(x - 17, base - 17);
    g.quadraticCurveTo(x, base - 30, x + 17, base - 17);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,222,170,0.9)';
    for (i = -3; i <= 3; i++) {
      g.beginPath();
      g.moveTo(x, base - 28);
      g.lineTo(x + i * 5.4 - 1.4, base - 17);
      g.lineTo(x + i * 5.4 + 1.4, base - 17);
      g.closePath();
      g.fill();
    }
    g.fillStyle = '#ffd27a';
    g.beginPath(); g.arc(x, base - 29, 1.2, 0, TAU); g.fill();

    /* luzes da cobertura */
    for (i = 0; i < 9; i++) {
      var a = Math.PI + i / 8 * Math.PI;
      var lx = x + Math.cos(a) * 17;
      var ly = base - 17 + Math.sin(a) * 11;
      var bl = 0.45 + 0.55 * Math.sin(t * 2.6 + i * 1.4);
      g.fillStyle = i % 2 ? 'rgba(255,158,200,' + bl + ')' : 'rgba(255,220,160,' + bl + ')';
      g.fillRect(lx - 0.6, ly - 0.6, 1.2, 1.2);
    }
  }

  function drawStall(g, x, base, w, h, color, t) {
    if (x < -w - 20 || x > GW + w + 20) return;
    var i;

    /* corpo */
    g.fillStyle = '#160e22';
    g.fillRect(x, base - h, w, h);
    g.fillStyle = 'rgba(255,214,160,0.14)';
    g.fillRect(x + 2, base - h + 3, w - 4, h - 5);

    /* janela iluminada */
    var wg = g.createLinearGradient(0, base - h + 3, 0, base - 2);
    wg.addColorStop(0, 'rgba(255,220,160,0.55)');
    wg.addColorStop(1, 'rgba(255,140,90,0.24)');
    g.fillStyle = wg;
    g.fillRect(x + 3, base - h + 5, w - 6, h - 7);

    /* prateleira */
    g.fillStyle = 'rgba(40,20,40,0.8)';
    g.fillRect(x + 3, base - h * 0.5, w - 6, 0.8);

    /* toldo listrado */
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(x - 2, base - h);
    g.lineTo(x + w + 2, base - h);
    g.lineTo(x + w - 2, base - h - 4);
    g.lineTo(x + 2, base - h - 4);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,244,224,0.82)';
    for (i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(x + 1 + i * (w / 5), base - h - 4);
      g.lineTo(x + 3 + i * (w / 5), base - h - 4);
      g.lineTo(x + 4 + i * (w / 5), base - h);
      g.lineTo(x + 2 + i * (w / 5), base - h);
      g.closePath();
      g.fill();
    }

    /* placa */
    g.fillStyle = 'rgba(12,8,18,0.9)';
    g.fillRect(x + w * 0.2, base - h - 8, w * 0.6, 3.2);
    g.fillStyle = color;
    g.fillRect(x + w * 0.23, base - h - 7.2, w * 0.54, 1.5);

    /* lâmpadas */
    for (i = 0; i < 3; i++) {
      var bl = 0.45 + 0.55 * Math.sin(t * 2.2 + i * 2 + x);
      g.fillStyle = 'rgba(255,238,196,' + bl + ')';
      g.fillRect(x + 3 + i * (w - 7) / 2, base - 2, 1.2, 1.2);
    }
  }

  function drawStringLights(g, x0, y0, x1, y1, t, color) {
    var i;
    var mx = (x0 + x1) / 2;
    var my = Math.max(y0, y1) + 7;
    if (x1 < -10 || x0 > 250) return;

    g.strokeStyle = 'rgba(180,150,160,0.22)';
    g.lineWidth = 0.3;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo(mx, my, x1, y1);
    g.stroke();

    g.fillStyle = color;
    for (i = 1; i < 9; i++) {
      var u = i / 9;
      var bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1;
      var by = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
      var bl = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.6 + i * 1.7 + x0));
      g.globalAlpha = 0.55 + bl * 0.45;
      g.fillRect(bx - 0.6, by, 1.2, 1.4);
    }
    g.globalAlpha = 1;
  }

  function drawPersonSide(g, kind, x, foot, face, phase, pose, t, lean, embrace) {
    var th = kind === 'thayla';
    var moving = pose === 'walk';
    var swing = Math.sin(phase);
    var bob = moving ? Math.abs(Math.cos(phase)) * 0.55 : Math.sin(t * 1.7) * 0.16;
    var y = foot - bob;
    var coat = th ? '#1b2740' : '#766b57';
    var coatD = th ? '#0e1626' : '#564c3c';
    var coatL = th ? '#2a3b5e' : '#8b7e66';
    var pants = th ? '#1d2b45' : '#191720';
    var skin = th ? '#8c5f4c' : '#a07a5c';
    var hair = th ? '#241820' : '#2b1e1d';
    var headY = th ? y - 28.2 : y - 31.0;
    var torsoTop = th ? y - 26.4 : y - 29.4;
    var torsoBottom = th ? y - 13.2 : y - 13.6;
    var tilt = (embrace || 0) * (th ? 1.2 : -1.2) * (th ? 1 : 1);

    /* sombra */
    g.fillStyle = 'rgba(0,0,0,0.34)';
    g.beginPath();
    g.ellipse(x, foot + 0.3, 6.4, 1.5, 0, 0, TAU);
    g.fill();

    /* pernas */
    var legY = th ? y - 13 : y - 13.4;
    var l1 = moving ? swing * 2.1 : 0.7;
    var l2 = moving ? -swing * 2.1 : -0.7;
    g.strokeStyle = pants;
    g.lineWidth = th ? 2.1 : 2.4;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 1.1, legY); g.lineTo(x - 1.1 + l1, y - 1.2); g.stroke();
    g.beginPath(); g.moveTo(x + 1.1, legY); g.lineTo(x + 1.1 + l2, y - 1.2); g.stroke();

    /* botas / sapatos */
    g.fillStyle = th ? '#0c1018' : '#0b0a10';
    if (th) {
      g.fillRect(x - 2.4 + l1, y - 2.5, 2.6, 2.5);
      g.fillRect(x - 0.1 + l2, y - 2.5, 2.6, 2.5);
      g.fillStyle = '#07080e';
      g.fillRect(x - 2.7 + l1, y - 0.7, 3.0, 0.9);
      g.fillRect(x - 0.4 + l2, y - 0.7, 3.0, 0.9);
    } else {
      g.fillRect(x - 2.4 + l1, y - 2.1, 2.6, 2.1);
      g.fillRect(x - 0.2 + l2, y - 2.1, 2.6, 2.1);
    }

    /* torso */
    g.fillStyle = coat;
    g.beginPath();
    g.moveTo(x - 4.0, torsoTop + 1.2);
    g.quadraticCurveTo(x - 4.8, y - 20, x - 4.0, torsoBottom);
    g.lineTo(x + 4.0, torsoBottom);
    g.quadraticCurveTo(x + 4.8, y - 20, x + 4.0, torsoTop + 1.2);
    g.quadraticCurveTo(x, torsoTop - 1.2, x - 4.0, torsoTop + 1.2);
    g.closePath();
    g.fill();

    /* lado iluminado */
    g.fillStyle = coatL;
    g.globalAlpha = 0.55;
    g.beginPath();
    g.moveTo(x + face * 2.0, torsoTop + 0.2);
    g.quadraticCurveTo(x + face * 4.6, y - 21, x + face * 3.9, torsoBottom);
    g.lineTo(x + face * 1.2, torsoBottom);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;

    /* cinto / detalhe */
    g.fillStyle = th ? '#0a0d15' : '#2c2620';
    g.fillRect(x - 4.0, torsoBottom - 3.6, 8.0, 0.9);
    if (th) {
      g.fillStyle = '#b79a55';
      g.fillRect(x - 0.7, torsoBottom - 3.6, 1.4, 0.9);
    }

    /* braço externo */
    var shoulderY = torsoTop + 2.4;
    g.strokeStyle = coatD;
    g.lineWidth = 1.7;
    g.lineCap = 'round';
    var armSwing = moving ? -swing * 1.5 : 0;
    g.beginPath();
    g.moveTo(x - face * 3.4, shoulderY);
    g.quadraticCurveTo(x - face * (5.2 + (embrace || 0) * 1.5), y - 19 + armSwing,
      x - face * (4.5 + (embrace || 0) * 2.0), y - 15 + armSwing);
    g.stroke();

    /* pescoço */
    g.fillStyle = skin;
    g.fillRect(x - 0.8, headY + 2.0, 1.6, 2.4);

    /* cabeça */
    var hx = x + face * 0.2 + tilt;
    g.fillStyle = skin;
    g.beginPath(); g.arc(hx, headY, th ? 3.15 : 3.35, 0, TAU); g.fill();

    /* cabelo */
    if (th) {
      g.fillStyle = hair;
      g.beginPath(); g.arc(hx - face * 0.2, headY - 1.0, 3.5, 0, TAU); g.fill();
      g.beginPath(); g.arc(hx - face * 2.4, headY + 0.5, 2.5, 0, TAU); g.fill();
      g.beginPath(); g.arc(hx - face * 2.9, headY + 3.1, 2.1, 0, TAU); g.fill();
      g.beginPath(); g.arc(hx - face * 2.5, headY + 5.5, 1.8, 0, TAU); g.fill();
      g.beginPath(); g.arc(hx + face * 1.6, headY - 2.2, 1.9, 0, TAU); g.fill();
      g.fillStyle = '#3a2730';
      g.beginPath(); g.arc(hx - face * 1.1, headY - 3.0, 1.5, 0, TAU); g.fill();
    } else {
      g.fillStyle = hair;
      g.beginPath(); g.arc(hx, headY - 0.5, 3.4, Math.PI * 1.02, TAU * 1.02); g.fill();
      g.fillRect(hx - 3.3, headY - 1.2, 6.6, 1.1);
    }

    /* traços do rosto */
    g.fillStyle = 'rgba(30,18,24,0.85)';
    g.fillRect(hx + face * 1.5, headY - 0.4, 0.8, 0.8);
    g.fillStyle = 'rgba(140,60,60,0.55)';
    g.fillRect(hx + face * 1.0, headY + 1.5, 1.2, 0.5);

    /* luz da noite na borda */
    g.strokeStyle = th ? 'rgba(255,168,200,0.65)' : 'rgba(255,206,150,0.65)';
    g.lineWidth = 0.45;
    g.beginPath();
    g.arc(hx, headY, th ? 3.15 : 3.35, -2.4, -0.25);
    g.stroke();
    g.beginPath();
    g.moveTo(x + face * 4.5, torsoTop + 2.0);
    g.quadraticCurveTo(x + face * 5.0, y - 20, x + face * 4.0, torsoBottom);
    g.stroke();
  }

  function drawParkCouple(g, t, orbit) {
    var walking = t < PARK_WALK_END;
    var stop = smooth(PARK_WALK_END, PARK_WALK_END + 1.1, t);
    var embrace = smooth(EMBRACE_START, EMBRACE_START + 2.4, t);
    var breathe = Math.sin(t * 1.4) * 0.16;
    var phase = t * 7.6;

    var thX = 124.2 - stop * 1.4 - embrace * 2.6;
    var raX = 116.0 + stop * 1.4 + embrace * 2.6;
    var thFace = walking ? 1 : -1;
    var raFace = 1;

    /* aura do casal */
    var halo = g.createRadialGradient(120, 94 + breathe, 1, 120, 94 + breathe, 26);
    halo.addColorStop(0, 'rgba(255,178,140,0.20)');
    halo.addColorStop(1, 'rgba(255,140,170,0)');
    g.fillStyle = halo;
    g.beginPath(); g.arc(120, 94 + breathe, 26, 0, TAU); g.fill();

    drawPersonSide(g, 'raul', raX, 112 + breathe, raFace, phase, walking ? 'walk' : 'stand', t, stop, embrace);
    drawPersonSide(g, 'thayla', thX, 112 + breathe, thFace, phase + 0.9, walking ? 'walk' : 'stand', t, stop, embrace);

    /* mãos dadas / abraço */
    g.lineCap = 'round';
    if (embrace < 0.45) {
      var handY = 96.5 + breathe;
      var handX = 120;
      g.strokeStyle = '#a07a5c';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(thX - 3.6, 93.0 + breathe);
      g.quadraticCurveTo(thX - 4.4, handY - 1.5, handX + 0.6, handY);
      g.stroke();
      g.strokeStyle = '#8c5f4c';
      g.beginPath();
      g.moveTo(raX + 3.6, 93.0 + breathe);
      g.quadraticCurveTo(raX + 4.4, handY - 1.5, handX - 0.6, handY);
      g.stroke();
      g.fillStyle = '#b58a68';
      g.beginPath(); g.arc(handX, handY, 1.1, 0, TAU); g.fill();
    }

    if (embrace > 0.05) {
      var a = embrace;
      /* braço de Raul na cintura de Thayla */
      g.strokeStyle = '#6d6250';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(raX + 3.4, 91.0 + breathe);
      g.quadraticCurveTo(raX + 6.6, 94.5 + breathe, thX + 2.4, 96.6 + breathe);
      g.stroke();
      g.fillStyle = '#a07a5c';
      g.beginPath(); g.arc(thX + 2.6, 96.6 + breathe, 1.25, 0, TAU); g.fill();

      /* braço de Thayla no pescoço de Raul */
      g.strokeStyle = '#1a2438';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(thX - 3.4, 91.2 + breathe);
      g.quadraticCurveTo(thX - 6.2 - a * 1.5, 86.0 + breathe, raX + 1.4, 84.4 + breathe);
      g.stroke();
      g.fillStyle = '#b07a5e';
      g.beginPath(); g.arc(raX + 1.6, 84.4 + breathe, 1.15, 0, TAU); g.fill();

      /* aproximação dos rostos */
      g.fillStyle = '#8c5f4c';
      g.beginPath(); g.arc(thX - 1.2 * a, 84.0 + breathe, 1.9, 0, TAU); g.fill();
      g.fillStyle = '#a07a5c';
      g.beginPath(); g.arc(raX + 1.2 * a, 83.6 + breathe, 1.9, 0, TAU); g.fill();
    }
  }

  function drawOrbitStreaks(g, orbit, t) {
    var i;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = 'rgba(255,170,200,' + (0.16 * orbit) + ')';
    g.lineWidth = 0.7;
    for (i = 0; i < 22; i++) {
      var a = i / 22 * TAU + t * 0.05;
      var r0 = 36 + (i % 3) * 12;
      var r1 = 90 + orbit * 150;
      g.beginPath();
      g.moveTo(120 + Math.cos(a) * r0, 90 + Math.sin(a) * r0 * 0.62);
      g.lineTo(120 + Math.cos(a) * r1, 90 + Math.sin(a) * r1 * 0.62);
      g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
    g.restore();
  }

  /* =========================================================
     CENA 3 — FIM DE ANO
     ========================================================= */

  function drawNyeSky(g, t) {
    var sky = g.createLinearGradient(0, 0, 0, GH);
    sky.addColorStop(0, '#040413');
    sky.addColorStop(0.38, '#0b0a26');
    sky.addColorStop(0.66, '#21123c');
    sky.addColorStop(0.84, '#43203e');
    sky.addColorStop(1, '#160d20');
    g.fillStyle = sky;
    g.fillRect(0, 0, GW, GH);

    var halo = g.createRadialGradient(120, 108, 4, 120, 108, 94);
    halo.addColorStop(0, 'rgba(255,150,110,0.22)');
    halo.addColorStop(0.5, 'rgba(210,80,130,0.11)');
    halo.addColorStop(1, 'rgba(80,30,100,0)');
    g.fillStyle = halo;
    g.fillRect(0, 20, GW, GH - 20);

    var stars = cache.nye.stars;
    g.fillStyle = 'rgba(255,236,210,0.7)';
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.3 + s.p));
      g.globalAlpha = 0.22 + tw * 0.48;
      g.fillRect(s.x, s.y, s.s, s.s);
    }
    g.globalAlpha = 1;
  }

  function drawNyeSkyline(g, t, drop) {
    var i;
    drop = drop || 0;

    /* prédios distantes */
    g.fillStyle = '#0b0918';
    for (i = 0; i < 24; i++) {
      var bw = 12 + ((i * 7) % 14);
      var bh = 16 + ((i * 17) % 34);
      var bx = i * 12 - 16;
      var by = 108 - bh + drop;
      g.fillRect(bx, by, bw, bh + 8);
      for (var wy = by + 3; wy < 106 + drop; wy += 4) {
        for (var wx = bx + 2; wx < bx + bw - 2; wx += 3.2) {
          if ((i * 5 + Math.floor(wx) + Math.floor(wy)) % 7 === 0) {
            g.fillStyle = (i + wy) % 3 ? 'rgba(255,206,140,0.6)' : 'rgba(143,228,255,0.5)';
            g.fillRect(wx, wy, 1.2, 1.2);
            g.fillStyle = '#0b0918';
          }
        }
      }
    }

    /* praça */
    g.fillStyle = '#0a0714';
    g.fillRect(-40, 108 + drop, 330, 40);
    g.fillStyle = '#171021';
    g.fillRect(-40, 108 + drop, 330, 1.4);

    /* postes */
    for (i = 0; i < 5; i++) {
      var px = 24 + i * 48;
      g.strokeStyle = 'rgba(150,130,150,0.55)';
      g.lineWidth = 0.5;
      g.beginPath();
      g.moveTo(px, 108 + drop);
      g.lineTo(px, 78 + drop);
      g.stroke();
      g.fillStyle = 'rgba(255,222,160,0.9)';
      g.beginPath(); g.arc(px, 77 + drop, 1.2, 0, TAU); g.fill();
      var pg = g.createRadialGradient(px, 77 + drop, 0, px, 77 + drop, 12);
      pg.addColorStop(0, 'rgba(255,220,160,0.24)');
      pg.addColorStop(1, 'rgba(255,180,100,0)');
      g.fillStyle = pg;
      g.beginPath(); g.arc(px, 77 + drop, 12, 0, TAU); g.fill();
    }

    /* fios entre postes */
    g.strokeStyle = 'rgba(200,160,160,0.2)';
    g.lineWidth = 0.3;
    g.beginPath();
    for (i = 0; i < 4; i++) {
      var ax = 24 + i * 48;
      g.moveTo(ax, 77 + drop);
      g.quadraticCurveTo(ax + 24, 83 + drop, ax + 48, 77 + drop);
    }
    g.stroke();
  }

  function clockSeconds(t) {
    if (t >= MIDNIGHT) return 0;
    var sec = 60 - Math.ceil(MIDNIGHT - t);
    return clamp(sec, 0, 59);
  }

  function drawClockTower(g, x, base, scale, t) {
    var w = 24 * scale;
    var h = 58 * scale;
    var top = base - h;
    var i;

    /* corpo */
    g.fillStyle = '#0e0a1a';
    g.fillRect(x - w / 2, top, w, h);
    g.fillStyle = '#171027';
    g.fillRect(x - w / 2 + 2, top + 4, w - 4, h - 4);

    /* janelas */
    g.fillStyle = 'rgba(255,196,130,0.55)';
    for (i = 0; i < 3; i++) {
      g.fillRect(x - 5 * scale, top + (36 + i * 6) * scale, 3 * scale, 2 * scale);
      g.fillRect(x + 2 * scale, top + (36 + i * 6) * scale, 3 * scale, 2 * scale);
    }

    /* telhado */
    g.fillStyle = '#1a0f2a';
    g.beginPath();
    g.moveTo(x - w / 2 - 2, top + 1);
    g.lineTo(x, top - 10 * scale);
    g.lineTo(x + w / 2 + 2, top + 1);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(255,180,150,0.45)';
    g.lineWidth = 0.5;
    g.stroke();

    /* mastro */
    g.strokeStyle = 'rgba(220,190,170,0.65)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(x, top - 10 * scale);
    g.lineTo(x, top - 16 * scale);
    g.stroke();

    /* relógio */
    var cy = top + 18 * scale;
    var r = 9 * scale;
    var glow = g.createRadialGradient(x, cy, 0, x, cy, r * 2.2);
    glow.addColorStop(0, 'rgba(255,226,170,0.32)');
    glow.addColorStop(1, 'rgba(255,180,110,0)');
    g.fillStyle = glow;
    g.beginPath(); g.arc(x, cy, r * 2.2, 0, TAU); g.fill();

    g.fillStyle = '#f4e2b8';
    g.beginPath(); g.arc(x, cy, r, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(120,80,60,0.7)';
    g.lineWidth = 0.7;
    g.beginPath(); g.arc(x, cy, r, 0, TAU); g.stroke();

    /* marcações */
    for (i = 0; i < 12; i++) {
      var ma = i / 12 * TAU;
      g.fillStyle = 'rgba(90,60,50,0.7)';
      g.fillRect(x + Math.cos(ma) * (r - 1.3) - 0.25, cy + Math.sin(ma) * (r - 1.3) - 0.25, 0.5, 0.5);
    }

    var sec = clockSeconds(t);
    var sa = sec / 60 * TAU - Math.PI / 2;
    var ma2 = (59 + sec / 60) / 60 * TAU - Math.PI / 2;
    var ha = (11 + 59 / 60) / 12 * TAU - Math.PI / 2;

    g.strokeStyle = '#2a1c24';
    g.lineWidth = 1.0;
    g.beginPath(); g.moveTo(x, cy); g.lineTo(x + Math.cos(ha) * r * 0.48, cy + Math.sin(ha) * r * 0.48); g.stroke();
    g.lineWidth = 0.8;
    g.beginPath(); g.moveTo(x, cy); g.lineTo(x + Math.cos(ma2) * r * 0.68, cy + Math.sin(ma2) * r * 0.68); g.stroke();
    g.strokeStyle = '#b03040';
    g.lineWidth = 0.55;
    g.beginPath(); g.moveTo(x, cy); g.lineTo(x + Math.cos(sa) * r * 0.78, cy + Math.sin(sa) * r * 0.78); g.stroke();

    g.fillStyle = '#2a1c24';
    g.beginPath(); g.arc(x, cy, 0.9, 0, TAU); g.fill();

    /* luzinhas no corpo */
    for (i = 0; i < 6; i++) {
      var bl = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.7));
      g.fillStyle = 'rgba(255,206,150,' + bl + ')';
      g.fillRect(x - w / 2 + 1.5, top + 8 * scale + i * 7 * scale, 0.9, 0.9);
      g.fillRect(x + w / 2 - 2.4, top + 8 * scale + i * 7 * scale, 0.9, 0.9);
    }
  }

  function drawNyeCrowd(g, t, drop, cheer) {
    var crowd = cache.nye.crowd;
    drop = drop || 0;
    cheer = cheer || 0;
    for (var i = 0; i < crowd.length; i++) {
      var c = crowd[i];
      var bob = Math.sin(t * c.s + c.p) * 0.5 + cheer * (0.5 + 0.5 * Math.sin(t * 7 + c.p)) * 1.6;
      var x = c.x;
      var y = c.y + drop - bob;
      var h = c.h;
      g.fillStyle = 'rgba(4,4,12,0.92)';
      g.beginPath();
      g.ellipse(x, y - h * 0.34, h * 0.24, h * 0.46, 0, 0, TAU);
      g.fill();
      g.beginPath();
      g.arc(x, y - h * 0.88, h * 0.17, 0, TAU);
      g.fill();
      if (c.hat) {
        g.fillRect(x - h * 0.24, y - h * 1.02, h * 0.48, h * 0.11);
      }
      if (c.arms || cheer > 0.2) {
        var raise = c.arms ? 0.55 + cheer * 0.4 : cheer * 0.9;
        g.strokeStyle = 'rgba(6,5,14,0.92)';
        g.lineWidth = Math.max(1, h * 0.15);
        g.beginPath();
        g.moveTo(x - h * 0.16, y - h * 0.58);
        g.lineTo(x - h * (0.3 + raise * 0.18), y - h * (0.95 + raise * 0.3));
        g.moveTo(x + h * 0.16, y - h * 0.58);
        g.lineTo(x + h * (0.3 + raise * 0.18), y - h * (0.95 + raise * 0.3));
        g.stroke();
      }
    }
  }

  function drawFirework(g, x, y, age, color, size) {
    if (age < 0 || age > 1.8) return;
    var a = 1 - smooth(0.2, 1.8, age);
    var i;
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < 18; i++) {
      var ang = i / 18 * TAU + (i % 3) * 0.2;
      var r = size * (0.25 + age * (0.55 + (i % 4) * 0.12));
      var px = x + Math.cos(ang) * r;
      var py = y + Math.sin(ang) * r + age * age * 6;
      g.fillStyle = color;
      g.globalAlpha = a * (0.5 + 0.5 * (i % 2));
      g.fillRect(px - 0.6, py - 0.6, 1.2, 1.2);
    }
    g.fillStyle = 'rgba(255,244,220,' + (a * 0.9) + ')';
    g.globalAlpha = a;
    g.fillRect(x - 0.5, y - 0.5, 1, 1);
    g.globalAlpha = 1;
    g.restore();
  }

  function drawNyeBursts(g, t) {
    var bursts = [
      [68.2, 182, 34, '#ff8fc0', 15],
      [74.6, 58, 30, '#8fe4ff', 13],
      [80.1, 198, 42, '#ffd27a', 14],
      [86.0, 44, 38, '#ff9ec8', 12],
      [88.0, 72, 32, '#ffd27a', 20],
      [88.0, 190, 27, '#ff8fc0', 19],
      [89.1, 130, 22, '#8fe4ff', 15],
      [92.8, 206, 38, '#ffd27a', 16],
      [96.2, 40, 34, '#ff9ec8', 15],
      [99.0, 188, 30, '#8fe4ff', 14]
    ];
    for (var i = 0; i < bursts.length; i++) {
      var b = bursts[i];
      drawFirework(g, b[1], b[2], t - b[0], b[3], b[4]);
    }
  }

  function drawHeartFireworks(g, t) {
    var p = smooth(HEART_START, HEART_FULL, t);
    var cx = 120, cy = 49, scale = 30;
    var i, n = 132;
    var fade = 1 - smooth(HEART_END + 1, FADE_BLACK, t) * 0.55;

    /* brilho de fundo */
    var halo = g.createRadialGradient(cx, cy, 0, cx, cy, 55);
    halo.addColorStop(0, 'rgba(255,140,180,' + (0.18 * p * fade) + ')');
    halo.addColorStop(0.55, 'rgba(255,110,150,' + (0.07 * p * fade) + ')');
    halo.addColorStop(1, 'rgba(255,90,140,0)');
    g.fillStyle = halo;
    g.fillRect(0, 0, GW, GH);

    g.save();
    g.globalCompositeOperation = 'lighter';

    for (i = 0; i < n; i++) {
      var u = i / n * TAU;
      var hx = 16 * Math.pow(Math.sin(u), 3);
      var hy = 13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u);
      var px = cx + hx * scale / 17;
      var py = cy - hy * scale / 17;
      var ap = clamp(p * 1.45 - (i / n) * 0.42, 0, 1);
      if (ap <= 0) continue;
      var tw = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 4 + i * 2.1));
      var col = i % 5 === 0 ? 'rgba(255,244,220,' : (i % 3 === 0 ? 'rgba(255,214,140,' : 'rgba(255,150,196,');
      g.fillStyle = col + (ap * tw * fade) + ')';
      var s = 0.7 + (i % 3) * 0.4;
      g.fillRect(px - s / 2, py - s / 2, s, s);

      /* rastro */
      if (t > HEART_FULL + 1.5 && i % 2 === 0) {
        var age = t - HEART_FULL;
        g.globalAlpha = clamp(0.32 - age * 0.03, 0, 0.32) * fade;
        g.fillRect(px - 0.4, py + (age * 2.4) % 13, 0.8, 2.2);
        g.globalAlpha = 1;
      }
    }

    /* segundo coração, menor e mais quente */
    var p2 = smooth(HEART_FULL + 0.3, HEART_FULL + 1.1, t);
    if (p2 > 0) {
      for (i = 0; i < 60; i++) {
        var u2 = i / 60 * TAU;
        var hx2 = 16 * Math.pow(Math.sin(u2), 3);
        var hy2 = 13 * Math.cos(u2) - 5 * Math.cos(2 * u2) - 2 * Math.cos(3 * u2) - Math.cos(4 * u2);
        var px2 = cx + hx2 * scale * 0.58 / 17;
        var py2 = cy - hy2 * scale * 0.58 / 17;
        var ap2 = p2 * (0.5 + 0.5 * Math.sin(t * 3 + i));
        g.fillStyle = 'rgba(255,226,170,' + (ap2 * 0.75 * fade) + ')';
        g.fillRect(px2 - 0.5, py2 - 0.5, 1, 1);
      }
    }

    g.globalAlpha = 1;
    g.restore();
  }

  function drawWideNye(g, t, opts) {
    opts = opts || {};
    var reveal = smooth(PARK_END, NYE_REVEAL_END, t);
    var z = lerp(2.7, 1.0, smooth(PARK_END, NYE_REVEAL_END - 0.4, t));
    z *= 1 + 0.05 * smooth(64, 80, t);
    if (opts.zoom) z *= opts.zoom;
    var fx = opts.fx || 120;
    var fy = opts.fy || 82;
    var drop = opts.drop || 0;

    g.save();
    g.translate(fx, fy);
    g.scale(z, z);
    g.translate(-fx, -fy);

    drawNyeSky(g, t);
    drawNyeSkyline(g, t, drop);
    drawClockTower(g, 120, 108 + drop, 1, t);
    drawNyeBursts(g, t);

    /* casal no meio da multidão */
    var cheer = smooth(MIDNIGHT, MIDNIGHT + 1.2, t);
    drawNyeCrowd(g, t, drop, cheer);
    var bob = Math.sin(t * 1.8) * 0.4;
    g.fillStyle = '#05050c';
    g.beginPath(); g.ellipse(116, 115 + drop - bob, 2.0, 6.2, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(124, 115 + drop - bob, 2.0, 6.2, 0, 0, TAU); g.fill();
    g.beginPath(); g.arc(116, 106.4 + drop - bob, 2.2, 0, TAU); g.fill();
    g.beginPath(); g.arc(124, 106.0 + drop - bob, 2.2, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,186,150,0.35)';
    g.fillRect(119.2, 112 + drop - bob, 1.6, 0.7);

    g.restore();

    /* revelação: clarão que se abre */
    if (reveal < 1) {
      var a = (1 - reveal) * (1 - reveal);
      g.fillStyle = 'rgba(255,236,210,' + (a * 0.96) + ')';
      g.fillRect(0, 0, GW, GH);
    }
  }

  function drawThaylaPortrait(g, t, zoom) {
    zoom = zoom || 1;

    /* fundo desfocado */
    var bg = g.createLinearGradient(0, 0, 0, GH);
    bg.addColorStop(0, '#160b20');
    bg.addColorStop(0.55, '#3a142c');
    bg.addColorStop(1, '#0d0714');
    g.fillStyle = bg;
    g.fillRect(0, 0, GW, GH);
    drawBokeh(g, t, ['#ff9ec8', '#ffd27a', '#8fe4ff']);

    g.save();
    g.translate(120, 76);
    g.scale(zoom, zoom);
    g.translate(-120, -76);

    /* ombro / casaco */
    g.fillStyle = '#18243a';
    g.beginPath();
    g.moveTo(88, 135);
    g.quadraticCurveTo(94, 103, 111, 94);
    g.lineTo(130, 94);
    g.quadraticCurveTo(147, 104, 152, 135);
    g.closePath();
    g.fill();
    g.fillStyle = '#223252';
    g.beginPath();
    g.moveTo(121, 96);
    g.quadraticCurveTo(139, 106, 143, 135);
    g.lineTo(129, 135);
    g.closePath();
    g.fill();

    /* pescoço */
    g.fillStyle = '#7d5142';
    g.beginPath();
    g.moveTo(112, 82);
    g.lineTo(130, 82);
    g.lineTo(132, 98);
    g.quadraticCurveTo(121, 103, 110, 97);
    g.closePath();
    g.fill();

    /* cabelo atrás */
    g.fillStyle = '#1d121a';
    g.beginPath(); g.arc(121, 63, 29, 0, TAU); g.fill();
    g.beginPath(); g.arc(98, 72, 17, 0, TAU); g.fill();
    g.beginPath(); g.arc(145, 73, 16, 0, TAU); g.fill();
    g.beginPath(); g.arc(96, 92, 13, 0, TAU); g.fill();
    g.beginPath(); g.arc(148, 92, 12, 0, TAU); g.fill();

    /* rosto */
    var face = g.createRadialGradient(119, 66, 4, 119, 72, 30);
    face.addColorStop(0, '#e0ad8a');
    face.addColorStop(0.55, '#c98f71');
    face.addColorStop(1, '#8e5a49');
    g.fillStyle = face;
    g.beginPath();
    g.moveTo(122, 44);
    g.quadraticCurveTo(145, 48, 144, 70);
    g.quadraticCurveTo(143, 87, 130, 95);
    g.quadraticCurveTo(121, 100, 111, 94);
    g.quadraticCurveTo(97, 84, 99, 66);
    g.quadraticCurveTo(101, 46, 122, 44);
    g.closePath();
    g.fill();

    /* sombra do cabelo na testa */
    g.fillStyle = 'rgba(40,22,30,0.42)';
    g.beginPath();
    g.moveTo(99, 60);
    g.quadraticCurveTo(110, 42, 133, 48);
    g.quadraticCurveTo(120, 51, 112, 62);
    g.closePath();
    g.fill();

    /* cachos */
    var curls = [
      [101, 50, 8], [112, 41, 9], [126, 41, 9], [138, 48, 8],
      [97, 62, 7], [146, 61, 7], [94, 77, 6], [148, 76, 6],
      [97, 91, 5], [145, 89, 5]
    ];
    for (var i = 0; i < curls.length; i++) {
      g.fillStyle = i % 3 === 0 ? '#2c1b24' : '#24161e';
      g.beginPath(); g.arc(curls[i][0], curls[i][1], curls[i][2], 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,150,180,0.10)';
      g.beginPath(); g.arc(curls[i][0] - 1.5, curls[i][1] - 1.5, curls[i][2] * 0.55, 0, TAU); g.fill();
    }

    /* sobrancelha */
    g.strokeStyle = '#3b2228';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(110, 63);
    g.quadraticCurveTo(116, 60.5, 121, 62.5);
    g.stroke();

    /* olho */
    g.fillStyle = '#f4e4d4';
    g.beginPath(); g.ellipse(116, 68, 4.2, 2.2, -0.12, 0, TAU); g.fill();
    g.fillStyle = '#3a2020';
    g.beginPath(); g.arc(117, 68, 2.0, 0, TAU); g.fill();
    g.fillStyle = '#120b0e';
    g.beginPath(); g.arc(117, 68, 1.0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath(); g.arc(118.1, 67.2, 0.55, 0, TAU); g.fill();
    g.strokeStyle = '#2a181d';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(111, 66.4);
    g.quadraticCurveTo(116, 63.8, 121, 66.2);
    g.stroke();

    /* nariz */
    g.strokeStyle = 'rgba(120,70,60,0.75)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(124, 68);
    g.quadraticCurveTo(127, 76, 124, 78.5);
    g.stroke();

    /* boca */
    g.fillStyle = 'rgba(150,70,80,0.85)';
    g.beginPath(); g.ellipse(119, 85, 4.4, 1.8, 0.05, 0, TAU); g.fill();
    g.fillStyle = 'rgba(210,120,125,0.75)';
    g.beginPath(); g.ellipse(119, 84.2, 3.4, 0.8, 0.05, 0, TAU); g.fill();

    /* brilho quente na borda */
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = 'rgba(255,196,140,0.45)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(143, 60);
    g.quadraticCurveTo(146, 76, 136, 91);
    g.stroke();
    g.beginPath();
    g.moveTo(121, 44);
    g.quadraticCurveTo(136, 45, 142, 54);
    g.stroke();
    g.restore();

    g.restore();
  }

  function drawBokeh(g, t, colors) {
    for (var i = 0; i < 22; i++) {
      var x = (i * 47 + 11) % 240;
      var y = (i * 31 + 9) % 135;
      var r = 2.5 + (i % 4) * 1.4;
      var c = colors[i % colors.length];
      g.globalAlpha = 0.08 + 0.05 * (0.5 + 0.5 * Math.sin(t * 1.2 + i));
      g.fillStyle = c;
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  }

  function drawRaulPortrait(g, t, zoom) {
    zoom = zoom || 1;

    var bg = g.createLinearGradient(0, 0, 0, GH);
    bg.addColorStop(0, '#0b0c1c');
    bg.addColorStop(0.55, '#281328');
    bg.addColorStop(1, '#0a0710');
    g.fillStyle = bg;
    g.fillRect(0, 0, GW, GH);
    drawBokeh(g, t, ['#ffd27a', '#8fe4ff', '#ff9ec8']);

    g.save();
    g.translate(120, 76);
    g.scale(zoom, zoom);
    g.translate(-120, -76);

    /* casaco */
    g.fillStyle = '#6e6450';
    g.beginPath();
    g.moveTo(86, 135);
    g.quadraticCurveTo(94, 104, 110, 96);
    g.lineTo(131, 96);
    g.quadraticCurveTo(148, 104, 154, 135);
    g.closePath();
    g.fill();
    g.fillStyle = '#574e3e';
    g.beginPath();
    g.moveTo(96, 135);
    g.quadraticCurveTo(101, 108, 112, 100);
    g.lineTo(108, 135);
    g.closePath();
    g.fill();

    /* gola */
    g.fillStyle = '#8b7e66';
    g.beginPath();
    g.moveTo(105, 96);
    g.lineTo(113, 110);
    g.lineTo(120, 99);
    g.lineTo(127, 110);
    g.lineTo(135, 96);
    g.closePath();
    g.fill();

    /* pescoço */
    g.fillStyle = '#946b50';
    g.fillRect(114, 83, 14, 16);

    /* cabeça */
    var face = g.createRadialGradient(120, 60, 4, 120, 68, 30);
    face.addColorStop(0, '#c99a75');
    face.addColorStop(0.6, '#a87a5b');
    face.addColorStop(1, '#734c3c');
    g.fillStyle = face;
    g.beginPath();
    g.moveTo(121, 36);
    g.quadraticCurveTo(144, 40, 143, 64);
    g.quadraticCurveTo(142, 80, 133, 88);
    g.quadraticCurveTo(122, 94, 110, 87);
    g.quadraticCurveTo(97, 76, 99, 58);
    g.quadraticCurveTo(101, 40, 121, 36);
    g.closePath();
    g.fill();

    /* orelha */
    g.fillStyle = '#96694e';
    g.beginPath(); g.ellipse(99, 65, 3.2, 4.6, -0.15, 0, TAU); g.fill();

    /* cabelo curto */
    g.fillStyle = '#241918';
    g.beginPath();
    g.moveTo(100, 55);
    g.quadraticCurveTo(102, 33, 124, 33);
    g.quadraticCurveTo(144, 35, 143, 55);
    g.quadraticCurveTo(137, 45, 121, 45);
    g.quadraticCurveTo(108, 45, 100, 55);
    g.closePath();
    g.fill();
    g.fillStyle = '#382622';
    g.beginPath();
    g.moveTo(104, 46);
    g.quadraticCurveTo(115, 38, 129, 42);
    g.quadraticCurveTo(119, 41, 109, 48);
    g.closePath();
    g.fill();

    /* sobrancelha */
    g.strokeStyle = '#3a2620';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(109, 60);
    g.quadraticCurveTo(115, 57, 121, 59);
    g.stroke();

    /* olho */
    g.fillStyle = '#f0dfcb';
    g.beginPath(); g.ellipse(115, 65, 4.0, 2.1, 0.1, 0, TAU); g.fill();
    g.fillStyle = '#3a2520';
    g.beginPath(); g.arc(116, 65, 1.9, 0, TAU); g.fill();
    g.fillStyle = '#100b0c';
    g.beginPath(); g.arc(116, 65, 0.95, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.beginPath(); g.arc(117.1, 64.2, 0.5, 0, TAU); g.fill();
    g.strokeStyle = '#2a1b18';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(110, 63.4);
    g.quadraticCurveTo(115, 61.2, 120, 63.2);
    g.stroke();

    /* nariz */
    g.strokeStyle = 'rgba(110,66,50,0.8)';
    g.lineWidth = 1.0;
    g.beginPath();
    g.moveTo(122, 65);
    g.quadraticCurveTo(126, 75, 122, 78);
    g.stroke();

    /* boca */
    g.strokeStyle = 'rgba(120,60,60,0.8)';
    g.lineWidth = 1.0;
    g.beginPath();
    g.moveTo(114, 84);
    g.quadraticCurveTo(120, 86.5, 126, 84);
    g.stroke();

    /* barba por fazer */
    g.fillStyle = 'rgba(45,30,28,0.22)';
    g.beginPath();
    g.ellipse(121, 86, 8, 5, 0, 0, TAU);
    g.fill();

    /* luz da cidade */
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = 'rgba(255,196,140,0.5)';
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(142, 52);
    g.quadraticCurveTo(146, 70, 136, 86);
    g.stroke();
    g.restore();

    g.restore();
  }

  function drawWatchCloseup(g, t) {
    var bg = g.createLinearGradient(0, 0, 0, GH);
    bg.addColorStop(0, '#090a18');
    bg.addColorStop(0.55, '#241226');
    bg.addColorStop(1, '#0a0710');
    g.fillStyle = bg;
    g.fillRect(0, 0, GW, GH);
    drawBokeh(g, t, ['#ffd27a', '#8fe4ff', '#ff9ec8']);

    /* manga do casaco */
    g.fillStyle = '#6e6450';
    g.beginPath();
    g.moveTo(-10, 135);
    g.lineTo(44, 102);
    g.lineTo(96, 112);
    g.lineTo(112, 135);
    g.closePath();
    g.fill();
    g.fillStyle = '#574e3e';
    g.beginPath();
    g.moveTo(-10, 135);
    g.lineTo(44, 102);
    g.lineTo(64, 108);
    g.lineTo(16, 135);
    g.closePath();
    g.fill();

    /* mão */
    g.fillStyle = '#a87a5b';
    g.beginPath();
    g.moveTo(83, 96);
    g.quadraticCurveTo(109, 88, 127, 102);
    g.quadraticCurveTo(139, 113, 125, 124);
    g.quadraticCurveTo(107, 132, 92, 121);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(90,55,42,0.7)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(112, 99);
    g.quadraticCurveTo(118, 110, 114, 122);
    g.moveTo(121, 103);
    g.quadraticCurveTo(126, 112, 121, 123);
    g.stroke();

    /* pulseira */
    g.fillStyle = '#3a2a20';
    g.beginPath();
    g.rect(73, 91, 14, 24);
    g.fill();

    /* relógio */
    var cx = 90, cy = 103, r = 17;
    var glow = g.createRadialGradient(cx, cy, 0, cx, cy, r * 2.1);
    glow.addColorStop(0, 'rgba(255,214,150,0.32)');
    glow.addColorStop(1, 'rgba(255,180,110,0)');
    g.fillStyle = glow;
    g.beginPath(); g.arc(cx, cy, r * 2.1, 0, TAU); g.fill();

    g.fillStyle = '#1a1418';
    g.beginPath(); g.arc(cx, cy, r + 2.2, 0, TAU); g.fill();
    g.fillStyle = '#e8dcc0';
    g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();

    /* mostrador digital */
    g.fillStyle = '#0a1a16';
    g.beginPath(); g.arc(cx, cy, r - 3, 0, TAU); g.fill();
    var sec = clockSeconds(t);
    g.fillStyle = '#9fe8c8';
    g.font = 'bold 6px monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('23:59', cx, cy - 2.5);
    g.fillStyle = '#ffcf7a';
    g.font = 'bold 7px monospace';
    g.fillText((sec < 10 ? '0' : '') + sec, cx, cy + 5);
    g.textAlign = 'start';
    g.textBaseline = 'alphabetic';

    /* reflexo no vidro */
    g.strokeStyle = 'rgba(255,255,255,0.4)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(cx, cy, r - 1.5, -2.5, -1.2);
    g.stroke();

    /* botões */
    g.fillStyle = '#2a2020';
    g.fillRect(cx + 10, cy - 21, 4, 3);
    g.fillRect(cx + 13, cy - 17, 3, 4);
  }

  function drawKiss(g, t) {
    var kiss = smooth(87.0, 88.0, t);
    var push = 1 + 0.05 * smooth(88, 92, t);

    /* céu */
    var sky = g.createLinearGradient(0, 0, 0, GH);
    sky.addColorStop(0, '#050516');
    sky.addColorStop(0.5, '#1b0d2c');
    sky.addColorStop(0.8, '#4a1a34');
    sky.addColorStop(1, '#160d20');
    g.fillStyle = sky;
    g.fillRect(0, 0, GW, GH);
    drawNyeBursts(g, t);
    drawBokeh(g, t, ['#ffd27a', '#ff9ec8', '#8fe4ff']);

    g.save();
    g.translate(120, 78);
    g.scale(push, push);
    g.translate(-120, -78);

    var gap = lerp(23, 16, kiss);
    var cx = 120;

    /* ombros */
    g.fillStyle = 'rgba(8,7,16,0.98)';
    g.beginPath();
    g.moveTo(cx - 64, 135);
    g.quadraticCurveTo(cx - 52, 100, cx - 26, 92);
    g.lineTo(cx - 10, 135);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(cx + 64, 135);
    g.quadraticCurveTo(cx + 52, 100, cx + 26, 92);
    g.lineTo(cx + 10, 135);
    g.closePath();
    g.fill();

    /* cabeças em perfil */
    /* Thayla (esquerda, olhando para a direita) */
    g.fillStyle = '#120c14';
    g.beginPath();
    g.moveTo(cx - gap, 82);
    g.quadraticCurveTo(cx - gap - 12, 82, cx - gap - 13, 66);
    g.quadraticCurveTo(cx - gap - 14, 48, cx - gap + 1, 44);
    g.quadraticCurveTo(cx - gap + 13, 42, cx - gap + 17, 56);
    g.quadraticCurveTo(cx - gap + 19, 64, cx - gap + 12, 68);
    g.lineTo(cx - gap + 15, 72);
    g.lineTo(cx - gap + 11, 73);
    g.quadraticCurveTo(cx - gap + 10, 80, cx - gap + 5, 83);
    g.closePath();
    g.fill();

    /* cabelo de Thayla */
    g.fillStyle = '#1d121a';
    g.beginPath(); g.arc(cx - gap - 9, 54, 17, 0, TAU); g.fill();
    g.beginPath(); g.arc(cx - gap - 20, 66, 12, 0, TAU); g.fill();
    g.beginPath(); g.arc(cx - gap - 20, 82, 10, 0, TAU); g.fill();
    g.beginPath(); g.arc(cx - gap - 12, 42, 10, 0, TAU); g.fill();

    /* Raul (direita, olhando para a esquerda) */
    g.fillStyle = '#100b10';
    g.beginPath();
    g.moveTo(cx + gap, 82);
    g.quadraticCurveTo(cx + gap + 12, 82, cx + gap + 13, 66);
    g.quadraticCurveTo(cx + gap + 14, 47, cx + gap - 1, 43);
    g.quadraticCurveTo(cx + gap - 13, 41, cx + gap - 17, 55);
    g.quadraticCurveTo(cx + gap - 19, 63, cx + gap - 12, 68);
    g.lineTo(cx + gap - 15, 72);
    g.lineTo(cx + gap - 11, 73);
    g.quadraticCurveTo(cx + gap - 10, 80, cx + gap - 5, 83);
    g.closePath();
    g.fill();
    g.fillStyle = '#1a1212';
    g.beginPath(); g.arc(cx + gap - 5, 44, 12, 0, TAU); g.fill();
    g.beginPath(); g.arc(cx + gap + 5, 48, 10, 0, TAU); g.fill();

    /* lábios se encontrando */
    g.fillStyle = 'rgba(196,104,110,0.95)';
    g.beginPath(); g.ellipse(cx - 1.5, 75, 2.0, 1.0, 0.1, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(cx + 1.5, 75, 2.0, 1.0, -0.1, 0, TAU); g.fill();

    /* mãos / braços */
    g.strokeStyle = '#121016';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(cx + gap + 8, 92);
    g.quadraticCurveTo(cx + gap - 2, 84, cx - 2, 82);
    g.stroke();
    g.beginPath();
    g.moveTo(cx - gap - 8, 94);
    g.quadraticCurveTo(cx - gap + 2, 88, cx + gap - 6, 86);
    g.stroke();

    /* rim light dos fogos */
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = 'rgba(255,206,150,0.72)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(cx - gap - 10, 44);
    g.quadraticCurveTo(cx - gap - 1, 42, cx - gap + 9, 50);
    g.stroke();
    g.beginPath();
    g.moveTo(cx + gap + 10, 43);
    g.quadraticCurveTo(cx + gap + 1, 41, cx + gap - 9, 49);
    g.stroke();
    g.strokeStyle = 'rgba(255,150,190,0.55)';
    g.beginPath();
    g.moveTo(cx - gap - 18, 64);
    g.quadraticCurveTo(cx - gap - 23, 78, cx - gap - 14, 90);
    g.stroke();
    g.restore();

    g.restore();
  }

  function drawRocket(g, t) {
    var p = smooth(ROCKET_LAUNCH, HEART_START, t);
    var drop = p * 62;
    var rx = 121 + Math.sin(p * 2.4) * 2.2;
    var ry = lerp(112, 38, Math.pow(p, 0.72));

    drawNyeSky(g, t);
    drawNyeBursts(g, t);

    /* cidade descendo conforme a câmera inclina */
    g.save();
    g.globalAlpha = 1 - p * 0.35;
    drawNyeSkyline(g, t, drop);
    drawNyeCrowd(g, t, drop, 0.4);
    g.restore();

    /* rastro do foguete */
    for (var k = 12; k >= 0; k--) {
      var q = Math.max(0, p - k * 0.018);
      var tx = 121 + Math.sin(q * 2.4) * 2.2;
      var ty = lerp(112, 38, Math.pow(q, 0.72));
      g.fillStyle = 'rgba(255,210,150,' + (0.34 * (1 - k / 13)) + ')';
      g.beginPath(); g.arc(tx, ty, 0.9 + (1 - k / 13) * 0.8, 0, TAU); g.fill();
      if (k % 3 === 0) {
        g.fillStyle = 'rgba(180,160,170,' + (0.08 * (1 - k / 13)) + ')';
        g.beginPath(); g.arc(tx + (k % 2 ? 1.5 : -1.5), ty + 2, 2.4, 0, TAU); g.fill();
      }
    }

    /* halo do foguete */
    var hg = g.createRadialGradient(rx, ry, 0, rx, ry, 16);
    hg.addColorStop(0, 'rgba(255,246,220,0.9)');
    hg.addColorStop(0.3, 'rgba(255,206,140,0.4)');
    hg.addColorStop(1, 'rgba(255,150,100,0)');
    g.fillStyle = hg;
    g.beginPath(); g.arc(rx, ry, 16, 0, TAU); g.fill();

    g.fillStyle = '#fff6dc';
    g.beginPath(); g.arc(rx, ry, 1.5, 0, TAU); g.fill();
    g.fillStyle = '#ffd27a';
    g.beginPath(); g.arc(rx, ry + 3.2, 1.0, 0, TAU); g.fill();

    /* estrelas riscando */
    g.strokeStyle = 'rgba(200,220,255,0.25)';
    g.lineWidth = 0.4;
    for (var i = 0; i < 8; i++) {
      var sx = (i * 37 + 15) % 240;
      var sy = (i * 23 + 8) % 90;
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx, sy + 4); g.stroke();
    }
  }

  function drawNyeScene(g, t) {
    var revealGlow = 1 - smooth(PARK_END, PARK_END + 1.5, t);

    if (t < MIDNIGHT) {
      if (t < 72.0) {
        drawWideNye(g, t);
      } else if (t < 76.5) {
        drawThaylaPortrait(g, t, 1 + 0.03 * smooth(72, 76.5, t));
      } else if (t < 81.5) {
        drawWatchCloseup(g, t);
      } else if (t < 83.3) {
        drawWideNye(g, t, { zoom: 1.12 });
      } else if (t < 84.8) {
        drawThaylaPortrait(g, t, 1.04);
      } else if (t < 86.1) {
        drawRaulPortrait(g, t, 1.04);
      } else if (t < 87.0) {
        drawWideNye(g, t, { zoom: 1.55, fx: 120, fy: 64 });
      } else {
        drawKiss(g, t);
      }
    } else if (t < KISS_END) {
      drawKiss(g, t);
    } else if (t < HEART_START) {
      drawRocket(g, t);
    } else {
      drawNyeSky(g, t);
      drawNyeSkyline(g, t, 62);
      drawNyeBursts(g, t);
      drawNyeCrowd(g, t, 62, 0.8);
      drawHeartFireworks(g, t);
    }

    if (revealGlow > 0) {
      g.fillStyle = 'rgba(255,238,214,' + (revealGlow * 0.95) + ')';
      g.fillRect(0, 0, GW, GH);
    }

    /* clarão da virada */
    var midFlash = smooth(MIDNIGHT - 0.18, MIDNIGHT, t) * (1 - smooth(MIDNIGHT, MIDNIGHT + 0.6, t));
    if (midFlash > 0) {
      g.fillStyle = 'rgba(255,232,190,' + (midFlash * 0.5) + ')';
      g.fillRect(0, 0, GW, GH);
    }
  }

  /* ---------------- partículas e texto ---------------- */

  function drawSparkles(ctx, t, scene, c) {
    var fade = 1;
    var k = c.scale;
    if (scene === 'sunset') fade = 1 - smooth(FLASH_START, FLASH_FULL, t) * 0.85;
    else if (scene === 'park') fade = 0.8;
    else if (scene === 'nye') fade = 0.55;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (scene !== 'nye') {
      for (var i = 0; i < c.stars.length; i++) {
        var s = c.stars[i];
        var tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.s + s.p));
        var a = tw * (scene === 'sunset' ? 0.24 : 0.42) * fade;
        var size = s.r * 5 * k;
        ctx.globalAlpha = a;
        ctx.drawImage(c.glow, s.x - size / 2, s.y - size / 2, size, size);
      }
    }

    for (var j = 0; j < c.motes.length; j++) {
      var m = c.motes[j];
      var y;
      if (scene === 'nye') {
        y = ((m.y - t * m.v * 0.45) % (c.h + 40) + c.h + 40) % (c.h + 40) - 20;
      } else {
        y = ((m.y - t * m.v) % (c.h + 40) + c.h + 40) % (c.h + 40) - 20;
      }
      var x = m.x + Math.sin(t * 0.5 + m.p) * m.d;
      ctx.globalAlpha = (scene === 'sunset' ? 0.30 : scene === 'park' ? 0.22 : 0.16) * fade;
      ctx.drawImage(c.glow, x - 6 * k, y - 6 * k, 12 * k, 12 * k);
    }
    ctx.restore();
  }

  var BEATS = [
    { s: 1.0, e: 3.9, size: 31, lines: ['Após todos os desafios enfrentados', 'em Guarapuava,'] },
    { s: 4.2, e: 6.5, size: 31, lines: ['os dois decidem deixar a cidade para trás'] },
    { s: 6.8, e: 9.2, size: 31, lines: ['e começar uma nova vida juntos.'] },
    { s: 9.5, e: 12.9, size: 27, lines: ['Seguem pelas montanhas, como pássaros', 'que finalmente conquistaram a liberdade para voar.'] }
  ];

  function drawTexts(ctx, t, scale) {
    if (t < 0.6 || t > INTRO_END + 0.2) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var i = 0; i < BEATS.length; i++) {
      var b = BEATS[i];
      var a = Math.min(smooth(b.s, b.s + 0.7, t), 1 - smooth(b.e - 0.6, b.e, t));
      if (a <= 0.01) continue;
      ctx.globalAlpha = a;
      var baseY = (b.lines.length > 1 ? 330 : 352) * scale;
      var gap = (b.size + 11) * scale;
      for (var li = 0; li < b.lines.length; li++) {
        var y = baseY + li * gap;
        ctx.font = 'italic 600 ' + (b.size * scale) + 'px "Segoe Script", "Brush Script MT", "Lucida Handwriting", cursive';
        ctx.shadowColor = 'rgba(255,74,150,0.95)';
        ctx.shadowBlur = 26 * scale;
        ctx.fillStyle = '#ff9ec8';
        ctx.fillText(b.lines[li], W * scale * 0.5, y);
        ctx.shadowBlur = 12 * scale;
        ctx.fillStyle = '#ffeaf4';
        ctx.fillText(b.lines[li], W * scale * 0.5, y);
      }
    }
    ctx.restore();
  }

  function glowText(ctx, txt, x, y, size, color, glowColor, alpha, font) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font || ('italic 600 ' + size + 'px "Segoe Script", "Brush Script MT", "Lucida Handwriting", cursive');
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = size * 0.55;
    ctx.fillStyle = glowColor;
    ctx.fillText(txt, x, y);
    ctx.shadowBlur = size * 0.22;
    ctx.fillStyle = color;
    ctx.fillText(txt, x, y);
    ctx.restore();
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function drawCinematic(ctx, t, scale) {
    var cx = W * scale * 0.5;
    /* cartelas das memórias */
    var parkCap = Math.min(smooth(33.0, 34.4, t), 1 - smooth(36.6, 38.0, t));
    if (parkCap > 0.01) {
      glowText(ctx, 'Parque de diversões', cx, 472 * scale, 34 * scale, '#ffe6f0',
        'rgba(255,120,170,0.9)', parkCap);
    }

    var nyeCap = Math.min(smooth(63.5, 65.0, t), 1 - smooth(67.4, 68.9, t));
    if (nyeCap > 0.01) {
      glowText(ctx, 'Fim de ano', cx, 472 * scale, 34 * scale, '#ffe6f0',
        'rgba(255,150,120,0.9)', nyeCap);
    }

    /* relógio digital da virada */
    if (t >= CLOCK_START && t < MIDNIGHT + 1.0) {
      var sec = clockSeconds(t);
      var txt = t >= MIDNIGHT ? '00:00:00' : ('23:59:' + pad2(sec));
      var ca = smooth(CLOCK_START, CLOCK_START + 0.8, t) *
        (1 - smooth(MIDNIGHT + 0.45, MIDNIGHT + 1.0, t));
      if (ca > 0.01) {
        ctx.save();
        ctx.globalAlpha = ca;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '600 ' + (21 * scale) + 'px Consolas, "Courier New", monospace';
        ctx.shadowColor = t >= MIDNIGHT ? 'rgba(255,220,150,0.95)' : 'rgba(255,150,170,0.8)';
        ctx.shadowBlur = 18 * scale;
        ctx.fillStyle = t >= MIDNIGHT ? '#ffe6b0' : '#ffd9e8';
        ctx.fillText(txt, cx, 56 * scale);
        ctx.shadowBlur = 5 * scale;
        ctx.fillStyle = '#fff6fb';
        ctx.fillText(txt, cx, 56 * scale);
        ctx.restore();
      }
    }

    /* virada */
    var feliz = Math.min(smooth(88.15, 88.7, t), 1 - smooth(92.2, 93.4, t));
    if (feliz > 0.01) {
      glowText(ctx, 'Feliz Ano Novo', cx, 462 * scale, 42 * scale, '#fff2da',
        'rgba(255,160,120,0.95)', feliz);
    }

    /* cartão final */
    var endA = smooth(119.0, 121.5, t);
    if (endA > 0.01) {
      glowText(ctx, 'um novo começo', cx, 250 * scale, 46 * scale, '#ffe8f2',
        'rgba(255,110,180,0.9)', endA);
      ctx.save();
      ctx.globalAlpha = endA * 0.8;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 ' + (11 * scale) + 'px Consolas, "Courier New", monospace';
      ctx.fillStyle = '#c79bb0';
      ctx.fillText('FIM — FINAL 1', cx, 300 * scale);
      ctx.restore();
    }
  }

  function renderFrame(t, pitch) {
    var c = getCache(pitch);
    cache = c;
    var cw = c.w, ch = c.h, k = c.scale;
    t = clamp(t, 0, DURATION);

    var g = c.sctx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, GW, GH);

    var scene;
    if (t < PARK_START) {
      scene = 'sunset';
      if (t < INTRO_END + 0.8) {
        drawIntro(g, t);
        if (t > INTRO_END - 0.6) {
          g.globalAlpha = smooth(INTRO_END - 0.6, INTRO_END + 0.8, t);
          drawSunset(g, t);
          g.globalAlpha = 1;
        }
      } else {
        drawSunset(g, t);
      }
    } else if (t < PARK_END) {
      scene = 'park';
      drawParkScene(g, t);
    } else {
      scene = 'nye';
      drawNyeScene(g, t);
    }

    var d = c.dctx;
    d.setTransform(1, 0, 0, 1, 0, 0);
    d.globalCompositeOperation = 'source-over';
    d.globalAlpha = 1;
    d.clearRect(0, 0, cw, ch);
    d.imageSmoothingEnabled = false;
    d.drawImage(c.scene, 0, 0, cw, ch);

    d.globalCompositeOperation = 'destination-in';
    d.fillStyle = c.pattern;
    d.fillRect(0, 0, cw, ch);
    d.globalCompositeOperation = 'source-over';

    var b = c.bctx;
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.globalAlpha = 1;
    b.clearRect(0, 0, cw / 2, ch / 2);
    b.filter = 'blur(3px)';
    b.drawImage(c.dot, 0, 0, cw / 2, ch / 2);
    b.filter = 'none';

    var ctx = c.octx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#04050a';
    ctx.fillRect(0, 0, cw, ch);

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.9;
    ctx.drawImage(c.bloom, 0, 0, cw, ch);
    ctx.globalAlpha = 1;
    ctx.drawImage(c.dot, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    drawSparkles(ctx, t, scene, c);

    var vigA = 0.9;
    if (scene === 'sunset') vigA = 1 - smooth(FLASH_START, FLASH_FULL, t);
    else if (scene === 'nye') vigA = t > HEART_START ? 0.45 : 0.72;
    if (vigA > 0) {
      ctx.globalAlpha = vigA;
      ctx.drawImage(c.vign, 0, 0, cw, ch);
      ctx.globalAlpha = 1;
    }

    /* luz do pôr do sol preenchendo a tela e abrindo o parque */
    var white = smooth(FLASH_START, FLASH_FULL, t) * (1 - smooth(PARK_START, PARK_START + 3.2, t));
    if (white > 0.005) {
      ctx.fillStyle = 'rgba(255,244,224,' + (white * 0.98) + ')';
      ctx.fillRect(0, 0, cw, ch);
    }

    /* clarão quente entre o parque e o Ano-Novo */
    var parkFlash = smooth(PARK_END - 0.8, PARK_END, t) * (1 - smooth(PARK_END + 0.05, PARK_END + 1.35, t));
    if (parkFlash > 0.005) {
      ctx.fillStyle = 'rgba(255,228,196,' + (parkFlash * 0.98) + ')';
      ctx.fillRect(0, 0, cw, ch);
    }

    /* escurecimento final */
    var fade = smooth(FADE_START, FADE_BLACK, t);
    if (fade > 0) {
      ctx.fillStyle = 'rgba(2,2,6,' + fade + ')';
      ctx.fillRect(0, 0, cw, ch);
    }

    drawTexts(ctx, t, k);
    drawCinematic(ctx, t, k);

    return c;
  }

  function draw(ctx, t) {
    var c = renderFrame(t, BASE_PITCH);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, c.w, c.h);
    ctx.drawImage(c.out, 0, 0);
    ctx.restore();
  }

  function drawScaled(ctx, t, dx, dy, dw, dh) {
    var destW = dw || W;
    var destH = dh || H;
    /* escolhe a grade de LEDs mais próxima da resolução de saída */
    var pitch = clamp(Math.round(destH / GH), 2, 8);
    var c = renderFrame(t, pitch);
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = destW < c.w || destH < c.h;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c.out, dx || 0, dy || 0, destW, destH);
    ctx.restore();
  }

  global.Final1 = {
    W: W, H: H,
    DURATION: DURATION,
    INTRO_END: INTRO_END,
    FLASH_START: FLASH_START,
    FLASH_FULL: FLASH_FULL,
    PARK_START: PARK_START,
    PARK_END: PARK_END,
    MIDNIGHT: MIDNIGHT,
    FADE_START: FADE_START,
    FADE_BLACK: FADE_BLACK,
    draw: draw,
    drawScaled: drawScaled,
    scenes: [
      { id: 'intro', label: 'Introdução', start: 0, end: INTRO_END },
      { id: 'sunset', label: 'Pôr do sol', start: INTRO_END, end: PARK_START },
      { id: 'park', label: 'Parque de diversões', start: PARK_START, end: PARK_END },
      { id: 'nye', label: 'Fim de ano', start: PARK_END, end: FADE_START },
      { id: 'end', label: 'Encerramento', start: FADE_START, end: DURATION }
    ]
  };
})(window);
