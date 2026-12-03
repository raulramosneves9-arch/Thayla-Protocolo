/* =========================================================
   THAYLA — interface: HUD, diálogos, documentos, menus
   ========================================================= */

var titleMenu = 0;
var invRects = [], keypadRects = [], choiceRects = [], invCloseRect = null, invPanel = null;
var docCloseRect = null, pauseRects = [], mapCloseRect = null, mapNodeRects = [];
var mapSelected = null;
var dlg = null, doc = null, keypadUI = null, choiceUI = null, ending = null;
var letter = null;
var opening = null;
var pauseUI = null;
var finalAnim = null;
var finalMenuIndex = 0, finalMenuRects = [];

/* ---------- utilidades de UI ---------- */

function panelBox(g, x, y, w, h, alpha) {
  g.fillStyle = 'rgba(6,10,15,' + (alpha === undefined ? 0.92 : alpha) + ')';
  g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(120,150,175,0.5)';
  g.lineWidth = 1;
  g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  g.strokeStyle = 'rgba(200,220,235,0.18)';
  g.beginPath();
  g.moveTo(x + 3, y + 3); g.lineTo(x + 14, y + 3);
  g.moveTo(x + 3, y + 3); g.lineTo(x + 3, y + 14);
  g.moveTo(x + w - 3, y + h - 3); g.lineTo(x + w - 14, y + h - 3);
  g.moveTo(x + w - 3, y + h - 3); g.lineTo(x + w - 3, y + h - 14);
  g.stroke();
}

function spacedText(g, str, x, y, px, color, spacing, align) {
  setFont(g, px, true);
  g.fillStyle = color;
  var total = 0, i;
  for (i = 0; i < str.length; i++) total += g.measureText(str[i]).width + spacing;
  total -= spacing;
  var cx = align === 'center' ? x - total / 2 : (align === 'right' ? x - total : x);
  g.textAlign = 'left';
  for (i = 0; i < str.length; i++) {
    g.fillText(str[i], cx, y);
    cx += g.measureText(str[i]).width + spacing;
  }
}

function outlinedText(g, str, x, y, px, color, align) {
  setFont(g, px, false);
  g.textAlign = align || 'center';
  g.textBaseline = 'alphabetic';
  g.fillStyle = 'rgba(3,6,10,0.85)';
  for (var dx = -1; dx <= 1; dx++) {
    for (var dy = -1; dy <= 1; dy++) {
      if (dx || dy) g.fillText(str, x + dx, y + dy);
    }
  }
  g.fillStyle = color;
  g.fillText(str, x, y);
  g.textAlign = 'left';
}

function hideBoot() {
  var b = document.getElementById('boot');
  if (b) b.style.display = 'none';
}

/* =========================================================
   HUD
   ========================================================= */

function drawHUD(g) {
  if (!room || state === 'title') return;

  var topFade = g.createLinearGradient(0, 0, 0, 46);
  topFade.addColorStop(0, 'rgba(3,7,11,0.74)');
  topFade.addColorStop(1, 'rgba(3,7,11,0)');
  g.fillStyle = topFade;
  g.fillRect(0, 0, VIEW_W, 46);

  var botFade = g.createLinearGradient(0, VIEW_H - 52, 0, VIEW_H);
  botFade.addColorStop(0, 'rgba(3,7,11,0)');
  botFade.addColorStop(1, 'rgba(3,7,11,0.74)');
  g.fillStyle = botFade;
  g.fillRect(0, VIEW_H - 52, VIEW_W, 52);

  textShadow(g, 'OBJETIVO', 12, 14, 5.6, '#5f8098');
  textShadow(g, objective, 12, 24, 7.2, '#c6dcec');

  /* vida */
  var hp = clamp(player.hp / player.maxhp, 0, 1);
  textShadow(g, 'VIDA', 12, 244, 5.6, '#5f8098');
  fillRect(g, 12, 247, 106, 9, 'rgba(4,8,12,0.8)');
  fillRect(g, 13, 248, 104, 7, '#16202a');
  var col = hp > 0.5 ? '#69c46e' : hp > 0.25 ? '#d8a844' : '#c8443a';
  fillRect(g, 13, 248, 104 * hp, 7, col);
  for (var i = 1; i < 4; i++) fillRect(g, 13 + i * 26, 248, 1, 7, 'rgba(0,0,0,0.45)');
  textShadow(g, Math.ceil(hp * 100) + '%', 122, 255, 6, '#8fa8bc');

  /* arma / munição */
  var w = WEAPONS[inv.weapon] || WEAPONS.gun;
  textShadow(g, w.name.toUpperCase(), 468, 241, 5.8, '#5f8098', 'right');
  textShadow(g, String(inv[w.ammo]), 468, 257, 14, inv[w.ammo] > 0 ? '#e8e0c8' : '#a05050', 'right', true);
  if (inv.shotgun) textShadow(g, '[Q]', 400, 257, 6, '#4a6376', 'right');

  textShadow(g, '[M] MAPA', 394, 24, 6.2, '#55758a', 'right');

  /* ervas */
  g.fillStyle = '#3f8a4a';
  fillCircle(g, 148, 251, 3.2, '#4f9a5a');
  fillCircle(g, 146, 249, 2, '#7ad07a');
  textShadow(g, 'x' + inv.herb, 155, 254, 7, '#9ec4a4');

  /* montaria */
  if (flags.mount) {
    textShadow(g, player.mounted ? '[R] MONTADO' : '[R] MONTAR', 186, 254, 6.2,
      player.mounted ? '#b8d878' : '#6f8a7a');
  }

  /* nome da sala */
  if (roomNameT > 0) {
    var a = clamp(roomNameT / 0.6, 0, 1) * clamp((3.2 - roomNameT) / 0.4, 0, 1);
    g.globalAlpha = a;
    spacedText(g, roomName.toUpperCase(), VIEW_W - 12, 16, 7, '#cfe0ee', 1.8, 'right');
    g.globalAlpha = 1;
  }
}

function drawPrompt(g) {
  if (state !== 'play' || !nearest) return;
  var sx = clamp(player.x - cam.x, 54, VIEW_W - 54);
  var sy = clamp(player.y - cam.y - 26, 34, VIEW_H - 46);
  var label = '[E] ' + nearest.label;
  setFont(g, 7, false);
  var tw = g.measureText(label).width;
  panelBox(g, sx - tw / 2 - 7, sy - 9, tw + 14, 14, 0.82);
  textShadow(g, label, sx, sy + 1, 7, '#d8e8f4', 'center');
}

function drawToast(g) {
  if (!toastMsg) return;
  var a = clamp(toastMsg.t / 0.4, 0, 1);
  g.globalAlpha = a;
  setFont(g, 7.2, false);
  var tw = g.measureText(toastMsg.txt).width;
  panelBox(g, VIEW_W / 2 - tw / 2 - 12, 214, tw + 24, 18, 0.85);
  textShadow(g, toastMsg.txt, VIEW_W / 2, 226, 7.2, '#e8dcc0', 'center');
  g.globalAlpha = 1;
}

/* =========================================================
   DIÁLOGO
   ========================================================= */

function dialogueStart(lines, onDone) {
  if (!lines || !lines.length) { if (onDone) onDone(); return; }
  dlg = { lines: lines, i: 0, chars: 0, onDone: onDone || null, tick: 0 };
  state = 'dialogue';
}

function updateDialogue(dt) {
  if (!dlg) { state = 'play'; return; }
  var line = dlg.lines[dlg.i];
  if (!line) { endDialogue(); return; }

  if (dlg.chars < line.text.length) {
    dlg.chars = Math.min(line.text.length, dlg.chars + dt * 58);
    dlg.tick += dt * 58;
    if (dlg.tick > 3) { dlg.tick = 0; Sfx.type(); }
  }

  if (Input.anyHit(['KeyE', 'Space', 'Enter']) || Input.mouse.clicked) {
    if (dlg.chars < line.text.length) dlg.chars = line.text.length;
    else {
      dlg.i++;
      dlg.chars = 0;
      if (dlg.i >= dlg.lines.length) endDialogue();
    }
  }
}

function endDialogue() {
  var cb = dlg ? dlg.onDone : null;
  dlg = null;
  state = 'play';
  if (cb) cb();
}

function drawDialogue(g) {
  if (!dlg) return;
  var line = dlg.lines[dlg.i];
  if (!line) return;

  var bw = Math.min(444, VIEW_W - 36), bh = 68;
  var bx = (VIEW_W - bw) / 2;
  var by = (VIEW_H - bh) / 2 + 20;
  panelBox(g, bx, by, bw, bh, 0.9);

  if (line.who) {
    g.fillStyle = 'rgba(8,12,18,0.98)';
    g.fillRect(bx + 10, by - 12, 14 + line.who.length * 5.6, 15);
    g.strokeStyle = 'rgba(120,150,175,0.5)';
    g.strokeRect(bx + 10.5, by - 11.5, 13 + line.who.length * 5.6, 14);
    text(g, line.who, bx + 17, by - 2, 7.5, '#e0b060', 'left', true);
  }

  var shown = line.text.slice(0, Math.floor(dlg.chars));
  var lines = wrapLines(g, shown, bw - 32, 8.1);
  for (var i = 0; i < lines.length && i < 5; i++) {
    text(g, lines[i], bx + 16, by + 20 + i * 11, 8.1, line.who ? '#e2eaf2' : '#a4b6c6');
  }

  if (dlg.chars >= line.text.length) {
    g.globalAlpha = 0.45 + 0.45 * Math.sin(tGlobal * 6);
    text(g, 'E  ▶', bx + bw - 14, by + bh - 8, 7, '#8fb0c8', 'right');
    g.globalAlpha = 1;
  }
}

/* =========================================================
   DOCUMENTOS
   ========================================================= */

function openDoc(id, from) {
  if (!LORE.docs[id]) return;
  doc = { id: id, scroll: 0, from: from || 'play' };
  docs[id] = true;
  state = 'doc';
  Sfx.ui();
}

function updateDoc(dt) {
  if (!doc) { state = 'play'; return; }
  if (Input.anyHit(['Escape', 'KeyE', 'Enter']) || Input.mouse.rclicked) {
    state = doc.from;
    doc = null;
    Sfx.ui();
    return;
  }
  if (Input.mouse.clicked && docCloseRect &&
      Input.mouse.x >= docCloseRect.x && Input.mouse.x <= docCloseRect.x + docCloseRect.w &&
      Input.mouse.y >= docCloseRect.y && Input.mouse.y <= docCloseRect.y + docCloseRect.h) {
    state = doc.from;
    doc = null;
    Sfx.ui();
    return;
  }
  if (doc.from === 'inv' && Input.hit('Tab')) {
    state = 'inv'; doc = null;
    return;
  }
  var d = LORE.docs[doc.id];
  var total = docHeight(d);
  var maxScroll = Math.max(0, total - 168);
  doc.scroll = clamp(doc.scroll + Input.wheel * 0.35, 0, maxScroll);
  if (Input.key('ArrowDown')) doc.scroll = clamp(doc.scroll + 140 * dt, 0, maxScroll);
  if (Input.key('ArrowUp')) doc.scroll = clamp(doc.scroll - 140 * dt, 0, maxScroll);
}

