/* =========================================================
   THAYLA — arte procedural
   Tudo desenhado com canvas: chão, paredes, móveis e sprites.
   ========================================================= */

var Art = (function () {

  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  /* =====================================================
     BASE DA SALA
     ===================================================== */
  function buildBase(R) {
    var c = document.createElement('canvas');
    c.width = R.w; c.height = R.h;
    var g = c.getContext('2d');
    if (g.imageSmoothingEnabled !== undefined) g.imageSmoothingEnabled = false;
    drawFloor(g, R);
    drawWalls(g, R);
    drawProps(g, R);
    if (R.def.bloodStatic) drawStaticBlood(g, R);
    return c;
  }

  /* ---------------- pisos ---------------- */
  function drawFloor(g, R) {
    var rnd = makeRng(hashStr(R.id) + 11);
    var w = R.w, h = R.h, i, x, y;

    if (R.theme === 'street') {
      fillRect(g, 0, 0, w, h, '#14171c');
      for (i = 0; i < 1400; i++) {
        x = rnd() * w; y = rnd() * h;
        g.fillStyle = rnd() < 0.5 ? '#181c22' : '#101318';
        g.fillRect(x | 0, y | 0, 1, 1);
      }
      fillRect(g, 0, 150, w, 24, '#262a31');
      fillRect(g, 0, 440, w, 30, '#262a31');
      for (x = 0; x < w; x += 32) {
        fillRect(g, x, 150, 1, 24, '#1b1f25');
        fillRect(g, x + 16, 440, 1, 30, '#1b1f25');
      }
      fillRect(g, 0, 174, w, 3, '#343a44');
      fillRect(g, 0, 437, w, 3, '#343a44');
      for (x = 30; x < w; x += 90) fillRect(g, x, 310, 42, 3, '#7d6f36');
      for (i = 0; i < 16; i++) {
        x = rnd() * w; y = 190 + rnd() * 230;
        g.globalAlpha = 0.5;
        fillEllipse(g, x, y, 10 + rnd() * 26, 3 + rnd() * 6, '#1c2a35');
        g.globalAlpha = 0.25;
        fillEllipse(g, x - 2, y - 1, 7 + rnd() * 16, 2 + rnd() * 3, '#31505f');
        g.globalAlpha = 1;
      }
      fillCircle(g, 880, 342, 12, '#1d2228');
      fillCircle(g, 880, 342, 9, '#222831');
      for (i = 0; i < 5; i++) {
        g.strokeStyle = '#272d35'; g.lineWidth = 1;
        g.beginPath();
        var cx = 100 + rnd() * (w - 200), cy = 190 + rnd() * 230;
        g.moveTo(cx, cy); g.lineTo(cx + rnd() * 30 - 15, cy + rnd() * 16 - 8);
        g.stroke();
      }
    }

    else if (R.theme === 'police') {
      fillRect(g, 0, 0, w, h, '#2b3038');
      for (y = 0; y < h; y += 24) {
        for (x = 0; x < w; x += 24) {
          var alt = ((x / 24) + (y / 24)) % 2 === 0;
          fillRect(g, x, y, 24, 24, alt ? '#333944' : '#2b313b');
        }
      }
      for (y = 0; y < h; y += 24) fillRect(g, 0, y, w, 1, 'rgba(0,0,0,0.18)');
      for (x = 0; x < w; x += 24) fillRect(g, x, 0, 1, h, 'rgba(0,0,0,0.18)');
      fillRect(g, 0, 480, w, 42, '#20252c');
      for (i = 0; i < 40; i++) {
        x = rnd() * w; y = rnd() * h;
        g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, y, 1 + rnd() * 2, 1);
      }
    }

    else if (R.theme === 'plaza') {
      fillRect(g, 0, 0, w, h, '#242a30');
      for (y = 0; y < h; y += 40) {
        for (x = 0; x < w; x += 40) {
          var shade = rnd();
          fillRect(g, x, y, 40, 40, shade < 0.33 ? '#272e35' : shade < 0.66 ? '#222930' : '#2a3138');
          fillRect(g, x, y, 40, 1, '#1b2127');
          fillRect(g, x, y, 1, 40, '#1b2127');
        }
      }
      for (i = 0; i < 26; i++) {
        x = rnd() * w; y = rnd() * h;
        g.globalAlpha = 0.25;
        fillEllipse(g, x, y, 8 + rnd() * 30, 4 + rnd() * 12, '#1d2c2a');
        g.globalAlpha = 1;
      }
      for (i = 0; i < 10; i++) {
        x = rnd() * w; y = rnd() * h;
        g.globalAlpha = 0.35;
        fillEllipse(g, x, y, 14 + rnd() * 22, 3 + rnd() * 5, '#33454c');
        g.globalAlpha = 1;
      }
    }

    else if (R.theme === 'pharmacy') {
      fillRect(g, 0, 0, w, h, '#b3bdc1');
      for (y = 0; y < h; y += 24) {
        for (x = 0; x < w; x += 24) {
          var alt2 = ((x / 24) + (y / 24)) % 2 === 0;
          fillRect(g, x, y, 24, 24, alt2 ? '#bcc6ca' : '#b0babe');
        }
      }
      for (y = 0; y < h; y += 24) fillRect(g, 0, y, w, 1, '#96a1a5');
      for (x = 0; x < w; x += 24) fillRect(g, x, 0, 1, h, '#96a1a5');
      for (i = 0; i < 24; i++) {
        x = rnd() * w; y = rnd() * h;
        g.fillStyle = 'rgba(120,110,95,0.16)';
        g.fillRect(x, y, 2 + rnd() * 6, 1 + rnd() * 2);
      }
    }

    else if (R.theme === 'sewer') {
      fillRect(g, 0, 0, w, h, '#20262a');
      for (i = 0; i < 1600; i++) {
        x = rnd() * w; y = rnd() * h;
        g.fillStyle = rnd() < 0.5 ? '#242b2f' : '#1a2024';
        g.fillRect(x | 0, y | 0, 2, 1);
      }
      fillRect(g, 0, 458, w, 98, '#123130');
      for (i = 0; i < 60; i++) {
        x = rnd() * w; y = 462 + rnd() * 90;
        g.globalAlpha = 0.4;
        fillRect(g, x, y, 10 + rnd() * 50, 1, '#2a6b62');
        g.globalAlpha = 1;
      }
      for (i = 0; i < 30; i++) {
        x = rnd() * w; y = 430 + rnd() * 110;
        g.globalAlpha = 0.2;
        fillEllipse(g, x, y, 12 + rnd() * 30, 2 + rnd() * 4, '#3d8a6d');
        g.globalAlpha = 1;
      }
      g.strokeStyle = '#161b1e'; g.lineWidth = 2;
      for (i = 0; i < 12; i++) {
        x = rnd() * w; y = rnd() * 430;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 26 - 13, y + rnd() * 26); g.stroke();
      }
      for (x = 60; x < w; x += 180) {
        fillRect(g, x, 456, 46, 3, '#0d1f20');
        fillRect(g, x + 4, 459, 2, 8, '#0d1f20');
      }
    }

    else if (R.theme === 'lab') {
      fillRect(g, 0, 0, w, h, '#c3cccf');
      for (y = 0; y < h; y += 48) {
        for (x = 0; x < w; x += 48) {
          fillRect(g, x, y, 47, 47, rnd() < 0.5 ? '#c8d1d4' : '#bfc8cb');
          fillRect(g, x, y, 47, 1, '#a7b2b6');
          fillRect(g, x, y, 1, 47, '#a7b2b6');
        }
      }
      fillRect(g, 0, 236, w, 5, '#3f6f8a');
      fillRect(g, 0, 300, w, 2, '#8fa3ad');
      for (i = 0; i < 18; i++) {
        x = rnd() * w; y = rnd() * h;
        g.globalAlpha = 0.18;
        fillEllipse(g, x, y, 8 + rnd() * 20, 2 + rnd() * 5, '#5d6b70');
        g.globalAlpha = 1;
      }
    }

    else { /* roof */
      fillRect(g, 0, 0, w, h, '#23262b');
      for (i = 0; i < 1200; i++) {
        x = rnd() * w; y = rnd() * h;
        g.fillStyle = rnd() < 0.5 ? '#272a30' : '#1e2126';
        g.fillRect(x | 0, y | 0, 2, 1);
      }
      for (x = 0; x < w; x += 64) fillRect(g, x, 0, 1, h, '#1b1e22');
      for (y = 0; y < h; y += 64) fillRect(g, 0, y, w, 1, '#1b1e22');
      for (i = 0; i < 14; i++) {
        x = rnd() * w; y = rnd() * h;
        g.globalAlpha = 0.3;
        fillEllipse(g, x, y, 10 + rnd() * 26, 3 + rnd() * 7, '#2d3941');
        g.globalAlpha = 1;
      }
    }
  }

  /* ---------------- paredes ---------------- */
  function drawWalls(g, R) {
    var rnd = makeRng(hashStr(R.id) + 31);
    for (var i = 0; i < R.def.walls.length; i++) {
      var wl = R.def.walls[i];
      var x = wl[0], y = wl[1], w = wl[2], h = wl[3];
      fillRect(g, x, y, w, h, '#07090c');
      fillRect(g, x + 2, y + 2, w - 4, h - 4, '#191e24');
      fillRect(g, x + 2, y + 2, w - 4, 2, '#323942');

      if (R.theme === 'street' && h > 100) {
        for (var wy = y + 26; wy < y + h - 24; wy += 34) {
          for (var wx = x + 18; wx < x + w - 20; wx += 46) {
            var lit = rnd();
            fillRect(g, wx, wy, 22, 18, lit < 0.25 ? '#2b3f4a' : '#0e1218');
            if (lit < 0.25) {
              fillRect(g, wx + 1, wy + 1, 20, 16, rnd() < 0.5 ? '#3a5a66' : '#6a5a3a');
              g.globalAlpha = 0.5;
              fillRect(g, wx + 3, wy + 3, 7, 10, '#8f7a48');
              g.globalAlpha = 1;
            }
            fillRect(g, wx + 10, wy, 1, 18, '#070a0d');
          }
        }
      } else if (R.theme === 'lab') {
        for (var lx = x + 6; lx < x + w - 6; lx += 26) {
          fillRect(g, lx, y + 4, 2, Math.min(h - 8, 10), '#39434a');
        }
      } else if (R.theme === 'police') {
        fillRect(g, x + 2, y + h - 6, w - 4, 3, '#26313f');
      } else if (R.theme === 'sewer') {
        for (var sx = x + 8; sx < x + w - 8; sx += 30) {
          fillRect(g, sx, y + 4, 3, Math.min(h - 8, 14), '#2c3536');
        }
      }
    }
  }

  function drawStaticBlood(g, R) {
    var rnd = makeRng(hashStr(R.id) + 77);
    for (var i = 0; i < 9; i++) {
      var x = rnd() * R.w, y = rnd() * R.h;
      g.globalAlpha = 0.35;
      fillEllipse(g, x, y, 6 + rnd() * 16, 2 + rnd() * 5, '#4a1010');
      g.globalAlpha = 1;
    }
  }

  /* =====================================================
     PROPS
     ===================================================== */
  function drawProps(g, R) {
    var props = R.def.props || [];
    for (var i = 0; i < props.length; i++) {
      var p = props[i];
      if (p.solid) drawShadow(g, p.x + p.w / 2, p.y + p.h - 2, p.w * 0.48, 4, 0.28);
      prop(g, p, R);
    }
  }

  function prop(g, p, R) {
    var x = p.x, y = p.y, w = p.w, h = p.h;

    switch (p.t) {
      case 'car': {
        fillRect(g, x, y, w, h, '#151b24');
        fillRect(g, x + 2, y + 3, w - 4, h - 6, '#2c3a52');
        fillRect(g, x + 20, y + 8, w - 40, h - 16, '#1a2434');
        fillRect(g, x + 26, y + 7, w - 52, h - 14, '#7f9bb5');
        fillRect(g, x + 24, y + 6, w - 48, 2, '#c9d8e6');
        fillRect(g, x + 4, y + 6, 14, 10, '#e8b23c');       /* farol */
        fillRect(g, x + w - 18, y + 6, 14, 10, '#b83a3a');
        fillRect(g, x + 4, y + h - 16, 14, 10, '#b83a3a');
        fillRect(g, x + w - 18, y + h - 16, 14, 10, '#e8b23c');
        fillRect(g, x + w / 2 - 12, y + 4, 24, 6, '#d8dde3'); /* giroflex */
        fillRect(g, x + w / 2 - 12, y + 4, 11, 6, '#c03a3a');
        fillRect(g, x + w / 2 + 1, y + 4, 11, 6, '#3a6ac0');
        fillRect(g, x + 2, y + h - 4, 10, 4, '#0b0e12');
        fillRect(g, x + w - 12, y + h - 4, 10, 4, '#0b0e12');
        fillRect(g, x + 2, y, 10, 4, '#0b0e12');
        fillRect(g, x + w - 12, y, 10, 4, '#0b0e12');
        break;
      }
      case 'barricade':
        fillRect(g, x, y, w, h, '#b8962e');
        for (var bx = x; bx < x + w; bx += 16) fillRect(g, bx, y, 8, h, '#1a1a1a');
        fillRect(g, x, y, w, 2, '#e0c060');
        break;

      case 'dumpster':
        fillRect(g, x, y, w, h, '#27402f');
        fillRect(g, x + 2, y + 4, w - 4, h - 6, '#31503a');
        fillRect(g, x + 2, y, w - 4, 4, '#1c2e20');
        fillRect(g, x + 8, y + 8, w - 16, 2, '#24402c');
        fillRect(g, x + w - 14, y + 6, 6, 2, '#8a9a6a');
        break;

      case 'barrel':
        fillRect(g, x, y, w, h, '#2a2d33');
        fillRect(g, x + 1, y + 2, w - 2, h - 4, '#3a3f47');
        fillRect(g, x, y + 6, w, 2, '#1b1e23');
        fillRect(g, x, y + h - 8, w, 2, '#1b1e23');
        if (p.fire) {
          g.globalAlpha = 0.6;
          fillCircle(g, x + w / 2, y - 2, 5, '#ff7a2a');
          fillCircle(g, x + w / 2, y - 4, 2.6, '#ffd06a');
          g.globalAlpha = 1;
        }
        break;

      case 'body':
        fillEllipse(g, x + w / 2, y + h, 14, 5, 'rgba(80,12,12,0.55)');
        fillEllipse(g, x + w / 2, y, 9, 3, '#39413c');
        fillCircle(g, x + w / 2 + 6, y - 2, 2.4, '#8a8f7e');
        fillRect(g, x, y - 1, 7, 2, '#2a2f2c');
        break;

      case 'trash':
        fillEllipse(g, x + w / 2, y + h, 10, 3, 'rgba(0,0,0,0.3)');
        fillEllipse(g, x + 5, y + 6, 7, 6, '#22262b');
        fillEllipse(g, x + 14, y + 8, 6, 5, '#2b3036');
        break;

      case 'lamp':
        fillRect(g, x - 1, y, 8, 3, '#3a4048');
        fillRect(g, x, y + 3, 6, 40, '#22262c');
        break;

      case 'fountain': {
        fillEllipse(g, x + w / 2, y + h / 2, w / 2, h / 2, '#2b3138');
        fillEllipse(g, x + w / 2, y + h / 2, w / 2 - 8, h / 2 - 8, '#242a31');
        fillEllipse(g, x + w / 2, y + h / 2, w / 2 - 16, h / 2 - 16, '#1a3a44');
        fillEllipse(g, x + w / 2, y + h / 2 - 2, w / 2 - 26, h / 2 - 22, '#24505c');
        g.globalAlpha = 0.35;
        fillEllipse(g, x + w / 2 - 20, y + h / 2 - 6, 26, 8, '#7fd6e8');
        g.globalAlpha = 1;
        fillRect(g, x + w / 2 - 5, y + 18, 10, h / 2 - 10, '#39434c');
        fillCircle(g, x + w / 2, y + 16, 7, '#4a5560');
        break;
      }

      case 'tree':
        fillEllipse(g, x + w / 2, y + h, w * 0.5, 6, 'rgba(0,0,0,0.32)');
        fillRect(g, x + w / 2 - 3, y + h - 22, 6, 22, '#2c2620');
        fillCircle(g, x + w / 2, y + 18, 20, '#1d302a');
        fillCircle(g, x + w / 2 - 9, y + 12, 12, '#244038');
        fillCircle(g, x + w / 2 + 10, y + 16, 11, '#1a2c26');
        break;

      case 'bench':
        fillRect(g, x, y + 6, w, 6, '#4a3b2c');
        fillRect(g, x, y + 12, w, 4, '#3a2e23');
        fillRect(g, x + 4, y + 16, 4, 6, '#22262b');
        fillRect(g, x + w - 8, y + 16, 4, 6, '#22262b');
        fillRect(g, x, y + 2, w, 4, '#5a4834');
        break;

      case 'manhole':
        fillEllipse(g, x + w / 2, y + h / 2, w / 2, h / 2, '#1a1e23');
        fillEllipse(g, x + w / 2, y + h / 2, w / 2 - 4, h / 2 - 3, '#2b3138');
        for (var mx = -20; mx <= 20; mx += 8) {
          fillRect(g, x + w / 2 + mx, y + 4, 2, h - 8, '#191d22');
        }
        break;

      case 'counter':
        fillRect(g, x, y, w, h, '#3a2f26');
        fillRect(g, x, y, w, 5, '#5b4837');
        fillRect(g, x, y + h - 3, w, 3, '#241d17');
        fillRect(g, x + 12, y + 10, 26, 14, '#c9c3ae');
        fillRect(g, x + 44, y + 14, 20, 10, '#b6b0a0');
        fillRect(g, x + w - 40, y + 8, 16, 12, '#20262c');
        fillRect(g, x + w - 38, y + 10, 12, 7, '#5a7f66');
        break;

      case 'sofa':
        fillRect(g, x, y + 6, w, h - 6, '#33404f');
        fillRect(g, x + 3, y + 2, w - 6, 10, '#3c4b5c');
        fillRect(g, x, y + 12, 6, h - 12, '#2a3542');
        fillRect(g, x + w - 6, y + 12, 6, h - 12, '#2a3542');
        fillRect(g, x + 8, y + 14, (w - 16) / 2 - 2, h - 18, '#2f3b49');
        fillRect(g, x + w / 2 + 1, y + 14, (w - 16) / 2 - 2, h - 18, '#2f3b49');
        break;

      case 'locker':
        for (var lk = 0; lk < 4; lk++) {
          var lx2 = x + lk * (w / 4);
          fillRect(g, lx2, y, w / 4 - 2, h, '#3c444e');
          fillRect(g, lx2 + 1, y + 2, w / 4 - 4, h - 4, '#4a545f');
          fillRect(g, lx2 + 4, y + 6, w / 4 - 10, 2, '#2c343d');
          fillRect(g, lx2 + 4, y + 11, w / 4 - 10, 2, '#2c343d');
          fillRect(g, lx2 + w / 4 - 8, y + h / 2, 2, 6, '#20262c');
        }
        break;

      case 'cabinet':
        fillRect(g, x, y, w, h, '#252b31');
        fillRect(g, x + 1, y + 1, w - 2, h - 2, '#39424a');
        fillRect(g, x + 4, y + 4, w - 8, h - 8, '#2f3840');
        fillRect(g, x + w - 9, y + h / 2, 3, 8, '#9aa4ac');
        fillCircle(g, x + w / 2, y + 8, 2, '#c04a3a');
        break;

      case 'desk':
        fillRect(g, x, y, w, h, '#33291f');
        fillRect(g, x, y, w, 6, '#54402e');
        fillRect(g, x + 8, y + 12, 34, 20, '#c3bda8');
        fillRect(g, x + 12, y + 15, 26, 2, '#9c947f');
        fillRect(g, x + 16, y + 20, 18, 1, '#9c947f');
        fillRect(g, x + w - 58, y + 10, 30, 22, '#1b2027');
        fillRect(g, x + w - 55, y + 13, 24, 15, '#3f5a52');
        fillRect(g, x + w - 44, y + 32, 4, 3, '#1b2027');
        fillRect(g, x + w - 30, y + h - 16, 10, 12, '#b0a890');
        break;

      case 'bars':
        fillRect(g, x, y, w, h, '#0c0f13');
        if (h > w) {
          for (var by = y + 4; by < y + h; by += 12) fillRect(g, x, by, w, 2, '#4a545e');
        } else {
          for (var bx2 = x + 4; bx2 < x + w; bx2 += 12) fillRect(g, bx2, y, 2, h, '#4a545e');
        }
        break;

      case 'typewriter':
        fillRect(g, x, y + 6, w, h - 6, '#1c2126');
        fillRect(g, x + 2, y, w - 4, 10, '#2a3138');
        fillRect(g, x + 8, y - 4, w - 16, 6, '#d8d2c0');
        for (var ty = 0; ty < 3; ty++)
          for (var tx = 0; tx < 6; tx++)
            fillRect(g, x + 4 + tx * 3.4, y + 12 + ty * 2, 2, 1, '#59626b');
        break;

      case 'plant':
        fillRect(g, x + 6, y + 14, 14, 12, '#2e3a36');
        fillCircle(g, x + 13, y + 10, 10, '#2a4a38');
        fillCircle(g, x + 8, y + 6, 6, '#33583f');
        fillCircle(g, x + 19, y + 8, 6, '#244a34');
        break;

      case 'shelf':
        fillRect(g, x, y, w, h, '#2b3238');
        fillRect(g, x + 2, y + 2, w - 4, h - 4, '#39424a');
        fillRect(g, x + 4, y + h / 2, w - 8, 2, '#232a30');
        for (var sb = 0; sb < 12; sb++) {
          var sx2 = x + 8 + (sb % 6) * ((w - 16) / 6);
          var sy2 = y + 6 + (sb < 6 ? 0 : h / 2 + 4);
          fillRect(g, sx2, sy2, 5, 8, ['#6a8a6a', '#8a6a6a', '#6a7a8a', '#9a9a6a'][sb % 4]);
          fillRect(g, sx2 + 1, sy2, 3, 2, '#d8d8d8');
        }
        break;

      case 'pillar':
        fillRect(g, x, y, w, h, '#1b2226');
        fillRect(g, x + 2, y + 2, w - 4, h - 4, '#2c3539');
        fillRect(g, x + 2, y + 2, w - 4, 3, '#3d484c');
        fillRect(g, x + 10, y + 10, 2, h - 20, '#232c30');
        fillRect(g, x + w - 14, y + 14, 2, h - 24, '#232c30');
        break;

      case 'pipe':
        fillRect(g, x, y, w, h, '#1a2024');
        fillRect(g, x, y + 2, w, h - 4, '#39444a');
        fillRect(g, x, y + 2, w, 2, '#556269');
        for (var px = x + 10; px < x + w; px += 34) fillRect(g, px, y, 3, h, '#161c20');
        break;

      case 'crate':
        fillRect(g, x, y, w, h, '#3a2e22');
        fillRect(g, x + 2, y + 2, w - 4, h - 4, '#4a3a2a');
        fillRect(g, x + 2, y + 2, w - 4, 2, '#5c4834');
        g.strokeStyle = '#2a2118'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x + 4, y + 4); g.lineTo(x + w - 4, y + h - 4);
        g.moveTo(x + w - 4, y + 4); g.lineTo(x + 4, y + h - 4); g.stroke();
        if (p.breakable) {
          fillRect(g, x + w / 2 - 5, y + h / 2 - 3, 10, 6, '#8a3026');
          fillRect(g, x + w / 2 - 3, y + h / 2 - 2, 6, 4, '#d6ad56');
        }
        break;

      case 'console':
        fillRect(g, x, y, w, h, '#20262c');
        fillRect(g, x + 2, y + 2, w - 4, h - 4, '#2b333a');
        fillRect(g, x + 8, y + 8, 34, 24, '#0f1a1e');
        fillRect(g, x + 10, y + 10, 30, 20, '#1d4a44');
        fillRect(g, x + 12, y + 14, 18, 1, '#63c9a8');
        fillRect(g, x + 12, y + 18, 24, 1, '#63c9a8');
        fillRect(g, x + 12, y + 22, 12, 1, '#63c9a8');
        for (var cb = 0; cb < 6; cb++)
          fillCircle(g, x + w - 60 + (cb % 3) * 14, y + 14 + Math.floor(cb / 3) * 12, 2, cb % 2 ? '#c04a3a' : '#4a8ac0');
        fillRect(g, x + 50, y + h - 14, w - 60, 8, '#1a2026');
        break;

      case 'cold':
        fillRect(g, x, y, w, h, '#1d2429');
        fillRect(g, x + 2, y + 2, w - 4, h - 4, '#48555c');
        fillRect(g, x + 6, y + 6, w - 12, h - 12, '#39454c');
        fillRect(g, x + 10, y + 10, w - 20, 18, '#7fa8b8');
        fillRect(g, x + 12, y + 12, w - 24, 14, '#a8d4e0');
        g.globalAlpha = 0.4;
        fillCircle(g, x + w / 2, y + h / 2 + 8, 12, '#bfe7ff');
        g.globalAlpha = 1;
        fillRect(g, x + w - 12, y + h / 2, 4, 10, '#9aa4ac');
        break;

      case 'synth':
        fillRect(g, x, y, w, h, '#22282e');
        fillRect(g, x + 2, y + 2, w - 4, h - 4, '#333c44');
        fillCircle(g, x + 30, y + h / 2, 16, '#101619');
        fillCircle(g, x + 30, y + h / 2, 12, '#1d4a44');
        fillCircle(g, x + 30, y + h / 2, 8, '#2e7a6a');
        fillCircle(g, x + 30, y + h / 2, 3, '#7fe0c0');
        fillRect(g, x + 56, y + 10, w - 66, 8, '#0e1418');
        fillRect(g, x + 56, y + 12, (w - 66) * 0.6, 4, '#5ac0a8');
        for (var sy = 0; sy < 4; sy++)
          fillCircle(g, x + 60 + sy * 10, y + h - 20, 2.4, sy === 0 ? '#c04a3a' : '#3a6a5a');
        break;

      case 'fusebox':
        fillRect(g, x, y, w, h, '#2a2f33');
        fillRect(g, x + 1, y + 1, w - 2, h - 2, '#4a4a2e');
        fillRect(g, x + 5, y + 5, w - 10, h - 10, '#2e2e1e');
        for (var fb = 0; fb < 3; fb++)
          fillRect(g, x + 7, y + 8 + fb * 6, w - 14, 3, '#c0b060');
        break;

      case 'tube':
        fillRect(g, x, y, w, h, '#1b2226');
        fillRect(g, x + 3, y + 4, w - 6, h - 8, '#2a3a3a');
        g.globalAlpha = 0.65;
        fillRect(g, x + 6, y + 10, w - 12, h - 20, '#3f8a6a');
        g.globalAlpha = 1;
        fillRect(g, x + 6, y + 10, w - 12, 3, '#7fd8b0');
        fillRect(g, x + 2, y, w - 4, 4, '#39434a');
        fillRect(g, x + 2, y + h - 4, w - 4, 4, '#39434a');
        break;

      case 'elevator':
        fillRect(g, x, y, w, h, '#1a2024');
        fillRect(g, x + 2, y + 2, w / 2 - 3, h - 4, '#4a545c');
        fillRect(g, x + w / 2 + 1, y + 2, w / 2 - 3, h - 4, '#414a52');
        fillRect(g, x + w / 2 - 1, y + 2, 2, h - 4, '#151a1e');
        fillRect(g, x + w - 10, y + h / 2 - 4, 4, 8, '#c0a040');
        break;

      case 'ac':
        fillRect(g, x, y, w, h, '#282d33');
        fillRect(g, x + 2, y + 2, w - 4, h - 4, '#3a4249');
        fillCircle(g, x + w / 2, y + h / 2, 16, '#1e2328');
        fillCircle(g, x + w / 2, y + h / 2, 13, '#2b333a');
        g.strokeStyle = '#1a1f24'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x + w / 2 - 10, y + h / 2); g.lineTo(x + w / 2 + 10, y + h / 2); g.stroke();
        g.beginPath(); g.moveTo(x + w / 2, y + h / 2 - 10); g.lineTo(x + w / 2, y + h / 2 + 10); g.stroke();
        fillRect(g, x + 4, y + h - 8, w - 8, 2, '#4a545c');
        break;

      case 'antenna':
        fillRect(g, x, y, w, h, '#2a3036');
        fillRect(g, x - 6, y + 6, w + 12, 2, '#39434a');
        fillRect(g, x - 4, y + 14, w + 8, 2, '#39434a');
        fillCircle(g, x + w / 2, y - 2, 2.6, '#c04a3a');
        break;

      case 'helipad':
        g.strokeStyle = '#4a5258'; g.lineWidth = 4;
        g.beginPath(); g.arc(x, y, w / 2, 0, TAU); g.stroke();
        g.lineWidth = 2;
        g.beginPath(); g.arc(x, y, w / 2 - 12, 0, TAU); g.stroke();
        g.fillStyle = '#4a5258';
        g.fillRect(x - 18, y - 22, 8, 44);
        g.fillRect(x + 10, y - 22, 8, 44);
        g.fillRect(x - 18, y - 4, 36, 8);
        break;
    }
  }

  /* =====================================================
     SPRITES
     ===================================================== */
  function legs(g, x, y, step, color, boot) {
    g.fillStyle = color;
    g.fillRect(x - 3.4 + step * 0.5, y + 1, 2.8, 6);
    g.fillRect(x + 0.8 - step * 0.5, y + 1, 2.8, 6);
    g.fillStyle = boot;
    g.fillRect(x - 3.4 + step * 0.5, y + 6, 2.8, 1.6);
    g.fillRect(x + 0.8 - step * 0.5, y + 6, 2.8, 1.6);
  }

  function drawThayla(g, p, t, opts) {
    var moving = p.moving;
    var wt = p.walkT * 11;
    var bob = moving ? Math.sin(wt) * 1.4 : Math.sin(t * 2.2) * 0.45;
    var step = moving ? Math.sin(wt) : 0;
    var face = p.face < 0 ? -1 : 1;
    var flash = p.inv > 0 && Math.floor(t * 20) % 2 === 0;
    var aiming = opts && opts.aiming;
    var x = p.x, y = p.y;
    var ax = Math.cos(p.aim), ay = Math.sin(p.aim);
    var sway = Math.sin(p.walkT * 5 + t * 1.6) * (moving ? 1.5 : 0.55);

    drawShadow(g, x, y + 8, 8.4, 3.2, 0.38);
    g.globalAlpha = flash ? 0.55 : 1;

    /* ---------- esquiva: bola de cabelo ---------- */
    if (p.dodge > 0) {
      fillCircle(g, x - face * 1.5, y - 2 + bob, 7, '#202a44');
      fillCircle(g, x - face * 3.5, y - 5 + bob, 6, '#241619');
      fillCircle(g, x - face * 5.5, y - 2 + bob + sway * 0.4, 4.4, '#2b1a1d');
      fillCircle(g, x + face * 1.5, y - 7 + bob, 4.2, '#2b1a1d');
      fillRect(g, x - 4, y + 4, 8, 2.4, '#0d1118');
      fillRect(g, x - 3, y + 4, 2, 1.6, '#e8c25a');
      g.globalAlpha = 1;
      return;
    }

    /* ---------- cabelo (atrás do corpo) ---------- */
    var hx = x - face * 1.4;
    var hb = bob + sway * 0.35;
    fillCircle(g, hx - face * 1.2, y - 19.5 + hb, 6.6, '#241619');
    fillCircle(g, hx - face * 4.6, y - 16.5 + hb + sway * 0.5, 5.2, '#2b1a1d');
    fillCircle(g, hx - face * 6.2, y - 11 + hb + sway * 0.9, 4.4, '#241619');
    fillCircle(g, hx - face * 5.4, y - 6.5 + hb + sway * 1.2, 3.4, '#1d1114');
    fillCircle(g, hx - face * 2.6, y - 6 + hb + sway * 1.1, 3.2, '#241619');
    fillCircle(g, hx + face * 2.2, y - 20.5 + hb, 4.6, '#2b1a1d');
    /* cachos iluminados */
    fillCircle(g, hx - face * 2.4, y - 18.5 + hb, 3.1, '#3a2427');
    fillCircle(g, hx - face * 4.8, y - 14.5 + hb + sway * 0.6, 2.6, '#352124');
    fillCircle(g, hx - face * 5.4, y - 9 + hb + sway, 2.2, '#312024');

    /* ---------- cauda do casaco ---------- */
    g.fillStyle = '#1c2740';
    g.beginPath();
    g.moveTo(x - face * 2.4, y - 8.4 + bob);
    g.quadraticCurveTo(x - face * (7.4 + Math.abs(sway) * 0.6), y - 3 + bob,
      x - face * (5.6 + Math.abs(sway) * 0.9), y + 3.4 + bob);
    g.lineTo(x - face * 1.8, y + 2.6 + bob);
    g.closePath();
    g.fill();
    g.fillStyle = '#26344f';
    g.fillRect(x - face * 3.2, y - 6.6 + bob, 1.1, 5.2);

    /* ---------- pernas ---------- */
    var s1 = step * 1.9, s2 = -step * 1.9;
    /* perna de trás */
    fillRect(g, x - 4.4 + s1, y - 1.2 + (s1 > 0 ? 0.9 : 0), 3.5, 7.2, '#1f2a40');
    fillRect(g, x - 4.6 + s1, y + 5.6 + (s1 > 0 ? 0.9 : 0), 3.9, 2.2, '#0d1118');
    fillRect(g, x - 4.6 + s1, y + 5.4 + (s1 > 0 ? 0.9 : 0), 3.9, 0.7, '#222c40');
    /* perna da frente */
    fillRect(g, x + 0.9 + s2, y - 1.2 + (s2 > 0 ? 0.9 : 0), 3.5, 7.2, '#283650');
    fillRect(g, x + 0.7 + s2, y + 5.6 + (s2 > 0 ? 0.9 : 0), 3.9, 2.2, '#10141c');
    fillRect(g, x + 0.7 + s2, y + 5.4 + (s2 > 0 ? 0.9 : 0), 3.9, 0.7, '#26324a');
    /* fivelas e brilho das botas */
    g.fillStyle = '#c8b060';
    fillRect(g, x - 4.6 + s1, y + 4.2 + (s1 > 0 ? 0.9 : 0), 1, 0.8, '#c8b060');
    fillRect(g, x + 0.7 + s2, y + 4.2 + (s2 > 0 ? 0.9 : 0), 1, 0.8, '#c8b060');
    g.fillStyle = 'rgba(170,200,235,0.28)';
    fillRect(g, x - 4.4 + s1, y + 6.3 + (s1 > 0 ? 0.9 : 0), 3.2, 0.5, 'rgba(170,200,235,0.28)');
    fillRect(g, x + 0.9 + s2, y + 6.3 + (s2 > 0 ? 0.9 : 0), 3.3, 0.5, 'rgba(170,200,235,0.28)');

    /* ---------- tronco ---------- */
    var ty = y - 11.6 + bob;
    g.fillStyle = '#2c3c60';
    g.fillRect(x - 4.6, ty, 9.2, 10.6);
    g.fillStyle = '#22304e';
    g.fillRect(x - 4.6, ty, 2.2, 10.6);
    g.fillStyle = '#354870';
    g.fillRect(x + 2.4, ty + 0.4, 1.8, 8.2);
    /* gola / camisa interna */
    g.fillStyle = '#d3dfee';
    g.fillRect(x - 2.2, ty - 0.4, 4.4, 2);
    g.fillStyle = '#18233a';
    g.fillRect(x - 0.6, ty + 0.3, 1.2, 3.2);
    /* distintivo */
    g.fillStyle = '#e8c25a';
    g.fillRect(x + face * 1.7, ty + 3.2, 1.5, 1.7);
    g.fillStyle = '#fff0b0';
    g.fillRect(x + face * 1.7, ty + 3.2, 0.7, 0.8);
    /* rádio no ombro */
    g.fillStyle = '#0e131c';
    g.fillRect(x - face * 4.2, ty + 1.2, 2.1, 3);
    g.fillStyle = '#39434f';
    g.fillRect(x - face * 4.2, ty + 1.2, 2.1, 0.7);
    g.fillRect(x - face * 3.5, ty - 0.6, 0.7, 1.9);
    /* cinto de serviço */
    g.fillStyle = '#10141c';
    g.fillRect(x - 4.9, y - 2.1 + bob, 9.8, 2.3);
    g.fillStyle = '#c8b060';
    g.fillRect(x - 1.1, y - 1.8 + bob, 2.2, 1.7);
    g.fillStyle = '#2a3446';
    g.fillRect(x - 4.4, y - 1.7 + bob, 1.5, 1.4);
    g.fillRect(x + 2.9, y - 1.7 + bob, 1.5, 1.4);
    /* coldre */
    g.fillStyle = '#141a24';
    g.fillRect(x + face * 3.4 - 0.8, y - 0.4 + bob, 2, 4.2);

    /* dragonas, botões e lanterna */
    g.fillStyle = '#1a2438';
    g.fillRect(x - 5.4, ty + 0.1, 2.4, 1.5);
    g.fillRect(x + 3, ty + 0.1, 2.4, 1.5);
    g.fillStyle = '#e8c25a';
    g.fillRect(x - 4.6, ty + 0.3, 1.2, 0.5);
    g.fillRect(x + 3.2, ty + 0.3, 1.2, 0.5);
    g.fillStyle = '#b8c8dc';
    for (var btn = 0; btn < 2; btn++) g.fillRect(x - 0.5, ty + 4.1 + btn * 2.2, 1, 1);
    g.fillStyle = '#20262e';
    g.fillRect(x - face * 0.7, ty + 7, 1.7, 2.9);
    g.fillStyle = '#ffe8a0';
    g.fillRect(x - face * 0.7 + 0.45, ty + 7.2, 0.8, 0.7);
    /* luz de contorno */
    g.fillStyle = 'rgba(150,200,240,0.22)';
    g.fillRect(x - 5.3, ty + 0.9, 0.8, 8.8);

    /* ---------- braços ---------- */
    if (aiming) {
      var hxx = x + ax * 8.2;
      var hyy = y - 7.6 + bob + ay * 8.2;
      g.strokeStyle = '#2c3c60';
      g.lineWidth = 2.8;
      g.beginPath();
      g.moveTo(x + face * 1.8, y - 8.6 + bob);
      g.lineTo(hxx, hyy);
      g.stroke();
      g.strokeStyle = '#e8b48f';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(hxx - ax * 1.4, hyy - ay * 1.4);
      g.lineTo(hxx, hyy);
      g.stroke();
      /* mão de apoio */
      g.fillStyle = '#e8b48f';
      g.fillRect(x + face * 0.8, y - 6.4 + bob, 2, 1.6);
      /* pistola */
      g.save();
      g.translate(hxx + ax * 1.6, hyy + ay * 1.6);
      g.rotate(p.aim);
      g.fillStyle = '#0e1219';
      g.fillRect(-1.2, -1.8, 6, 3.2);
      g.fillStyle = '#3e4a58';
      g.fillRect(0.4, -1.2, 4.4, 1.5);
      g.fillStyle = '#0a0d12';
      g.fillRect(-1.2, 0.5, 2.1, 2.4);
      g.fillStyle = '#e8c25a';
      g.fillRect(0.2, -0.6, 0.8, 0.7);
      g.restore();
      if (p.muzzle > 0) {
        g.globalAlpha = (p.muzzle / 0.06) * 0.9;
        fillCircle(g, hxx + ax * 5.4, hyy + ay * 5.4, 3.6, '#ffe08a');
        fillCircle(g, hxx + ax * 6.2, hyy + ay * 6.2, 1.9, '#fff6d0');
        g.globalAlpha = flash ? 0.55 : 1;
      }
    } else {
      /* braço da frente */
      g.fillStyle = '#2c3c60';
      g.fillRect(x + face * 2.6, ty + 2.6, 2.2, 4.6);
      g.fillStyle = '#e8b48f';
      g.fillRect(x + face * 2.6, ty + 6.7, 2.2, 1.7);
      /* braço de trás */
      g.fillStyle = '#22304e';
      g.fillRect(x - face * 4.8, ty + 2.6, 2.1, 4.4);
      g.fillStyle = '#d8a47e';
      g.fillRect(x - face * 4.8, ty + 6.5, 2.1, 1.6);
      /* faixa de ombro */
      g.fillStyle = '#e8c25a';
      g.fillRect(x + face * 2.6, ty + 2.3, 2.2, 0.7);
    }

    /* ---------- cabeça ---------- */
    var hcy = y - 17.6 + bob;
    /* pescoço */
    g.fillStyle = '#d8a47e';
    g.fillRect(x - 1.3, hcy + 4.2, 2.6, 2.4);
    /* rosto */
    fillEllipse(g, x + face * 1.1, hcy, 4.4, 5.1, '#eab68f');
    fillEllipse(g, x + face * 1.1, hcy + 1.6, 4.1, 3.2, '#e2ab83');
    /* orelha */
    fillCircle(g, x - face * 3.4, hcy + 0.6, 1.4, '#dca780');
    /* franja */
    fillCircle(g, x + face * 0.6, hcy - 4.6, 4.7, '#2b1a1d');
    fillRect(g, x - face * 3.2, hcy - 5.4, 6.4, 1.9, '#2b1a1d');
    fillCircle(g, x + face * 4.2, hcy - 2.2, 2.2, '#241619');
    /* mecha lateral */
    fillCircle(g, x - face * 3.6, hcy + 1.2, 2, '#2b1a1d');
    /* olhos */
    g.fillStyle = '#241416';
    g.fillRect(x + face * 0.5, hcy - 0.8, 1.3, 1.9);
    g.fillRect(x + face * 2.7, hcy - 0.8, 1.3, 1.9);
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillRect(x + face * 0.9, hcy - 0.6, 0.5, 0.5);
    g.fillRect(x + face * 3.1, hcy - 0.6, 0.5, 0.5);
    /* sobrancelhas */
    g.fillStyle = '#3a2326';
    g.fillRect(x + face * 0.4, hcy - 2.3, 1.5, 0.6);
    g.fillRect(x + face * 2.6, hcy - 2.3, 1.5, 0.6);
    /* nariz e boca */
    g.fillStyle = '#c99070';
    g.fillRect(x + face * 2.3, hcy + 1.3, 0.9, 0.8);
    g.fillStyle = '#8a4a4a';
    g.fillRect(x + face * 1.2, hcy + 3.1, 1.7, 0.6);
    /* lábios, sombra e sujeira */
    g.fillStyle = '#b85e5e';
    g.fillRect(x + face * 1.3, hcy + 3.5, 1.5, 0.5);
    g.fillStyle = 'rgba(90,50,50,0.25)';
    g.fillRect(x + face * 1.4, hcy - 3.2, 3.4, 0.7);
    g.fillStyle = 'rgba(60,45,35,0.35)';
    g.fillRect(x + face * 3.1, hcy + 1.8, 1.2, 0.6);
    /* brilho do cabelo */
    g.fillStyle = 'rgba(130,86,86,0.45)';
    g.fillRect(x + face * 2.2, hcy - 4.4, 1.4, 0.7);
    g.fillStyle = 'rgba(110,70,70,0.35)';
    g.fillRect(x - face * 3.2, hcy + 0.8, 1, 1.6);

    /* ---------- quepe ---------- */
    g.fillStyle = '#1b2740';
    g.fillRect(x - 3.4 + face * 0.9, hcy - 7.3, 7, 2.6);
    g.fillStyle = '#131c2e';
    g.fillRect(x - 3.4 + face * 0.9, hcy - 5.2, 7, 0.8);
    g.fillStyle = '#0b0f16';
    g.fillRect(x + face * 1.7, hcy - 4.7, 4.6, 1.1);
    g.fillStyle = '#e8c25a';
    g.fillRect(x - 0.1 + face * 0.9, hcy - 6.8, 1.7, 1.5);
    g.fillStyle = '#fff0b0';
    g.fillRect(x - 0.1 + face * 0.9, hcy - 6.8, 0.8, 0.7);

    g.globalAlpha = 1;
  }

  function drawZombie(g, e, t) {
    var hurt = e.flash > 0;
    var wt = e.walkT * 6.5 + e.seed;
    var bob = Math.sin(wt) * (e.awake ? 1.1 : 0.5);
    var step = e.awake ? Math.sin(wt) : Math.sin(t * 1.4 + e.seed) * 0.25;
    var lean = Math.sin(wt * 0.5 + e.seed) * 0.8;
    var face = Math.cos(e.aim) >= 0 ? 1 : -1;
    var wind = e.atkWind > 0 ? clamp(e.atkWind / Math.max(0.01, e.windup || 0.35), 0, 1) : 0;
    var reach = wind * 3.4;
    var ax = Math.cos(e.aim), ay = Math.sin(e.aim);

    var ol = '#12160f';
    var skinD = hurt ? '#c9c2a6' : '#586a4c';
    var skin = hurt ? '#efe7cd' : '#7e9168';
    var skinL = hurt ? '#fff7df' : '#a0b285';
    var bone = hurt ? '#fff8e4' : '#d4ccab';
    var clothD = hurt ? '#7c7560' : '#2b3129';
    var cloth = hurt ? '#9a927a' : '#404736';
    var clothL = hurt ? '#b2aa92' : '#555d49';
    var pants = hurt ? '#6e6654' : '#282b22';
    var boot = hurt ? '#4e483c' : '#191c15';
    var gore = '#5c1414';
    var blood = '#861c1c';
    var bx = e.x + lean * 0.4;

    drawShadow(g, e.x, e.y + 8, 7.8, 2.9, 0.38);

    /* pernas rasgadas, passos irregulares */
    var lb = bx - 4.4 + step * 0.9;
    var lf = bx + 0.6 - step * 0.9;
    g.fillStyle = ol;
    g.fillRect(lb - 0.4, e.y - 0.8, 4.2, 8.6);
    g.fillRect(lf - 0.4, e.y - 0.8, 4.2, 8.6);
    g.fillStyle = pants;
    g.fillRect(lb, e.y - 0.2, 3.3, 6.4);
    g.fillRect(lf + 0.6, e.y - 0.2, 3.3, 6.4);
    g.fillStyle = skinD;
    g.fillRect(lf + 0.9, e.y + 4.4, 2.6, 2.6);
    g.fillStyle = boot;
    g.fillRect(lb - 0.4 + face * 0.6, e.y + 6.2, 4.4, 1.9);
    g.fillRect(lf + 0.3 + face * 0.8, e.y + 6.2, 3.8, 1.9);
    g.fillStyle = skin;
    g.fillRect(lf + 0.4 + face * 2.4, e.y + 7.1, 1.7, 1);
    g.fillStyle = clothD;
    g.fillRect(lb + 0.4, e.y + 2.2, 2.4, 0.8);
    g.fillRect(lf + 1, e.y + 3.2, 2.4, 0.8);
    g.fillStyle = 'rgba(120,22,22,0.8)';
    g.fillRect(lf + 1.6, e.y + 1.4, 0.8, 2.4);

    /* braço de trás, pendurado */
    g.lineCap = 'round';
    g.strokeStyle = ol; g.lineWidth = 4.2;
    g.beginPath();
    g.moveTo(bx - face * 4.4, e.y - 9.4 + bob);
    g.lineTo(bx - face * 6.6, e.y - 4.6 + bob);
    g.lineTo(bx - face * 6.2, e.y - 1.8 + bob);
    g.stroke();
    g.strokeStyle = skinD; g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(bx - face * 4.4, e.y - 9.4 + bob);
    g.lineTo(bx - face * 6.4, e.y - 4.6 + bob);
    g.lineTo(bx - face * 6, e.y - 2.2 + bob);
    g.stroke();
    fillCircle(g, bx - face * 6.1, e.y - 1.6 + bob, 2.1, skinD);

    /* tronco */
    fillEllipse(g, bx, e.y - 6.4 + bob, 7.4, 8.6, ol);
    g.fillStyle = ol;
    g.fillRect(bx - 6.6, e.y - 12 + bob, 13.2, 11.6);
    fillEllipse(g, bx, e.y - 6.4 + bob, 6.4, 7.6, clothD);
    g.fillStyle = cloth;
    g.fillRect(bx - 5.4, e.y - 11.4 + bob, 10.8, 10.2);
    fillEllipse(g, bx, e.y - 6.8 + bob, 5.3, 6.6, cloth);

    /* ombro exposto e manga rasgada */
    g.fillStyle = skinD;
    g.fillRect(bx + face * 3.6, e.y - 10.4 + bob, 3.4, 3.2);
    g.fillStyle = skin;
    g.fillRect(bx + face * 3.9, e.y - 10 + bob, 2.6, 2.4);
    g.fillStyle = clothD;
    g.fillRect(bx + face * 5.8, e.y - 9 + bob, 1.4, 1.8);
    g.fillRect(bx - face * 5.2, e.y - 8.2 + bob, 1.4, 1.6);

    /* barriga aberta e costelas */
    fillEllipse(g, bx + face * 1.4, e.y - 5 + bob, 3.4, 4.2, gore);
    g.fillStyle = blood;
    g.fillRect(bx + face * 0.4, e.y - 7.4 + bob, 1.4, 4.8);
    g.strokeStyle = bone; g.lineWidth = 1.1;
    for (var rib = 0; rib < 3; rib++) {
      g.beginPath();
      g.moveTo(bx + face * 0.2, e.y - 8.2 + rib * 1.7 + bob);
      g.quadraticCurveTo(bx + face * 3.4, e.y - 8.6 + rib * 1.7 + bob,
        bx + face * 3, e.y - 7.2 + rib * 1.7 + bob);
      g.stroke();
    }

    /* barra rasgada da camisa */
    g.fillStyle = pants;
    for (var hem = 0; hem < 4; hem++) {
      var hp = bx - 5 + hem * 2.8;
      g.beginPath();
      g.moveTo(hp, e.y - 1.4 + bob);
      g.lineTo(hp + 1.4, e.y + 0.6 + bob);
      g.lineTo(hp + 2.8, e.y - 1.4 + bob);
      g.closePath(); g.fill();
    }

    /* luz, dobras e pescoço exposto */
    g.fillStyle = clothL;
    g.fillRect(bx - 5.4, e.y - 11.4 + bob, 1.7, 9.8);
    g.fillRect(bx - 4.8, e.y - 11.4 + bob, 9.6, 1.1);
    g.fillStyle = clothD;
    g.fillRect(bx + 3.6, e.y - 10 + bob, 1.2, 8.4);
    fillRect(g, bx - 1.8, e.y - 13.6 + bob, 3.6, 3, skinD);
    g.fillStyle = gore;
    g.fillRect(bx - 1.4, e.y - 13.2 + bob, 2.8, 1.2);

    /* cabeça pendida, mandíbula aberta */
    var hx = bx + face * 0.8 + lean * 0.5;
    var hy = e.y - 16.4 + bob;
    fillEllipse(g, hx, hy, 4.6, 4.8, ol);
    fillEllipse(g, hx, hy, 3.8, 4, skin);
    fillEllipse(g, hx - face * 1.1, hy + 0.2, 1.5, 2.8, skinD);
    fillEllipse(g, hx + face * 0.6, hy - 1.2, 2.6, 2.4, skinL);

    /* cabelo e pele apodrecida */
    g.fillStyle = '#2c3327';
    g.fillRect(hx - 3.4, hy - 4.2, 3.2, 1.8);
    g.fillRect(hx - 4, hy - 3.2, 1.6, 2.2);
    g.fillRect(hx + 1.4, hy - 3.8, 2.2, 1.2);
    fillEllipse(g, hx - face * 4.2, hy + 0.6, 1.3, 1.7, skinD);

    /* órbitas fundas, sobrancelha e brilho */
    g.fillStyle = skinD;
    g.fillRect(hx - 3, hy - 2.4, 6, 1);
    g.fillStyle = '#1d0c0c';
    g.beginPath();
    g.moveTo(hx - 2.7, hy - 1.5);
    g.lineTo(hx - 0.9, hy - 1.2);
    g.lineTo(hx - 0.9, hy + 0.1);
    g.lineTo(hx - 2.5, hy - 0.3);
    g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(hx + 0.7, hy - 1.2);
    g.lineTo(hx + 2.5, hy - 1.5);
    g.lineTo(hx + 2.4, hy - 0.3);
    g.lineTo(hx + 0.8, hy + 0.1);
    g.closePath(); g.fill();
    g.fillStyle = hurt ? '#ffe6b8' : '#e0b45c';
    g.fillRect(hx - 2, hy - 0.65, 0.6, 0.5);
    g.fillRect(hx + 1.1, hy - 0.65, 0.6, 0.5);

    /* nariz, ferida e sangue */
    g.fillStyle = '#3a2018';
    g.fillRect(hx + face * 0.4, hy + 0.5, 1, 0.9);
    g.fillStyle = gore;
    g.fillRect(hx + face * 1.6, hy - 3.4, 1.8, 1.2);
    g.fillStyle = blood;
    g.fillRect(hx + face * 2.2, hy - 2.4, 0.6, 1.6);

    /* boca escancarada, dentes e língua */
    g.fillStyle = '#2a0808';
    g.fillRect(hx - 2.4 + face * 0.3, hy + 2.2, 4.8, 1.9 + wind * 1.2);
    g.fillStyle = bone;
    g.fillRect(hx - 2 + face * 0.3, hy + 2.2, 0.8, 0.9);
    g.fillRect(hx - 0.4 + face * 0.3, hy + 2.2, 0.8, 0.9);
    g.fillRect(hx + 1.2 + face * 0.3, hy + 2.2, 0.8, 0.9);
    g.fillStyle = '#6e1c1c';
    g.fillRect(hx - 0.9 + face * 0.6, hy + 3.3, 2.1 + wind, 1);
    g.fillStyle = skinD;
    g.fillRect(hx - 2.2 + face * 0.8, hy + 4.1, 4.2, 1.4);
    g.fillStyle = '#4a1616';
    g.fillRect(hx - 1.6 + face * 0.8, hy + 4.2, 3.2, 0.6);
    g.fillStyle = bone;
    g.fillRect(hx - 1.4 + face * 0.8, hy + 4.1, 0.6, 0.6);
    g.fillRect(hx + 0.6 + face * 0.8, hy + 4.1, 0.6, 0.6);
    g.fillStyle = blood;
    g.fillRect(hx + face * 1.8, hy + 3.2, 0.7, 3);

    /* braço da frente, alcançando */
    var sx = bx + face * 3.6, sy = e.y - 10.6 + bob;
    var ex = sx + ax * (4.4 + reach * 0.4), ey = sy + ay * (4.4 + reach * 0.4);
    var wx = sx + ax * (8.8 + reach), wy = sy + ay * (8.8 + reach);
    g.strokeStyle = ol; g.lineWidth = 4.4;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(wx, wy); g.stroke();
    g.strokeStyle = skinD; g.lineWidth = 3;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
    g.strokeStyle = skin; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(ex, ey); g.lineTo(wx, wy); g.stroke();

    /* osso exposto no antebraço */
    g.strokeStyle = bone; g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(ex, ey);
    g.lineTo(ex + (wx - ex) * 0.55, ey + (wy - ey) * 0.55);
    g.stroke();
    fillCircle(g, ex, ey, 1.8, skinD);
    fillCircle(g, wx, wy, 2.2, skin);

    /* dedos e sangue */
    g.strokeStyle = skinD; g.lineWidth = 0.9;
    for (var f = -1; f <= 1; f++) {
      var fa = e.aim + f * 0.34;
      g.beginPath();
      g.moveTo(wx, wy);
      g.lineTo(wx + Math.cos(fa) * 3.2, wy + Math.sin(fa) * 3.2);
      g.stroke();
    }
    g.fillStyle = blood;
    g.fillRect(wx - 0.6, wy + 0.4, 1.2, 1.4);
  }

  function drawZombieDog(g, e, t) {
    var hurt = e.flash > 0;
    var face = Math.cos(e.aim) >= 0 ? 1 : -1;
    var wind = e.atkWind > 0 ? clamp(1 - e.atkWind / Math.max(0.01, e.windup || 0.3), 0, 1) : 0;
    var lunge = e.dash > 0 ? 1 : 0;
    var gait = e.moving ? Math.sin(e.walkT * 13 + e.seed) : Math.sin(t * 2 + e.seed) * 0.25;
    var bob = e.moving ? Math.sin(e.walkT * 26 + e.seed) * 0.8 : Math.sin(t * 1.8 + e.seed) * 0.3;
    var jaw = 0.7 + wind * 1.8 + lunge * 1.1;
    var x = e.x, y = e.y + bob;

    var hideD = hurt ? '#d8ccb0' : '#4c5b42';
    var hide = hurt ? '#f2e8cc' : '#788a62';
    var hideL = hurt ? '#fff8e0' : '#a2b488';
    var rot = hurt ? '#e8dcc4' : '#44503a';
    var gore = hurt ? '#ffd8d0' : '#6e1424';
    var bone = hurt ? '#fff8e8' : '#d8c9a6';
    var eyeC = hurt ? '#fff0d0' : '#ff8a2a';
    var eyeD = hurt ? '#ffb090' : '#7a2208';

    drawShadow(g, e.x, e.y + 5, 12.5, 3.4, 0.38);
    g.lineCap = 'round';

    /* cauda mutante grossa e curvada */
    var tailSwing = Math.sin(t * 3.2 + e.seed) * 2.2 + gait * 1.4;
    g.strokeStyle = hideD; g.lineWidth = 4.4;
    g.beginPath();
    g.moveTo(x - face * 11, y - 7.6);
    g.quadraticCurveTo(x - face * 16, y - 8 + tailSwing, x - face * 19, y - 13 + tailSwing);
    g.stroke();
    g.strokeStyle = hide; g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(x - face * 11, y - 7.6);
    g.quadraticCurveTo(x - face * 16, y - 8 + tailSwing, x - face * 19, y - 13 + tailSwing);
    g.stroke();
    g.fillStyle = bone;
    g.beginPath();
    g.moveTo(x - face * 19, y - 13.4 + tailSwing);
    g.lineTo(x - face * 21.6, y - 16.4 + tailSwing);
    g.lineTo(x - face * 18.4, y - 11.8 + tailSwing);
    g.fill();
    fillCircle(g, x - face * 19, y - 13 + tailSwing, 1.5, gore);

    /* pata com garras */
    function dogLeg(ox, oy, phase, shade, wid) {
      var sw = Math.sin(e.walkT * 13 + e.seed + phase);
      var lift = Math.max(0, Math.cos(e.walkT * 13 + e.seed + phase)) * 1.2;
      var kx = ox + face * sw * 2.2;
      var ky = oy + 2.8 - lift * 0.5;
      var fx = kx + face * sw * 1.4;
      var fy = y + 4.6 - lift;
      g.strokeStyle = shade; g.lineWidth = wid;
      g.beginPath();
      g.moveTo(ox, oy);
      g.lineTo(kx, ky);
      g.lineTo(fx, fy);
      g.stroke();
      g.fillStyle = bone;
      for (var c = -1; c <= 1; c++) {
        g.beginPath();
        g.moveTo(fx, fy);
        g.lineTo(fx + face * 2.2 + c * 0.9, fy + 1.4);
        g.lineTo(fx + face * 0.4, fy + 0.4);
        g.fill();
      }
    }

    /* patas do lado distante */
    dogLeg(x + face * 7.6, y - 7.4, Math.PI, hideD, 2.6);
    dogLeg(x - face * 7.2, y - 7.6, 0, hideD, 2.8);

    /* tronco alongado */
    fillEllipse(g, x, y - 6.6, 12.6, 5.6, hideD);
    fillEllipse(g, x, y - 7.2, 11.4, 4.8, hide);
    fillEllipse(g, x + face * 2, y - 8, 8, 3.2, hideL);

    /* barriga rasgada, costelas e mancha de podridão */
    fillEllipse(g, x - face * 4.6, y - 8.4, 4.2, 2.6, rot);
    fillEllipse(g, x + face * 1.2, y - 5.2, 4.8, 3.1, gore);
    g.strokeStyle = bone; g.lineWidth = 1.2;
    for (var rb = 0; rb < 4; rb++) {
      var ry = y - 8.2 + rb * 1.45;
      g.beginPath();
      g.moveTo(x - face * 2.4, ry + 0.8);
      g.quadraticCurveTo(x + face * 1.2, ry - 0.9, x + face * 4.2, ry + 0.1);
      g.stroke();
    }
    for (var vb = 0; vb < 4; vb++) {
      fillCircle(g, x - face * 4.2 + face * vb * 2.7, y - 9.2, 0.75, bone);
    }

    /* coluna exposta e espinhos de osso */
    g.fillStyle = bone;
    for (var sp = 0; sp < 5; sp++) {
      var sx = x - face * 5.5 + face * sp * 2.6;
      g.beginPath();
      g.moveTo(sx - 1.2, y - 9.4);
      g.lineTo(sx - face * 0.9, y - 13.2 - (sp % 2) * 1.4);
      g.lineTo(sx + 1.2, y - 9.4);
      g.fill();
    }
    fillCircle(g, x - face * 3, y - 8.6, 1.3, rot);
    fillCircle(g, x + face * 3.4, y - 9, 1.1, rot);

    /* feridas e sangue */
    g.fillStyle = 'rgba(120,20,30,0.9)';
    g.fillRect(x - face * 7, y - 6.4, 1.6, 2.8);
    g.fillRect(x + face * 5.6, y - 4.4, 1.2, 2);

    /* patas do lado próximo */
    dogLeg(x + face * 7.6, y - 7.4, 0, hide, 2.2);
    dogLeg(x - face * 7.2, y - 7.6, Math.PI, hide, 2.4);

    /* pescoço e cabeça */
    var hx = x + face * 12.6 + face * wind * 1.6;
    var hy = y - 7.2 - wind * 0.6;
    fillEllipse(g, x + face * 9.4, y - 8.4, 5.2, 4.6, hideD);
    fillEllipse(g, x + face * 9.6, y - 8.6, 4.2, 3.6, hide);
    fillEllipse(g, hx, hy, 5.8, 4.8, hideD);
    fillEllipse(g, hx + face * 0.6, hy - 0.3, 4.6, 3.7, hide);
    fillEllipse(g, hx + face * 1.3, hy - 1.4, 2.8, 2, hideL);

    /* orelhas rasgadas */
    g.fillStyle = hideD;
    g.beginPath();
    g.moveTo(hx - face * 2.4, hy - 3.4);
    g.lineTo(hx - face * 4.2, hy - 7.6);
    g.lineTo(hx - face * 0.6, hy - 4.4);
    g.fill();
    g.beginPath();
    g.moveTo(hx + face * 1.2, hy - 3.8);
    g.lineTo(hx + face * 3.8, hy - 6.8);
    g.lineTo(hx + face * 3.2, hy - 2.8);
    g.fill();
    /* orelha rasgada */
    g.fillStyle = '#1a1410';
    g.beginPath();
    g.moveTo(hx + face * 2.8, hy - 5.6);
    g.lineTo(hx + face * 3.4, hy - 4.6);
    g.lineTo(hx + face * 2.5, hy - 4.2);
    g.fill();

    /* focinho, mandíbula e dentes */
    var mx = hx + face * 4.6;
    var my = hy + 0.8;
    fillEllipse(g, mx, my, 3.8, 2.3, hideD);
    fillEllipse(g, mx + face * 0.5, my - 0.3, 3, 1.7, hide);
    fillEllipse(g, mx + face * 1.1, my - 1.7, 1.6, 1.1, '#120608');

    /* boca escancarada */
    var mouthY = hy + 1.2;
    fillEllipse(g, hx + face * 3.8, mouthY + 0.9 + jaw, 4.2, 1 + jaw * 0.75, '#1c0408');
    fillEllipse(g, hx + face * 3.8, mouthY + 1.4 + jaw, 3.2, 0.7 + jaw * 0.4, gore);
    g.fillStyle = bone;
    for (var tt = 0; tt < 5; tt++) {
      g.beginPath();
      g.moveTo(hx + face * (1.2 + tt * 1.35), mouthY + 0.4);
      g.lineTo(hx + face * (1.2 + tt * 1.35), mouthY + 1.5);
      g.lineTo(hx + face * (1.85 + tt * 1.35), mouthY + 0.4);
      g.fill();
    }
    for (var bt = 0; bt < 4; bt++) {
      g.beginPath();
      g.moveTo(hx + face * (1.8 + bt * 1.5), mouthY + 1 + jaw * 1.5);
      g.lineTo(hx + face * (1.8 + bt * 1.5), mouthY + 2.3 + jaw * 1.5);
      g.lineTo(hx + face * (2.4 + bt * 1.5), mouthY + 1 + jaw * 1.5);
      g.fill();
    }
    g.strokeStyle = '#9a3040'; g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(hx + face * 4, mouthY + 1.2);
    g.lineTo(hx + face * 5.2, mouthY + 2.4 + jaw);
    g.stroke();
    /* baba escorrendo */
    g.strokeStyle = 'rgba(210,210,180,0.7)'; g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(hx + face * 3.2, mouthY + 2.2 + jaw);
    g.lineTo(hx + face * 3.6, mouthY + 4.8 + jaw);
    g.stroke();
    fillCircle(g, hx + face * 3.6, mouthY + 5 + jaw, 0.55, 'rgba(210,210,180,0.7)');

    /* olho mutante e segundo olho atrofiado */
    var ex = hx + face * 1.9, ey = hy - 1.5;
    g.globalAlpha = 0.35 + 0.25 * Math.sin(t * 9 + e.seed);
    fillCircle(g, ex, ey, 2.8, '#ff4a1a');
    g.globalAlpha = 1;
    fillEllipse(g, ex, ey, 1.5, 1.2, eyeD);
    fillEllipse(g, ex, ey, 1, 0.8, eyeC);
    g.fillStyle = '#120004';
    g.fillRect(ex - 0.2 + face * 0.3, ey - 0.7, 0.55, 1.4);
    fillCircle(g, hx - face * 2.4, hy - 0.8, 1.1, eyeD);
    fillCircle(g, hx - face * 2.4, hy - 0.8, 0.6, eyeC);

    /* coleira rasgada com plaqueta */
    g.strokeStyle = hurt ? '#c8b8a0' : '#5a1a1e'; g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(hx - face * 2.6, hy + 2.8);
    g.lineTo(hx + face * 2.4, hy + 3.4);
    g.stroke();
    fillCircle(g, hx + face * 0.4, hy + 3.7, 0.9, bone);

    /* tumor pulsante no ombro */
    g.globalAlpha = 0.55 + 0.35 * Math.sin(t * 7 + e.seed);
    fillCircle(g, x + face * 4.8, y - 9.2, 1.8, '#a83a5a');
    g.globalAlpha = 1;
    fillCircle(g, x + face * 4.8, y - 9.2, 0.7, '#ff6a8a');
  }

  function drawCrawler(g, e, t) {
    var w = Math.sin(e.walkT * 9 + e.seed) * 1.8;
    var hurt = e.flash > 0;
    var skin = hurt ? '#e2dcc4' : '#7e8f6d';
    var shade = hurt ? '#b4ad96' : '#586848';
    var ax = Math.cos(e.aim), ay = Math.sin(e.aim);

    drawShadow(g, e.x, e.y + 5, 8.4, 2.6, 0.32);
    g.globalAlpha = e.dead ? 0.7 : 1;

    /* corpo alongado */
    fillEllipse(g, e.x, e.y + 1, 8, 4.6, 'rgba(10,14,10,0.5)');
    fillEllipse(g, e.x - 0.5, e.y + 0.8, 7.2, 4, shade);
    fillEllipse(g, e.x - 0.5, e.y, 6.8, 3.5, skin);
    /* costelas expostas */
    g.fillStyle = hurt ? '#fff4da' : '#c6c1a4';
    for (var r = 0; r < 3; r++) {
      g.fillRect(e.x - 2 + r * 1.7, e.y - 2.2, 1.2, 2.6);
    }
    /* espinhos dorsais */
    g.fillStyle = '#3e4a34';
    for (var sp = 0; sp < 3; sp++) {
      g.fillRect(e.x - 3.5 + sp * 2.6, e.y - 3.4 - (sp % 2) * 0.8, 1.1, 2.2);
    }
    /* patas dianteiras longas */
    g.lineCap = 'round';
    g.strokeStyle = shade; g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(e.x + 2, e.y + 0.6);
    g.lineTo(e.x + 4 + ax * 3.4, e.y + 1 + ay * 2.6);
    g.lineTo(e.x + 3 + ax * 7, e.y + 2.6 + ay * 5 + w * 0.4);
    g.stroke();
    g.beginPath();
    g.moveTo(e.x - 3, e.y + 0.6);
    g.lineTo(e.x - 5 + ax * 2.6, e.y + 1.2 + ay * 2);
    g.lineTo(e.x - 4 + ax * 6, e.y + 3 + ay * 4.6 - w * 0.4);
    g.stroke();
    g.strokeStyle = skin; g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(e.x + 2, e.y + 0.4);
    g.lineTo(e.x + 4 + ax * 3.4, e.y + 0.8 + ay * 2.6);
    g.lineTo(e.x + 3 + ax * 7, e.y + 2.4 + ay * 5 + w * 0.4);
    g.stroke();
    g.beginPath();
    g.moveTo(e.x - 3, e.y + 0.4);
    g.lineTo(e.x - 5 + ax * 2.6, e.y + 1 + ay * 2);
    g.lineTo(e.x - 4 + ax * 6, e.y + 2.8 + ay * 4.6 - w * 0.4);
    g.stroke();
    /* garras */
    g.strokeStyle = '#d8cfb0'; g.lineWidth = 0.8;
    for (var c = -1; c <= 1; c++) {
      g.beginPath();
      g.moveTo(e.x + 3 + ax * 7, e.y + 2.6 + ay * 5 + w * 0.4);
      g.lineTo(e.x + 3 + Math.cos(e.aim + c * 0.4) * 10,
        e.y + 2.6 + Math.sin(e.aim + c * 0.4) * 7 + w * 0.4);
      g.stroke();
    }

    /* cabeça / crânio */
    var hx = e.x + ax * 5.5, hy = e.y - 1 + ay * 3.2;
    fillCircle(g, hx, hy, 3.4, 'rgba(10,14,10,0.5)');
    fillCircle(g, hx, hy, 3, skin);
    fillCircle(g, hx - 1, hy + 0.4, 2.2, shade);
    /* mandíbula */
    g.fillStyle = hurt ? '#fff0d8' : '#d8d0b4';
    g.fillRect(hx - 1.8, hy + 1.8, 3.6, 1.1);
    g.fillStyle = '#380c0c';
    g.fillRect(hx - 1.6, hy + 1.4, 3.2, 1.2);
    /* olhos */
    g.fillStyle = '#2a0808';
    g.fillRect(hx - 1.4, hy - 0.8, 1.1, 1.2);
    g.fillRect(hx + 0.4, hy - 0.8, 1.1, 1.2);
    g.fillStyle = hurt ? '#ffe2a8' : '#ff5a3a';
    g.fillRect(hx - 1.1, hy - 0.5, 0.5, 0.5);
    g.fillRect(hx + 0.7, hy - 0.5, 0.5, 0.5);

    g.globalAlpha = 1;
  }

  function drawQueen(g, e, t) {
    var hurt = e.flash > 0;
    var air = e.airOff || 0;
    var pulse = 0.5 + Math.sin(t * 5 + e.seed) * 0.5;
    var bob = Math.sin(t * 2.2 + e.seed) * 1.4;
    var windKind = e.qKind || '';
    var webWind = windKind === 'web';
    var summonWind = windKind === 'summon';
    var windMax = windKind === 'pounce' ? 0.76 : summonWind ? 0.88 : webWind ? 0.6 : 0.58;
    var wind = e.atkWind > 0 ? clamp(1 - e.atkWind / windMax, 0, 1) : 0;
    var charge = (e.dash > 0 || e.qLeapT > 0) ? 1 : 0;
    var swell = 1 + wind * 0.1 + Math.sin(t * 3 + e.seed) * 0.015;

    var shellD = hurt ? '#4c3a52' : '#1b101f';
    var shell = hurt ? '#b89cbc' : '#3a2342';
    var shellL = hurt ? '#e6d6ea' : '#63406e';
    var fleshD = hurt ? '#d8b4bc' : '#471d34';
    var flesh = hurt ? '#f4dce2' : '#7a3352';
    var bone = hurt ? '#fff6de' : '#d2c4a2';
    var acidD = hurt ? '#e4ffac' : (webWind ? '#8a9ab0' : summonWind ? '#7a3c8a' : '#5e8c2c');
    var acid = hurt ? '#fbffd2' : (webWind ? '#dfe8ff' : summonWind ? '#c58ae0' : '#b8ea5c');
    var glow = 0.32 + pulse * 0.4 + wind * 0.22 + (e.qEnraged ? 0.14 : 0);

    var shadowScale = 1 - Math.min(0.42, air / 130);
    drawShadow(g, e.x, e.y + 16, (31 + swell * 3) * shadowScale, 10 * shadowScale, 0.4 * shadowScale);

    g.save();
    g.translate(e.x, e.y + bob - air);
    g.rotate(e.aim);
    g.scale(swell, swell);

    /* oito patas articuladas */
    g.lineCap = 'round';
    for (var side = -1; side <= 1; side += 2) {
      for (var i = 0; i < 4; i++) {
        var bx = 11 - i * 6.4;
        var phase = e.walkT * 6.4 + i * 0.9 + (side > 0 ? 0 : Math.PI);
        var stride = Math.sin(phase) * (2.2 + charge * 1.6);
        var lift = Math.max(0, Math.cos(phase)) * 1.3;
        var kx = bx + 1.6 + stride * 0.45;
        var ky = side * (11 + i * 0.9);
        var fx = bx + 6.6 + stride;
        var fy = side * (19 + i * 1.6) - lift;

        g.strokeStyle = shellD; g.lineWidth = 4.4;
        g.beginPath(); g.moveTo(bx, side * 6.5); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
        g.strokeStyle = shell; g.lineWidth = 2.8;
        g.beginPath(); g.moveTo(bx, side * 6.5); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
        g.strokeStyle = shellL; g.lineWidth = 0.8;
        g.beginPath(); g.moveTo(bx + 0.8, side * 6.5); g.lineTo(kx + 0.5, ky); g.stroke();

        fillCircle(g, fx, fy, 1.9, shellD);
        g.strokeStyle = bone; g.lineWidth = 0.9;
        g.beginPath();
        g.moveTo(fx, fy);
        g.lineTo(fx + 3.4, fy + side * 1.6);
        g.stroke();
      }
    }

    /* abdômen inflado */
    fillEllipse(g, -9, 0, 20.5, 15.6, shellD);
    fillEllipse(g, -9, 0, 18.8, 14.2, shell);
    g.strokeStyle = shellL; g.lineWidth = 0.9;
    for (var pl = 0; pl < 4; pl++) {
      g.beginPath();
      g.ellipse(-9, 0, 16.2 - pl * 3.1, 12.6 - pl * 2.4, 0, -1.25, 1.25);
      g.stroke();
    }

    /* espinhos da carapaça */
    g.strokeStyle = bone; g.lineWidth = 1.2;
    for (var sp = 0; sp < 7; sp++) {
      var sa = -1.85 + sp * 0.62;
      var spx = -9 + Math.cos(sa) * 17.6;
      var spy = Math.sin(sa) * 13.4;
      g.beginPath();
      g.moveTo(spx, spy);
      g.lineTo(-9 + Math.cos(sa) * 24.5, Math.sin(sa) * 19.5);
      g.stroke();
    }

    /* sacos de ácido */
    var sacs = [[-14, -6.4], [-14, 6.4], [-4, -9.2], [-4, 9.2]];
    for (var sc = 0; sc < sacs.length; sc++) {
      var sx = sacs[sc][0], sy = sacs[sc][1];
      g.globalAlpha = 0.45 + pulse * 0.35;
      fillCircle(g, sx, sy, 3.8, acidD);
      g.globalAlpha = 1;
      fillCircle(g, sx, sy, 2.5, acid);
      fillCircle(g, sx - 1, sy - 1, 1, '#f2ffc0');
    }

    /* núcleo exposto, pulsando sob a carapaça rachada */
    g.globalAlpha = glow;
    fillCircle(g, -2, 0, 13.5, '#ff3a3a');
    g.globalAlpha = 1;
    fillEllipse(g, -2, 0, 8.6, 7.4, '#3a060c');
    fillEllipse(g, -2, 0, 7.2, 6.2, '#8e1018');
    fillEllipse(g, -2, 0, 5.4, 4.6, hurt ? '#fff0e0' : '#d8323a');
    fillEllipse(g, -2, 0, 3.4, 2.9, hurt ? '#ffffff' : '#ff8a62');
    fillCircle(g, -3.4, -1.3, 1.3, '#ffe4c0');
    g.strokeStyle = '#240406'; g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(-8.5, -4.2); g.lineTo(-5.6, -1.6); g.lineTo(-7.2, 2.2);
    g.moveTo(2.4, -4.8); g.lineTo(0.6, -1.2); g.lineTo(2.6, 1.6);
    g.stroke();
    g.strokeStyle = bone; g.lineWidth = 1;
    for (var rb = 0; rb < 2; rb++) {
      g.beginPath(); g.arc(-2, -0.6, 6.6 - rb * 1.6, -2.1, -0.7); g.stroke();
      g.beginPath(); g.arc(-2, 0.6, 6.6 - rb * 1.6, 0.7, 2.1); g.stroke();
    }

    /* tórax e cabeça voltados para o alvo */
    fillEllipse(g, 8, 0, 12.4, 11.4, shellD);
    fillEllipse(g, 8, 0, 11, 10, shellL);
    fillEllipse(g, 10, -1.6, 7.4, 6.2, fleshD);
    fillEllipse(g, 10, -1.8, 6.2, 5.2, flesh);
    fillEllipse(g, 17.4, 0, 8.2, 7.2, shellD);
    fillEllipse(g, 17.4, 0, 7, 6.2, fleshD);
    fillEllipse(g, 17.4, -0.6, 5.6, 4.8, flesh);

    /* olhos múltiplos */
    var eyes = [[15.6, -3.2], [15.6, 3.2], [19.4, -1.6], [19.4, 1.6]];
    for (var ey = 0; ey < eyes.length; ey++) {
      fillCircle(g, eyes[ey][0], eyes[ey][1], 1.5, '#240408');
      fillCircle(g, eyes[ey][0], eyes[ey][1], 1, hurt ? '#fff2c0' : '#ff6a3a');
      fillCircle(g, eyes[ey][0] - 0.3, eyes[ey][1] - 0.3, 0.4, '#ffe8c0');
    }

    /* mandíbulas e presas */
    g.strokeStyle = shellD; g.lineWidth = 3;
    g.beginPath(); g.moveTo(22, -4.6); g.quadraticCurveTo(29, -7.4, 30, -1.6); g.stroke();
    g.beginPath(); g.moveTo(22, 4.6); g.quadraticCurveTo(29, 7.4, 30, 1.6); g.stroke();
    g.strokeStyle = bone; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(22, -4.2); g.quadraticCurveTo(28, -6.4, 29.2, -1.4); g.stroke();
    g.beginPath(); g.moveTo(22, 4.2); g.quadraticCurveTo(28, 6.4, 29.2, 1.4); g.stroke();
    g.fillStyle = bone;
    for (var th = 0; th < 4; th++) {
      g.fillRect(21 + th * 2, -3.4 + (th % 2) * 0.8, 1.2, 2.2);
    }

    /* gosma e brilho de ataque */
    if (wind > 0) {
      g.globalAlpha = 0.45 + wind * 0.4;
      fillCircle(g, 27, 0, 3.4 + wind * 2.4, acid);
      g.globalAlpha = 1;
      g.fillStyle = webWind ? 'rgba(228,238,252,0.82)'
        : summonWind ? 'rgba(224,184,238,0.82)' : 'rgba(190,240,100,0.7)';
      g.fillRect(23, 1.4, 2 + wind * 4, 1.2);

      if (webWind) {
        g.strokeStyle = 'rgba(228,238,252,0.75)'; g.lineWidth = 0.6;
        for (var wl = -1; wl <= 1; wl++) {
          g.beginPath();
          g.moveTo(26, wl * 3);
          g.lineTo(26 + 7 + wind * 5, wl * 6);
          g.stroke();
        }
      }
      if (summonWind) {
        g.globalAlpha = 0.4 + 0.3 * Math.sin(t * 12);
        fillCircle(g, -8, 0, 5 + wind * 3, '#e0b8ee');
        g.globalAlpha = 1;
      }
    }

    g.restore();
  }

  function drawBrute(g, e, t) {
    var mutated = e.form === 'abomination';
    var sc = mutated ? 1.32 : 1;
    var hurt = e.flash > 0;
    var wt = e.walkT * 4.4 + e.seed;
    var bob = Math.sin(t * (mutated ? 6.2 : 3.2) + e.seed) * 1.1;
    var breathe = Math.sin(t * (mutated ? 5.4 : 2.4) + e.seed) * 0.7;
    var step = e.awake ? Math.sin(wt) * 1.3 : Math.sin(t * 1.1) * 0.2;
    var wind = e.atkWind > 0 ? clamp(e.atkWind / Math.max(0.01, e.windup || 0.55), 0, 1) : 0;
    var charging = !!e.charging;
    var face = Math.cos(e.aim) >= 0 ? 1 : -1;

    var ol = '#100d11';
    var skinD = hurt ? '#cbbcc4' : (mutated ? '#3f2547' : '#4a3e45');
    var skin = hurt ? '#eee2e6' : (mutated ? '#6b3d70' : '#6a5a63');
    var skinL = hurt ? '#fff4f6' : (mutated ? '#9a63a0' : '#8a7781');
    var clothD = mutated ? '#1d1220' : '#262430';
    var cloth = mutated ? '#2c1a2e' : '#363341';
    var clothL = mutated ? '#432948' : '#4a4757';
    var pants = mutated ? '#241428' : '#2a2732';
    var boot = '#15131a';
    var gore = mutated ? '#7e1234' : '#5e161e';
    var blood = '#8a1c24';

    drawShadow(g, e.x, e.y + 9 * sc, 14.5 * sc, 4.8, 0.44);

    /* pernas curtas e grossas */
    var lb = e.x - 6.4 * sc + step * 0.7;
    var lf = e.x + 1.6 * sc - step * 0.7;
    g.fillStyle = ol;
    g.fillRect(lb - 0.8, e.y - 1, 6.6 * sc, 10.2);
    g.fillRect(lf - 0.8, e.y - 1, 6.6 * sc, 10.2);
    g.fillStyle = pants;
    g.fillRect(lb, e.y - 0.2, 5.2 * sc, 7.6);
    g.fillRect(lf + 0.4, e.y - 0.2, 5.2 * sc, 7.6);
    g.fillStyle = boot;
    g.fillRect(lb - 1.2, e.y + 7.2, 7 * sc, 2.4);
    g.fillRect(lf - 0.8, e.y + 7.2, 7 * sc, 2.4);

    /* tronco largo, barriga grande e avental */
    fillEllipse(g, e.x, e.y - 7.2 + breathe, 12.6 * sc, 12.2 * sc, ol);
    g.fillStyle = ol;
    g.fillRect(e.x - 11.4 * sc, e.y - 13.4 * sc + breathe, 22.8 * sc, 14 * sc);
    fillEllipse(g, e.x, e.y - 7.2 + breathe, 11.4 * sc, 11 * sc, clothD);
    g.fillStyle = cloth;
    g.fillRect(e.x - 10.2 * sc, e.y - 10.6 * sc + breathe, 20.4 * sc, 11 * sc);
    fillEllipse(g, e.x + face * 0.6, e.y - 4.6 + breathe, 9.4 * sc, 7.4 * sc, cloth);
    fillEllipse(g, e.x + face * 0.8, e.y - 3.4 + breathe, 7.8 * sc, 5.6 * sc,
      mutated ? '#3a2240' : '#454150');

    /* alças, botões e manchas */
    g.fillStyle = mutated ? '#1a1020' : '#20222c';
    g.fillRect(e.x - 7.2 * sc, e.y - 13.4 * sc + breathe, 2.6 * sc, 6.4 * sc);
    g.fillRect(e.x + 4.6 * sc, e.y - 13.4 * sc + breathe, 2.6 * sc, 6.4 * sc);
    g.fillStyle = '#8a8760';
    g.fillRect(e.x - 6.4 * sc, e.y - 9.6 * sc + breathe, 1.4 * sc, 1.4 * sc);
    g.fillRect(e.x + 5.4 * sc, e.y - 9.6 * sc + breathe, 1.4 * sc, 1.4 * sc);
    g.fillStyle = '#9a8a52';
    g.fillRect(e.x + face * 1.4, e.y - 6 + breathe, 1.3, 1.3);
    g.fillRect(e.x + face * 3.2, e.y - 4.4 + breathe, 1.3, 1.3);
    fillEllipse(g, e.x - face * 2.4, e.y - 3.8 + breathe, 2.8, 2.2, 'rgba(70,16,20,0.6)');

    /* ferida no peito */
    fillEllipse(g, e.x - face * 1.6, e.y - 8.6 + breathe, 1.9 * sc, 2.5 * sc, gore);
    g.strokeStyle = hurt ? '#fff4da' : '#cabf9c'; g.lineWidth = 1;
    for (var rib = 0; rib < 2; rib++) {
      g.beginPath();
      g.arc(e.x - face * 2.2, e.y - 9.4 + rib * 1.8 + breathe, 1.8, -0.4, Math.PI * 0.7);
      g.stroke();
    }

    /* cabeça pequena afundada nos ombros */
    var hx = e.x + face * 1.4 + Math.sin(wt * 0.4) * 0.5;
    var hy = e.y - 18.2 * sc + breathe;
    fillRect(g, hx - 2.6 * sc, hy + 3.2 * sc, 5.2 * sc, 4.6 * sc, skinD);
    fillEllipse(g, hx, hy, 6 * sc, 5.6 * sc, ol);
    fillEllipse(g, hx, hy, 5.2 * sc, 4.8 * sc, skinL);
    fillEllipse(g, hx - face * 1.4, hy + 0.8, 2.2 * sc, 2.6 * sc, skin);
    g.fillStyle = skinD;
    g.fillRect(hx - 4.4 * sc, hy - 4.2 * sc, 8.8 * sc, 1.2 * sc);
    g.fillStyle = 'rgba(30,24,30,0.55)';
    g.fillRect(hx - 3.2 * sc, hy + 2.2 * sc, 6.4 * sc, 1.4 * sc);

    /* olhos pequenos */
    g.fillStyle = '#1a0c0c';
    g.fillRect(hx - 3 * sc, hy - 0.6 * sc, 1.8 * sc, 1.4 * sc);
    g.fillRect(hx + 0.8 * sc, hy - 0.6 * sc, 1.8 * sc, 1.4 * sc);
    g.fillStyle = hurt ? '#ffd9a8' : (mutated ? '#ff5a7a' : '#ff7a4a');
    g.fillRect(hx - 2.6 * sc, hy - 0.2 * sc, 0.8 * sc, 0.7 * sc);
    g.fillRect(hx + 1.2 * sc, hy - 0.2 * sc, 0.8 * sc, 0.7 * sc);

    /* nariz, boca e dentes */
    g.fillStyle = '#3a2830';
    g.fillRect(hx - 1.2 * sc, hy + 0.9 * sc, 2.4 * sc, 1.1 * sc);
    g.fillStyle = '#26100f';
    g.fillRect(hx - 2.6 * sc, hy + 2.4 * sc, 5.2 * sc, 1.6 * sc);
    g.fillStyle = '#d6c8a6';
    for (var th = 0; th < 4; th++) {
      g.fillRect(hx - 2.2 * sc + th * 1.4 * sc, hy + 2.4 * sc, 0.8 * sc, 0.9 * sc);
    }
    fillEllipse(g, hx - 4.8 * sc, hy + 0.4, 1.2 * sc, 1.6 * sc, skinD);
    fillEllipse(g, hx + 4.8 * sc, hy + 0.4, 1.2 * sc, 1.6 * sc, skinD);

    /* braços enormes */
    var sh1x = e.x - face * 8 * sc, sh1y = e.y - 12 * sc + breathe;
    var sh2x = e.x + face * 8 * sc, sh2y = e.y - 12 * sc + breathe;
    var h1x = e.x - face * 13 * sc, h1y = e.y - 2 + bob;
    var h2x = e.x + face * 14 * sc, h2y = e.y - 2 + bob;
    if (charging) {
      h1x = e.x + face * 15 * sc; h1y = e.y - 8 * sc + bob;
      h2x = e.x + face * 17 * sc; h2y = e.y - 6 * sc + bob;
    }
    if (wind > 0) {
      h1y -= wind * 6 * sc;
      h2y -= wind * 5 * sc;
    }

    g.lineCap = 'round';
    g.strokeStyle = ol; g.lineWidth = 6.4 * sc;
    g.beginPath(); g.moveTo(sh1x, sh1y); g.lineTo(e.x - face * 11 * sc, e.y - 7 * sc + bob); g.lineTo(h1x, h1y); g.stroke();
    g.beginPath(); g.moveTo(sh2x, sh2y); g.lineTo(e.x + face * 11 * sc, e.y - 7 * sc + bob); g.lineTo(h2x, h2y); g.stroke();
    g.strokeStyle = skinD; g.lineWidth = 4.8 * sc;
    g.beginPath(); g.moveTo(sh1x, sh1y); g.lineTo(e.x - face * 11 * sc, e.y - 7 * sc + bob); g.lineTo(h1x, h1y); g.stroke();
    g.beginPath(); g.moveTo(sh2x, sh2y); g.lineTo(e.x + face * 11 * sc, e.y - 7 * sc + bob); g.lineTo(h2x, h2y); g.stroke();
    g.strokeStyle = skin; g.lineWidth = 3.9 * sc;
    g.beginPath(); g.moveTo(sh1x, sh1y); g.lineTo(e.x - face * 11 * sc, e.y - 7 * sc + bob); g.lineTo(h1x, h1y); g.stroke();
    g.beginPath(); g.moveTo(sh2x, sh2y); g.lineTo(e.x + face * 11 * sc, e.y - 7 * sc + bob); g.lineTo(h2x, h2y); g.stroke();
    g.strokeStyle = skinL; g.lineWidth = 1.2 * sc;
    g.beginPath(); g.moveTo(sh1x - 1, sh1y); g.lineTo(e.x - face * 11.6 * sc, e.y - 8 * sc + bob); g.stroke();

    /* punhos e nós dos dedos */
    fillCircle(g, h1x, h1y, 3.6 * sc, ol);
    fillCircle(g, h2x, h2y, 3.9 * sc, ol);
    fillCircle(g, h1x, h1y, 3 * sc, skinD);
    fillCircle(g, h2x, h2y, 3.3 * sc, skinD);
    g.strokeStyle = '#231a22'; g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(h2x - 2 * sc, h2y + 0.8); g.lineTo(h2x + 2 * sc, h2y + 0.8);
    g.moveTo(h2x - 2.6 * sc, h2y + 1.6); g.lineTo(h2x + 2.4 * sc, h2y + 1.6);
    g.stroke();

    if (mutated) {
      /* tumores pulsantes */
      g.globalAlpha = 0.65 + Math.sin(t * 10) * 0.25;
      fillCircle(g, e.x + face * 3.2 * sc, e.y - 9 * sc + breathe, 2.4 * sc, '#c23a58');
      fillCircle(g, e.x - face * 5.4 * sc, e.y - 5 * sc + breathe, 1.8 * sc, '#a02a4a');
      g.globalAlpha = 1;
      /* veias */
      g.strokeStyle = 'rgba(226,70,110,0.75)'; g.lineWidth = 1;
      g.beginPath();
      g.moveTo(e.x - 6 * sc, e.y - 9 * sc);
      g.lineTo(e.x - 2 * sc, e.y - 5 * sc);
      g.lineTo(e.x - 4 * sc, e.y - 1.6 * sc);
      g.stroke();
      /* mandíbula aberta e presas */
      g.fillStyle = '#2a0a1a';
      g.fillRect(hx - 3 * sc, hy + 3.6 * sc, 6 * sc, 1.6 * sc);
      g.fillStyle = '#e6d8b8';
      for (var mt = 0; mt < 5; mt++) {
        g.fillRect(hx - 2.8 * sc + mt * 1.2 * sc, hy + 3.6 * sc, 0.7 * sc, 1.1 * sc);
      }
      g.fillStyle = 'rgba(200,60,90,0.8)';
      g.fillRect(hx + face * 2.2 * sc, hy + 5 * sc, 0.8 * sc, 2.4 * sc);
      g.fillStyle = '#ff4a6a';
      g.fillRect(hx - 0.6 * sc, hy - 4 * sc, 1.2 * sc, 0.9 * sc);
    } else if (e.transformPending) {
      g.globalAlpha = 0.5 + Math.sin(t * 12) * 0.3;
      fillCircle(g, e.x, e.y - 2 + bob, 5.4 * sc, '#c23a4b');
      g.globalAlpha = 1;
    }
  }

  function drawChimera(g, e, t) {
    var prevLineCap = g.lineCap;
    var hurt = e.flash > 0;
    var ol = '#0b080b';
    var skinD = hurt ? '#d9c5bc' : '#6d5853';
    var skin = hurt ? '#f2e3da' : '#a38c80';
    var skinL = hurt ? '#fff5ee' : '#c9b6a5';
    var fleshD = hurt ? '#cb8188' : '#4c1320';
    var flesh = hurt ? '#eaa2aa' : '#892638';
    var fleshL = hurt ? '#ffc6ca' : '#b24352';
    var bone = hurt ? '#fff2dc' : '#d4c3a9';
    var boneD = hurt ? '#d9c5a9' : '#8e7a68';
    var spike = hurt ? '#fff2d8' : '#c9b89f';
    var eye = hurt ? '#ffd0b0' : '#ff4a36';

    var x = e.x, y = e.y;
    var air = e.airOff || 0;
    y -= air;
    var face = Math.cos(e.aim) >= 0 ? 1 : -1;
    var wt = e.walkT * 3.8 + e.seed;
    var breathe = Math.sin(t * 2.5 + e.seed) * 0.9;
    var bob = Math.sin(t * 2.0 + e.seed) * 1.1;
    var step = e.awake ? Math.sin(wt) * 1.3 : Math.sin(t * 0.8) * 0.25;
    var wind = e.atkWind > 0 ? clamp(e.atkWind / Math.max(0.01, e.windup || 0.58), 0, 1) : 0;
    var charging = !!e.charging;
    var dashing = e.dash > 0;
    var roar = e.roarT > 0;
    var lean = charging || dashing ? 2.6 : 0;
    var crouch = (charging ? 2.2 : 0) + (e.leapWind > 0 ? 2.6 : 0);

    drawShadow(g, x, e.y + 9, 23 * (1 - clamp(air / 160, 0, 0.5)),
      6.4 * (1 - clamp(air / 160, 0, 0.45)), 0.5 - clamp(air / 400, 0, 0.25));

    /* ---------- cauda com foice ---------- */
    var tx0 = x - face * 8, ty0 = y - 13 + breathe;
    var tx1 = x - face * 21, ty1 = y - 22 + Math.sin(t * 1.8 + e.seed) * 3;
    var tx2 = x - face * 19, ty2 = y - 37 + Math.cos(t * 1.5 + e.seed) * 2;
    var tx3 = x - face * 8, ty3 = y - 39 + Math.sin(t * 2.2 + e.seed) * 2;
    g.lineCap = 'round';
    g.strokeStyle = ol; g.lineWidth = 5.4;
    g.beginPath(); g.moveTo(tx0, ty0); g.bezierCurveTo(tx1, ty1, tx2, ty2, tx3, ty3); g.stroke();
    g.strokeStyle = fleshD; g.lineWidth = 3.8;
    g.beginPath(); g.moveTo(tx0, ty0); g.bezierCurveTo(tx1, ty1, tx2, ty2, tx3, ty3); g.stroke();
    g.strokeStyle = flesh; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(tx0, ty0); g.bezierCurveTo(tx1, ty1, tx2, ty2, tx3, ty3); g.stroke();
    /* lâmina */
    g.fillStyle = spike;
    g.beginPath();
    g.moveTo(tx3, ty3);
    g.quadraticCurveTo(tx3 + face * 9, ty3 - 7, tx3 + face * 15, ty3 + 1);
    g.quadraticCurveTo(tx3 + face * 8, ty3 + 2, tx3 + face * 2, ty3 + 4);
    g.closePath();
    g.fill();
    g.strokeStyle = ol; g.lineWidth = 1;
    g.stroke();
    g.fillStyle = boneD;
    g.beginPath();
    g.moveTo(tx3 + face * 6, ty3 - 1);
    g.lineTo(tx3 + face * 11, ty3 - 3);
    g.lineTo(tx3 + face * 8, ty3 + 1);
    g.closePath();
    g.fill();
    /* espinhos da cauda */
    for (var ts = 0; ts < 3; ts++) {
      var tp = 0.32 + ts * 0.19;
      var sx0 = tx0 + (tx1 - tx0) * tp;
      var sy0 = ty0 + (ty1 - ty0) * tp;
      g.fillStyle = spike;
      g.beginPath();
      g.moveTo(sx0 - face * 1.4, sy0 + 1);
      g.lineTo(sx0 - face * 4.5, sy0 - 4);
      g.lineTo(sx0 + face * 0.6, sy0 - 1.2);
      g.closePath();
      g.fill();
    }

    /* ---------- pernas digitígradas ---------- */
    var legBack = x - face * 4 - step * 0.8;
    var legFront = x + face * 4 + step * 0.8;
    g.strokeStyle = ol; g.lineWidth = 6.2;
    g.beginPath();
    g.moveTo(legBack, y - 13);
    g.lineTo(legBack - face * 5, y - 6);
    g.lineTo(legBack - face * 7, y + 2);
    g.stroke();
    g.strokeStyle = skinD; g.lineWidth = 4.4;
    g.beginPath();
    g.moveTo(legBack, y - 13);
    g.lineTo(legBack - face * 5, y - 6);
    g.lineTo(legBack - face * 7, y + 2);
    g.stroke();
    g.strokeStyle = skin; g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(legBack, y - 12);
    g.lineTo(legBack - face * 4.6, y - 6);
    g.stroke();

    g.strokeStyle = ol; g.lineWidth = 7;
    g.beginPath();
    g.moveTo(legFront, y - 13);
    g.lineTo(legFront + face * 4, y - 7);
    g.lineTo(legFront + face * 5, y + 1);
    g.stroke();
    g.strokeStyle = skinD; g.lineWidth = 5;
    g.beginPath();
    g.moveTo(legFront, y - 13);
    g.lineTo(legFront + face * 4, y - 7);
    g.lineTo(legFront + face * 5, y + 1);
    g.stroke();
    g.strokeStyle = skinL; g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(legFront, y - 12);
    g.lineTo(legFront + face * 3.4, y - 7);
    g.stroke();

    /* garras dos pés */
    g.strokeStyle = bone; g.lineWidth = 1.3;
    for (var c = 0; c < 3; c++) {
      var cx = legFront + face * (3.2 + c * 1.5);
      g.beginPath();
      g.moveTo(cx, y + 1);
      g.quadraticCurveTo(cx + face * 1.2, y + 3.4, cx + face * 2.2, y + 4.2);
      g.stroke();
    }

    /* ---------- tronco ---------- */
    fillEllipse(g, x, y - 16 + breathe - crouch, 14, 11, ol);
    fillEllipse(g, x, y - 16 + breathe - crouch, 12.6, 9.6, skinD);
    fillEllipse(g, x + face * 1.4, y - 17 + breathe - crouch, 9.4, 7.6, skin);
    fillEllipse(g, x + face * 5.6, y - 15 + breathe - crouch, 5, 6, fleshD);
    fillEllipse(g, x + face * 6, y - 16 + breathe - crouch, 3.6, 4.4, flesh);
    fillEllipse(g, x - face * 4.2, y - 13 + breathe - crouch, 4.6, 4, skinD);
    /* costelas expostas */
    g.strokeStyle = boneD; g.lineWidth = 1;
    for (var r = 0; r < 4; r++) {
      g.beginPath();
      g.arc(x - face * 2.4, y - 21 + r * 2.2 + breathe - crouch, 3.4, -0.3, Math.PI * 0.72);
      g.stroke();
    }
    g.strokeStyle = hurt ? '#ffe8dc' : 'rgba(190,160,140,0.7)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(x + face * 2, y - 21 + breathe - crouch);
    g.lineTo(x + face * 5, y - 17 + breathe - crouch);
    g.stroke();

    /* ---------- espinhos dorsais ---------- */
    var backSpikes = [
      [-face * 9, -20, 4.2], [-face * 6, -24, 5.4], [-face * 2, -27, 5],
      [face * 2, -28, 4.6], [face * 6, -27, 4]
    ];
    for (var bs = 0; bs < backSpikes.length; bs++) {
      var bpx = x + backSpikes[bs][0];
      var bpy = y + backSpikes[bs][1] + breathe - crouch;
      g.fillStyle = spike;
      g.beginPath();
      g.moveTo(bpx - 2.2, bpy + 1.6);
      g.lineTo(bpx - face * backSpikes[bs][2] * 0.35, bpy - backSpikes[bs][2]);
      g.lineTo(bpx + 2.2, bpy + 1.2);
      g.closePath();
      g.fill();
      g.strokeStyle = ol; g.lineWidth = 0.6; g.stroke();
    }

    /* ---------- braço de trás ---------- */
    var bsx = x - face * 7, bsy = y - 21 + breathe - crouch;
    var bex = x - face * 14, bey = y - 11 + bob;
    var bhx = x - face * 17, bhy = y + 0 + bob;
    g.strokeStyle = ol; g.lineWidth = 5.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(bsx, bsy); g.lineTo(bex, bey); g.lineTo(bhx, bhy); g.stroke();
    g.strokeStyle = skinD; g.lineWidth = 4;
    g.beginPath(); g.moveTo(bsx, bsy); g.lineTo(bex, bey); g.lineTo(bhx, bhy); g.stroke();
    g.strokeStyle = skin; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(bsx, bsy); g.lineTo(bex, bey); g.stroke();
    fillCircle(g, bhx, bhy, 3, ol);
    fillCircle(g, bhx, bhy, 2.2, skinD);
    g.strokeStyle = bone; g.lineWidth = 1.1;
    for (var bc = 0; bc < 3; bc++) {
      g.beginPath();
      g.moveTo(bhx - face * 1 + bc * face * 1.2, bhy + 1.4);
      g.quadraticCurveTo(bhx - face * 2 + bc * face * 1.4, bhy + 3.6, bhx - face * 2.6 + bc * face * 1.5, bhy + 5);
      g.stroke();
    }

    /* ---------- braço monstruoso ---------- */
    var sx = x + face * 6, sy = y - 23 + breathe - crouch;
    var ex = x + face * (15 + lean), ey = y - 13 + bob;
    var wx = x + face * (21 + lean * 1.4), wy = y - 2 + bob;
    if (wind > 0) {
      wx += face * wind * 2;
      wy -= wind * 11;
      ex += face * wind;
      ey -= wind * 5;
    }
    if (dashing) {
      wx += face * 4;
      wy -= 4;
    }
    g.strokeStyle = ol; g.lineWidth = 8.4;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(wx, wy); g.stroke();
    g.strokeStyle = skinD; g.lineWidth = 6.2;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(wx, wy); g.stroke();
    g.strokeStyle = skin; g.lineWidth = 4.2;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(wx, wy); g.stroke();
    g.strokeStyle = skinL; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(sx + face * 1, sy + 1); g.lineTo(ex + face * 1, ey - 1); g.stroke();

    /* espinhos do antebraço */
    g.fillStyle = spike;
    for (var as = 0; as < 3; as++) {
      var apx = sx + (ex - sx) * (0.5 + as * 0.16);
      var apy = sy + (ey - sy) * (0.5 + as * 0.16);
      g.beginPath();
      g.moveTo(apx - 1.4, apy + 1);
      g.lineTo(apx - face * 4.5, apy - 2.6);
      g.lineTo(apx + 1.4, apy - 0.6);
      g.closePath();
      g.fill();
    }

    /* punho e garras */
    fillCircle(g, wx, wy, 4.8, ol);
    fillCircle(g, wx, wy, 3.8, skinD);
    fillCircle(g, wx, wy, 2.6, skin);
    g.strokeStyle = bone; g.lineWidth = 1.5; g.lineCap = 'round';
    for (var cl = 0; cl < 3; cl++) {
      var kx = wx + face * (1.2 + cl * 1.2);
      var ky = wy + 1.4 + cl * 0.8;
      g.beginPath();
      g.moveTo(kx, ky);
      g.quadraticCurveTo(kx + face * 4.2, ky + 2.4, kx + face * 7.4, ky + 5.4 + cl * 0.8);
      g.stroke();
    }
    g.strokeStyle = ol; g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(wx - face * 2, wy + 1.2);
    g.quadraticCurveTo(wx + face * 3, wy + 3.2, wx + face * 7.2, wy + 6.4);
    g.stroke();

    /* ---------- cabeça ---------- */
    var hx = x + face * (12 + lean) + Math.sin(wt * 0.5) * 0.5;
    var hy = y - 27 + bob + breathe * 0.4 - (roar ? 2 : 0);
    /* pescoço */
    g.strokeStyle = ol; g.lineWidth = 6;
    g.beginPath(); g.moveTo(x + face * 5, y - 24 + breathe - crouch); g.lineTo(hx - face * 2, hy + 2); g.stroke();
    g.strokeStyle = skinD; g.lineWidth = 4.4;
    g.beginPath(); g.moveTo(x + face * 5, y - 24 + breathe - crouch); g.lineTo(hx - face * 2, hy + 2); g.stroke();
    /* crânio */
    fillEllipse(g, hx, hy, 7.4, 5.6, ol);
    fillEllipse(g, hx, hy, 6.2, 4.6, skinD);
    fillEllipse(g, hx + face * 1.2, hy - 0.6, 4.6, 3.4, skinL);
    /* focinho */
    fillEllipse(g, hx + face * 4.6, hy + 1.4, 4.8, 3.2, ol);
    fillEllipse(g, hx + face * 4.4, hy + 1.2, 3.8, 2.4, skinD);
    /* mandíbula aberta */
    var jaw = roar ? 4.4 : (wind > 0 ? 3 : 2);
    g.fillStyle = '#21060e';
    g.beginPath();
    g.moveTo(hx + face * 1.6, hy + 2);
    g.lineTo(hx + face * 8.2, hy + 2.2);
    g.lineTo(hx + face * 7, hy + 2.2 + jaw);
    g.lineTo(hx + face * 1.2, hy + 2.6 + jaw * 0.7);
    g.closePath();
    g.fill();
    /* dentes */
    g.fillStyle = bone;
    for (var th = 0; th < 4; th++) {
      var txx = hx + face * (2.4 + th * 1.4);
      g.beginPath();
      g.moveTo(txx - 0.5, hy + 2);
      g.lineTo(txx + 0.2, hy + 3.6);
      g.lineTo(txx + 0.8, hy + 2);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(txx - 0.2, hy + 2.4 + jaw);
      g.lineTo(txx + 0.4, hy + 1.2 + jaw);
      g.lineTo(txx + 0.9, hy + 2.4 + jaw);
      g.closePath();
      g.fill();
    }
    /* olho */
    g.globalAlpha = 0.35 + Math.sin(t * 5 + e.seed) * 0.12;
    fillCircle(g, hx + face * 1.2, hy - 1.6, 4.2, eye);
    g.globalAlpha = 1;
    fillCircle(g, hx + face * 1.2, hy - 1.6, 1.9, eye);
    g.fillStyle = '#1a0508';
    g.fillRect(hx + face * 1.2 - 0.5, hy - 2.4, 1, 1.7);
    /* tumor/olho extra */
    fillCircle(g, hx - face * 2.6, hy - 1.2, 1.8, fleshD);
    fillCircle(g, hx - face * 2.6, hy - 1.2, 1, fleshL);
    /* chifres */
    g.fillStyle = spike;
    for (var hs = 0; hs < 3; hs++) {
      var hpx = hx - face * (2.4 - hs * 1.7);
      var hpy = hy - 4.2;
      g.beginPath();
      g.moveTo(hpx - 1.2, hpy + 1);
      g.lineTo(hpx - face * 1.2, hpy - 3.4 - hs * 0.6);
      g.lineTo(hpx + 1.2, hpy + 0.6);
      g.closePath();
      g.fill();
    }

    /* pulso de carne e veias */
    g.globalAlpha = 0.55 + Math.sin(t * 7 + e.seed) * 0.2;
    fillCircle(g, x + face * 6.4, y - 17 + breathe - crouch, 2.2, fleshL);
    fillCircle(g, x - face * 4, y - 12 + breathe - crouch, 1.4, flesh);
    g.globalAlpha = 1;
    g.strokeStyle = 'rgba(214,80,96,0.7)'; g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(x + face * 3, y - 20 + breathe - crouch);
    g.lineTo(x + face * 6, y - 15 + breathe - crouch);
    g.lineTo(x + face * 4, y - 11 + breathe - crouch);
    g.stroke();

    /* poeira da investida */
    if (dashing) {
      g.globalAlpha = 0.4;
      fillEllipse(g, x - face * 12, y + 5, 10, 3.4, '#5b4a44');
      fillEllipse(g, x - face * 18, y + 3, 7, 2.4, '#4a3c38');
      g.globalAlpha = 1;
    }

    /* brilho do rugido */
    if (roar) {
      g.globalAlpha = 0.22 + Math.sin(t * 18) * 0.08;
      fillCircle(g, hx + face * 3, hy, 15, '#a02030');
      g.globalAlpha = 1;
    }

    g.lineCap = prevLineCap;
  }

  function drawRaulHuman(g, e, t) {
    var hurt = e.flash > 0;
    var moving = !!e.moving && e.dash <= 0;
    var running = e.dash > 0;
    var wt = e.walkT * (running ? 16 : 10);
    var bob = moving || running ? Math.sin(wt * 2) * 0.6 : Math.sin(t * 2.2 + e.seed) * 0.35;
    var step = moving || running ? Math.sin(wt) * (running ? 2.2 : 1.7) : 0;
    var face = Math.cos(e.aim) >= 0 ? 1 : -1;
    var lean = e.dash > 0 ? face * 1.6 : (e.wind > 0 ? -face * 1.2 : 0);
    var x = e.x + lean;
    var y = e.y + bob;
    var p = e.transforming ? clamp(1 - e.transformT / (e.transformTime || 2.6), 0, 1) : 0;
    x += p > 0 ? Math.sin(t * 52) * 1.6 * p : 0;

    var coatD = hurt ? '#efe9dc' : '#9a968c';
    var coat = hurt ? '#ffffff' : '#d2cec0';
    var coatL = hurt ? '#ffffff' : '#eae5d8';
    var shirtD = '#111015';
    var shirt = '#26222c';
    var pantsD = hurt ? '#5a5660' : '#1b1922';
    var pants = hurt ? '#8a8694' : '#2f2b38';
    var shoe = '#0e0d12';
    var skinD = hurt ? '#e8d0b8' : '#a88a6c';
    var skin = hurt ? '#fff2e0' : '#d8bd9c';
    var skinL = hurt ? '#ffffff' : '#f2ddc0';
    var hairD = hurt ? '#8a7474' : '#1c1416';
    var hair = hurt ? '#b09898' : '#332224';
    var hairL = hurt ? '#d0b8b8' : '#4c3032';
    var blood = '#6e151b';

    /* pernas e sapatos */
    var lx = x - 3.2 + step, rx = x + 0.8 - step;
    g.fillStyle = pantsD;
    g.fillRect(lx - 0.4, y + 1, 3.6, 6.4);
    g.fillRect(rx - 0.4, y + 1, 3.6, 6.4);
    g.fillStyle = pants;
    g.fillRect(lx + 0.2, y + 1.2, 2.4, 5.6);
    g.fillRect(rx + 0.2, y + 1.2, 2.4, 5.6);
    g.fillStyle = shoe;
    g.fillRect(lx - 0.8, y + 7, 4.4, 2);
    g.fillRect(rx - 0.6, y + 7, 4.4, 2);
    g.fillStyle = '#2a2830';
    g.fillRect(lx + 0.4, y + 7.2, 2, 0.7);
    g.fillRect(rx + 0.6, y + 7.2, 2, 0.7);

    /* cinto */
    g.fillStyle = '#141218';
    g.fillRect(x - 4.8, y - 0.4, 9.6, 1.7);
    g.fillStyle = '#a8904e';
    g.fillRect(x - 0.9, y - 0.3, 1.8, 1.3);

    /* camisa preta */
    g.fillStyle = shirtD;
    g.fillRect(x - 4.2, y - 8.8, 8.4, 8.6);
    g.fillStyle = shirt;
    g.fillRect(x - 3.6, y - 8.4, 7.2, 7.8);
    g.fillStyle = '#5a5462';
    g.fillRect(x - 0.5, y - 6.6, 1, 1);
    g.fillRect(x - 0.5, y - 4.4, 1, 1);

    /* jaleco aberto */
    g.fillStyle = coatD;
    g.fillRect(x - 6, y - 9.6, 3.2, 10.6);
    g.fillRect(x + 2.8, y - 9.6, 3.2, 10.6);
    g.fillStyle = coat;
    g.fillRect(x - 5.6, y - 9.4, 2.4, 10.2);
    g.fillRect(x + 3.2, y - 9.4, 2.4, 10.2);
    g.fillStyle = coatL;
    g.fillRect(x - 5.4, y - 9.2, 0.8, 9.6);
    g.fillRect(x + 3.4, y - 9.2, 0.8, 9.6);

    /* lapelas */
    g.fillStyle = coatL;
    g.beginPath();
    g.moveTo(x - 2.8, y - 9.4);
    g.lineTo(x - 1.2, y - 7.4);
    g.lineTo(x - 2.6, y - 1.8);
    g.lineTo(x - 3.6, y - 8.2);
    g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(x + 2.8, y - 9.4);
    g.lineTo(x + 1.2, y - 7.4);
    g.lineTo(x + 2.6, y - 1.8);
    g.lineTo(x + 3.6, y - 8.2);
    g.closePath(); g.fill();

    /* bolsos, caneta e crachá */
    g.fillStyle = coatD;
    g.fillRect(x - 5.2, y - 2.6, 2.4, 2.2);
    g.fillRect(x + 2.8, y - 2.6, 2.4, 2.2);
    g.fillStyle = '#3a3a48';
    g.fillRect(x + 3.2, y - 3.4, 0.7, 1.6);
    g.fillStyle = '#8a8a3a';
    g.fillRect(x + 3.2, y - 3.4, 0.7, 0.5);
    g.fillStyle = '#e8e4d8';
    g.fillRect(x - 4.8, y - 7.8, 2.2, 2.6);
    g.fillStyle = '#4a6a8a';
    g.fillRect(x - 4.6, y - 7.4, 1.8, 0.6);
    g.fillStyle = '#2a2a34';
    g.fillRect(x - 4.4, y - 6.2, 1.4, 0.4);

    /* manchas de sangue no jaleco */
    g.fillStyle = 'rgba(110,21,27,0.75)';
    g.fillRect(x + 3.4, y - 5.4, 1.4, 2.2);
    g.fillRect(x + 4.2, y - 4.6, 1, 1.2);
    fillEllipse(g, x - 4.2, y - 3.8, 1.1, 1.6, 'rgba(110,21,27,0.6)');
    g.strokeStyle = '#8a8478'; g.lineWidth = 0.6;
    g.beginPath(); g.moveTo(x + 3.4, y - 2.2); g.lineTo(x + 5, y - 1.4); g.stroke();

    /* braço esquerdo no jaleco */
    var ax = Math.cos(e.aim), ay = Math.sin(e.aim);
    var attack = e.wind > 0 || e.dash > 0;
    var sx1 = x - face * 4.8, sy1 = y - 7.8;
    var hx1 = x - face * 6.8, hy1 = y - 2.2;
    if (attack) { hx1 = x - face * 5.4; hy1 = y - 8.6; }
    g.lineCap = 'round';
    g.strokeStyle = coatD; g.lineWidth = 3;
    g.beginPath(); g.moveTo(sx1, sy1); g.lineTo(hx1, hy1); g.stroke();
    g.strokeStyle = coat; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(sx1, sy1); g.lineTo(hx1, hy1); g.stroke();
    fillCircle(g, hx1, hy1, 1.5, skinD);
    fillCircle(g, hx1, hy1, 1.1, skin);

    /* braço mutante de pele roxa */
    var sx2 = x + face * 4.4, sy2 = y - 7.4;
    var handDist = attack ? 11 : 6;
    var hx2 = x + face * 3 + ax * handDist;
    var hy2 = y - 5 + ay * handDist;
    if (e.wind > 0) { hx2 = x + face * 4 + ax * 8; hy2 = y - 9 + ay * 8; }
    g.strokeStyle = hurt ? '#d8b8d8' : '#3a1c3e'; g.lineWidth = 3.8;
    g.beginPath(); g.moveTo(sx2, sy2); g.lineTo(hx2, hy2); g.stroke();
    g.strokeStyle = hurt ? '#f0e0f0' : '#6a3a6e'; g.lineWidth = 2.8;
    g.beginPath(); g.moveTo(sx2, sy2); g.lineTo(hx2, hy2); g.stroke();
    g.strokeStyle = hurt ? '#ffffff' : '#a06aa4'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(sx2 + 0.6, sy2 + 0.6); g.lineTo(hx2 + 0.6, hy2); g.stroke();
    g.strokeStyle = 'rgba(190,50,80,0.85)'; g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(sx2, sy2 + 1);
    g.lineTo((sx2 + hx2) / 2 + 1, (sy2 + hy2) / 2);
    g.lineTo(hx2 - 1, hy2 + 1);
    g.stroke();
    fillCircle(g, hx2, hy2, 2.2, hurt ? '#e8c8e8' : '#4a2450');
    fillCircle(g, hx2, hy2, 1.5, hurt ? '#fff4ff' : '#8a4a8e');
    g.strokeStyle = '#1a0c1c'; g.lineWidth = 0.9;
    for (var cl = -1; cl <= 1; cl++) {
      g.beginPath();
      g.moveTo(hx2, hy2);
      g.lineTo(hx2 + ax * 3.4 + cl * 1.4, hy2 + ay * 3.4 + cl * 0.9);
      g.stroke();
    }

    /* cabeça */
    var hx = x + face * 0.4 + (p > 0 ? Math.sin(t * 40) * 0.6 : 0);
    var hy = y - 14.4;
    g.fillStyle = skinD;
    g.fillRect(hx - 1.8, hy + 4.4, 3.6, 2.4);
    fillEllipse(g, hx, hy, 3.7, 4.2, '#3a2a22');
    fillEllipse(g, hx, hy - 0.2, 3.3, 3.8, skin);
    g.fillStyle = skinL;
    g.fillRect(hx - 2.2 + face * 0.6, hy - 2.2, 1.6, 1.2);
    fillCircle(g, hx - face * 3.4, hy + 0.2, 0.9, skinD);

    /* cabelo escuro */
    g.fillStyle = hairD;
    g.fillRect(hx - 3.8, hy - 4.2, 7.6, 2.2);
    g.fillRect(hx - 3.8, hy - 3.2, 1.4, 3.2);
    g.fillRect(hx + 2.4, hy - 3.2, 1.4, 3);
    g.fillStyle = hair;
    g.fillRect(hx - 3.4, hy - 4, 6.8, 1.4);
    g.fillRect(hx - 3.2, hy - 3.2, 1, 2.6);
    g.fillRect(hx + 2.2, hy - 3.2, 1, 2.4);
    g.fillStyle = hairL;
    g.fillRect(hx - 2.6, hy - 3.8, 2.2, 0.6);
    g.fillStyle = hairD;
    g.fillRect(hx + face * 2.2, hy - 1.8, 1.2, 2.6);

    /* óculos */
    var lensC = p > 0 ? 'rgba(255,70,60,0.9)' : 'rgba(210,230,240,0.75)';
    g.strokeStyle = hurt ? '#6a5a5a' : '#2a2226';
    g.lineWidth = 0.8;
    g.strokeRect(hx - 3.2, hy - 1.4, 2.6, 2);
    g.strokeRect(hx + 0.6, hy - 1.4, 2.6, 2);
    g.beginPath(); g.moveTo(hx - 0.6, hy - 0.8); g.lineTo(hx + 0.6, hy - 0.8); g.stroke();
    g.fillStyle = lensC;
    g.fillRect(hx - 3, hy - 1.2, 2.2, 1.6);
    g.fillRect(hx + 0.8, hy - 1.2, 2.2, 1.6);
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.fillRect(hx - 2.8, hy - 1.1, 0.7, 0.7);
    g.fillRect(hx + 1, hy - 1.1, 0.7, 0.7);
    g.fillStyle = p > 0 ? '#ff3a2a' : '#1a1414';
    g.fillRect(hx - 2.3, hy - 0.6, 1, 1);
    g.fillRect(hx + 1.3, hy - 0.6, 1, 1);

    /* nariz, boca e barba por fazer */
    g.fillStyle = skinD;
    g.fillRect(hx - 0.5, hy + 0.4, 1, 1.4);
    g.fillStyle = '#4a2420';
    g.fillRect(hx - 1.2, hy + 2.4, 2.4, 0.7);
    g.fillStyle = 'rgba(40,26,24,0.4)';
    g.fillRect(hx - 2, hy + 2.8, 4, 0.9);

    if (e.hp < e.maxhp * 0.5 || p > 0) {
      g.fillStyle = blood;
      g.fillRect(hx + face * 0.8, hy + 2.8, 0.8, 2.2 + p * 2);
    }

    /* veias crescendo durante a mutação */
    if (p > 0) {
      g.strokeStyle = 'rgba(170,50,180,' + (0.4 + p * 0.5) + ')';
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(hx - 2, hy + 2);
      g.lineTo(hx - 4, hy - 1);
      g.lineTo(hx - 2, hy - 4);
      g.moveTo(x - 2, y - 7);
      g.lineTo(x + 1, y - 3);
      g.lineTo(x - 1, y + 1);
      g.stroke();
      g.globalAlpha = 0.25 + p * 0.35;
      fillCircle(g, x, y - 4, 6 + p * 5, '#b03ac0');
      g.globalAlpha = 1;
    }
  }

  function drawRaulMonster(g, e, t) {
    var hurt = e.flash > 0;
    var total = e.transformTime || 2.6;
    var p = e.transforming ? clamp(1 - e.transformT / total, 0, 1) : 1;
    var emerge = clamp((p - 0.38) / 0.45, 0, 1);
    var sc = 0.62 + 0.38 * emerge;
    var ax = Math.cos(e.aim), ay = Math.sin(e.aim);
    var face = ax >= 0 ? 1 : -1;
    var wt = e.walkT * (e.moving ? 7 : 2.2) + e.seed;
    var bob = Math.sin(wt) * 0.9;
    var step = e.moving ? Math.sin(wt) * 2.2 : Math.sin(t * 1.6) * 0.3;
    var wind = e.wind > 0 ? clamp(1 - e.wind / 0.34, 0, 1) : 0;
    var charge = e.dash > 0 ? 1 : 0;
    var pulse = 0.5 + Math.sin(t * 6 + e.seed) * 0.5;

    var skinD = hurt ? '#e0c8e0' : '#241028';
    var skin = hurt ? '#f4e8f4' : '#5a2a62';
    var skinM = hurt ? '#ffffff' : '#7d3a86';
    var skinL = hurt ? '#ffffff' : '#a95ab2';
    var vein = hurt ? '#ffd0d0' : '#c23856';
    var bone = hurt ? '#fff8e8' : '#d8c9a6';
    var gore = hurt ? '#ffd8d0' : '#7a1430';
    var eyeC = hurt ? '#fff0d0' : (e.rEnraged ? '#ff7a2a' : '#ff2a2a');
    var eyeD = hurt ? '#ff9a7a' : (e.rEnraged ? '#c83a08' : '#8a0808');

    /* o mutante é bem maior que o humano: a escala base acompanha a transformação */
    var MONSTER_SCALE = 1.78;
    g.save();
    g.translate(e.x, e.y + 8);
    g.scale(sc * MONSTER_SCALE, sc * MONSTER_SCALE);
    g.translate(-e.x, -(e.y + 8));
    if (e.rEnraged) {
      g.globalAlpha = 0.10 + 0.07 * Math.sin(t * 8 + e.seed);
      fillEllipse(g, e.x, e.y - 8, 27, 34, '#e05a2a');
    }
    g.globalAlpha = 0.55 + 0.45 * emerge;

    var x = e.x, y = e.y + bob;

    /* tentáculos nas costas */
    g.lineCap = 'round';
    for (var tb = 0; tb < 6; tb++) {
      var baseX = x - face * (2 + tb * 1.7);
      var baseY = y - 10 - tb * 1.25;
      var sway = Math.sin(t * 2.6 + tb * 1.7 + e.seed) * 3.2;
      var tx = baseX - face * (9 + tb * 2.6) + sway * 0.5;
      var ty = baseY - 12 - tb * 2.4 + Math.sin(t * 3.1 + tb) * 2;
      g.strokeStyle = hurt ? '#d8b8d8' : '#1a0a1e'; g.lineWidth = 4.4 - tb * 0.32;
      g.beginPath();
      g.moveTo(baseX, baseY);
      g.quadraticCurveTo(baseX - face * 6 + sway, baseY - 7, tx, ty);
      g.stroke();
      g.strokeStyle = tb % 2 ? skinM : skin; g.lineWidth = 3.1 - tb * 0.24;
      g.beginPath();
      g.moveTo(baseX, baseY);
      g.quadraticCurveTo(baseX - face * 6 + sway, baseY - 7, tx, ty);
      g.stroke();
      fillCircle(g, tx, ty, 1.35, vein);
    }

    /* pernas grossas e pés com garras */
    var l1 = x - face * 4 + step, l2 = x + face * 4 - step;
    g.strokeStyle = skinD; g.lineWidth = 6.6;
    g.beginPath(); g.moveTo(x - face * 4, y + 1); g.lineTo(l1 - 1.6, y + 5.6); g.lineTo(l1, y + 9.4); g.stroke();
    g.beginPath(); g.moveTo(x + face * 4, y + 1); g.lineTo(l2 + 1.6, y + 5.6); g.lineTo(l2, y + 9.4); g.stroke();
    g.strokeStyle = skin; g.lineWidth = 4.8;
    g.beginPath(); g.moveTo(x - face * 4, y + 1); g.lineTo(l1 - 1.6, y + 5.6); g.lineTo(l1, y + 9.4); g.stroke();
    g.beginPath(); g.moveTo(x + face * 4, y + 1); g.lineTo(l2 + 1.6, y + 5.6); g.lineTo(l2, y + 9.4); g.stroke();
    fillEllipse(g, l1, y + 9.9, 5, 2.9, skinD);
    fillEllipse(g, l2, y + 9.9, 5, 2.9, skinD);
    g.strokeStyle = bone; g.lineWidth = 1.4;
    for (var ft = 0; ft < 4; ft++) {
      g.beginPath();
      g.moveTo(l1 - 1.4 + ft * 1, y + 9.8);
      g.lineTo(l1 - 3.6 + ft * 2.3, y + 13);
      g.stroke();
      g.beginPath();
      g.moveTo(l2 - 1.4 + ft * 1, y + 9.8);
      g.lineTo(l2 - 3.6 + ft * 2.3, y + 13);
      g.stroke();
    }

    /* corcunda, ombros largos e tronco maciço */
    fillEllipse(g, x - face * 2.8, y - 12.5, 12.6, 9.8, skinD);
    fillEllipse(g, x - face * 3, y - 13, 10.8, 8.2, skinM);
    fillEllipse(g, x - face * 9.4, y - 12.2, 7.6, 6.8, skinD);
    fillEllipse(g, x + face * 9.4, y - 12.2, 7.9, 7.1, skinD);
    fillEllipse(g, x - face * 9.5, y - 12.7, 6.2, 5.4, skin);
    fillEllipse(g, x + face * 9.6, y - 12.7, 6.5, 5.7, skinM);
    fillEllipse(g, x, y - 5.8, 11, 12.8, skinD);
    fillEllipse(g, x, y - 6.9, 9.5, 11.5, skin);
    fillEllipse(g, x - face * 1.6, y - 8, 7.3, 9.1, skinM);

    /* costelas expostas e núcleo pulsante */
    fillEllipse(g, x + face * 0.9, y - 6.3, 6.6, 8.8, gore);
    g.strokeStyle = bone; g.lineWidth = 1.55;
    for (var rb = 0; rb < 5; rb++) {
      g.beginPath();
      g.arc(x + face * 0.9, y - 9.8 + rb * 2.35, 5.9 - rb * 0.34, -1.08, 1.24);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(x + face * 0.9, y - 14.4);
    g.lineTo(x + face * 0.9, y - 0.2);
    g.stroke();
    g.globalAlpha = 0.5 + pulse * 0.5;
    fillCircle(g, x + face * 1.3, y - 7.2, 2.8 + pulse * 0.7, e.rEnraged ? '#ffb03a' : '#ff3a2a');
    g.globalAlpha = 0.55 + 0.45 * emerge;

    /* placas e espinhos de osso nos ombros e na coluna */
    g.fillStyle = bone;
    for (var sd = -1; sd <= 1; sd += 2) {
      for (var bp = 0; bp < 4; bp++) {
        var bx0 = x + sd * face * (6.4 + bp * 2.5);
        var by0 = y - 15.2 - bp * 0.65;
        g.beginPath();
        g.moveTo(bx0 - 2.1, by0);
        g.lineTo(bx0 + sd * face * (2.7 + bp * 0.55), by0 - 7.1 - bp * 1);
        g.lineTo(bx0 + 2.1, by0);
        g.fill();
      }
    }
    for (var spn = 0; spn < 6; spn++) {
      var sy = y - 7.5 - spn * 2.5;
      var sx = x - face * (3.6 + spn * 0.32);
      g.beginPath();
      g.moveTo(sx - 1.5, sy);
      g.lineTo(sx - face * 4, sy - 2.8);
      g.lineTo(sx + 1.5, sy);
      g.fill();
    }

    /* placas de osso no peito e veias saltadas */
    g.strokeStyle = bone; g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x - face * 7.4, y - 16.8);
    g.quadraticCurveTo(x - face * 2.5, y - 14.2, x + face * 1.6, y - 15.6);
    g.moveTo(x + face * 7.8, y - 16.2);
    g.quadraticCurveTo(x + face * 3, y - 13.6, x + face * 0.9, y - 14.8);
    g.stroke();
    g.strokeStyle = vein; g.lineWidth = 1.25;
    g.beginPath();
    g.moveTo(x - face * 10, y - 16);
    g.quadraticCurveTo(x - face * 5.5, y - 13, x - face * 3, y - 9);
    g.moveTo(x + face * 9.5, y - 17);
    g.quadraticCurveTo(x + face * 5.5, y - 13, x + face * 4.5, y - 8);
    g.stroke();

    /* braços enormes com garras */
    var reach = 9 + wind * 12 + charge * 6;
    var armData = [
      { sx: x - face * 9.4, sy: y - 13.8, ex: x - face * 18, ey: y - 5.8,
        hx: x - face * 14 + ax * reach * 0.6, hy: y + 1 + ay * reach * 0.8 },
      { sx: x + face * 9.4, sy: y - 13.8, ex: x + face * 19, ey: y - 6.2,
        hx: x + face * 15 + ax * reach, hy: y - 1.5 + ay * reach }
    ];
    for (var ar = 0; ar < armData.length; ar++) {
      var A = armData[ar];
      g.strokeStyle = skinD; g.lineWidth = 6.9 - ar * 0.4;
      g.beginPath(); g.moveTo(A.sx, A.sy); g.lineTo(A.ex, A.ey); g.lineTo(A.hx, A.hy); g.stroke();
      g.strokeStyle = ar ? skinM : skin; g.lineWidth = 5.3 - ar * 0.25;
      g.beginPath(); g.moveTo(A.sx, A.sy); g.lineTo(A.ex, A.ey); g.lineTo(A.hx, A.hy); g.stroke();
      g.strokeStyle = skinL; g.lineWidth = 1.35;
      g.beginPath(); g.moveTo(A.sx + 0.8, A.sy + 1); g.lineTo(A.ex + 0.8, A.ey); g.stroke();

      /* músculo do braço e espinho de osso no cotovelo */
      fillCircle(g, (A.sx + A.ex) / 2, (A.sy + A.ey) / 2, 4.4 - ar * 0.3, skinD);
      fillCircle(g, (A.sx + A.ex) / 2, (A.sy + A.ey) / 2 - 0.3, 3.5 - ar * 0.2, ar ? skinM : skin);
      g.fillStyle = bone;
      g.beginPath();
      g.moveTo(A.ex - 1.4, A.ey);
      g.lineTo(A.ex - face * 3.8, A.ey - 3.1);
      g.lineTo(A.ex + 1.4, A.ey);
      g.fill();

      fillCircle(g, A.hx, A.hy, 4.5 - ar * 0.3, skinD);
      fillCircle(g, A.hx, A.hy, 3.4 - ar * 0.2, skinM);
      g.strokeStyle = bone; g.lineWidth = 1.55;
      for (var cl = -2; cl <= 2; cl++) {
        g.beginPath();
        g.moveTo(A.hx, A.hy);
        g.lineTo(A.hx + ax * (6.5 + Math.abs(cl) * 0.6) + cl * 2,
          A.hy + ay * (6.5 + Math.abs(cl) * 0.6) + cl * 1.3);
        g.stroke();
      }
    }

    /* cabeça larga e monstruosa */
    var hx = x + face * 2.4 + ax * 1.8;
    var hy = y - 20.5 - wind * 2;
    fillEllipse(g, x + face * 1.8, y - 13.4, 5.4, 5.8, skinD);
    fillEllipse(g, hx, hy, 9.8, 8.2, skinD);
    fillEllipse(g, hx + face, hy - 0.4, 8.1, 6.8, skinM);
    fillEllipse(g, hx + face * 2.5, hy + 4.8, 7.4, 3.6, skinD);
    fillEllipse(g, hx + face * 2.5, hy + 4.6, 6.3, 2.8, skin);
    fillEllipse(g, hx + face * 5.8, hy + 3.4, 3.2, 3.9, skinD);
    fillEllipse(g, hx + face * 5.9, hy + 3.2, 2.5, 3.1, skin);

    /* chifres e crista de osso */
    g.fillStyle = bone;
    g.beginPath();
    g.moveTo(hx - face * 5.8, hy - 5.2);
    g.lineTo(hx - face * 15, hy - 14.5);
    g.lineTo(hx - face * 3.6, hy - 2.1);
    g.fill();
    g.beginPath();
    g.moveTo(hx + face * 4.8, hy - 5.8);
    g.lineTo(hx + face * 11, hy - 15);
    g.lineTo(hx + face * 2.8, hy - 3.2);
    g.fill();
    g.beginPath();
    g.moveTo(hx - face * 2.4, hy - 7);
    g.lineTo(hx - face * 1.6, hy - 13.4);
    g.lineTo(hx + face * 0.9, hy - 6.6);
    g.fill();

    /* boca escancarada, presas e baba */
    g.fillStyle = '#1a020a';
    fillEllipse(g, hx + face * 2.5, hy + 5, 7.1, 3, '#1a020a');
    g.fillStyle = 'rgba(190,40,70,0.85)';
    fillEllipse(g, hx + face * 2.5, hy + 5.7, 5.6, 1.7, 'rgba(190,40,70,0.85)');
    g.fillStyle = bone;
    for (var tt = 0; tt < 8; tt++) {
      g.beginPath();
      g.moveTo(hx - 4.6 + tt * 1.32 + face * 2.5, hy + 3.4);
      g.lineTo(hx - 4.1 + tt * 1.32 + face * 2.5, hy + 5.6);
      g.lineTo(hx - 3.6 + tt * 1.32 + face * 2.5, hy + 3.4);
      g.fill();
    }
    /* presas maiores nos cantos da boca */
    g.beginPath();
    g.moveTo(hx - 4.9 + face * 2.5, hy + 3.4);
    g.lineTo(hx - 5.5 + face * 2.5, hy + 8.2);
    g.lineTo(hx - 3.6 + face * 2.5, hy + 3.4);
    g.fill();
    g.beginPath();
    g.moveTo(hx + 5.1 + face * 2.5, hy + 3.4);
    g.lineTo(hx + 5.8 + face * 2.5, hy + 8);
    g.lineTo(hx + 3.8 + face * 2.5, hy + 3.4);
    g.fill();
    g.strokeStyle = 'rgba(210,80,100,0.8)'; g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(hx + face * 2.5, hy + 7);
    g.lineTo(hx + face * 2.5, hy + 10.2);
    g.stroke();
    fillCircle(g, hx + face * 2.5, hy + 10.6, 0.8, 'rgba(210,80,100,0.8)');

    /* olho gigante rachado e olhos menores nas costas */
    var ex = hx + face * 1.8, ey = hy - 1;
    g.fillStyle = bone;
    g.beginPath();
    g.moveTo(ex - face * 6.4, ey - 2.2);
    g.lineTo(ex - face * 2.9, ey - 4.8);
    g.lineTo(ex - face * 2.2, ey - 2.2);
    g.fill();
    g.beginPath();
    g.moveTo(ex + face * 6.2, ey - 2.5);
    g.lineTo(ex + face * 3, ey - 4.9);
    g.lineTo(ex + face * 2.3, ey - 2.3);
    g.fill();
    g.globalAlpha = 0.35 + pulse * 0.35;
    fillCircle(g, ex, ey, 6.6, '#ff2a2a');
    g.globalAlpha = 0.55 + 0.45 * emerge;
    fillEllipse(g, ex, ey, 4.6, 3.9, eyeD);
    fillEllipse(g, ex, ey, 3.7, 3.2, eyeC);
    g.fillStyle = '#160004';
    g.beginPath();
    g.ellipse(ex + face * 0.4, ey, 0.9, 2.7, 0, 0, TAU);
    g.fill();
    g.strokeStyle = '#4a0008'; g.lineWidth = 0.85;
    g.beginPath();
    g.moveTo(ex - 2.3, ey - 2.4); g.lineTo(ex - 1.1, ey - 0.3); g.lineTo(ex - 2.1, ey + 1.4);
    g.moveTo(ex + 2.1, ey - 1.8); g.lineTo(ex + 1.4, ey + 0.7);
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fillRect(ex - 1.5, ey - 1.7, 1, 1);
    fillCircle(g, ex - face * 6.2, ey - 2.4, 1.5, eyeD);
    fillCircle(g, ex - face * 6.2, ey - 2.4, 0.95, eyeC);
    fillCircle(g, ex - face * 7, ey + 0.9, 1.1, eyeD);
    fillCircle(g, ex - face * 7, ey + 0.9, 0.65, eyeC);

    /* veias e brilho de mutação */
    g.strokeStyle = vein; g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(x - face * 5, y - 10); g.lineTo(x - face * 1, y - 5); g.lineTo(x - face * 4, y - 0.5);
    g.moveTo(x + face * 4, y - 12); g.lineTo(x + face * 1.2, y - 6);
    g.moveTo(x + face * 6, y - 16); g.lineTo(x + face * 10, y - 9); g.lineTo(x + face * 9, y - 3);
    g.stroke();
    if (wind > 0 || e.transforming) {
      g.globalAlpha = 0.16 + wind * 0.14;
      fillCircle(g, x, y - 7, 17 + wind * 5, '#c03ad0');
      g.globalAlpha = 0.55 + 0.45 * emerge;
    }

    g.globalAlpha = 1;
    g.restore();
  }

  function drawRaulKneeling(g, e, t) {
    var hurt = e.flash > 0;
    var x = e.x, y = e.y;
    var breathe = Math.sin(t * 2) * 0.3;
    var coatD = hurt ? '#efe9dc' : '#8a867c';
    var coat = hurt ? '#ffffff' : '#cfcabc';
    var coatL = hurt ? '#ffffff' : '#e8e3d6';
    var skin = hurt ? '#fff2e0' : '#c8ac8c';
    var skinD = hurt ? '#e8d0b8' : '#9a7e62';

    /* pernas dobradas */
    g.fillStyle = '#1c1a22';
    g.fillRect(x - 6.5, y + 4, 13, 4);
    g.fillStyle = '#2c2834';
    g.fillRect(x - 4.6, y + 3.4, 9.2, 3.2);
    g.fillStyle = '#0e0d12';
    g.fillRect(x - 6.8, y + 7, 4.6, 1.8);
    g.fillRect(x + 2.2, y + 7, 4.6, 1.8);

    /* jaleco caído */
    fillEllipse(g, x, y + 1, 7.8, 6.2, coatD);
    fillEllipse(g, x, y + 0.4, 6.6, 5.2, coat);
    g.fillStyle = coatL;
    g.fillRect(x - 5.4, y - 3.6, 1.8, 6);
    g.fillRect(x + 3.6, y - 3.6, 1.8, 6);
    fillEllipse(g, x + 2.4, y + 4.4, 4, 1.6, 'rgba(90,14,18,0.6)');

    /* tronco curvado */
    g.fillStyle = coat;
    g.fillRect(x - 5, y - 6.4 + breathe, 10, 7);
    g.fillStyle = '#2a2630';
    g.fillRect(x - 2, y - 6.4 + breathe, 4, 6.6);
    g.fillStyle = coatD;
    g.fillRect(x - 5, y - 6.4 + breathe, 1.6, 7);
    g.fillStyle = '#e8e4d8';
    g.fillRect(x - 4.4, y - 5.6 + breathe, 1.8, 2.2);
    g.fillStyle = 'rgba(110,21,27,0.8)';
    g.fillRect(x + 3, y - 4.6 + breathe, 1.4, 2.6);

    /* braços apoiados no chão */
    g.lineCap = 'round';
    g.strokeStyle = coatD; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x - 4, y - 4 + breathe); g.lineTo(x - 6, y + 4); g.stroke();
    g.beginPath(); g.moveTo(x + 4, y - 4 + breathe); g.lineTo(x + 7, y + 4); g.stroke();
    g.strokeStyle = coat; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(x - 4, y - 4 + breathe); g.lineTo(x - 6, y + 4); g.stroke();
    g.beginPath(); g.moveTo(x + 4, y - 4 + breathe); g.lineTo(x + 7, y + 4); g.stroke();
    fillCircle(g, x - 6, y + 4.4, 1.6, skinD);
    fillCircle(g, x + 7, y + 4.4, 1.6, skinD);

    /* cabeça baixa */
    var hx = x, hy = y - 9 + breathe;
    fillEllipse(g, hx, hy, 3.6, 4, '#3a2a22');
    fillEllipse(g, hx, hy, 3.2, 3.6, skin);
    g.fillStyle = '#1c1416';
    g.fillRect(hx - 3.6, hy - 3.8, 7.2, 2.4);
    g.fillRect(hx - 3.6, hy - 2.8, 1.2, 2.4);
    g.fillRect(hx + 2.4, hy - 2.8, 1.2, 2.2);
    g.fillStyle = '#4c3032';
    g.fillRect(hx - 2.8, hy - 3.4, 2, 0.6);
    g.strokeStyle = '#2a2226'; g.lineWidth = 0.8;
    g.strokeRect(hx - 3, hy - 1.2, 2.4, 1.8);
    g.strokeRect(hx + 0.6, hy - 1.2, 2.4, 1.8);
    g.beginPath(); g.moveTo(hx - 0.6, hy - 0.6); g.lineTo(hx + 0.6, hy - 0.6); g.stroke();
    g.fillStyle = 'rgba(160,190,210,0.5)';
    g.fillRect(hx - 2.8, hy - 1, 2, 1.4);
    g.fillRect(hx + 0.8, hy - 1, 2, 1.4);
    g.fillStyle = '#6e151b';
    g.fillRect(hx + 0.6, hy + 1.8, 0.8, 2.6);
    g.fillRect(hx - 1.4, hy + 2.2, 1.8, 0.6);
  }

  function drawRaul(g, e, t, kneeling) {
    if (kneeling) {
      drawShadow(g, e.x, e.y + 8, 9, 3.2, 0.36);
      drawRaulKneeling(g, e, t);
      return;
    }
    var air = e.airOff || 0;
    var shadowScale = 1 - clamp(air / 150, 0, 0.45);
    if (e.form === 'monster') {
      drawShadow(g, e.x, e.y + 11, 24 * shadowScale, 7.5 * shadowScale, 0.48 * shadowScale);
    } else {
      drawShadow(g, e.x, e.y + 8, 7.5 * shadowScale, 3 * shadowScale, 0.34 * shadowScale);
    }

    g.save();
    if (air) g.translate(0, -air);
    if (e.form === 'monster') drawRaulMonster(g, e, t);
    else drawRaulHuman(g, e, t);
    g.restore();
  }

  function drawTick(g, e, t) {
    var hurt = e.flash > 0;
    var shell = hurt ? '#e0d8c0' : '#422636';
    var flesh = hurt ? '#f0e8d0' : '#6b3a4e';
    var pulse = 0.55 + Math.sin(t * 9 + e.seed) * 0.45;

    drawShadow(g, e.x, e.y + 4, 5.4, 2, 0.32);

    /* patas articuladas */
    g.strokeStyle = hurt ? '#b09a9a' : '#2b1822'; g.lineWidth = 1.4; g.lineCap = 'round';
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * TAU + Math.sin(t * 7 + i + e.seed) * 0.35;
      var kx = e.x + Math.cos(a) * 4.4, ky = e.y + Math.sin(a) * 3.6;
      g.beginPath();
      g.moveTo(e.x, e.y);
      g.lineTo(kx, ky);
      g.lineTo(e.x + Math.cos(a) * 7.4, e.y + Math.sin(a) * 6.2 + 1.4);
      g.stroke();
    }
    /* abdômen segmentado */
    fillEllipse(g, e.x, e.y, 5.8, 4.6, 'rgba(10,6,10,0.5)');
    fillEllipse(g, e.x, e.y, 5, 3.8, shell);
    g.strokeStyle = hurt ? '#b09a9a' : '#2b1822'; g.lineWidth = 0.7;
    for (var seg = -1; seg <= 1; seg++) {
      g.beginPath();
      g.arc(e.x + seg * 1.6, e.y, 3.4 - Math.abs(seg) * 0.7, 0.3, Math.PI - 0.3);
      g.stroke();
    }
    /* núcleo */
    g.globalAlpha = pulse;
    fillCircle(g, e.x, e.y - 0.6, 3.4, '#ff5a3a');
    g.globalAlpha = 1;
    fillCircle(g, e.x, e.y - 0.6, 1.8, '#ffd0a0');
    /* mandíbulas */
    g.fillStyle = flesh;
    g.fillRect(e.x - 1.6, e.y + 2.6, 1.2, 1.8);
    g.fillRect(e.x + 0.4, e.y + 2.6, 1.2, 1.8);
  }

  function drawSpitter(g, e, t) {
    var bob = Math.sin(e.walkT * 5 + e.seed) * 1.1;
    var sway = Math.sin(t * 3 + e.seed) * 0.8;
    var hurt = e.flash > 0;
    var skin = hurt ? '#e0d8b8' : '#6f7a48';
    var shade = hurt ? '#b0a888' : '#4a5530';
    var sacCol = hurt ? '#f0ffc0' : '#9ac84a';
    var charging = e.atkWind > 0;
    var glow = charging ? 0.5 + 0.45 * Math.sin(t * 26) : 0.22;
    var ax = Math.cos(e.aim), ay = Math.sin(e.aim);

    drawShadow(g, e.x, e.y + 8, 7.4, 3, 0.36);
    g.globalAlpha = e.dead ? 0.72 : 1;

    /* pernas finas e tortas */
    legs(g, e.x, e.y, Math.sin(e.walkT * 6 + e.seed) * 1.6, '#3c4430', '#20261a');
    g.fillStyle = '#6a3a2a';
    g.fillRect(e.x - 2, e.y + 3, 1.4, 1.4);

    /* tronco magro curvado */
    fillEllipse(g, e.x, e.y - 5 + bob, 5.4, 7.6, 'rgba(10,12,8,0.5)');
    fillEllipse(g, e.x, e.y - 2.6 + bob, 4.6, 5.8, shade);
    fillRect(g, e.x - 4.2, e.y - 8.4 + bob, 8.4, 8, skin);

    /* saco bucal gigante pulsando */
    var sy = e.y - 10.5 + bob + sway * 0.4;
    fillCircle(g, e.x + ax * 1.2, sy, 6 + glow * 1.6, 'rgba(140,210,70,0.22)');
    fillCircle(g, e.x + ax * 1.2, sy, 4.6, shade);
    fillCircle(g, e.x + ax * 1.2, sy, 3.9, sacCol);
    fillCircle(g, e.x + ax * 1.2 - 1.2, sy - 1.2, 1.6, '#e4ffa8');
    g.globalAlpha = 0.4 + glow;
    fillCircle(g, e.x + ax * 1.2, sy + 0.6, 2.4, '#f2ffb8');
    g.globalAlpha = e.dead ? 0.72 : 1;

    /* braços longos com garras */
    var h1x = e.x - 7.5 + ax * 6, h1y = e.y - 5 + bob + ay * 6;
    var h2x = e.x + 7.5 + ax * 7, h2y = e.y - 5 + bob + ay * 7;
    g.lineCap = 'round';
    g.strokeStyle = shade; g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(e.x - 3.6, e.y - 7.2 + bob);
    g.lineTo(e.x - 6.5, e.y - 4.2 + bob);
    g.lineTo(h1x, h1y);
    g.stroke();
    g.beginPath();
    g.moveTo(e.x + 3.6, e.y - 7.2 + bob);
    g.lineTo(e.x + 6.5, e.y - 4.2 + bob);
    g.lineTo(h2x, h2y);
    g.stroke();
    g.strokeStyle = skin; g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(e.x - 3.6, e.y - 7 + bob);
    g.lineTo(e.x - 6.5, e.y - 4 + bob);
    g.lineTo(h1x, h1y);
    g.stroke();
    g.beginPath();
    g.moveTo(e.x + 3.6, e.y - 7 + bob);
    g.lineTo(e.x + 6.5, e.y - 4 + bob);
    g.lineTo(h2x, h2y);
    g.stroke();

    /* cabeça e mandíbula escancarada */
    var hx = e.x + ax * 2.6, hy = e.y - 14.5 + bob + sway * 0.25;
    fillEllipse(g, hx, hy, 4.6, 4.2, 'rgba(10,12,8,0.5)');
    fillEllipse(g, hx, hy, 4, 3.7, skin);
    /* olhos amarelos */
    g.fillStyle = hurt ? '#fff0c0' : '#f2d24a';
    g.fillRect(hx - 2.4 + ax * 0.4, hy - 0.6, 1.4, 1.1);
    g.fillRect(hx + 1 + ax * 0.4, hy - 0.6, 1.4, 1.1);
    g.fillStyle = '#1a1408';
    g.fillRect(hx - 2 + ax * 0.4, hy - 0.35, 0.55, 0.6);
    g.fillRect(hx + 1.4 + ax * 0.4, hy - 0.35, 0.55, 0.6);
    /* boca e bile */
    g.fillStyle = '#24120a';
    g.fillRect(hx - 2.4, hy + 2, 4.8, 2.2);
    g.fillStyle = '#d8e08a';
    g.fillRect(hx - 2, hy + 2.1, 1, 1);
    g.fillRect(hx + 1, hy + 2.1, 1, 1);
    if (charging || Math.sin(t * 4 + e.seed) > 0.4) {
      g.fillStyle = 'rgba(200,240,120,0.8)';
      g.fillRect(hx - 0.6, hy + 4, 1.2, 2.2 + glow * 1.6);
      fillCircle(g, hx, hy + 6.6 + glow, 1.2, '#d8ff90');
    }
    /* espinhos dorsais */
    g.fillStyle = '#384226';
    g.fillRect(e.x - 4.6, e.y - 8.8 + bob, 1.4, 2.4);
    g.fillRect(e.x - 1.2, e.y - 9.6 + bob, 1.2, 2.2);
    g.fillRect(e.x + 2.4, e.y - 9 + bob, 1.4, 2.4);

    g.globalAlpha = 1;
  }

  function drawCatBody(g, x, y, face, step, t, opts) {
    opts = opts || {};
    var idle = !!opts.idle;
    var hurt = !!opts.hurt;
    var run = !!opts.run;
    var pounce = !!opts.pounce;
    var saddle = opts.saddle !== false;
    var fur = hurt ? '#8a5a5c' : '#443a40';
    var furD = hurt ? '#5e3a3e' : '#2b242a';
    var furL = hurt ? '#a87878' : '#665560';
    var bone = hurt ? '#fff2dc' : '#cfc6ad';
    var boneD = hurt ? '#cdbca8' : '#9a927c';
    var flesh = hurt ? '#c47a7a' : '#7a2a2a';
    var ol = '#151116';
    var leather = '#5a3524';
    var leatherD = '#3a2016';
    var blanket = '#7a2a30';
    var bob = (idle ? Math.sin(t * 2) * 0.45 : Math.sin(t * 9) * 0.7) + (pounce ? -1.4 : 0);
    var stretch = pounce ? 1.16 : 1;

    function catLeg(lx, ph, col, sz, front, far) {
      var gait = run ? 2.4 : (idle ? 0.25 : 1.1);
      var swing = Math.sin(t * (run ? 11 : 5) + ph + x * 0.02) * gait;
      if (pounce) swing = front ? 3.2 : -2.2;
      var kx = lx + face * swing * 0.45;
      var px = lx + face * swing;
      g.lineCap = 'round';
      g.strokeStyle = ol; g.lineWidth = sz + 1.2;
      g.beginPath();
      g.moveTo(lx, y - 4.6 + bob);
      g.lineTo(kx, y - 0.2);
      g.lineTo(px, y + 6);
      g.stroke();
      g.strokeStyle = col; g.lineWidth = sz;
      g.beginPath();
      g.moveTo(lx, y - 4.6 + bob);
      g.lineTo(kx, y - 0.2);
      g.lineTo(px, y + 6);
      g.stroke();
      fillCircle(g, kx, y - 0.2, sz * 0.55, col);
      fillCircle(g, lx, y - 4.6 + bob, sz * 0.62, col);
      if (!far) {
        g.fillStyle = boneD;
        g.fillRect(px - 1.8, y + 5.2, 3.6, 1.8);
        g.strokeStyle = bone; g.lineWidth = 0.7;
        for (var c = -1; c <= 1; c++) {
          g.beginPath();
          g.moveTo(px + face * 1.4, y + 6.6);
          g.lineTo(px + face * 2.8, y + 7.2 + c * 0.6);
          g.stroke();
        }
      }
    }

    drawShadow(g, x, y + 8, idle ? 15 : 17.5, idle ? 4.2 : 4.8, 0.44);

    /* cauda curvada para cima */
    var sway = Math.sin(t * (run ? 9 : 2)) * (run ? 2.6 : 1.7);
    var tx = x - face * 12.2, ty = y - 5 + bob;
    var cx1 = tx - face * 5, cy1 = ty - 6 + sway;
    var cx2 = tx - face * 9, cy2 = ty - 9 + sway * 1.4;
    g.lineCap = 'round';
    g.strokeStyle = ol; g.lineWidth = 5;
    g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(cx1, cy1, cx2, cy2); g.stroke();
    g.strokeStyle = fur; g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(cx1, cy1, cx2, cy2); g.stroke();
    g.strokeStyle = furL; g.lineWidth = 1;
    g.beginPath(); g.moveTo(tx, ty - 0.8); g.quadraticCurveTo(cx1, cy1 - 0.8, cx2, cy2); g.stroke();
    /* ponta óssea e tufo */
    fillCircle(g, cx2, cy2, 1.7, boneD);
    g.fillStyle = furD;
    g.beginPath();
    g.moveTo(cx2, cy2 - 1.4);
    g.lineTo(cx2 - face * 2.6, cy2 - 0.4);
    g.lineTo(cx2, cy2 + 1.4);
    g.closePath(); g.fill();
    g.fillStyle = furD;
    g.fillRect(tx - face * 1.4, ty - 2.4, 2.4, 3.2);

    /* patas do lado oposto */
    catLeg(x - face * 9, Math.PI, furD, 2.8, false, true);
    catLeg(x + face * 7.4, 0, furD, 2.8, true, true);

    /* tronco esquelético */
    fillEllipse(g, x, y - 4.4 + bob, 14.6 * stretch, 7.6, ol);
    fillEllipse(g, x, y - 4.4 + bob, 13.8 * stretch, 6.7, furD);
    fillEllipse(g, x + face * 0.4, y - 4.9 + bob, 12.8 * stretch, 5.9, fur);
    fillEllipse(g, x + face * 0.6, y - 6.9 + bob, 10.8 * stretch, 2, furL);
    fillEllipse(g, x + face * 1.4, y - 3 + bob, 6.4, 2.4, flesh);

    /* listras de pelo */
    g.fillStyle = 'rgba(18,14,18,0.5)';
    for (var st = 0; st < 3; st++) {
      g.fillRect(x - face * 5 + face * st * 3.6, y - 7.8 + bob + st * 0.25, 1.3, 2.4);
    }

    /* costelas expostas */
    g.strokeStyle = bone; g.lineWidth = 1;
    for (var cr = 0; cr < 4; cr++) {
      g.beginPath();
      g.arc(x - face * 3 + face * cr * 2.4, y - 3.6 + bob, 2.6, 0.15, Math.PI - 0.15);
      g.stroke();
    }

    /* tufos de pelo rasgado */
    g.fillStyle = furD;
    for (var tuft = 0; tuft < 6; tuft++) {
      var tux = x - 9 + tuft * 3.2;
      g.beginPath();
      g.moveTo(tux, y - 2.4 + bob);
      g.lineTo(tux + 1.4, y + 0.4 + bob);
      g.lineTo(tux + 2.8, y - 2.6 + bob);
      g.closePath(); g.fill();
    }

    /* coluna, vértebras e espinhos */
    g.strokeStyle = boneD; g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(x - face * 9, y - 6.8 + bob);
    g.lineTo(x + face * 8, y - 7.6 + bob);
    g.stroke();
    for (var sv = 0; sv < 6; sv++) {
      fillCircle(g, x - face * 8 + face * sv * 3.2, y - 7 + bob - sv * 0.12, 0.85, boneD);
    }
    g.fillStyle = boneD;
    for (var spk = 0; spk < 3; spk++) {
      var spx = x - face * 5 + face * spk * 4;
      g.beginPath();
      g.moveTo(spx - 1, y - 7 + bob);
      g.lineTo(spx, y - 9.6 + bob - (spk % 2));
      g.lineTo(spx + 1, y - 7 + bob);
      g.closePath(); g.fill();
    }

    /* sela e manta */
    if (saddle) {
      g.fillStyle = blanket;
      g.fillRect(x - 5.6, y - 9.2 + bob, 10.4, 2.6);
      g.fillStyle = '#5a1e24';
      g.fillRect(x - 5.6, y - 7 + bob, 10.4, 0.9);
      fillEllipse(g, x - face * 0.8, y - 9.4 + bob, 5.4, 2.4, ol);
      fillEllipse(g, x - face * 0.8, y - 9.6 + bob, 4.8, 2, leather);
      g.fillStyle = '#7a4a32';
      g.fillRect(x - face * 0.8 - 3, y - 10 + bob, 6, 0.8);
      g.strokeStyle = leatherD; g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x + face * 2.4, y - 9.6 + bob);
      g.lineTo(x + face * 3.2, y - 1.8 + bob);
      g.stroke();
      g.fillStyle = '#b09048';
      g.fillRect(x + face * 2.8, y - 4 + bob, 1.5, 1.5);
      g.strokeStyle = '#8a8f98'; g.lineWidth = 0.7;
      g.beginPath();
      g.arc(x + face * 3.6, y - 0.6 + bob, 1.8, 0, Math.PI * 2);
      g.stroke();
    }

    /* pescoço e crânio */
    var hx = x + face * 11.8, hy = y - 8.8 + bob;
    g.strokeStyle = ol; g.lineWidth = 5;
    g.beginPath(); g.moveTo(x + face * 8.4, y - 5.8 + bob); g.lineTo(hx, hy + 1); g.stroke();
    g.strokeStyle = furD; g.lineWidth = 3.8;
    g.beginPath(); g.moveTo(x + face * 8.4, y - 5.8 + bob); g.lineTo(hx, hy + 1); g.stroke();

    fillEllipse(g, hx, hy, 6.6, 5.6, ol);
    fillEllipse(g, hx, hy, 5.8, 4.8, fur);
    fillEllipse(g, hx + face * 1.4, hy + 0.6, 3.9, 2.9, furL);

    /* bochechas felinas e tufo */
    g.fillStyle = furD;
    g.beginPath();
    g.moveTo(hx - face * 4.2, hy + 1.4);
    g.lineTo(hx - face * 6.4, hy + 2.4);
    g.lineTo(hx - face * 4.4, hy + 3.2);
    g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(hx + face * 1.6, hy + 2.4);
    g.lineTo(hx + face * 3.6, hy + 4.4);
    g.lineTo(hx + face * 0.6, hy + 3.4);
    g.closePath(); g.fill();
    g.fillStyle = fur;
    g.beginPath();
    g.moveTo(hx - face * 1.6, hy - 4.4);
    g.lineTo(hx + face * 0.2, hy - 6.2);
    g.lineTo(hx + face * 1.8, hy - 4.2);
    g.closePath(); g.fill();

    /* orelhas rasgadas */
    g.fillStyle = ol;
    g.beginPath();
    g.moveTo(hx - 3.2, hy - 3.2);
    g.lineTo(hx - 4.4, hy - 6.8);
    g.lineTo(hx - 0.8, hy - 4.2);
    g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(hx + 1.8, hy - 3.8);
    g.lineTo(hx + 3.2, hy - 7);
    g.lineTo(hx + 4.8, hy - 2.8);
    g.closePath(); g.fill();
    g.fillStyle = hurt ? '#8a4a50' : '#3a1418';
    g.beginPath();
    g.moveTo(hx - 3, hy - 3.6);
    g.lineTo(hx - 3.8, hy - 5.8);
    g.lineTo(hx - 1.4, hy - 4.2);
    g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(hx + 2.2, hy - 4);
    g.lineTo(hx + 3, hy - 6);
    g.lineTo(hx + 4, hy - 3.2);
    g.closePath(); g.fill();

    /* focinho curto e olho */
    g.fillStyle = furD;
    g.fillRect(hx + face * 1.2, hy + 1.6, 2.6, 2.2);
    g.fillStyle = '#1a0d10';
    g.fillRect(hx + face * 3.2, hy + 2, 1.4, 1.2);
    var glow = 0.7 + Math.sin(t * 7) * 0.3;
    g.globalAlpha = 0.35 * glow;
    fillCircle(g, hx + face * 1.6, hy - 0.6, 3.4, '#ff9a4a');
    g.globalAlpha = 1;
    g.fillStyle = '#241012';
    g.fillRect(hx + face * 0.6, hy - 1.4, 2.6, 1.8);
    g.fillStyle = hurt ? '#fff0d0' : '#ffcf6a';
    g.fillRect(hx + face * 1.1, hy - 0.9, 1.5, 1.2);
    g.fillStyle = '#fff8e0';
    g.fillRect(hx + face * 1.6, hy - 0.8, 0.5, 0.5);

    /* mandíbula e presas */
    g.fillStyle = '#2a0c10';
    g.fillRect(hx + face * 0.4, hy + 2.8, 3.4, 1.2);
    g.fillStyle = bone;
    g.fillRect(hx + face * 0.8, hy + 2.8, 0.7, 1.2);
    g.fillRect(hx + face * 2.6, hy + 2.8, 0.7, 1.6);

    /* bigodes */
    g.strokeStyle = 'rgba(210,200,180,0.6)'; g.lineWidth = 0.6;
    for (var w = -1; w <= 1; w++) {
      g.beginPath();
      g.moveTo(hx + face * 3.4, hy + 1.6);
      g.lineTo(hx + face * 8.4, hy + 1 + w * 2);
      g.stroke();
    }

    /* cicatriz */
    g.strokeStyle = '#8a1c1c'; g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(hx + face * 0.2, hy - 3.2);
    g.lineTo(hx + face * 2.2, hy - 1.8);
    g.stroke();

    /* patas do lado de cá */
    catLeg(x - face * 6.4, 0, fur, 3.2, false, false);
    catLeg(x + face * 10.2, Math.PI, fur, 3.2, true, false);
  }

  function drawMount(g, p, t) {
    var face = p.face < 0 ? -1 : 1;
    var moving = p.moving || p.dodge > 0;
    var pouncing = !!p.pounce && p.dodge > 0;
    var step = moving ? Math.sin(p.walkT * 12) * 1.8 : Math.sin(t * 2) * 0.35;
    drawCatBody(g, p.x, p.y, face, step, t, {
      run: moving, hurt: p.hurt > 0, pounce: pouncing, saddle: true
    });

    var bob = moving ? Math.sin(p.walkT * 12) * 0.9 : Math.sin(t * 2.2) * 0.3;
    var hipY = p.y - 12.8 + bob;
    var hx = p.x + face * 0.6;
    var hy = hipY - 12;

    /* perna de trás */
    g.fillStyle = '#1b2538';
    g.fillRect(hx - face * 5.2, hipY + 0.6, 2.8, 5.6);
    g.fillStyle = '#0c1016';
    g.fillRect(hx - face * 5.6, hipY + 5.6, 3.6, 1.7);

    /* rédea */
    g.strokeStyle = '#3a2016'; g.lineWidth = 1;
    g.beginPath();
    g.moveTo(hx + face * 2.2, hipY - 5.2);
    g.quadraticCurveTo(p.x + face * 7, p.y - 12 + bob, p.x + face * 11.2, p.y - 9 + bob);
    g.stroke();

    /* cauda do casaco */
    g.fillStyle = '#1c2740';
    g.beginPath();
    g.moveTo(hx - face * 2, hipY - 6);
    g.quadraticCurveTo(hx - face * 8.4, hipY - 2, hx - face * 6.4, hipY + 3.4);
    g.lineTo(hx - face * 2, hipY + 2);
    g.closePath(); g.fill();
    g.fillStyle = '#141c30';
    g.beginPath();
    g.moveTo(hx - face * 2.4, hipY - 5);
    g.quadraticCurveTo(hx - face * 7.4, hipY - 1, hx - face * 5.6, hipY + 2.6);
    g.lineTo(hx - face * 2.2, hipY + 1);
    g.closePath(); g.fill();

    /* tronco */
    fillRect(g, hx - 4.4, hipY - 8, 8.8, 9.6, '#2c3c60');
    fillRect(g, hx - 4.4, hipY - 8, 2.1, 9.6, '#22304e');
    fillRect(g, hx + 2.4, hipY - 7.6, 1.7, 8, '#354870');
    fillRect(g, hx - 2.2, hipY - 8.4, 4.4, 1.8, '#d3dfee');
    fillRect(g, hx - 4.7, hipY + 0.8, 9.4, 1.8, '#10141c');
    fillRect(g, hx - 0.8, hipY + 1, 1.6, 1.3, '#c8b060');
    fillRect(g, hx + face * 1.6, hipY - 5.4, 1.4, 1.6, '#e8c25a');
    /* cinto de couro e alça */
    g.fillStyle = '#3a2418';
    g.fillRect(hx - 4.7, hipY - 1.2, 9.4, 1.2);
    g.fillStyle = '#b09048';
    g.fillRect(hx + 1.4, hipY - 1.4, 1.4, 1.4);

    /* perna da frente */
    g.fillStyle = '#283650';
    g.fillRect(hx + face * 2.2, hipY + 1.6, 2.8, 6.2);
    g.fillStyle = '#0d1118';
    g.fillRect(hx + face * 2, hipY + 7.2, 3.6, 1.8);

    /* cabelo atrás */
    fillCircle(g, hx - face * 2.2, hy - 2.6, 5.2, '#241619');
    fillCircle(g, hx - face * 4.8, hy + 0.4, 3.6, '#2b1a1d');
    fillCircle(g, hx - face * 4, hy + 3.8, 2.6, '#241619');
    /* pescoço */
    fillRect(g, hx - 1.2, hy + 3.4, 2.4, 2.6, '#d8a47e');
    /* rosto */
    fillEllipse(g, hx + face * 0.8, hy, 4.2, 4.8, '#eab68f');
    fillEllipse(g, hx + face * 0.8, hy + 1.4, 3.9, 3, '#e2ab83');
    /* franja */
    fillCircle(g, hx + face * 0.4, hy - 4.2, 4.4, '#2b1a1d');
    fillRect(g, hx - face * 3, hy - 5, 6, 1.8, '#2b1a1d');
    /* olhos */
    g.fillStyle = '#241416';
    g.fillRect(hx + face * 0.2, hy - 0.8, 1.2, 1.8);
    g.fillRect(hx + face * 2.2, hy - 0.8, 1.2, 1.8);
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillRect(hx + face * 0.6, hy - 0.6, 0.5, 0.5);
    g.fillRect(hx + face * 2.6, hy - 0.6, 0.5, 0.5);
    /* boca */
    g.fillStyle = '#b85e5e';
    g.fillRect(hx + face * 1, hy + 2.9, 1.5, 0.5);
    /* quepe */
    g.fillStyle = '#1b2740';
    g.fillRect(hx - 3.2 + face * 0.8, hy - 7, 6.6, 2.4);
    g.fillStyle = '#131c2e';
    g.fillRect(hx - 3.2 + face * 0.8, hy - 5, 6.6, 0.7);
    g.fillStyle = '#0b0f16';
    g.fillRect(hx + face * 1.6, hy - 4.5, 4.4, 1);
    g.fillStyle = '#e8c25a';
    g.fillRect(hx - 0.1 + face * 0.8, hy - 6.5, 1.6, 1.4);

    /* braço e arma */
    var shx = hx + face * 1.6, shy = hipY - 6.2;
    var ax = Math.cos(p.aim), ay = Math.sin(p.aim);
    var handx = shx + ax * 8, handy = shy + ay * 8;
    g.strokeStyle = '#2c3c60'; g.lineWidth = 2.7; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(shx, shy);
    g.lineTo(handx, handy);
    g.stroke();
    fillCircle(g, handx, handy, 1.2, '#e8b48f');
    g.save();
    g.translate(handx + ax * 1.8, handy + ay * 1.8);
    g.rotate(p.aim);
    g.fillStyle = '#0e1219';
    g.fillRect(-1.2, -1.8, 6, 3.2);
    g.fillStyle = '#3e4a58';
    g.fillRect(0.4, -1.2, 4.4, 1.5);
    g.fillStyle = '#0a0d12';
    g.fillRect(-1.2, 0.5, 2.1, 2.4);
    g.fillStyle = '#e8c25a';
    g.fillRect(0.2, -0.6, 0.8, 0.7);
    g.restore();
    if (p.muzzle > 0) {
      g.globalAlpha = (p.muzzle / 0.06) * 0.9;
      fillCircle(g, handx + ax * 5.6, handy + ay * 5.6, 3.6, '#ffe08a');
      fillCircle(g, handx + ax * 6.4, handy + ay * 6.4, 1.9, '#fff6d0');
      g.globalAlpha = 1;
    }
  }

  function drawCatIdle(g, x, y, t) {
    drawCatBody(g, x, y, -1, 0, t, { idle: true });
  }

  function drawCorpse(g, e, t) {
    var k = clamp((e.deadT || 0) / 0.35, 0, 1);
    var tw = (1 - k) * Math.sin(t * 40) * 1.2;
    var dir = Math.cos(e.aim || 0) >= 0 ? 1 : -1;
    var brute = e.type === 'brute';
    var chimera = e.type === 'chimera';
    var dog = e.type === 'dog';
    var crawler = e.type === 'crawler' || e.type === 'tick';
    var spit = e.type === 'spitter' || e.type === 'queen';

    /* poça de sangue */
    fillEllipse(g, e.x, e.y + 5.5, (chimera ? 25 : (brute ? 17 : (dog ? 15 : 12))) * (0.5 + k * 0.5),
      (chimera ? 7 : (brute ? 5.2 : (dog ? 4.4 : 3.8))) * (0.4 + k * 0.6), 'rgba(58,10,10,0.55)');
    if (spit) {
      fillEllipse(g, e.x + dir * 3, e.y + 6, 6 * k, 1.8 * k, 'rgba(110,150,50,0.35)');
    }

    if (chimera) {
      /* cauda caída */
      g.strokeStyle = '#3d101b'; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(e.x - dir * 9, e.y - 1);
      g.quadraticCurveTo(e.x - dir * 20, e.y - 5, e.x - dir * 25, e.y + 3);
      g.stroke();
      g.fillStyle = '#c9b89f';
      g.beginPath();
      g.moveTo(e.x - dir * 25, e.y + 3);
      g.lineTo(e.x - dir * 31, e.y - 1);
      g.lineTo(e.x - dir * 28, e.y + 5);
      g.closePath();
      g.fill();
      /* pernas */
      g.strokeStyle = '#171017'; g.lineWidth = 7;
      g.beginPath(); g.moveTo(e.x - dir * 3, e.y - 3); g.lineTo(e.x - dir * 10, e.y + 4); g.stroke();
      g.beginPath(); g.moveTo(e.x + dir * 4, e.y - 3); g.lineTo(e.x + dir * 11, e.y + 4); g.stroke();
      g.strokeStyle = '#6d5853'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(e.x - dir * 3, e.y - 3); g.lineTo(e.x - dir * 10, e.y + 4); g.stroke();
      g.beginPath(); g.moveTo(e.x + dir * 4, e.y - 3); g.lineTo(e.x + dir * 11, e.y + 4); g.stroke();
      /* tronco */
      fillEllipse(g, e.x, e.y - 2, 20, 8.5, '#171017');
      fillEllipse(g, e.x, e.y - 2.6, 18, 7.2, '#6d5853');
      fillEllipse(g, e.x + dir * 3, e.y - 2, 12, 4.4, '#a38c80');
      fillEllipse(g, e.x + dir * 7, e.y - 2, 6, 3.6, '#892638');
      /* costelas */
      g.strokeStyle = '#d4c3a9'; g.lineWidth = 1;
      for (var cr = 0; cr < 4; cr++) {
        g.beginPath();
        g.arc(e.x - 5 + cr * 3, e.y - 3, 2.8, 0.2, Math.PI - 0.2);
        g.stroke();
      }
      /* braço monstruoso caído */
      g.strokeStyle = '#171017'; g.lineWidth = 8;
      g.beginPath();
      g.moveTo(e.x + dir * 8, e.y - 5);
      g.lineTo(e.x + dir * 18, e.y - 1);
      g.lineTo(e.x + dir * 24, e.y + 3);
      g.stroke();
      g.strokeStyle = '#6d5853'; g.lineWidth = 5.6;
      g.beginPath();
      g.moveTo(e.x + dir * 8, e.y - 5);
      g.lineTo(e.x + dir * 18, e.y - 1);
      g.lineTo(e.x + dir * 24, e.y + 3);
      g.stroke();
      g.strokeStyle = '#d4c3a9'; g.lineWidth = 1.3;
      for (var cc = 0; cc < 3; cc++) {
        g.beginPath();
        g.moveTo(e.x + dir * 24, e.y + 3);
        g.lineTo(e.x + dir * (28 + cc), e.y + 5 + cc);
        g.stroke();
      }
      /* cabeça */
      fillCircle(g, e.x + dir * 15 + tw, e.y + 0.4, 6.4, '#171017');
      fillCircle(g, e.x + dir * 15 + tw, e.y + 0.4, 5.4, '#6d5853');
      fillEllipse(g, e.x + dir * 19 + tw, e.y + 1.6, 4.4, 2.6, '#a38c80');
      g.fillStyle = '#21060e';
      g.fillRect(e.x + dir * 16 + tw, e.y + 1.6, 5.4, 2.4);
      g.fillStyle = '#ff4a36';
      g.fillRect(e.x + dir * 13.6 + tw, e.y - 1.4, 1.6, 1.2);
      g.fillStyle = '#d4c3a9';
      for (var ct = 0; ct < 3; ct++) {
        g.fillRect(e.x + dir * 16.4 + tw + ct * 1.5, e.y + 1.6, 0.8, 1.4);
      }
      /* espinhos */
      g.fillStyle = '#c9b89f';
      for (var cs = 0; cs < 4; cs++) {
        var spx = e.x - 8 + cs * 5;
        g.beginPath();
        g.moveTo(spx, e.y - 6);
        g.lineTo(spx - 1.5, e.y - 11);
        g.lineTo(spx + 1.5, e.y - 6);
        g.closePath();
        g.fill();
      }
    } else if (brute) {
      /* pernas caídas */
      g.fillStyle = '#1b1419';
      g.fillRect(e.x - 13, e.y - 0.5, 8, 4);
      g.fillRect(e.x + 5, e.y + 0.5, 8, 4);
      /* corpo */
      fillEllipse(g, e.x, e.y - 1, 15, 7, '#171017');
      fillEllipse(g, e.x, e.y - 1.4, 13.6, 6, '#3a2f37');
      fillEllipse(g, e.x + dir * 2, e.y - 1, 9, 3.4, '#4a3d46');
      /* costelas */
      g.strokeStyle = '#cfc4a4'; g.lineWidth = 1;
      for (var r = 0; r < 4; r++) {
        g.beginPath();
        g.arc(e.x - 5 + r * 2.6, e.y - 1.6, 2.4, 0.2, Math.PI - 0.2);
        g.stroke();
      }
      /* cabeça */
      fillCircle(g, e.x + dir * 14 + tw, e.y + 1, 5.6, '#171017');
      fillCircle(g, e.x + dir * 14 + tw, e.y + 1, 4.8, '#5a4a54');
      g.fillStyle = '#1a0c0c';
      g.fillRect(e.x + dir * 14 - 2 + tw, e.y - 0.4, 1.8, 1.4);
      g.fillRect(e.x + dir * 14 + 1 + tw, e.y - 0.4, 1.8, 1.4);
      g.fillStyle = '#8a1c24';
      g.fillRect(e.x + dir * 14 - 1 + tw, e.y + 2.6, 4, 1.2);
      /* braço esticado */
      g.lineCap = 'round';
      g.strokeStyle = '#171017'; g.lineWidth = 5.4;
      g.beginPath();
      g.moveTo(e.x - dir * 6, e.y - 2);
      g.lineTo(e.x - dir * 15, e.y + 2.6);
      g.stroke();
      g.strokeStyle = '#5a4a54'; g.lineWidth = 4.2;
      g.beginPath();
      g.moveTo(e.x - dir * 6, e.y - 2);
      g.lineTo(e.x - dir * 15, e.y + 2.6);
      g.stroke();
    } else if (dog) {
      /* cão caído de lado, patas duras para cima */
      g.lineCap = 'round';
      g.strokeStyle = '#241c16'; g.lineWidth = 3;
      for (var dl = 0; dl < 4; dl++) {
        var dlx = e.x - dir * 8.4 + dir * dl * 4.6;
        var dlk = 4.8 + (dl % 2) * 2;
        g.beginPath();
        g.moveTo(dlx, e.y + 1.5);
        g.lineTo(dlx + dir * 1.2, e.y - dlk);
        g.lineTo(dlx + dir * 3.4, e.y - dlk + 1.4);
        g.stroke();
        /* casco da pata */
        g.fillStyle = '#cfc09e';
        g.fillRect(dlx + dir * 3.2, e.y - dlk + 0.4, 1.1, 1.5);
      }
      /* corpo */
      fillEllipse(g, e.x, e.y + 1.4, 11.2, 4.6, '#14100c');
      fillEllipse(g, e.x, e.y + 1, 10.2, 3.8, '#64764f');
      fillEllipse(g, e.x + dir * 2, e.y + 0.8, 7, 2.8, '#8a9c72');
      /* costelas expostas */
      fillEllipse(g, e.x + dir * 1, e.y + 1.2, 4.6, 2.4, '#5a101a');
      g.strokeStyle = '#cfc09e'; g.lineWidth = 1;
      for (var dr = 0; dr < 3; dr++) {
        g.beginPath();
        g.arc(e.x - 2 + dir * dr * 2.4, e.y + 0.8, 1.8, 0.1, Math.PI - 0.1);
        g.stroke();
      }
      /* espinhos da coluna */
      g.fillStyle = '#cfc09e';
      for (var ds = 0; ds < 4; ds++) {
        var dsx = e.x - dir * 5 + dir * ds * 3;
        g.beginPath();
        g.moveTo(dsx - 1.1, e.y - 2.6);
        g.lineTo(dsx, e.y - 5.6 - (ds % 2));
        g.lineTo(dsx + 1.1, e.y - 2.6);
        g.fill();
      }
      /* cabeça, mandíbula aberta e língua */
      var dhx = e.x + dir * 12.4;
      fillCircle(g, dhx, e.y + 0.6, 4.8, '#14100c');
      fillCircle(g, dhx, e.y + 0.6, 4, '#788a62');
      fillEllipse(g, dhx + dir * 3.4, e.y + 1.4, 3, 1.8, '#95a67b');
      g.fillStyle = '#1a0408';
      fillEllipse(g, dhx + dir * 3.2, e.y + 2.5, 3, 1.3, '#1a0408');
      g.fillStyle = '#cfc09e';
      for (var dt = 0; dt < 4; dt++) {
        g.fillRect(dhx + dir * 1.4 + dir * dt * 1.4, e.y + 1.6, 0.7, 1.2);
      }
      g.strokeStyle = '#9a3040'; g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(dhx + dir * 2, e.y + 2.6);
      g.lineTo(dhx + dir * 4.2, e.y + 4.2);
      g.stroke();
      /* olho apagado */
      g.fillStyle = '#ff7a3a';
      g.fillRect(dhx + dir * 0.6, e.y - 0.4, 1.1, 0.8);
    } else if (crawler) {
      /* corpo rasteiro */
      fillEllipse(g, e.x, e.y + 1.5, 10, 4, '#171017');
      fillEllipse(g, e.x, e.y + 1, 8.6, 3.2, '#5a6a4a');
      fillEllipse(g, e.x + dir * 2, e.y + 0.6, 5, 2, '#78885f');
      g.strokeStyle = '#b8b096'; g.lineWidth = 1;
      for (var cr = 0; cr < 3; cr++) {
        g.beginPath();
        g.arc(e.x - 2 + cr * 2, e.y + 0.4, 1.8, 0.2, Math.PI - 0.2);
        g.stroke();
      }
      /* cabeça */
      fillCircle(g, e.x + dir * 9, e.y + 1.4, 3, '#171017');
      fillCircle(g, e.x + dir * 9, e.y + 1.4, 2.4, '#78885f');
      g.fillStyle = '#a01c1c';
      g.fillRect(e.x + dir * 8.4, e.y + 2, 1.2, 0.9);
      /* patas encolhidas */
      g.lineCap = 'round';
      g.strokeStyle = '#6d7d58'; g.lineWidth = 1.8;
      for (var cl = 0; cl < 4; cl++) {
        var cx = e.x - 6 + cl * 3.6;
        g.beginPath();
        g.moveTo(cx, e.y + 1);
        g.lineTo(cx - 2, e.y + 4.4);
        g.stroke();
      }
    } else {
      /* zumbi comum e cuspidores */
      var pal = e.type === 'spitter'
        ? { d: '#4a5a38', m: '#6d804f', l: '#8a9c68' }
        : { d: '#3e4a35', m: '#59684a', l: '#76845f' };
      /* pernas */
      g.fillStyle = '#1b2118';
      g.fillRect(e.x - 9, e.y + 1, 7, 3.2);
      g.fillRect(e.x - 10, e.y + 3, 5, 2.6);
      /* tronco */
      fillEllipse(g, e.x, e.y + 0.6, 10.5, 4.6, '#141811');
      fillEllipse(g, e.x, e.y + 0.2, 9.4, 3.8, pal.d);
      fillEllipse(g, e.x + dir * 1.4, e.y + 0.2, 7, 3, pal.m);
      /* cabeça */
      fillCircle(g, e.x + dir * 11 + tw, e.y + 1.2, 4.2, '#141811');
      fillCircle(g, e.x + dir * 11 + tw, e.y + 1.2, 3.5, pal.m);
      fillCircle(g, e.x + dir * 11.6 + tw, e.y + 0.8, 2.2, pal.l);
      g.fillStyle = '#1a0c0c';
      g.fillRect(e.x + dir * 11 - 1.6 + tw, e.y + 0.2, 1.4, 1.2);
      g.fillRect(e.x + dir * 11 + 0.6 + tw, e.y + 0.2, 1.4, 1.2);
      g.fillStyle = '#7e1616';
      g.fillRect(e.x + dir * 11 - 1 + tw, e.y + 2.6, 2.8, 1);
      /* braço esticado */
      g.lineCap = 'round';
      g.strokeStyle = '#141811'; g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(e.x + dir * 2, e.y + 0.4);
      g.lineTo(e.x + dir * 10, e.y + 4.4);
      g.stroke();
      g.strokeStyle = pal.d; g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(e.x + dir * 2, e.y + 0.4);
      g.lineTo(e.x + dir * 10, e.y + 4.4);
      g.stroke();
      /* costelas */
      g.strokeStyle = '#c4ba9a'; g.lineWidth = 0.9;
      for (var wr = 0; wr < 3; wr++) {
        g.beginPath();
        g.arc(e.x - 3 + wr * 2.6, e.y - 0.2, 2, 0.2, Math.PI - 0.2);
        g.stroke();
      }
      /* sangue */
      g.fillStyle = '#7e1616';
      g.fillRect(e.x - 4, e.y + 3.4, 1, 1.6);
      if (e.type === 'queen') {
        fillEllipse(g, e.x, e.y + 2, 24, 9, 'rgba(60,40,60,0.5)');
      }
    }
  }

  return {
    buildBase: buildBase,
    drawThayla: drawThayla,
    drawZombie: drawZombie,
    drawZombieDog: drawZombieDog,
    drawCrawler: drawCrawler,
    drawQueen: drawQueen,
    drawBrute: drawBrute,
    drawChimera: drawChimera,
    drawCorpse: drawCorpse,
    drawRaul: drawRaul,
    drawTick: drawTick,
    drawSpitter: drawSpitter,
    drawMount: drawMount,
    drawCatIdle: drawCatIdle,
    prop: prop
  };
})();