function docHeight(d) {
  setFont(CTX, 7.7, false);
  var total = 0;
  for (var p = 0; p < d.body.length; p++) {
    total += wrapLines(CTX, d.body[p], 374, 7.7).length * 10.1 + 5;
  }
  return total;
}

function drawDoc(g) {
  if (!doc) return;
  var d = LORE.docs[doc.id];
  if (!d) return;

  g.fillStyle = 'rgba(2,4,8,0.7)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);

  var w = Math.min(408, VIEW_W - 32), h = Math.min(246, VIEW_H - 24);
  var x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
  g.fillStyle = '#d9d2c0';
  g.fillRect(x, y, w, h);
  g.fillStyle = '#c9c1ad';
  g.fillRect(x, y, w, 4);
  g.strokeStyle = '#8c8270';
  g.lineWidth = 1;
  g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

  docCloseRect = { x: x + w - 29, y: y + 7, w: 20, h: 18 };
  fillRect(g, docCloseRect.x, docCloseRect.y, docCloseRect.w, docCloseRect.h, '#c9c1ad');
  strokeRect(g, docCloseRect.x, docCloseRect.y, docCloseRect.w, docCloseRect.h, '#8c8270');
  text(g, 'X', docCloseRect.x + docCloseRect.w / 2, docCloseRect.y + 12, 7.5, '#241d14', 'center', true);

  text(g, d.type, x + 16, y + 20, 6.2, '#857861', 'left', true);
  text(g, d.code, x + w - 16, y + 20, 5.8, '#8c8069', 'right');
  text(g, d.title, x + 16, y + 35, 11.5, '#241d14', 'left', true);
  g.fillStyle = '#b3a88f';
  g.fillRect(x + 16, y + 41, w - 32, 1);

  var areaY = y + 52, areaH = h - 66;
  g.save();
  g.beginPath();
  g.rect(x + 12, areaY - 4, w - 24, areaH);
  g.clip();

  var cy = areaY - doc.scroll;
  for (var p = 0; p < d.body.length; p++) {
    var lines = wrapLines(g, d.body[p], w - 40, 7.7);
    for (var i = 0; i < lines.length; i++) {
      text(g, lines[i], x + 18, cy + 8, 7.7, '#2e261b');
      cy += 10.1;
    }
    cy += 5;
  }
  g.restore();

  /* sombra de rolagem */
  var total = docHeight(d);
  if (total > areaH + 6) {
    var frac = areaH / total;
    var barH = Math.max(14, areaH * frac);
    var barY = areaY + (areaH - barH) * (doc.scroll / Math.max(1, total - areaH));
    fillRect(g, x + w - 9, areaY, 2, areaH, 'rgba(120,110,90,0.2)');
    fillRect(g, x + w - 10, barY, 4, barH, 'rgba(110,100,80,0.7)');
  }

  text(g, '[E] FECHAR', x + w - 16, y + h - 8, 5.8, '#8c8069', 'right');
  text(g, 'ARQUIVO ' + (Object.keys(docs).length) + '/8', x + 16, y + h - 8, 5.8, '#8c8069');
}

/* =========================================================
   INVENTÁRIO
   ========================================================= */

function openInventory() {
  state = 'inv';
  Sfx.ui();
}

function updateInv(dt) {
  if (Input.anyHit(['Tab', 'Escape', 'KeyI'])) { state = 'play'; Sfx.ui(); return; }
  if (Input.hit('KeyH')) { useHerb(); return; }
  if (Input.mouse.clicked) {
    if (invCloseRect &&
        Input.mouse.x >= invCloseRect.x && Input.mouse.x <= invCloseRect.x + invCloseRect.w &&
        Input.mouse.y >= invCloseRect.y && Input.mouse.y <= invCloseRect.y + invCloseRect.h) {
      state = 'play';
      Sfx.ui();
      return;
    }
    for (var i = 0; i < invRects.length; i++) {
      var r = invRects[i];
      if (Input.mouse.x >= r.x && Input.mouse.x <= r.x + r.w &&
          Input.mouse.y >= r.y && Input.mouse.y <= r.y + r.h) {
        if (r.doc) { openDoc(r.doc, 'inv'); return; }
      }
    }
    if (Input.mouse.x < invPanel.x || Input.mouse.x > invPanel.x + invPanel.w ||
        Input.mouse.y < invPanel.y || Input.mouse.y > invPanel.y + invPanel.h) {
      state = 'play';
      Sfx.ui();
    }
  }
}

function drawInventory(g) {
  g.fillStyle = 'rgba(2,4,8,0.74)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  invRects = [];

  var w = Math.min(432, VIEW_W - 32), h = Math.min(234, VIEW_H - 24);
  var x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
  invPanel = { x: x, y: y, w: w, h: h };
  invCloseRect = { x: x + w - 35, y: y + 6, w: 24, h: 20 };
  panelBox(g, x, y, w, h, 0.94);

  text(g, 'INVENTÁRIO', x + 16, y + 20, 11, '#dce8f2', 'left', true);
  text(g, 'THAYLA VAZ — INVESTIGADORA', x + w - 48, y + 19, 6, '#5f8098', 'right');
  fillRect(g, invCloseRect.x, invCloseRect.y, invCloseRect.w, invCloseRect.h, '#17232e');
  strokeRect(g, invCloseRect.x, invCloseRect.y, invCloseRect.w, invCloseRect.h, 'rgba(120,150,175,0.5)');
  text(g, 'X', invCloseRect.x + invCloseRect.w / 2, invCloseRect.y + 13, 8, '#c8d8e0', 'center', true);
  g.fillStyle = 'rgba(120,150,175,0.4)';
  g.fillRect(x + 16, y + 26, w - 32, 1);

  var colY = y + 42;

  /* coluna 1 — armamento */
  text(g, 'ARMAMENTO', x + 16, colY, 6, '#5f8098');
  var yy = colY + 14;
  var weapons = [{ id: 'gun', label: 'PISTOLA .40', ammo: 'ammo9' }];
  if (inv.shotgun) weapons.push({ id: 'shotgun', label: 'ESCOPETA 12', ammo: 'shell' });

  for (var i = 0; i < weapons.length; i++) {
    var wp = weapons[i];
    var sel = inv.weapon === wp.id;
    if (sel) {
      g.fillStyle = 'rgba(120,160,200,0.13)';
      g.fillRect(x + 12, yy - 8, 132, 17);
    }
    text(g, wp.label, x + 16, yy + 1, 6.8, sel ? '#e8dcc0' : '#8fa6b8', 'left', sel);
    text(g, String(inv[wp.ammo]), x + 138, yy + 1, 7, sel ? '#e8dcc0' : '#7f96a8', 'right');
    yy += 17;
  }

  yy += 6;
  g.fillStyle = 'rgba(120,150,175,0.22)';
  g.fillRect(x + 16, yy - 6, 126, 1);
  text(g, 'ERVAS MEDICINAIS', x + 16, yy + 6, 6, '#5f8098');
  text(g, String(inv.herb), x + 138, yy + 6, 8, '#8fd08f', 'right', true);

  yy += 20;
  g.fillStyle = 'rgba(120,150,175,0.22)';
  g.fillRect(x + 16, yy - 6, 126, 1);
  text(g, '[Q] TROCAR ARMA', x + 16, yy + 8, 5.8, '#446072');
  text(g, '[H] USAR ERVA', x + 16, yy + 18, 5.8, '#446072');

  /* coluna 2 — itens-chave */
  var cx = x + 152;
  text(g, 'ITENS-CHAVE', cx, colY, 6, '#5f8098');
  var ky = colY + 14;
  var keys = Object.keys(KEYNAMES);
  var had = 0;
  for (var k = 0; k < keys.length; k++) {
    if (!flags[keys[k]]) continue;
    had++;
    text(g, '› ' + KEYNAMES[keys[k]], cx, ky, 6.6, '#c8d8e0');
    ky += 13;
  }
  if (!had) text(g, '— vazio —', cx, ky, 6.4, '#4a6274');

  /* coluna 3 — documentos */
  var dx = x + 292;
  text(g, 'ARQUIVOS', dx, colY, 6, '#5f8098');
  var dy = colY + 14;
  var docIds = Object.keys(docs);
  for (var d2 = 0; d2 < docIds.length; d2++) {
    var id = docIds[d2];
    var info = LORE.docs[id];
    if (!info) continue;
    var hover = Input.mouse.x >= dx - 4 && Input.mouse.x <= x + w - 12 &&
                Input.mouse.y >= dy - 8 && Input.mouse.y <= dy + 4;
    if (hover) {
      g.fillStyle = 'rgba(120,160,200,0.12)';
      g.fillRect(dx - 4, dy - 8, x + w - dx - 8, 13);
    }
    text(g, info.title, dx, dy, 6.2, hover ? '#e8dcc0' : '#a8bcc8');
    dy += 13;
    invRects.push({ x: dx - 4, y: dy - 21, w: x + w - dx - 8, h: 13, doc: id });
  }
  if (!docIds.length) text(g, '— nenhum —', dx, dy, 6.4, '#4a6274');

  g.fillStyle = 'rgba(120,150,175,0.4)';
  g.fillRect(x + 16, y + h - 24, w - 32, 1);
  text(g, '[TAB] FECHAR', x + 16, y + h - 11, 6, '#5f8098');
  text(g, 'CLIQUE NUM ARQUIVO PARA LER', x + w - 16, y + h - 11, 6, '#5f8098', 'right');
}

/* =========================================================
   MAPA
   ========================================================= */

/* Layout fixo: superfície no topo, subsolo embaixo e ala Umbrella à direita.
   Manter os nós aqui evita que o desenho e as rotas saiam de sincronia. */
var MAP_NODES = {
  rua:         { x: 0.30, y: 0.44, label: 'RUA XV', side: 'below' },
  delegacia:   { x: 0.30, y: 0.22, label: 'DELEGACIA', side: 'right' },
  arquivo:     { x: 0.30, y: 0.05, label: 'ARQUIVO', side: 'right' },
  hospital:    { x: 0.08, y: 0.22, label: 'HOSPITAL', side: 'above' },
  farmacia:    { x: 0.52, y: 0.22, label: 'FARMÁCIA', side: 'left' },
  praca:       { x: 0.52, y: 0.44, label: 'PRAÇA', side: 'below' },
  beco:        { x: 0.74, y: 0.44, label: 'BECO', side: 'right' },
  galpao:      { x: 0.74, y: 0.66, label: 'DEPÓSITO', side: 'left' },
  tunel:       { x: 0.08, y: 0.80, label: 'TÚNEL M-4', side: 'right' },
  esgoto:      { x: 0.42, y: 0.92, label: 'ESGOTO', side: 'left' },
  estacao:     { x: 0.60, y: 0.80, label: 'ESTAÇÃO', side: 'below' },
  laboratorio: { x: 0.84, y: 0.80, label: 'LABORATÓRIO', side: 'below' },
  terraco:     { x: 0.84, y: 0.60, label: 'TERRAÇO', side: 'right' }
};

var MAP_ZONES = [
  { x: 0, y: 0.02, w: 0.79, h: 0.52, fill: 'rgba(95,145,170,0.05)',
    label: 'SUPERFÍCIE', tx: 0.01, ty: 0.085, align: 'left' },
  { x: 0, y: 0.58, w: 0.99, h: 0.40, fill: 'rgba(70,105,130,0.075)',
    label: 'SUBSOLO', tx: 0.01, ty: 0.64, align: 'left' },
  { x: 0.80, y: 0.47, w: 0.20, h: 0.51, fill: 'rgba(190,95,65,0.06)',
    label: 'UMBRELLA', tx: 0.985, ty: 0.525, align: 'right' }
];

/* Atalhos desenhados como curva pontilhada para não sumirem atrás da Praça. */
var MAP_ARCS = { 'beco|rua': -62 };

function mapAdjacent(id) {
  if (!id || !roomId || id === roomId) return true;
  var def = ROOMS[id];
  if (def) {
    for (var i = 0; i < (def.doors || []).length; i++) {
      if (def.doors[i].to === roomId) return true;
    }
  }
  var cur = ROOMS[roomId];
  if (cur) {
    for (var j = 0; j < (cur.doors || []).length; j++) {
      if (cur.doors[j].to === id) return true;
    }
  }
  return false;
}

function mapRoomStatus(id) {
  if (!id) return '';
  if (id === roomId) return 'VOCÊ ESTÁ AQUI';
  if (visitedRooms[id]) return 'SETOR VISITADO';
  if (mapAdjacent(id)) return 'SETOR CONECTADO';
  return 'SETOR DESCONHECIDO';
}

function mapLabelAnchor(node, px, py) {
  if (node.side === 'above') return { x: px, y: py - 8, align: 'center' };
  if (node.side === 'right') return { x: px + 9, y: py + 2, align: 'left' };
  if (node.side === 'left') return { x: px - 9, y: py + 2, align: 'right' };
  return { x: px, y: py + 13, align: 'center' };
}

function drawMapLabel(g, str, px, py, size, color, align, bold) {
  setFont(g, size, bold);
  var tw = g.measureText(str).width;
  var tx = align === 'center' ? px - tw / 2 : (align === 'right' ? px - tw : px);
  g.fillStyle = 'rgba(5,9,14,0.82)';
  g.fillRect(tx - 1.5, py - size - 0.5, tw + 3, size + 3);
  text(g, str, px, py, size, color, align, bold);
}

function drawMapLock(g, x, y) {
  fillCircle(g, x, y, 5.5, 'rgba(5,9,14,0.88)');
  g.strokeStyle = 'rgba(205,92,74,0.95)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(x, y - 1.4, 1.8, Math.PI, 0);
  g.stroke();
  g.fillStyle = 'rgba(205,92,74,0.95)';
  g.fillRect(x - 2.4, y - 1.2, 4.8, 3.6);
}

function openMap() {
  state = 'map';
  mapSelected = roomId;
  Sfx.ui();
}

function updateMap(dt) {
  if (Input.hit('KeyM') || Input.hit('Escape') || Input.hit('Tab') || Input.hit('KeyI')) {
    state = 'play';
    Sfx.ui();
    return;
  }

  var hover = null;
  for (var i = 0; i < mapNodeRects.length; i++) {
    var r = mapNodeRects[i];
    if (Input.mouse.x >= r.x - 8 && Input.mouse.x <= r.x + r.w + 8 &&
        Input.mouse.y >= r.y - 8 && Input.mouse.y <= r.y + r.h + 8) {
      hover = r.id;
      break;
    }
  }
  if (hover) mapSelected = hover;

  if (!Input.mouse.clicked) return;
  if (mapCloseRect &&
      Input.mouse.x >= mapCloseRect.x && Input.mouse.x <= mapCloseRect.x + mapCloseRect.w &&
      Input.mouse.y >= mapCloseRect.y && Input.mouse.y <= mapCloseRect.y + mapCloseRect.h) {
    state = 'play';
    Sfx.ui();
    return;
  }
  if (hover) {
    mapSelected = hover;
    Sfx.ui();
  }
}

function drawMap(g) {
  g.fillStyle = 'rgba(2,4,8,0.86)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);

  var w = Math.min(452, VIEW_W - 20), h = Math.min(248, VIEW_H - 16);
  var x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
  var barY = y + h - 34;
  var mx = x + 28, my = y + 30, mw = w - 56, mh = barY - 6 - my;

  panelBox(g, x, y, w, h, 0.98);
  mapCloseRect = { x: x + w - 32, y: y + 8, w: 20, h: 18 };

  text(g, 'MAPA DE GUARANNAPUAVA', x + 16, y + 20, 9.5, '#dce8f2', 'left', true);
  var seen = 0;
  for (var s in MAP_NODES) if (visitedRooms[s]) seen++;
  text(g, seen + '/' + Object.keys(MAP_NODES).length + ' SETORES',
    x + w - 40, y + 20, 5.4, '#6f8da2', 'right');

  fillRect(g, mapCloseRect.x, mapCloseRect.y, mapCloseRect.w, mapCloseRect.h, '#17232e');
  strokeRect(g, mapCloseRect.x, mapCloseRect.y, mapCloseRect.w, mapCloseRect.h, 'rgba(120,150,175,0.5)');
  text(g, 'X', mapCloseRect.x + mapCloseRect.w / 2, mapCloseRect.y + 13, 8, '#c8d8e0', 'center', true);

  /* Zonas: superfície, subsolo e ala Umbrella. */
  for (var z = 0; z < MAP_ZONES.length; z++) {
    var zone = MAP_ZONES[z];
    fillRect(g, mx + zone.x * mw, my + zone.y * mh, zone.w * mw, zone.h * mh, zone.fill);
    text(g, zone.label, mx + zone.tx * mw, my + zone.ty * mh, 4.8,
      'rgba(135,170,192,0.85)', zone.align, true);
  }

  g.save();
  g.setLineDash([2, 4]);
  g.strokeStyle = 'rgba(120,150,175,0.20)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(mx - 4, my + mh * 0.56);
  g.lineTo(mx + mw * 0.80, my + mh * 0.56);
  g.stroke();
  g.restore();

  var ids = Object.keys(MAP_NODES);
  var seenRoutes = {};
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (var i = 0; i < ids.length; i++) {
    var id = ids[i];
    var def = ROOMS[id];
    if (!def) continue;
    for (var d = 0; d < (def.doors || []).length; d++) {
      var door = def.doors[d];
      var an = MAP_NODES[id], bn = MAP_NODES[door.to];
      if (!bn) continue;
      var routeKey = id < door.to ? id + '|' + door.to : door.to + '|' + id;
      if (seenRoutes[routeKey]) continue;
      seenRoutes[routeKey] = true;

      var ax = mx + an.x * mw, ay = my + an.y * mh;
      var bx = mx + bn.x * mw, by = my + bn.y * mh;
      var known = !!visitedRooms[id] && !!visitedRooms[door.to];
      if (!known && id !== roomId && door.to !== roomId) continue;

      var locked = doorLocked(door);
      var bow = (MAP_ARCS[routeKey] || 0) * (mh / 150);
      var cx = 0, cy = 0;
      if (bow) {
        var dx = bx - ax, dy = by - ay, len = Math.sqrt(dx * dx + dy * dy) || 1;
        cx = (ax + bx) / 2 - (dy / len) * bow;
        cy = (ay + by) / 2 + (dx / len) * bow;
      }

      g.save();
      g.setLineDash(locked ? [3, 2] : (bow ? [1, 3] : []));
      g.strokeStyle = locked ? 'rgba(205,92,74,0.92)' :
        (known ? 'rgba(150,199,219,0.84)' : 'rgba(125,174,196,0.40)');
      g.lineWidth = known ? 2.1 : 1.5;
      g.beginPath();
      g.moveTo(ax, ay);
      if (bow) g.quadraticCurveTo(cx, cy, bx, by);
      else g.lineTo(bx, by);
      g.stroke();
      g.restore();

      if (locked) {
        drawMapLock(g,
          bow ? (ax + 2 * cx + bx) / 4 : (ax + bx) / 2,
          bow ? (ay + 2 * cy + by) / 4 : (ay + by) / 2);
      }
    }
  }

  mapNodeRects = [];
  for (var n = 0; n < ids.length; n++) {
    var rid = ids[n];
    var node = MAP_NODES[rid];
    var px = mx + node.x * mw, py = my + node.y * mh;
    var visited = !!visitedRooms[rid];
    var current = rid === roomId;
    if (!visited && !current && !mapAdjacent(rid)) continue;
    var selected = mapSelected === rid;

    if (current) {
      g.strokeStyle = 'rgba(216,176,96,0.30)';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(px, py, 8 + Math.sin(tGlobal * 3) * 1.2, 0, TAU);
      g.stroke();
    } else if (selected) {
      g.strokeStyle = 'rgba(216,176,96,0.75)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(px, py, 8, 0, TAU);
      g.stroke();
    }

    fillCircle(g, px, py, current ? 5.6 : 4,
      current ? '#d8b060' : (visited ? '#8faabd' : '#1b262f'));
    g.strokeStyle = current ? 'rgba(255,232,180,0.9)' :
      (visited ? 'rgba(190,220,235,0.72)' : 'rgba(120,150,175,0.55)');
    g.lineWidth = 1;
    g.beginPath();
    g.arc(px, py, current ? 7 : 5.2, 0, TAU);
    g.stroke();
    if (selected && !current) fillCircle(g, px, py, 1.5, '#d8b060');

    var anchor = mapLabelAnchor(node, px, py);
    drawMapLabel(g, visited ? node.label : '?', anchor.x, anchor.y, 5.4,
      current ? '#e8dcc0' : (visited ? '#91aabd' : '#5d7b8f'), anchor.align, current);
    mapNodeRects.push({ id: rid, x: px - 7, y: py - 7, w: 14, h: 14 });
  }

  /* Rodapé: sala selecionada, status e legenda. */
  fillRect(g, x + 12, barY, w - 24, 1, 'rgba(120,150,175,0.22)');
  var selName = mapSelected && ROOMS[mapSelected] ? ROOMS[mapSelected].name.toUpperCase() : '—';
  text(g, selName, x + 16, barY + 13, 5.8, '#c8d8e0', 'left', true);
  text(g, mapRoomStatus(mapSelected), x + w - 16, barY + 13, 5.0,
    mapSelected === roomId ? '#d8b060' :
      (visitedRooms[mapSelected] ? '#7e9aae' : '#5d7b8f'), 'right', true);

  var ly = barY + 27;
  var lx = x + 18;
  fillCircle(g, lx, ly - 2, 2.3, '#d8b060');
  text(g, 'VOCÊ', lx + 5, ly, 5.0, '#8fa5b5');
  lx += 42;
  g.strokeStyle = 'rgba(120,150,175,0.6)';
  g.lineWidth = 1;
  g.beginPath(); g.arc(lx, ly - 2, 2.3, 0, TAU); g.stroke();
  text(g, '?', lx, ly - 0.5, 4.6, '#6f8da2', 'center');
  text(g, 'NÃO MAPEADO', lx + 5, ly, 5.0, '#8fa5b5');
  lx += 78;
  g.save();
  g.setLineDash([2, 2]);
  g.strokeStyle = 'rgba(205,92,74,0.9)';
  g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(lx - 6, ly - 2); g.lineTo(lx + 6, ly - 2); g.stroke();
  g.restore();
  text(g, 'TRANCADA', lx + 10, ly, 5.0, '#c88a7f');
  lx += 54;
  g.save();
  g.setLineDash([1, 3]);
  g.strokeStyle = 'rgba(150,199,219,0.8)';
  g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(lx - 6, ly - 2); g.lineTo(lx + 6, ly - 2); g.stroke();
  g.restore();
  text(g, 'ATALHO', lx + 10, ly, 5.0, '#8faabd');
  text(g, '[M/ESC] FECHAR', x + w - 16, ly, 5.0, '#55758a', 'right');
}

/* =========================================================
   TECLADO / COFRE
   ========================================================= */

function keypadOpen() {
  keypadUI = { code: '', msg: 'DIGITE A SENHA DE 3 DÍGITOS', flash: 0 };
  state = 'keypad';
  Sfx.ui();
}

function keypadLayout() {
  var bx = 158, by = 52;
  var out = [];
  var labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
  for (var i = 0; i < 12; i++) {
    var col = i % 3, row = Math.floor(i / 3);
    out.push({
      label: labels[i],
      x: bx + 13 + col * 46, y: by + 90 + row * 24,
      w: 40, h: 21
    });
  }
  return out;
}

function updateKeypad(dt) {
  if (!keypadUI) { state = 'play'; return; }
  if (Input.hit('Escape')) { state = 'play'; keypadUI = null; return; }

  var digits = ['Digit0', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9'];
  for (var i = 0; i < 10; i++) {
    if (Input.hit(digits[i]) && keypadUI.code.length < 3) {
      keypadUI.code += String(i);
      Sfx.ui();
    }
  }
  if (Input.hit('Backspace') && keypadUI.code.length) {
    keypadUI.code = keypadUI.code.slice(0, -1);
    Sfx.ui();
  }
  if (Input.hit('Enter')) { keypadConfirm(); if (!keypadUI) return; }

  var rects = keypadLayout();
  if (Input.mouse.clicked) {
    for (var r = 0; r < rects.length; r++) {
      var b = rects[r];
      if (Input.mouse.x >= b.x && Input.mouse.x <= b.x + b.w &&
          Input.mouse.y >= b.y && Input.mouse.y <= b.y + b.h) {
        if (b.label === 'C') keypadUI.code = '';
        else if (b.label === 'OK') { keypadConfirm(); return; }
        else if (keypadUI.code.length < 3) keypadUI.code += b.label;
        Sfx.ui();
      }
    }
  }
  keypadUI.flash = Math.max(0, keypadUI.flash - dt);
}

function keypadConfirm() {
  if (keypadUI.code === '427') {
    state = 'play';
    keypadUI = null;
    onKeypadSuccess();
  } else {
    keypadUI.msg = 'ACESSO NEGADO';
    keypadUI.flash = 0.8;
    keypadUI.code = '';
    Sfx.locked();
  }
}

function drawKeypad(g) {
  if (!keypadUI) return;
  g.fillStyle = 'rgba(2,4,8,0.72)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);

  var x = 158, y = 52, w = 164, h = 186;
  panelBox(g, x, y, w, h, 0.95);
  text(g, 'ARMÁRIO DE EVIDÊNCIAS', x + w / 2, y + 16, 6.2, '#5f8098', 'center', true);

  fillRect(g, x + 16, y + 24, w - 32, 26, '#0a1016');
  g.strokeStyle = keypadUI.flash > 0 ? '#c04030' : 'rgba(120,150,175,0.4)';
  g.strokeRect(x + 16.5, y + 24.5, w - 33, 25);

  var shown = keypadUI.code.split('').join(' ') || '_ _ _';
  text(g, shown, x + w / 2, y + 42, 13, keypadUI.flash > 0 ? '#e06050' : '#9fe0b0', 'center', true);
  text(g, keypadUI.msg, x + w / 2, y + 62, 5.6,
    keypadUI.flash > 0 ? '#e06050' : '#5f8098', 'center');

  var rects = keypadLayout();
  for (var i = 0; i < rects.length; i++) {
    var b = rects[i];
    var hover = Input.mouse.x >= b.x && Input.mouse.x <= b.x + b.w &&
                Input.mouse.y >= b.y && Input.mouse.y <= b.y + b.h;
    fillRect(g, b.x, b.y, b.w, b.h, hover ? '#2a3a48' : '#16212b');
    g.strokeStyle = 'rgba(120,150,175,0.35)';
    g.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
    text(g, b.label, b.x + b.w / 2, b.y + 14, 8, b.label === 'OK' ? '#9fe0b0' : '#c8d8e0', 'center', true);
  }

  text(g, '[ESC] SAIR   [ENTER] CONFIRMAR', x + w / 2, y + h + 12, 5.6, '#4a6274', 'center');
}

/* =========================================================
   ESCOLHA FINAL
   ========================================================= */

function showChoice(options) {
  choiceUI = { options: options, index: 0 };
  choiceRects = [];
  state = 'choice';
}

function updateChoice(dt) {
  if (!choiceUI) { state = 'play'; return; }
  var n = choiceUI.options.length;
  if (Input.anyHit(['ArrowDown', 'KeyS'])) { choiceUI.index = (choiceUI.index + 1) % n; Sfx.ui(); }
  if (Input.anyHit(['ArrowUp', 'KeyW'])) { choiceUI.index = (choiceUI.index + n - 1) % n; Sfx.ui(); }
  if (Input.hit('Enter') || Input.hit('KeyE')) {
    var opt = choiceUI.options[choiceUI.index];
    if (opt && !opt.disabled) { choiceUI = null; opt.action(); }
    else Sfx.locked();
  }
  if (Input.mouse.clicked) {
    for (var i = 0; i < choiceRects.length; i++) {
      var r = choiceRects[i];
      if (Input.mouse.x >= r.x && Input.mouse.x <= r.x + r.w &&
          Input.mouse.y >= r.y && Input.mouse.y <= r.y + r.h) {
        if (!r.opt.disabled) { choiceUI = null; r.opt.action(); }
        else Sfx.locked();
        return;
      }
    }
  }
}

function drawChoice(g) {
  if (!choiceUI) return;
  g.fillStyle = 'rgba(2,4,8,0.6)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);

  var x = 108, y = 78, w = 264, h = 122;
  panelBox(g, x, y, w, h, 0.95);
  text(g, 'A DECISÃO É SUA', x + w / 2, y + 20, 8, '#dce8f2', 'center', true);
  g.fillStyle = 'rgba(120,150,175,0.35)';
  g.fillRect(x + 16, y + 26, w - 32, 1);

  choiceRects = [];
  for (var i = 0; i < choiceUI.options.length; i++) {
    var o = choiceUI.options[i];
    var oy = y + 42 + i * 24;
    var sel = choiceUI.index === i;
    if (sel) {
      g.fillStyle = 'rgba(120,160,200,0.14)';
      g.fillRect(x + 12, oy - 12, w - 24, 22);
    }
    text(g, (sel ? '▸ ' : '   ') + o.label, x + 22, oy + 2, 8,
      o.disabled ? '#4a5f70' : (sel ? '#f0e2c0' : '#a8bfd0'), 'left', sel);
    if (o.disabled && o.note) {
      text(g, o.note, x + 34, oy + 11, 5.6, '#6a4a4a');
    }
    choiceRects.push({ x: x + 12, y: oy - 12, w: w - 24, h: 22, opt: o });
  }
}

/* =========================================================
   MORTE / FINAL
   ========================================================= */

function updateDead(dt) {
  if (Input.anyHit(['Enter', 'Space', 'KeyE']) || Input.mouse.clicked) retry();
}

function drawDead(g) {
  g.fillStyle = 'rgba(30,0,0,0.72)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  g.globalAlpha = 0.85 + Math.sin(tGlobal * 2) * 0.1;
  text(g, 'VOCÊ MORREU', VIEW_W / 2, 122, 26, '#b03a2a', 'center', true);
  g.globalAlpha = 1;
  text(g, 'Guarannapuava não devolve o que engole.', VIEW_W / 2, 142, 7, '#8a6a5a', 'center');
  g.globalAlpha = 0.5 + 0.5 * Math.sin(tGlobal * 5);
  text(g, '[ENTER] TENTAR DE NOVO', VIEW_W / 2, 176, 7.5, '#d0c0a8', 'center');
  g.globalAlpha = 1;
}

function endingTotal(id) {
  return Ending.total(id);
}

function showEnding(id) {
  if (!LORE.endings[id]) return;
  ending = { id: id, t: 0 };
  letter = null;
  state = 'ending';
  fadeA = 1;
  Sfx.setRain(id === 'leave' ? 0.3 : 0.12);
  Sfx.ending(id);
}

function updateEnding(dt) {
  if (!ending) return;
  var total = endingTotal(ending.id);
  ending.t += dt;

  if (ending.t >= total) {
    if (ending.hold === undefined) ending.hold = 0;
    ending.hold += dt;
    if (ending.hold >= 1.25) {
      openLetter();
      return;
    }
  }

  if (Input.anyHit(['Enter', 'Space', 'Escape', 'KeyE']) || Input.mouse.clicked) {
    if (ending.t < total) {
      ending.t = total;
      Sfx.ui();
    } else {
      openLetter();
    }
  }
}

function drawEnding(g) {
  if (!ending) return;
  Ending.draw(g, ending);
}

/* ---------------- carta final ---------------- */

var LETTER_KEY = 'thayla_letters_v1';

function lettersDone() {
  try {
    var raw = localStorage.getItem(LETTER_KEY);
    var data = raw ? JSON.parse(raw) : {};
    if (!data || typeof data !== 'object') return {};
    return data;
  } catch (e) {
    return {};
  }
}

function registerLetter(id) {
  var done = lettersDone();
  var repeated = !!done[id];
  done[id] = true;
  try { localStorage.setItem(LETTER_KEY, JSON.stringify(done)); } catch (e) {}
  var count = 0;
  for (var k in done) {
    if (Object.prototype.hasOwnProperty.call(done, k)) count++;
  }
  return { ordinal: clamp(count, 1, 3), repeated: repeated };
}

function openLetter() {
  if (!ending) return;
  var id = ending.id;
  var data = LORE.endings[id];
  if (!data || !data.letter) {
    backToTitle();
    return;
  }
  var info = registerLetter(id);
  letter = { id: id, t: 0, ordinal: info.ordinal, repeated: info.repeated };
  ending = null;
  state = 'letter';
  fadeA = 0;
  Sfx.save();
}

function updateLetter(dt) {
  if (!letter) return;
  letter.t += dt;
  var reveal = Ending.letterReveal(letter.id);
  if (Input.anyHit(['Enter', 'Space', 'Escape', 'KeyE']) || Input.mouse.clicked) {
    if (letter.t < reveal) {
      letter.t = reveal;
      Sfx.ui();
    } else {
      backToTitle();
    }
  }
}

function drawLetter(g) {
  if (!letter) return;
  Ending.drawLetter(g, letter);
}

/* =========================================================
   CINEMA DOS FINAIS
   ========================================================= */

var FINAL_ANIMS = [
  {
    id: 'final1', ending: 'cure', ready: true,
    label: 'FINAL 1 · UM NOVO COMEÇO',
    sub: 'A CURA · O PÔR DO SOL, O PARQUE E A VIRADA'
  },
  {
    id: 'final2', ending: 'shoot', ready: false,
    label: 'FINAL 2 · EM PRODUÇÃO',
    sub: 'A PRÓXIMA MEMÓRIA AINDA SERÁ REVELADA'
  },
  {
    id: 'final3', ending: 'leave', ready: false,
    label: 'FINAL 3 · EM PRODUÇÃO',
    sub: 'A ÚLTIMA MEMÓRIA AINDA SERÁ REVELADA'
  }
];

function finalUnlocked() {
  var done = lettersDone();
  for (var k in done) {
    if (Object.prototype.hasOwnProperty.call(done, k)) return true;
  }
  return false;
}

function openFinalMenu() {
  finalMenuIndex = 0;
  finalMenuRects = [];
  finalAnim = null;
  state = 'finalmenu';
  fadeA = 0.8;
  Sfx.ui();
}

function chooseFinalAnim(i) {
  var a = FINAL_ANIMS[i];
  if (!a || !a.ready) { Sfx.locked(); return; }
  startFinalAnim(a.id);
}

function startFinalAnim(id) {
  finalAnim = { id: id, t: 0, paused: false, done: false, hold: 0 };
  state = 'finalanim';
  fadeA = 1;
  Sfx.setRain(0);
}

function updateFinalMenu(dt) {
  var n = FINAL_ANIMS.length;
  if (Input.anyHit(['ArrowDown', 'KeyS'])) { finalMenuIndex = (finalMenuIndex + 1) % n; Sfx.ui(); }
  if (Input.anyHit(['ArrowUp', 'KeyW'])) { finalMenuIndex = (finalMenuIndex + n - 1) % n; Sfx.ui(); }

  if (Input.hit('Escape')) { backToTitle(); return; }

  if (Input.hit('Enter') || Input.hit('Space') || Input.hit('KeyE')) {
    chooseFinalAnim(finalMenuIndex);
    return;
  }

  if (Input.mouse.clicked) {
    for (var i = 0; i < finalMenuRects.length; i++) {
      var r = finalMenuRects[i];
      if (Input.mouse.x >= r.x && Input.mouse.x <= r.x + r.w &&
          Input.mouse.y >= r.y && Input.mouse.y <= r.y + r.h) {
        finalMenuIndex = r.index;
        chooseFinalAnim(r.index);
        return;
      }
    }
  }
}

function drawFinalMenu(g) {
  g.fillStyle = 'rgba(2,4,8,0.62)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);

  var w = 328;
  var x = VIEW_W / 2 - w / 2;
  var y = 32;
  var h = 206;
  panelBox(g, x, y, w, h, 0.96);
  text(g, 'CINEMA DOS FINAIS', VIEW_W / 2, y + 23, 10, '#e0e9f0', 'center', true);
  text(g, 'REVEJA AS MEMÓRIAS EM LUZES', VIEW_W / 2, y + 36, 5.6, '#7f98ac', 'center');
  g.fillStyle = 'rgba(120,150,175,0.35)';
  g.fillRect(x + 16, y + 43, w - 32, 1);

  var done = lettersDone();
  finalMenuRects = [];
  for (var i = 0; i < FINAL_ANIMS.length; i++) {
    var a = FINAL_ANIMS[i];
    var ry = y + 54 + i * 45;
    var sel = finalMenuIndex === i;

    if (sel) {
      g.fillStyle = 'rgba(120,160,200,0.14)';
      g.fillRect(x + 12, ry, w - 24, 38);
      g.fillStyle = 'rgba(216,176,96,0.7)';
      g.fillRect(x + 12, ry, 2, 38);
    }

    text(g, (sel ? '▸ ' : '  ') + a.label, x + 20, ry + 14, 7.4,
      !a.ready ? '#4f6476' : (sel ? '#f0e2c0' : '#c8d8e4'), 'left', sel);

    var tag;
    if (!a.ready) tag = 'EM BREVE';
    else if (a.ending && done[a.ending]) tag = 'VISTO · ASSISTIR';
    else tag = 'ASSISTIR';
    text(g, tag, x + w - 20, ry + 14, 5.6,
      a.ready ? '#d8b060' : '#42566a', 'right');

    text(g, a.sub, x + 32, ry + 28, 5.2,
      a.ready ? '#8299ab' : '#3f5365');

    finalMenuRects.push({ x: x + 12, y: ry, w: w - 24, h: 38, index: i });
  }

  text(g, 'ENTER ASSISTIR · ↑↓ ESCOLHER · ESC VOLTAR', VIEW_W / 2, y + h - 12,
    5.6, '#5d7488', 'center');
}

function updateFinalAnim(dt) {
  if (!finalAnim) { backToTitle(); return; }
  var dur = Final1.DURATION;

  if (Input.hit('Escape')) { backToTitle(); return; }

  if (Input.hit('KeyR')) {
    finalAnim.t = 0;
    finalAnim.done = false;
    finalAnim.hold = 0;
    finalAnim.paused = false;
    Sfx.ui();
    return;
  }

  if (Input.hit('Space') && finalAnim.t < dur) {
    finalAnim.paused = !finalAnim.paused;
    Sfx.ui();
  }

  if (finalAnim.paused) return;

  if (!finalAnim.done) {
    finalAnim.t += dt;
    if (finalAnim.t >= dur) {
      finalAnim.t = dur;
      finalAnim.done = true;
      finalAnim.hold = 0;
    }
    return;
  }

  finalAnim.hold += dt;
  if (finalAnim.hold > 0.5 &&
      (Input.hit('Enter') || Input.hit('Space') || Input.hit('KeyE') || Input.mouse.clicked)) {
    backToTitle();
  }
}

function drawFinalAnim(ctx) {
  if (!finalAnim) return;
  var cw = CANVAS.width;
  var ch = CANVAS.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#02030a';
  ctx.fillRect(0, 0, cw, ch);
  if (typeof Final1 === 'undefined') return;
  var s = Math.min(cw / 960, ch / 540);
  var dw = 960 * s;
  var dh = 540 * s;
  Final1.drawScaled(ctx, finalAnim.t, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
}

function drawFinalHints(g) {
  if (!finalAnim) return;

  var msg = null;
  var color = '#9fb4c4';
  var alpha = 1;

  if (finalAnim.done) {
    msg = 'ENTER · VOLTAR AO MENU';
    color = '#e8d7ae';
    alpha = 0.55 + 0.45 * Math.sin(tGlobal * 3);
  } else if (finalAnim.paused) {
    msg = 'PAUSADO · ESPAÇO CONTINUAR · ESC SAIR';
    color = '#dce8f2';
  } else if (finalAnim.t < 6.5) {
    msg = 'ESPAÇO PAUSA · ESC SAIR';
    alpha = Math.min(1, (6.5 - finalAnim.t) / 1.2);
  }

  if (!msg) return;
  g.save();
  g.globalAlpha = clamp(alpha, 0, 1);
  text(g, msg, VIEW_W / 2, VIEW_H - 10, 6, color, 'center', true);
  g.restore();
}

/* =========================================================
   TELA-TÍTULO
   ========================================================= */

function drawTitleGame(g, bgOnly) {
  var grd = g.createLinearGradient(0, 0, 0, VIEW_H);
  grd.addColorStop(0, '#0a1520');
  grd.addColorStop(0.6, '#070b12');
  grd.addColorStop(1, '#04060a');
  g.fillStyle = grd;
  g.fillRect(0, 0, VIEW_W, VIEW_H);

  /* lua */
  g.globalAlpha = 0.5;
  fillCircle(g, VIEW_W - 92, 60, 20, '#cdd8e0');
  fillCircle(g, VIEW_W - 84, 56, 18, '#0a1520');
  g.globalAlpha = 1;

  /* silhueta da cidade */
  var rnd = makeRng(20241103);
  for (var i = 0; i < Math.ceil(VIEW_W / 20) + 2; i++) {
    var bw = 16 + rnd() * 42;
    var bh = 40 + rnd() * 110;
    var bx = i * 20 - 10 + rnd() * 8;
    var by = VIEW_H - 46 - bh;
    g.fillStyle = i % 3 === 0 ? '#070a0f' : '#05080c';
    g.fillRect(bx, by, bw, bh + 50);
    for (var wy = by + 8; wy < VIEW_H - 54; wy += 12) {
      for (var wx = bx + 5; wx < bx + bw - 5; wx += 9) {
        if (rnd() < 0.16) {
          g.fillStyle = rnd() < 0.6 ? 'rgba(220,180,110,0.5)' : 'rgba(140,200,220,0.35)';
          g.fillRect(wx, wy, 3, 5);
        }
      }
    }
    g.fillStyle = '#05080c';
  }

  /* chão molhado */
  g.fillStyle = '#080b10';
  g.fillRect(0, VIEW_H - 46, VIEW_W, 46);
  g.globalAlpha = 0.18;
  fillEllipse(g, VIEW_W / 2, VIEW_H - 30, 180, 12, '#4a7a90');
  g.globalAlpha = 1;

  /* chuva */
  g.strokeStyle = 'rgba(170,198,220,0.22)';
  g.lineWidth = 1;
  g.beginPath();
  for (var r = 0; r < rainDrops.length; r++) {
    var d = rainDrops[r];
    g.moveTo(d.x, d.y);
    g.lineTo(d.x + d.l * 0.24, d.y - d.l);
  }
  g.stroke();

  if (bgOnly) return;

  /* título */
  g.globalAlpha = 0.9;
  spacedText(g, 'THAYLA', VIEW_W / 2, 96, 44, '#e8eef4', 4, 'center');
  g.globalAlpha = 1;
  g.fillStyle = '#b03a2a';
  g.fillRect(VIEW_W / 2 - 96, 104, 192, 2);
  spacedText(g, 'PROTOCOLO GUARANNAPUAVA', VIEW_W / 2, 122, 8.5, '#8fb0c8', 2.2, 'center');
  outlinedText(g, 'um caso UmbrellaRaulTick', VIEW_W / 2, 138, 7, '#8aa4b8', 'center');

  /* menu */
  var opts = titleOptions();
  var y0 = 166;
  for (var m = 0; m < opts.length; m++) {
    var sel = titleMenu === m;
    var yy = y0 + m * 18;
    if (sel) {
      g.globalAlpha = 0.65 + 0.3 * Math.sin(tGlobal * 4);
      g.fillStyle = '#d8b060';
      var ax = VIEW_W / 2 - 80, ay = yy - 3;
      g.beginPath();
      g.moveTo(ax, ay - 4);
      g.lineTo(ax + 6, ay);
      g.lineTo(ax, ay + 4);
      g.closePath();
      g.fill();
      g.globalAlpha = 1;
    }
    textShadow(g, opts[m].label, VIEW_W / 2, yy, 9.5,
      sel ? '#f0e6cc' : '#7f96a8', 'center', sel);
  }

  outlinedText(g, 'WASD MOVER  ·  MOUSE MIRAR  ·  CLIQUE ATIRAR  ·  F FACA  ·  ESPAÇO ESQUIVA', VIEW_W / 2, VIEW_H - 26, 5.4, '#63809a', 'center');
  outlinedText(g, 'E INTERAGIR  ·  TAB INVENTÁRIO  ·  H ERVA  ·  Q ARMA  ·  R MONTARIA  ·  [M] SOM ' + (Sfx.isMuted() ? 'OFF' : 'ON'), VIEW_W / 2, VIEW_H - 14, 5.4, '#4f6a80', 'center');
}

function titleOptions() {
  var opts = [{ label: 'NOVO JOGO', action: 'new' }];
  if (tutorialSupported()) opts.push({ label: 'TUTORIAL (PC)', action: 'tutorial' });
  if (saveExists) opts.push({ label: 'CONTINUAR', action: 'continue' });
  if (finalUnlocked()) opts.push({ label: 'ANIMAÇÃO DE ACORDO COM SEU FINAL', action: 'finalmenu' });
  return opts;
}

function titleChoose(action) {
  if (action === 'continue') loadGame();
  else if (action === 'tutorial') beginTutorial('menu');
  else if (action === 'finalmenu') openFinalMenu();
  else startNewGame();
}

function updateTitle(dt) {
  var hasSave = saveExists;
  var opts = titleOptions();
  var n = opts.length;
  if (titleMenu >= n) titleMenu = 0;

  if (Input.anyHit(['ArrowDown', 'KeyS'])) { titleMenu = (titleMenu + 1) % n; Sfx.ui(); }
  if (Input.anyHit(['ArrowUp', 'KeyW'])) { titleMenu = (titleMenu + n - 1) % n; Sfx.ui(); }

  if (Input.hit('KeyC') && hasSave) { loadGame(); return; }
  if (Input.hit('Enter') || Input.hit('Space')) {
    titleChoose(opts[titleMenu].action);
    return;
  }
  if (Input.mouse.clicked) {
    for (var m = 0; m < n; m++) {
      var yy = 166 + m * 18;
      if (Math.abs(Input.mouse.x - VIEW_W / 2) < 82 &&
          Input.mouse.y > yy - 11 && Input.mouse.y < yy + 5) {
        titleMenu = m;
        titleChoose(opts[m].action);
        return;
      }
    }
  }
}

/* =========================================================
   ABERTURA CINEMATOGRÁFICA
   ========================================================= */

function beginOpening() {
  var scenes = LORE.opening || [];
  if (!scenes.length) { finishOpening(); return; }
  opening = { i: 0, t: 0 };
  state = 'opening';
  toastMsg = null;
  nearest = null;
  fadeA = 1;
  Sfx.init();
  Sfx.setRain(0.18);
}

function finishOpening() {
  opening = null;
  Sfx.setRain(0.32);
  if (typeof tutorialSupported === 'function' && tutorialSupported() && !tutorialWasDone()) {
    beginTutorial('new');
  } else {
    newGame();
  }
}

function advanceOpening() {
  if (!opening) return;
  var scenes = LORE.opening || [];
  if (opening.i >= scenes.length - 1) { finishOpening(); return; }
  opening.i++;
  opening.t = 0;
  Sfx.ui();
}

function updateOpening(dt) {
  if (!opening) return;
  opening.t += dt;
  var scenes = LORE.opening || [];
  var scene = scenes[opening.i];
  if (!scene) { finishOpening(); return; }

  if (Input.hit('Escape')) { finishOpening(); return; }
  if (Input.anyHit(['Enter', 'Space']) || Input.mouse.clicked) { advanceOpening(); return; }

  if (opening.t >= scene.dur) advanceOpening();
}

function drawOpeningArt(g, art, t, x, y, w, h) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();

  var sky = g.createLinearGradient(0, y, 0, y + h);
  if (art === 'serum') {
    sky.addColorStop(0, '#071a18'); sky.addColorStop(1, '#020607');
  } else if (art === 'hospital') {
    g.strokeStyle = 'rgba(160,210,215,0.14)';
    g.lineWidth = 1;
    for (i = 0; i < 8; i++) {
      fillRect(g, x + 30 + i * ((w - 70) / 7), y + 70, 34, 74, 'rgba(110,150,155,0.12)');
      fillRect(g, x + 34 + i * ((w - 70) / 7), y + 120, 26, 8, '#090d11');
    }
    var pulse = 0.5 + 0.5 * Math.sin(t * 2.8);
    g.fillStyle = 'rgba(115,220,180,' + (0.18 + pulse * 0.18) + ')';
    g.fillRect(x + w / 2 - 1, y + 38, 2, h - 75);
    text(g, 'HOSPITAL MUNICIPAL', x + w / 2, y + h - 36, 8, '#91c1c8', 'center');
  } else if (art === 'tunnel') {
    g.fillStyle = '#111916';
    g.fillRect(x + 40, y + 42, w - 80, h - 84);
    g.strokeStyle = '#26352f';
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(x + 40, y + h - 42);
    g.lineTo(x + w / 2, y + 72);
    g.lineTo(x + w - 40, y + h - 42);
    g.stroke();
    g.strokeStyle = 'rgba(125,190,165,0.34)';
    g.lineWidth = 2;
    for (i = 0; i < 9; i++) {
      var px = x + 70 + i * ((w - 140) / 8);
      g.beginPath();
      g.moveTo(px, y + h - 50);
      g.lineTo(x + w / 2 + (px - x - w / 2) * 0.45, y + 72);
      g.stroke();
    }
    g.globalAlpha = 0.25 + 0.2 * Math.sin(t * 3);
    fillCircle(g, x + w / 2, y + h - 48, 46, '#4fb28c');
    g.globalAlpha = 1;
  } else if (art === 'lab') {
    sky.addColorStop(0, '#101824'); sky.addColorStop(1, '#05080c');
  } else if (art === 'hospital') {
    sky.addColorStop(0, '#163039'); sky.addColorStop(1, '#05090c');
  } else if (art === 'tunnel') {
    sky.addColorStop(0, '#102320'); sky.addColorStop(1, '#020505');
  } else if (art === 'thayla' || art === 'badge') {
    sky.addColorStop(0, '#0a1824'); sky.addColorStop(1, '#05090e');
  } else {
    sky.addColorStop(0, '#071019'); sky.addColorStop(1, '#04070b');
  }
  g.fillStyle = sky;
  g.fillRect(x, y, w, h);

  var i, bw, bx, by;
  if (art === 'city' || art === 'outbreak') {
    /* lua */
    g.globalAlpha = 0.5;
    fillCircle(g, x + w - 70, y + 44, 16, '#c8d8e0');
    fillCircle(g, x + w - 64, y + 40, 14, '#071019');
    g.globalAlpha = 1;

    /* skyline */
    for (i = 0; i < 22; i++) {
      bw = 20 + ((i * 37) % 44);
      var bh = 34 + ((i * 53) % 82);
      bx = x + i * (w / 20) - 12;
      by = y + h - 18 - bh;
      g.fillStyle = i % 3 === 0 ? '#05080d' : '#070b11';
      g.fillRect(bx, by, bw, bh + 20);
      for (var wy = by + 7; wy < y + h - 22; wy += 11) {
        for (var wx = bx + 4; wx < bx + bw - 4; wx += 8) {
          if ((i * 7 + wx + wy) % 11 === 0) {
            g.fillStyle = (i + wy) % 3 === 0 ? 'rgba(220,170,100,0.38)' : 'rgba(120,190,215,0.25)';
            g.fillRect(wx, wy, 2, 3);
          }
        }
      }
    }

    if (art === 'outbreak') {
      /* brilho vermelho do esgoto */
      var red = g.createRadialGradient(x + w / 2, y + h - 10, 4, x + w / 2, y + h - 10, 180);
      red.addColorStop(0, 'rgba(190,45,35,0.35)');
      red.addColorStop(1, 'rgba(190,45,35,0)');
      g.fillStyle = red;
      g.fillRect(x, y, w, h);
      /* silhuetas se levantando */
      var sway = Math.sin(t * 1.4) * 2;
      for (i = 0; i < 7; i++) {
        var sx = x + 46 + i * (w - 92) / 6;
        var sy = y + h - 28 - (i % 3) * 5;
        g.fillStyle = '#030507';
        fillEllipse(g, sx, sy, 7, 15, '#030507');
        fillCircle(g, sx + sway, sy - 17, 5, '#030507');
        g.strokeStyle = '#030507';
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(sx - 5, sy - 7); g.lineTo(sx - 11, sy - 17 + sway);
        g.moveTo(sx + 5, sy - 7); g.lineTo(sx + 12, sy - 15 - sway);
        g.stroke();
      }
    }
    /* chuva */
    g.strokeStyle = 'rgba(170,198,220,0.2)';
    g.lineWidth = 1;
    g.beginPath();
    for (i = 0; i < 70; i++) {
      var rx = x + ((i * 83 + t * 140) % w);
      var ry = y + ((i * 47 + t * 260) % h);
      g.moveTo(rx, ry);
      g.lineTo(rx + 2, ry - 7);
    }
    g.stroke();
  } else if (art === 'lab') {
    /* piso e azulejos */
    g.strokeStyle = 'rgba(120,150,175,0.16)';
    g.lineWidth = 1;
    for (i = 0; i < 12; i++) {
      g.beginPath(); g.moveTo(x, y + i * 18); g.lineTo(x + w, y + i * 18); g.stroke();
    }
    for (i = 0; i < 26; i++) {
      g.beginPath(); g.moveTo(x + i * 20, y); g.lineTo(x + i * 20, y + h); g.stroke();
    }
    /* tanques */
    for (i = 0; i < 3; i++) {
      var tx = x + 60 + i * (w - 120) / 2;
      fillRect(g, tx - 16, y + 44, 32, 118, 'rgba(30,50,60,0.75)');
      fillRect(g, tx - 13, y + 48, 26, 108, 'rgba(50,130,110,0.2)');
      g.globalAlpha = 0.25 + 0.08 * Math.sin(t * 2 + i);
      fillEllipse(g, tx, y + 118, 10, 24, '#57cfa8');
      g.globalAlpha = 1;
      fillRect(g, tx - 17, y + 40, 34, 5, '#6a8494');
    }
    /* emblema */
    g.globalAlpha = 0.5;
    g.strokeStyle = '#c04a3a';
    g.lineWidth = 2;
    var ux = x + w - 62, uy = y + 52;
    g.beginPath();
    for (i = 0; i < 8; i++) {
      var a = (i / 8) * TAU + Math.PI / 8;
      var px = ux + Math.cos(a) * 20, py = uy + Math.sin(a) * 20;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath(); g.stroke();
    g.beginPath();
    g.arc(ux, uy + 2, 12, Math.PI, 0);
    g.stroke();
    g.beginPath(); g.moveTo(ux, uy + 2); g.lineTo(ux, uy + 14); g.stroke();
    g.globalAlpha = 1;
  } else if (art === 'serum') {
    var pulse = 0.5 + 0.4 * Math.sin(t * 3.4);
    var glow = g.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, 110);
    glow.addColorStop(0, 'rgba(70,220,160,' + (0.3 * pulse + 0.12) + ')');
    glow.addColorStop(1, 'rgba(70,220,160,0)');
    g.fillStyle = glow;
    g.fillRect(x, y, w, h);
    g.save();
    g.translate(x + w / 2, y + h / 2);
    g.rotate(-0.58);
    fillRect(g, -9, -66, 18, 92, 'rgba(205,230,220,0.9)');
    fillRect(g, -7, -78, 14, 16, 'rgba(225,245,238,0.95)');
    fillRect(g, -11, -84, 22, 5, '#9ab8b0');
    fillRect(g, -6, -94, 12, 14, '#8fa8b8');
    fillRect(g, -2, -104, 4, 16, '#6f8898');
    fillRect(g, -7, 22, 14, 52, 'rgba(160,190,180,0.8)');
    fillRect(g, -5, 24, 10, 32, 'rgba(70,220,160,0.55)');
    fillRect(g, -8, 72, 16, 5, '#8fa8b8');
    fillRect(g, -3, 77, 6, 16, '#b8ccc8');
    g.restore();
    /* gotas */
    g.globalAlpha = 0.5;
    for (i = 0; i < 9; i++) {
      var dx = x + 50 + ((i * 61) % (w - 100));
      var dy = y + 30 + ((i * 39 + t * 34) % (h - 60));
      fillCircle(g, dx, dy, 1.4, '#7fe0c0');
    }
    g.globalAlpha = 1;
  } else if (art === 'thayla' || art === 'badge') {
    /* foco de luz */
    g.globalAlpha = 0.18;
    g.fillStyle = '#bcd8e8';
    g.beginPath();
    g.moveTo(x + w / 2, y + 26);
    g.lineTo(x + w / 2 - 74, y + h);
    g.lineTo(x + w / 2 + 74, y + h);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;

    if (art === 'thayla') {
      var px2 = x + w / 2, py2 = y + h - 8;
      fillEllipse(g, px2, py2, 16, 30, '#060a0f');
      fillCircle(g, px2, py2 - 40, 11, '#060a0f');
      fillRect(g, px2 - 14, py2 - 55, 28, 6, '#060a0f');
      fillRect(g, px2 - 10, py2 - 60, 20, 5, '#060a0f');
      g.strokeStyle = '#060a0f'; g.lineWidth = 5;
      g.beginPath();
      g.moveTo(px2 - 12, py2 - 22); g.lineTo(px2 - 22, py2 + 2);
      g.moveTo(px2 + 12, py2 - 22); g.lineTo(px2 + 20, py2 - 4);
      g.stroke();
      g.globalAlpha = 0.8;
      fillRect(g, px2 + 4, py2 - 34, 4, 4, '#d8b060');
      g.globalAlpha = 1;
    } else {
      /* distintivo R.P.D. */
      var bx2 = x + w / 2, by2 = y + h / 2;
      g.globalAlpha = 0.75;
      g.fillStyle = '#c8a850';
      g.beginPath();
      g.moveTo(bx2 - 34, by2 - 34);
      g.lineTo(bx2 + 34, by2 - 34);
      g.lineTo(bx2 + 38, by2 + 10);
      g.lineTo(bx2, by2 + 44);
      g.lineTo(bx2 - 38, by2 + 10);
      g.closePath();
      g.fill();
      g.fillStyle = '#1a2530';
      g.beginPath();
      g.moveTo(bx2 - 27, by2 - 27);
      g.lineTo(bx2 + 27, by2 - 27);
      g.lineTo(bx2 + 30, by2 + 7);
      g.lineTo(bx2, by2 + 35);
      g.lineTo(bx2 - 30, by2 + 7);
      g.closePath();
      g.fill();
      text(g, 'R.P.D.', bx2, by2 + 2, 11, '#d8b860', 'center', true);
      text(g, 'GUARANNAPUAVA', bx2, by2 + 15, 4.2, '#9ab0c0', 'center');
      g.globalAlpha = 1;
    }
    /* chuva */
    g.strokeStyle = 'rgba(170,198,220,0.22)';
    g.lineWidth = 1;
    g.beginPath();
    for (i = 0; i < 46; i++) {
      var rx2 = x + ((i * 97 + t * 120) % w);
      var ry2 = y + ((i * 53 + t * 230) % h);
      g.moveTo(rx2, ry2);
      g.lineTo(rx2 + 1.5, ry2 - 6);
    }
    g.stroke();
  }

  /* granulado de filme */
  g.globalAlpha = 0.06;
  g.fillStyle = '#dce8f0';
  for (i = 0; i < 90; i++) {
    var gx = x + ((i * 73 + t * 41) % w);
    var gy = y + ((i * 37 + t * 67) % h);
    g.fillRect(gx, gy, 1, 1);
  }
  g.globalAlpha = 1;

  g.restore();
}

function drawOpening(g) {
  if (!opening) return;
  var scenes = LORE.opening || [];
  var scene = scenes[opening.i];
  if (!scene) return;

  var topBar = 22, botBar = 22;
  g.fillStyle = '#000';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  drawOpeningArt(g, scene.art, opening.t, 0, topBar, VIEW_W, VIEW_H - topBar - botBar);

  /* barras cinematográficas */
  g.fillStyle = '#000';
  g.fillRect(0, 0, VIEW_W, topBar);
  g.fillRect(0, VIEW_H - botBar, VIEW_W, botBar);

  /* cabeçalho */
  spacedText(g, 'ARQUIVO 0471 — GUARANNAPUAVA', 12, 14, 5.4, '#6f8a9e', 1.4, 'left');

  /* legenda com efeito de máquina */
  var textY = VIEW_H - botBar - 48;
  var grad = g.createLinearGradient(0, textY - 22, 0, VIEW_H - botBar);
  grad.addColorStop(0, 'rgba(2,5,8,0)');
  grad.addColorStop(1, 'rgba(2,5,8,0.82)');
  g.fillStyle = grad;
  g.fillRect(0, textY - 22, VIEW_W, VIEW_H - botBar - textY + 22);

  var rate = 34;
  var remain = Math.floor(opening.t * rate);
  var paras = scene.text.split('\n');
  var yy = textY;
  for (var p = 0; p < paras.length; p++) {
    var para = paras[p];
    var part = para.slice(0, Math.max(0, remain));
    remain -= para.length;
    if (part) {
      var lines = wrapLines(g, part, VIEW_W - 96, 7.6);
      for (var l = 0; l < lines.length; l++) {
        textShadow(g, lines[l], VIEW_W / 2, yy, 7.6, '#e2eef6', 'center');
        yy += 11;
      }
    }
    yy += 2;
    if (remain <= 0) break;
  }

  /* barra de progresso */
  var sw = 62, gap = 5, total = scenes.length;
  var sx = VIEW_W / 2 - (total * sw + (total - 1) * gap) / 2;
  for (var i = 0; i < total; i++) {
    fillRect(g, sx + i * (sw + gap), VIEW_H - 13, sw, 2,
      i < opening.i ? '#7f96a8' : (i === opening.i ? '#d8b060' : 'rgba(90,110,128,0.32)'));
  }

  text(g, '[ENTER] AVANÇAR', VIEW_W - 12, VIEW_H - 5, 5, '#6f8a9e', 'right');
  text(g, '[ESC] PULAR ABERTURA', 12, VIEW_H - 5, 5, '#52697c', 'left');
}

/* =========================================================
   TUTORIAL (SOMENTE PC)
   ========================================================= */

var tut = {
  mode: 'menu', step: 0, t: 0, stepT: 0, waitT: 0,
  mouseX0: 0, mouseY0: 0
};

var TUT_STEPS = [
  {
    action: 'hold', code: 'WASD', keys: ['KeyW', 'KeyA', 'KeyS', 'KeyD'],
    title: 'MOVIMENTAÇÃO', hint: 'SEGURE W, A, S OU D',
    text: 'Use W, A, S e D para mover Thayla pelo cenário.'
  },
  {
    action: 'moveMouse', code: 'MOUSE', title: 'MIRA', hint: 'MOVA O CURSOR',
    text: 'Mova o mouse para apontar a arma. A mira acompanha o cursor.'
  },
  {
    action: 'click', code: 'CLIQUE', title: 'ATIRAR', hint: 'CLIQUE COM O BOTÃO ESQUERDO',
    text: 'Clique com o botão esquerdo para disparar. Fique de olho na munição.'
  },
  {
    action: 'hit', key: 'KeyF', code: 'F', title: 'FACA', hint: 'APERTE A TECLA',
    text: 'Aperte F para atacar com a faca quando a munição acabar.'
  },
  {
    action: 'hit', key: 'Space', code: 'ESPAÇO', title: 'ESQUIVA', hint: 'APERTE A TECLA',
    text: 'Aperte Espaço para rolar e escapar de mordidas e ataques.'
  },
  {
    action: 'hit', key: 'KeyE', code: 'E', title: 'INTERAGIR', hint: 'APERTE A TECLA',
    text: 'Use E para abrir portas, ler cartas e pegar itens próximos.'
  },
  {
    action: 'hit', key: 'Tab', code: 'TAB', title: 'INVENTÁRIO', hint: 'APERTE A TECLA',
    text: 'Tab abre a bolsa. Confira munição, ervas e itens de missão.'
  },
  {
    action: 'hit', key: 'KeyH', code: 'H', title: 'ERVAS', hint: 'APERTE A TECLA',
    text: 'Aperte H para usar uma erva medicinal e recuperar vida.'
  },
  {
    action: 'hit', key: 'KeyQ', code: 'Q', title: 'TROCAR ARMA', hint: 'APERTE A TECLA',
    text: 'Aperte Q para alternar entre a pistola e a escopeta, quando tiver as duas.'
  }
];

function tutorialSupported() {
  try {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(pointer: fine)').matches;
    }
  } catch (e) {}
  return true;
}

function tutorialWasDone() {
  try { return !!localStorage.getItem('thayla_tut_done'); }
  catch (e) { return true; }
}

function beginTutorial(mode) {
  tut.mode = mode || 'menu';
  tut.step = 0;
  tut.t = 0;
  tut.stepT = 0;
  tut.waitT = 0;
  tut.mouseX0 = Input.mouse.x;
  tut.mouseY0 = Input.mouse.y;
  state = 'tutorial';
  fadeA = 1;
  Sfx.ui();
}

function finishTutorial(skipped) {
  try { localStorage.setItem('thayla_tut_done', '1'); } catch (e) {}

  if (tut.mode === 'new') {
    newGame();
  } else {
    backToTitle();
    if (!skipped) showToast('TREINAMENTO CONCLUÍDO');
  }
}

function updateTutorial(dt) {
  tut.t += dt;

  if (tut.waitT > 0) {
    tut.waitT -= dt;
    if (tut.waitT <= 0) {
      tut.step++;
      tut.stepT = 0;
      if (tut.step >= TUT_STEPS.length) { finishTutorial(false); return; }
      tut.mouseX0 = Input.mouse.x;
      tut.mouseY0 = Input.mouse.y;
      Sfx.ui();
    }
    return;
  }

  if (Input.hit('Escape')) { finishTutorial(true); return; }

  tut.stepT += dt;
  if (tut.stepT < 0.22) return;

  var s = TUT_STEPS[tut.step];
  var ok = false;
  if (s.action === 'hold') ok = Input.any(s.keys);
  else if (s.action === 'hit') ok = Input.hit(s.key);
  else if (s.action === 'click') ok = Input.mouse.clicked;
  else if (s.action === 'moveMouse') {
    ok = Math.abs(Input.mouse.x - tut.mouseX0) +
      Math.abs(Input.mouse.y - tut.mouseY0) > 30;
  }

  if (ok) {
    tut.waitT = 0.6;
    Sfx.pickup();
  }
}

function drawTutorial(g) {
  g.fillStyle = 'rgba(3,6,10,0.74)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);

  var x = Math.round((VIEW_W - 352) / 2);
  var y = Math.round((VIEW_H - 226) / 2);
  var w = 352, h = 226;
  panelBox(g, x, y, w, h, 0.95);

  g.fillStyle = '#b03a2a';
  g.fillRect(x, y, w, 2);

  spacedText(g, 'TREINAMENTO TÁTICO · PC', x + 18, y + 18, 5.2, '#b06a5a', 1.6, 'left');
  text(g, 'COMO JOGAR', x + 18, y + 35, 11, '#e8eef4', 'left', true);

  var s = TUT_STEPS[tut.step];
  var num = tut.step + 1;
  text(g, (num < 10 ? '0' : '') + num + ' / ' + (TUT_STEPS.length < 10 ? '0' : '') + TUT_STEPS.length,
    x + w - 18, y + 33, 6.4, '#7f97aa', 'right', true);

  g.fillStyle = 'rgba(150,175,195,0.18)';
  g.fillRect(x + 18, y + 44, w - 36, 1);

  /* tecla em destaque */
  var kx = VIEW_W / 2, ky = y + 82;
  var kw = Math.max(96, Math.min(196, s.code.length * 15 + 34));
  var pulse = tut.waitT > 0 ? 1 : 0.5 + 0.5 * Math.sin(tut.t * 3.2);

  g.globalAlpha = 0.10 + pulse * 0.10;
  fillEllipse(g, kx, ky, kw * 0.62, 28, '#d8b060');
  g.globalAlpha = 1;

  var kg = g.createLinearGradient(0, ky - 22, 0, ky + 22);
  kg.addColorStop(0, tut.waitT > 0 ? '#253b2c' : '#1b2a37');
  kg.addColorStop(1, '#091017');
  g.fillStyle = kg;
  g.fillRect(kx - kw / 2, ky - 22, kw, 44);
  g.strokeStyle = tut.waitT > 0
    ? 'rgba(130,210,150,' + (0.55 + pulse * 0.35) + ')'
    : 'rgba(216,176,96,' + (0.45 + pulse * 0.35) + ')';
  g.lineWidth = 1.5;
  g.strokeRect(kx - kw / 2 + 0.5, ky - 21.5, kw - 1, 43);
  g.fillStyle = 'rgba(255,255,255,0.06)';
  g.fillRect(kx - kw / 2 + 2, ky - 20, kw - 4, 1);

  var codePx = s.code.length <= 2 ? 20 : (s.code.length <= 4 ? 15 : 11);
  text(g, s.code, kx, ky + codePx * 0.36, codePx, tut.waitT > 0 ? '#b8e8c4' : '#f0e6cc', 'center', true);

  /* instrução */
  text(g, s.title, VIEW_W / 2, y + 126, 8.6, '#d8b060', 'center', true);
  var lines = wrapLines(g, s.text, 296, 6.8);
  for (var i = 0; i < lines.length && i < 3; i++) {
    text(g, lines[i], VIEW_W / 2, y + 141 + i * 10, 6.8, '#a9bfd0', 'center');
  }

  var status = tut.waitT > 0 ? '✓  ' + s.title + ' CONCLUÍDO' : s.hint;
  text(g, status, VIEW_W / 2, y + 184, 5.8,
    tut.waitT > 0 ? '#7ad07a' : '#6f8a9e', 'center', tut.waitT > 0);

  /* progresso */
  var dotW = TUT_STEPS.length * 12 - 6;
  var dx = VIEW_W / 2 - dotW / 2 + 3;
  for (var d = 0; d < TUT_STEPS.length; d++) {
    var px = dx + d * 12;
    if (d < tut.step || (d === tut.step && tut.waitT > 0)) {
      fillCircle(g, px, y + 198, 2.4, '#69c46e');
    } else if (d === tut.step) {
      fillCircle(g, px, y + 198, 2.8, '#d8b060');
      g.strokeStyle = 'rgba(216,176,96,0.35)';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(px, y + 198, 4.4, 0, Math.PI * 2);
      g.stroke();
    } else {
      fillCircle(g, px, y + 198, 2, '#25333f');
    }
  }

  text(g, '[ESC] PULAR TREINAMENTO', VIEW_W / 2, y + 216, 5.4, '#5c7488', 'center');
}

/* =========================================================
   PAUSA E INFORMAÇÕES
   ========================================================= */

function openPauseMenu() {
  pauseUI = { index: 0 };
  pauseRects = [];
  state = 'pause';
  Sfx.ui();
}

function closePauseMenu() {
  pauseUI = null;
  state = 'play';
  Sfx.ui();
}

function adjustPauseVolume(amount) {
  Sfx.setVolume(Sfx.getVolume() + amount);
}

function activatePauseOption(index) {
  if (index === 0) closePauseMenu();
  else if (index === 2) Sfx.toggleMute();
  else if (index === 3) backToTitle();
}

function updatePause() {
  if (!pauseUI) { closePauseMenu(); return; }
  if (Input.hit('Escape')) { closePauseMenu(); return; }

  if (Input.anyHit(['ArrowDown', 'KeyS'])) {
    pauseUI.index = (pauseUI.index + 1) % 4;
    Sfx.ui();
  }
  if (Input.anyHit(['ArrowUp', 'KeyW'])) {
    pauseUI.index = (pauseUI.index + 3) % 4;
    Sfx.ui();
  }

  if (pauseUI.index === 1) {
    if (Input.anyHit(['ArrowLeft', 'KeyA'])) adjustPauseVolume(-0.05);
    if (Input.anyHit(['ArrowRight', 'KeyD', 'Enter', 'KeyE'])) adjustPauseVolume(0.05);
  } else if (Input.hit('Enter') || Input.hit('KeyE')) {
    activatePauseOption(pauseUI.index);
    return;
  }

  if (!Input.mouse.clicked) return;
  for (var i = 0; i < pauseRects.length; i++) {
    var r = pauseRects[i];
    if (Input.mouse.x < r.x || Input.mouse.x > r.x + r.w ||
        Input.mouse.y < r.y || Input.mouse.y > r.y + r.h) continue;

    pauseUI.index = r.index;
    if (r.index === 1 && r.slider &&
        Input.mouse.x >= r.slider.x && Input.mouse.x <= r.slider.x + r.slider.w) {
      adjustPauseVolume(((Input.mouse.x - r.slider.x) / r.slider.w) - Sfx.getVolume());
    } else activatePauseOption(r.index);
    return;
  }
}

function drawPauseMenu(g) {
  if (!pauseUI) return;
  g.fillStyle = 'rgba(2,4,8,0.78)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);

  var x = VIEW_W / 2 - 158, y = 24, w = 316, h = 222;
  panelBox(g, x, y, w, h, 0.97);
  text(g, 'PAUSA / INFORMAÇÕES', VIEW_W / 2, y + 22, 9, '#e0e9f0', 'center', true);
  g.fillStyle = 'rgba(120,150,175,0.35)';
  g.fillRect(x + 14, y + 30, w - 28, 1);

  var labels = ['CONTINUAR', 'VOLUME GERAL', Sfx.isMuted() ? 'SOM: MUDO' : 'SOM: ATIVO', 'VOLTAR AO MENU'];
  pauseRects = [];
  for (var i = 0; i < labels.length; i++) {
    var rowY = y + 37 + i * 25;
    var selected = pauseUI.index === i;
    if (selected) {
      g.fillStyle = 'rgba(120,160,200,0.15)';
      g.fillRect(x + 12, rowY, w - 24, 21);
    }
    text(g, (selected ? '▸ ' : '  ') + labels[i], x + 23, rowY + 14, 7.3,
      selected ? '#f0e2c0' : '#a8bfd0', 'left', selected);
    var rect = { x: x + 12, y: rowY, w: w - 24, h: 21, index: i };
    if (i === 1) {
      var slider = { x: x + 205, y: rowY + 8, w: 70, h: 6 };
      rect.slider = slider;
      fillRect(g, slider.x, slider.y, slider.w, slider.h, '#273642');
      fillRect(g, slider.x, slider.y, slider.w * Sfx.getVolume(), slider.h, '#8fb0c8');
      fillCircle(g, slider.x + slider.w * Sfx.getVolume(), slider.y + 3, 3.2, '#f0e2c0');
      text(g, Math.round(Sfx.getVolume() * 100) + '%', x + w - 24, rowY + 14, 6.2, '#dce8f2', 'right');
    } else if (i === 2) {
      text(g, Sfx.isMuted() ? 'MUDO' : 'LIGADO', x + w - 24, rowY + 14, 6.2,
        Sfx.isMuted() ? '#c88a7f' : '#7e9aae', 'right');
    }
    pauseRects.push(rect);
  }

  g.fillStyle = 'rgba(120,150,175,0.25)';
  g.fillRect(x + 14, y + 142, w - 28, 1);
  text(g, 'WASD mover · Mouse mirar / atirar · F faca · ESPAÇO esquiva', VIEW_W / 2,
    y + 157, 5.3, '#9bb0c0', 'center');
  text(g, 'E interagir · TAB / I bolsa · H erva · Q arma · R montaria · M mapa', VIEW_W / 2,
    y + 169, 5.3, '#9bb0c0', 'center');
  text(g, '↑/↓ escolher · ←/→ volume · ENTER confirmar · ESC continuar', VIEW_W / 2,
    y + 195, 5.3, '#647c8f', 'center');
}

/* =========================================================
   OVERLAY GERAL
   ========================================================= */

function drawOverlayUI(g) {
  g.setTransform(Render.scale, 0, 0, Render.scale, Render.ox, Render.oy);

  if (state === 'play' || state === 'pause' || state === 'dead') {
    drawHUD(g);
    drawPrompt(g);
  }

  if (state === 'opening') drawOpening(g);
  if (state === 'dialogue') drawDialogue(g);
  if (state === 'tutorial') drawTutorial(g);
  if (state === 'doc') drawDoc(g);
  if (state === 'inv') drawInventory(g);
  if (state === 'map') drawMap(g);
  if (state === 'keypad') drawKeypad(g);
  if (state === 'choice') drawChoice(g);
  if (state === 'pause') drawPauseMenu(g);
  if (state === 'dead') drawDead(g);
  if (state === 'ending') drawEnding(g);
  if (state === 'letter') drawLetter(g);
  if (state === 'finalmenu') drawFinalMenu(g);
  if (state === 'finalanim') drawFinalHints(g);

  if (toastMsg) drawToast(g);

  if (fadeA > 0) {
    g.fillStyle = 'rgba(0,0,0,' + clamp(fadeA, 0, 1) + ')';
    g.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}
