/* =========================================================
   THAYLA — MAPAS
   Cada sala é um retângulo com paredes, props, portas e itens.
   ========================================================= */

window.ROOMS = {

  /* ------------------------------------------------ RUA */
  rua: {
    name: 'Rua XV de Novembro',
    theme: 'street',
    w: 1024, h: 576,
    dark: 0.4,
    rain: true,
    spawn: { x: 110, y: 340 },

    walls: [
      [0, 0, 560, 150], [720, 0, 304, 150],
      [0, 470, 1024, 106],
      [0, 150, 16, 94], [0, 324, 16, 146],
      [1008, 150, 16, 90], [1008, 340, 16, 130]
    ],

    props: [
      { t: 'car', x: 150, y: 250, w: 120, h: 56, solid: true },
      { t: 'barricade', x: 840, y: 186, w: 84, h: 16, solid: true },
      { t: 'dumpster', x: 596, y: 418, w: 54, h: 36, solid: true },
      { t: 'barrel', x: 420, y: 432, w: 20, h: 20, solid: true, fire: true },
      { t: 'crate', x: 330, y: 390, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'rua_supplies', ammo: 8 },
      { t: 'crate', x: 760, y: 420, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'rua_supplies_2', ammo: 4, loot: 'shell' },
      { t: 'crate', x: 180, y: 430, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'rua_supplies_3', ammo: 1, loot: 'herb' },
      { t: 'body', x: 250, y: 344, w: 20, h: 8 },
      { t: 'trash', x: 70, y: 184, w: 22, h: 14 },
      { t: 'lamp', x: 300, y: 146, w: 6, h: 4 },
      { t: 'lamp', x: 760, y: 146, w: 6, h: 4 }
    ],

    doors: [
      {
        id: 'rua_delegacia', label: 'Delegacia',
        x: 596, y: 6, w: 72, h: 34, ix: 632, iy: 48,
        to: 'delegacia', toDoor: 'delegacia_rua',
        arrive: { x: 632, y: 86 }
      },
      {
        id: 'rua_praca', label: 'Praça Central',
        x: 996, y: 250, w: 28, h: 80, ix: 982, iy: 290,
        to: 'praca', toDoor: 'praca_rua',
        arrive: { x: 950, y: 290 }
      },
      {
        id: 'rua_beco', label: 'Beco do Mercado',
        x: 0, y: 244, w: 26, h: 80, ix: 32, iy: 284,
        to: 'beco', toDoor: 'beco_rua',
        arrive: { x: 38, y: 234 }
      }
    ],

    items: [
      { t: 'ammo9', x: 900, y: 442, n: 8 },
      { t: 'herb', x: 332, y: 196 }
    ],

    notes: [
      { id: 'boletim', x: 268, y: 356 }
    ],

    enemies: [
      { t: 'walker', x: 700, y: 380 },
      { t: 'walker', x: 470, y: 240 }
    ],

    lights: [
      { x: 300, y: 152, r: 108, c: '#ffcf8a' },
      { x: 760, y: 152, r: 108, c: '#ffcf8a' },
      { x: 430, y: 438, r: 60, c: '#ff7a3c' }
    ]
  },

  /* ------------------------------------------- DELEGACIA */
  delegacia: {
    name: 'Delegacia de Guarannapuava',
    theme: 'police',
    w: 960, h: 540,
    dark: 0.52,
    rain: false,

    walls: [
      [0, 0, 250, 18], [330, 0, 630, 18],
      [0, 522, 440, 18], [520, 522, 440, 18],
      [0, 0, 18, 540], [942, 0, 18, 220], [942, 310, 18, 230]
    ],

    props: [
      { t: 'counter', x: 300, y: 140, w: 240, h: 42, solid: true },
      { t: 'sofa', x: 60, y: 90, w: 72, h: 38, solid: true },
      { t: 'locker', x: 640, y: 24, w: 190, h: 34, solid: true },
      { t: 'cabinet', x: 838, y: 46, w: 60, h: 66, solid: true },
      { t: 'desk', x: 700, y: 360, w: 140, h: 52, solid: true },
      { t: 'crate', x: 558, y: 368, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'delegacia_supplies', ammo: 8 },
      { t: 'crate', x: 372, y: 438, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'delegacia_supplies_2', ammo: 16 },
      { t: 'crate', x: 286, y: 438, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'delegacia_supplies_3', ammo: 6, loot: 'shell' },
      { t: 'bars', x: 60, y: 300, w: 200, h: 10, solid: true },
      { t: 'bars', x: 60, y: 300, w: 10, h: 140, solid: true },
      { t: 'bars', x: 250, y: 300, w: 10, h: 140, solid: true },
      { t: 'typewriter', x: 150, y: 118, w: 28, h: 20, solid: true },
      { t: 'plant', x: 890, y: 470, w: 26, h: 26 },
      { t: 'body', x: 520, y: 430, w: 20, h: 8 }
    ],

    doors: [
      {
        id: 'delegacia_rua', label: 'Rua XV',
        x: 440, y: 508, w: 80, h: 32, ix: 480, iy: 500,
        to: 'rua', toDoor: 'rua_delegacia',
        arrive: { x: 480, y: 468 }
      },
      {
        id: 'delegacia_hospital', label: 'Hospital Municipal',
        x: 932, y: 220, w: 28, h: 90, ix: 925, iy: 265,
        to: 'hospital', toDoor: 'hospital_delegacia',
        arrive: { x: 66, y: 265 }
      },
      {
        id: 'delegacia_arquivo', label: 'Arquivo morto',
        x: 250, y: 18, w: 80, h: 30, ix: 290, iy: 56,
        to: 'arquivo', toDoor: 'arquivo_delegacia',
        arrive: { x: 400, y: 430 }
      }
    ],

    items: [
      { t: 'ammo9', x: 360, y: 204, n: 10, uid: 'd_ammo9_a' },
      { t: 'ammo9', x: 762, y: 176, n: 8, uid: 'd_ammo9_b' },
      { t: 'herb', x: 120, y: 254, uid: 'd_herb' },
      { t: 'keycard', x: 726, y: 342, take: true, uid: 'd_keycard' },
      { t: 'key_farmacia', x: 900, y: 226, take: true, uid: 'd_keyfarm' },
      { t: 'ammo9', x: 560, y: 470, n: 24, uid: 'd_ammo9_c' },
      { t: 'shell', x: 604, y: 470, n: 6, uid: 'd_shell' },
      { t: 'm14', x: 610, y: 250, n: 30, take: true, uid: 'd_m14' }
    ],

    notes: [
      { id: 'senha', x: 508, y: 186 },
      { id: 'carta', x: 820, y: 342 },
      { id: 'contensao', x: 210, y: 262 }
    ],

    enemies: [
      { t: 'walker', x: 200, y: 442 },
      { t: 'walker', x: 826, y: 300 },
      { t: 'chimera', x: 720, y: 250 }
    ],

    interacts: [
      { t: 'keypad', x: 868, y: 120, label: 'Armário de Evidências' },
      { t: 'save', x: 164, y: 106, label: 'Máquina de escrever' }
    ],

    lights: [
      { x: 460, y: 80, r: 150, c: '#dfe9f0' },
      { x: 700, y: 260, r: 130, c: '#dfe9f0' }
    ]
  },

  /* --------------------------------------- HOSPITAL MUNICIPAL */
  hospital: {
    name: 'Hospital Municipal de Guarannapuava',
    theme: 'lab',
    w: 900, h: 520,
    dark: 0.64,
    rain: false,

    walls: [
      [0, 0, 900, 18], [0, 502, 900, 18],
      [0, 0, 18, 210], [0, 300, 18, 220],
      [882, 0, 18, 240], [882, 330, 18, 190]
    ],

    props: [
      { t: 'counter', x: 120, y: 120, w: 220, h: 44, solid: true },
      { t: 'cabinet', x: 720, y: 70, w: 58, h: 70, solid: true },
      { t: 'cold', x: 680, y: 220, w: 100, h: 70, solid: true },
      { t: 'bed', x: 220, y: 300, w: 96, h: 36, solid: true },
      { t: 'bed', x: 360, y: 300, w: 96, h: 36, solid: true },
      { t: 'bed', x: 220, y: 390, w: 96, h: 36, solid: true },
      { t: 'crate', x: 540, y: 390, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'hospital_supplies', ammo: 10, loot: 'shell' },
      { t: 'crate', x: 660, y: 440, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'hospital_supplies_2', ammo: 18, loot: 'ammo762' },
      { t: 'crate', x: 140, y: 460, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'hospital_supplies_3', ammo: 1, loot: 'herb' },
      { t: 'body', x: 470, y: 220, w: 20, h: 8 }
    ],

    doors: [
      {
        id: 'hospital_delegacia', label: 'Delegacia',
        x: 0, y: 210, w: 28, h: 90, ix: 40, iy: 255,
        to: 'delegacia', toDoor: 'delegacia_hospital',
        arrive: { x: 902, y: 265 }
      },
      {
        id: 'hospital_tunnel', label: 'Tunel M-4',
        x: 872, y: 240, w: 28, h: 90, ix: 858, iy: 285,
        to: 'tunel', toDoor: 'tunel_hospital',
        lock: 'hospital_radio',
        lockMsg: 'O portao do tunel só abre depois da central de emergência.',
        arrive: { x: 78, y: 290 }
      }
    ],

    items: [
      { t: 'herb', x: 100, y: 430 },
      { t: 'ammo9', x: 760, y: 390, n: 12 },
      { t: 'shell', x: 800, y: 180, n: 4 }
    ],
    notes: [{ id: 'hospital_radio', x: 470, y: 224 }],
    enemies: [
      { t: 'walker', x: 300, y: 220 },
      { t: 'crawler', x: 620, y: 440 },
      { t: 'walker', x: 780, y: 330 },
      { t: 'spitter', x: 560, y: 140 },
      { t: 'dog', x: 440, y: 250 }
    ],
    interacts: [
      { t: 'radio', x: 170, y: 106, label: 'Central de emergencia' },
      { t: 'save', x: 638, y: 178, label: 'Registro de enfermaria' }
    ],
    lights: [
      { x: 220, y: 140, r: 150, c: '#d8f3ff' },
      { x: 650, y: 250, r: 130, c: '#bfe7ff' }
    ]
  },

  /* ----------------------------------------------- TUNEL M-4 */
  tunel: {
    name: 'Tunel de Manutencao M-4',
    theme: 'sewer',
    w: 920, h: 520,
    dark: 0.72,
    rain: false,
    spawn: { x: 78, y: 290 },

    walls: [
      [0, 0, 920, 18], [0, 502, 920, 18],
      [0, 0, 18, 250], [0, 332, 18, 188],
      [902, 0, 18, 250], [902, 332, 18, 188]
    ],

    props: [
      { t: 'pipe', x: 80, y: 120, w: 230, h: 20, solid: true },
      { t: 'pipe', x: 610, y: 390, w: 240, h: 20, solid: true },
      { t: 'pillar', x: 300, y: 190, w: 46, h: 46, solid: true },
      { t: 'pillar', x: 580, y: 300, w: 46, h: 46, solid: true },
      { t: 'console', x: 430, y: 220, w: 160, h: 44, solid: true },
      { t: 'crate', x: 160, y: 360, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'tunel_supplies_1', ammo: 12 },
      { t: 'crate', x: 740, y: 180, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'tunel_supplies_2', ammo: 8, loot: 'shell' },
      { t: 'crate', x: 300, y: 430, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'tunel_supplies_3', ammo: 18, loot: 'ammo762' },
      { t: 'crate', x: 640, y: 120, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'tunel_supplies_4', ammo: 6, loot: 'shell' },
      { t: 'body', x: 650, y: 440, w: 20, h: 8 }
    ],

    doors: [
      {
        id: 'tunel_hospital', label: 'Hospital Municipal',
        x: 0, y: 250, w: 28, h: 82, ix: 40, iy: 290,
        to: 'hospital', toDoor: 'hospital_tunnel',
        arrive: { x: 830, y: 285 }
      },
      {
        id: 'tunel_estacao', label: 'Sala de servico da Estacao',
        x: 892, y: 250, w: 28, h: 82, ix: 878, iy: 290,
        to: 'estacao', toDoor: 'estacao_tunel',
        arrive: { x: 78, y: 287 }
      }
    ],

    items: [
      { t: 'ammo9', x: 360, y: 430, n: 10 },
      { t: 'herb', x: 820, y: 430 }
    ],
    notes: [{ id: 'tunnel_log', x: 480, y: 208 }],
    enemies: [
      { t: 'crawler', x: 240, y: 300 },
      { t: 'crawler', x: 520, y: 390 },
      { t: 'tick', x: 700, y: 260 },
      { t: 'tick', x: 740, y: 280 },
      { t: 'spitter', x: 820, y: 350 }
    ],
    lights: [
      { x: 220, y: 220, r: 100, c: '#7fd8c0' },
      { x: 700, y: 280, r: 120, c: '#ff6a4a' }
    ]
  },

  /* ------------------------------------------- ARQUIVO MORTO */
  arquivo: {
    name: 'Arquivo Morto — Caso 0471',
    theme: 'police',
    w: 800, h: 480,
    dark: 0.66,
    rain: false,

    walls: [
      [0, 0, 800, 18], [0, 462, 360, 18], [440, 462, 360, 18],
      [0, 0, 18, 480], [782, 0, 18, 480]
    ],

    props: [
      { t: 'shelf', x: 70, y: 70, w: 200, h: 40, solid: true },
      { t: 'shelf', x: 70, y: 140, w: 200, h: 40, solid: true },
      { t: 'shelf', x: 530, y: 70, w: 200, h: 40, solid: true },
      { t: 'shelf', x: 530, y: 140, w: 200, h: 40, solid: true },
      { t: 'cabinet', x: 700, y: 300, w: 54, h: 62, solid: true },
      { t: 'desk', x: 300, y: 300, w: 150, h: 52, solid: true },
      { t: 'typewriter', x: 350, y: 286, w: 28, h: 18, solid: true },
      { t: 'crate', x: 180, y: 350, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'arquivo_supplies', ammo: 10 },
      { t: 'crate', x: 600, y: 400, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'arquivo_supplies_2', ammo: 16, loot: 'ammo762' },
      { t: 'crate', x: 100, y: 250, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'arquivo_supplies_3', ammo: 1, loot: 'herb' },
      { t: 'body', x: 590, y: 350, w: 20, h: 8 }
    ],

    doors: [
      {
        id: 'arquivo_delegacia', label: 'Delegacia',
        x: 360, y: 448, w: 80, h: 32, ix: 400, iy: 442,
        to: 'delegacia', toDoor: 'delegacia_arquivo',
        arrive: { x: 290, y: 74 }
      }
    ],

    items: [
      { t: 'ammo9', x: 210, y: 224, n: 8 },
      { t: 'herb', x: 646, y: 236 }
    ],

    notes: [
      { id: 'arquivo_caso', x: 440, y: 286 }
    ],

    enemies: [
      { t: 'walker', x: 600, y: 230 },
      { t: 'crawler', x: 300, y: 400 }
    ],

    lights: [
      { x: 180, y: 80, r: 96, c: '#dfe9f0' },
      { x: 620, y: 80, r: 96, c: '#dfe9f0' }
    ]
  },

  /* ------------------------------------------------ PRAÇA */
  praca: {
    name: 'Praça Central',
    theme: 'plaza',
    w: 1120, h: 640,
    dark: 0.46,
    rain: true,

    walls: [
      [0, 0, 520, 140], [600, 0, 520, 140],
      [0, 0, 16, 200], [0, 300, 16, 340],
      [1104, 0, 16, 240], [1104, 330, 16, 310],
      [0, 620, 626, 20], [696, 620, 424, 20]
    ],

    props: [
      { t: 'fountain', x: 470, y: 258, w: 200, h: 132, solid: true },
      { t: 'tree', x: 160, y: 200, w: 46, h: 46, solid: true },
      { t: 'tree', x: 880, y: 420, w: 46, h: 46, solid: true },
      { t: 'tree', x: 960, y: 180, w: 46, h: 46, solid: true },
      { t: 'bench', x: 300, y: 470, w: 72, h: 22, solid: true },
      { t: 'bench', x: 800, y: 300, w: 72, h: 22, solid: true },
      { t: 'crate', x: 1014, y: 356, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'praca_supplies', ammo: 8 },
      { t: 'crate', x: 240, y: 360, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'praca_supplies_2', ammo: 4, loot: 'shell' },
      { t: 'crate', x: 1040, y: 540, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'praca_supplies_3', ammo: 18, loot: 'ammo762' },
      { t: 'barricade', x: 600, y: 176, w: 90, h: 16, solid: true },
      { t: 'body', x: 380, y: 360, w: 20, h: 8 },
      { t: 'lamp', x: 300, y: 136, w: 6, h: 4 },
      { t: 'lamp', x: 820, y: 136, w: 6, h: 4 },
      { t: 'manhole', x: 626, y: 588, w: 70, h: 30 }
    ],

    doors: [
      {
        id: 'praca_rua', label: 'Rua XV',
        x: 0, y: 206, w: 26, h: 88, ix: 28, iy: 250,
        to: 'rua', toDoor: 'rua_praca',
        arrive: { x: 64, y: 250 }
      },
      {
        id: 'praca_farmacia', label: 'Farmácia',
        x: 528, y: 6, w: 64, h: 32, ix: 560, iy: 48,
        to: 'farmacia', toDoor: 'farmacia_praca',
        lock: 'key_farmacia', lockMsg: 'Trancada. Preciso da chave da farmácia.',
        arrive: { x: 580, y: 78 }
      },
      {
        id: 'praca_bueiro', label: 'Bueiro',
        x: 626, y: 596, w: 70, h: 38, ix: 661, iy: 584,
        to: 'esgoto', toDoor: 'esgoto_praca',
        lock: 'crowbar', lockMsg: 'A tampa está soldada. Preciso de um pé de cabra.',
        arrive: { x: 661, y: 556 }
      },
      {
        id: 'praca_beco', label: 'Beco do Mercado',
        x: 1094, y: 240, w: 26, h: 90, ix: 1080, iy: 285,
        to: 'beco', toDoor: 'beco_praca',
        arrive: { x: 1062, y: 285 }
      }
    ],

    items: [
      { t: 'herb', x: 982, y: 520 },
      { t: 'ammo9', x: 180, y: 546, n: 10 }
    ],

    notes: [
      { id: 'diario1', x: 330, y: 456 }
    ],

    enemies: [
      { t: 'walker', x: 700, y: 220 },
      { t: 'walker', x: 900, y: 520 },
      { t: 'crawler', x: 420, y: 520 },
      { t: 'brute', x: 800, y: 390, mutateChance: 0.4 },
      { t: 'spitter', x: 980, y: 560 }
    ],

    lights: [
      { x: 300, y: 140, r: 110, c: '#ffcf8a' },
      { x: 820, y: 140, r: 110, c: '#ffcf8a' },
      { x: 570, y: 320, r: 130, c: '#9fe2ff' }
    ]
  },

  /* ---------------------------------------------- FARMÁCIA */
  farmacia: {
    name: 'Farmácia São Lucas',
    theme: 'pharmacy',
    w: 800, h: 480,
    dark: 0.5,
    rain: false,

    walls: [
      [0, 0, 800, 18], [0, 462, 360, 18], [440, 462, 360, 18],
      [0, 0, 18, 480], [782, 0, 18, 480]
    ],

    props: [
      { t: 'shelf', x: 100, y: 110, w: 190, h: 40, solid: true },
      { t: 'shelf', x: 100, y: 210, w: 190, h: 40, solid: true },
      { t: 'shelf', x: 500, y: 110, w: 190, h: 40, solid: true },
      { t: 'shelf', x: 500, y: 210, w: 190, h: 40, solid: true },
      { t: 'counter', x: 290, y: 350, w: 210, h: 44, solid: true },
      { t: 'cabinet', x: 700, y: 300, w: 50, h: 60, solid: true },
      { t: 'crate', x: 328, y: 260, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'farmacia_supplies', ammo: 8 },
      { t: 'crate', x: 650, y: 400, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'farmacia_supplies_2', ammo: 16, loot: 'ammo762' },
      { t: 'crate', x: 120, y: 350, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'farmacia_supplies_3', ammo: 1, loot: 'herb' },
      { t: 'body', x: 200, y: 300, w: 20, h: 8 }
    ],

    doors: [
      {
        id: 'farmacia_praca', label: 'Praça Central',
        x: 360, y: 448, w: 80, h: 32, ix: 400, iy: 442,
        to: 'praca', toDoor: 'praca_farmacia',
        arrive: { x: 400, y: 408 }
      }
    ],

    items: [
      { t: 'reagent', x: 360, y: 328, take: true },
      { t: 'ammo9', x: 620, y: 300, n: 8 },
      { t: 'herb', x: 120, y: 390 },
      { t: 'shell', x: 720, y: 262, n: 4 }
    ],

    notes: [
      { id: 'email', x: 648, y: 368 }
    ],

    enemies: [
      { t: 'walker', x: 300, y: 160 },
      { t: 'crawler', x: 600, y: 400 }
    ],

    lights: [
      { x: 200, y: 80, r: 130, c: '#d8f3ff' },
      { x: 600, y: 80, r: 130, c: '#d8f3ff' }
    ]
  },

  /* ------------------------------------------------ ESGOTO */
  esgoto: {
    name: 'Esgoto — Ninho',
    theme: 'sewer',
    w: 1024, h: 576,
    dark: 0.55,
    rain: false,

    walls: [
      [0, 0, 460, 20], [540, 0, 484, 20],
      [0, 556, 1024, 20],
      [0, 0, 20, 576],
      [1004, 0, 20, 250], [1004, 320, 20, 256]
    ],

    props: [
      { t: 'pillar', x: 220, y: 150, w: 46, h: 46, solid: true },
      { t: 'pillar', x: 760, y: 150, w: 46, h: 46, solid: true },
      { t: 'pillar', x: 220, y: 340, w: 46, h: 46, solid: true },
      { t: 'pillar', x: 760, y: 340, w: 46, h: 46, solid: true },
      { t: 'pipe', x: 20, y: 440, w: 170, h: 20, solid: true },
      { t: 'pipe', x: 840, y: 470, w: 164, h: 20, solid: true },
      { t: 'crate', x: 120, y: 100, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'esgoto_supplies_1', ammo: 8 },
      { t: 'crate', x: 840, y: 350, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'esgoto_supplies_2', ammo: 8 },
      { t: 'crate', x: 500, y: 500, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'esgoto_supplies_3', ammo: 22, loot: 'ammo762' },
      { t: 'crate', x: 940, y: 200, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'esgoto_supplies_4', ammo: 4, loot: 'shell' },
      { t: 'barrel', x: 900, y: 100, w: 20, h: 20, solid: true },
      { t: 'body', x: 600, y: 486, w: 20, h: 8 }
    ],

    doors: [
      {
        id: 'esgoto_praca', label: 'Subir para a Praça',
        x: 460, y: 0, w: 80, h: 30, ix: 500, iy: 44,
        to: 'praca', toDoor: 'praca_bueiro',
        arrive: { x: 500, y: 74 }
      },
      {
        id: 'esgoto_estacao', label: 'Estação de Tratamento',
        x: 1002, y: 250, w: 22, h: 70, ix: 984, iy: 285,
        to: 'estacao', toDoor: 'estacao_esgoto',
        arrive: { x: 70, y: 287 }
      }
    ],

    items: [
      { t: 'herb', x: 100, y: 500 },
      { t: 'ammo9', x: 890, y: 520, n: 10 },
      { t: 'ammo9', x: 120, y: 280, n: 18 },
      { t: 'ammo762', x: 560, y: 120, n: 24 },
      { t: 'shell', x: 880, y: 440, n: 6 }
    ],

    notes: [
      { id: 'diario2', x: 104, y: 84 }
    ],

    enemies: [],

    lights: [
      { x: 512, y: 300, r: 140, c: '#ff5a4a' },
      { x: 120, y: 120, r: 90, c: '#7fd8c0' },
      { x: 900, y: 460, r: 90, c: '#7fd8c0' }
    ]
  },

  /* --------------------------------- ESTAÇÃO DE TRATAMENTO */
  estacao: {
    name: 'Estação de Tratamento — Bomba 3',
    theme: 'sewer',
    w: 960, h: 540,
    dark: 0.58,
    rain: false,
    spawn: { x: 70, y: 287 },

    walls: [
      [0, 0, 960, 20], [0, 520, 440, 20], [520, 520, 440, 20],
      [0, 0, 20, 250], [0, 320, 20, 220],
      [940, 0, 20, 250], [940, 336, 20, 204]
    ],

    props: [
      { t: 'pillar', x: 200, y: 140, w: 46, h: 46, solid: true },
      { t: 'pillar', x: 200, y: 340, w: 46, h: 46, solid: true },
      { t: 'pillar', x: 720, y: 140, w: 46, h: 46, solid: true },
      { t: 'pillar', x: 720, y: 340, w: 46, h: 46, solid: true },
      { t: 'pipe', x: 20, y: 440, w: 210, h: 20, solid: true },
      { t: 'pipe', x: 710, y: 460, w: 230, h: 20, solid: true },
      { t: 'console', x: 400, y: 210, w: 160, h: 44, solid: true },
      { t: 'barrel', x: 120, y: 120, w: 22, h: 22, solid: true },
      { t: 'barrel', x: 840, y: 120, w: 22, h: 22, solid: true },
      { t: 'crate', x: 560, y: 360, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'estacao_supplies_1', ammo: 8 },
      { t: 'crate', x: 120, y: 300, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'estacao_supplies_2', ammo: 8, loot: 'shell' },
      { t: 'crate', x: 300, y: 480, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'estacao_supplies_3', ammo: 20, loot: 'ammo762' },
      { t: 'crate', x: 600, y: 440, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'estacao_supplies_4', ammo: 1, loot: 'herb' },
      { t: 'body', x: 480, y: 430, w: 20, h: 8 }
    ],

    doors: [
      {
        id: 'estacao_tunel', label: 'Tunel M-4',
        x: 940, y: 252, w: 20, h: 84, ix: 928, iy: 294,
        to: 'tunel', toDoor: 'tunel_estacao',
        arrive: { x: 852, y: 290 }
      },
      {
        id: 'estacao_esgoto', label: 'Esgoto',
        x: 0, y: 250, w: 28, h: 70, ix: 40, iy: 285,
        to: 'esgoto', toDoor: 'esgoto_estacao',
        arrive: { x: 958, y: 287 }
      },
      {
        id: 'estacao_lab', label: 'Comporta do laboratório',
        x: 440, y: 508, w: 80, h: 32, ix: 480, iy: 500,
        to: 'laboratorio', toDoor: 'lab_estacao',
        lock: 'pump_on', lock2: 'keycard',
        lockMsg: 'Comporta travada. Acione a bomba de purga e use o Cartão R.P.D.',
        arrive: { x: 66, y: 287 }
      }
    ],

    items: [
      { t: 'ammo9', x: 300, y: 440, n: 10 },
      { t: 'herb', x: 820, y: 300 }
    ],

    notes: [
      { id: 'estacao_bomba', x: 120, y: 240 }
    ],

    enemies: [
      { t: 'walker', x: 340, y: 310 },
      { t: 'crawler', x: 640, y: 260 },
      { t: 'crawler', x: 760, y: 420 },
      { t: 'brute', x: 500, y: 160, mutateChance: 0.35 },
      { t: 'spitter', x: 870, y: 250 },
      { t: 'dog', x: 480, y: 400 }
    ],

    interacts: [
      { t: 'pump', x: 480, y: 254, label: 'Bomba de purga' }
    ],

    lights: [
      { x: 480, y: 240, r: 140, c: '#7fd8c0' },
      { x: 160, y: 120, r: 90, c: '#ff6a4a' },
      { x: 820, y: 460, r: 90, c: '#7fd8c0' }
    ]
  },

  /* -------------------------------------------- LABORATÓRIO */
  laboratorio: {
    name: 'Umbrella — Subsolo 3',
    theme: 'lab',
    w: 960, h: 540,
    dark: 0.66,
    rain: false,
    spawn: { x: 894, y: 150 },

    walls: [
      [0, 0, 18, 250], [0, 320, 18, 220],
      [0, 0, 960, 18], [0, 522, 960, 18],
      [942, 0, 18, 540]
    ],

    props: [
      { t: 'console', x: 200, y: 110, w: 220, h: 46, solid: true },
      { t: 'console', x: 600, y: 110, w: 180, h: 46, solid: true },
      { t: 'cold', x: 800, y: 380, w: 100, h: 70, solid: true },
      { t: 'synth', x: 420, y: 300, w: 110, h: 60, solid: true },
      { t: 'fusebox', x: 60, y: 24, w: 34, h: 26 },
      { t: 'tube', x: 104, y: 200, w: 26, h: 120, solid: true },
      { t: 'cabinet', x: 700, y: 400, w: 50, h: 50, solid: true },
      { t: 'crate', x: 548, y: 408, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'lab_supplies', ammo: 8 },
      { t: 'crate', x: 200, y: 440, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'lab_supplies_2', ammo: 24, loot: 'ammo762' },
      { t: 'crate', x: 340, y: 370, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'lab_supplies_3', ammo: 4, loot: 'shell' },
      { t: 'elevator', x: 858, y: 40, w: 72, h: 74, solid: true },
      { t: 'body', x: 300, y: 450, w: 20, h: 8 }
    ],

    doors: [
      {
        id: 'lab_estacao', label: 'Estação de Tratamento',
        x: 0, y: 250, w: 28, h: 70, ix: 40, iy: 285,
        to: 'estacao', toDoor: 'estacao_lab',
        arrive: { x: 70, y: 287 }
      },
      {
        id: 'lab_elevator', label: 'Elevador de serviço',
        x: 858, y: 40, w: 72, h: 74, ix: 894, iy: 128,
        to: 'terraco', toDoor: 'terraco_lab',
        lock: 'power', lock2: 'keycard',
        lockMsg: 'Elevador sem energia ou sem autorização do Cartão R.P.D.',
        arrive: { x: 894, y: 128 }
      }
    ],

    items: [
      { t: 'ammo9', x: 262, y: 220, n: 8 },
      { t: 'herb', x: 120, y: 460 },
      { t: 'shell', x: 620, y: 220, n: 4 },
      { t: 'ammo9', x: 300, y: 200, n: 16 },
      { t: 'ammo762', x: 760, y: 210, n: 24 },
      { t: 'shell', x: 60, y: 420, n: 6 }
    ],

    notes: [
      { id: 'bula', x: 620, y: 92 },
      { id: 'memorando', x: 300, y: 92 }
    ],

    enemies: [
      { t: 'walker', x: 400, y: 430 },
      { t: 'walker', x: 700, y: 270 },
      { t: 'crawler', x: 880, y: 220 },
      { t: 'brute', x: 520, y: 440, mutateChance: 0.35 },
      { t: 'spitter', x: 780, y: 250 }
    ],

    interacts: [
      { t: 'fuse', x: 77, y: 66, label: 'Quadro de fusíveis' },
      { t: 'cold', x: 850, y: 348, label: 'Câmara fria' },
      { t: 'synth', x: 475, y: 274, label: 'Centrífuga de bancada' },
      { t: 'elevator', x: 894, y: 128, label: 'Elevador de serviço' }
    ],

    lights: [
      { x: 340, y: 200, r: 130, c: '#bfe7ff' },
      { x: 780, y: 200, r: 130, c: '#bfe7ff' }
    ]
  },

  /* ------------------------------------------------ TERRAÇO */
  terraco: {
    name: 'Terraço — Umbrella',
    theme: 'roof',
    w: 800, h: 480,
    dark: 0.42,
    rain: true,

    walls: [
      [0, 0, 800, 18], [0, 462, 360, 18], [440, 462, 360, 18],
      [0, 0, 18, 480], [782, 0, 18, 480]
    ],

    props: [
      { t: 'ac', x: 110, y: 80, w: 62, h: 52, solid: true },
      { t: 'ac', x: 620, y: 80, w: 62, h: 52, solid: true },
      { t: 'antenna', x: 396, y: 60, w: 10, h: 44 },
      { t: 'barrel', x: 110, y: 380, w: 22, h: 22, solid: true },
      { t: 'barrel', x: 680, y: 380, w: 22, h: 22, solid: true },
      { t: 'crate', x: 720, y: 250, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'terraco_supplies_1', ammo: 6 },
      { t: 'crate', x: 90, y: 300, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'terraco_supplies_2', ammo: 6 },
      { t: 'crate', x: 300, y: 200, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'terraco_supplies_3', ammo: 28, loot: 'ammo762' },
      { t: 'crate', x: 250, y: 420, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'terraco_supplies_4', ammo: 1, loot: 'herb' },
      { t: 'helipad', x: 400, y: 300, w: 150, h: 150 }
    ],

    doors: [
      {
        id: 'terraco_lab', label: 'Elevador',
        x: 360, y: 446, w: 80, h: 34, ix: 400, iy: 442,
        to: 'laboratorio', toDoor: 'lab_elevator',
        arrive: { x: 400, y: 404 }
      }
    ],

    items: [
      { t: 'shell', x: 62, y: 210, n: 10 },
      { t: 'ammo9', x: 700, y: 200, n: 36 },
      { t: 'herb', x: 400, y: 360 },
      { t: 'bazooka', x: 430, y: 220, n: 1, take: true, uid: 'terraco_bazooka' },
      { t: 'ammo9', x: 270, y: 220, n: 24 },
      { t: 'ammo762', x: 500, y: 210, n: 24 },
      { t: 'shell', x: 370, y: 230, n: 8 }
    ],

    notes: [],

    enemies: [],

    lights: [
      { x: 400, y: 120, r: 150, c: '#ff5a4a' }
    ]
  },

  /* ---------------------------------------- BECO DO MERCADO */
  beco: {
    name: 'Beco do Mercado',
    theme: 'street',
    w: 800, h: 480,
    dark: 0.58,
    rain: true,

    walls: [
      [0, 0, 520, 18], [600, 0, 200, 18], [0, 462, 800, 18],
      [0, 18, 18, 172], [0, 280, 18, 182],
      [782, 18, 18, 172], [782, 280, 18, 182]
    ],

    props: [
      { t: 'dumpster', x: 110, y: 90, w: 54, h: 36, solid: true },
      { t: 'crate', x: 260, y: 326, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'beco_supplies', ammo: 8 },
      { t: 'crate', x: 500, y: 300, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'beco_supplies_2', ammo: 12 },
      { t: 'crate', x: 680, y: 240, w: 34, h: 34, solid: true,
        breakable: true, crateId: 'beco_supplies_3', ammo: 4, loot: 'shell' },
      { t: 'barrel', x: 680, y: 360, w: 22, h: 22, solid: true },
      { t: 'body', x: 432, y: 380, w: 20, h: 8 }
    ],

    doors: [
      {
        id: 'beco_rua', label: 'Rua XV',
        x: 0, y: 190, w: 26, h: 90, ix: 34, iy: 235,
        to: 'rua', toDoor: 'rua_beco',
        arrive: { x: 38, y: 284 }
      },
      {
        id: 'beco_praca', label: 'Praça Central',
        x: 774, y: 190, w: 26, h: 90, ix: 760, iy: 235,
        to: 'praca', toDoor: 'praca_beco',
        arrive: { x: 1062, y: 285 }
      },
      {
        id: 'beco_galpao', label: 'Depósito — pé de cabra',
        x: 520, y: 0, w: 80, h: 28, ix: 560, iy: 42,
        to: 'galpao', toDoor: 'galpao_beco',
        lock: 'crowbar', lockMsg: 'A porta emperrou. Um pé de cabra pode abrir.',
        arrive: { x: 400, y: 418 }
      }
    ],

    items: [
      { t: 'ammo9', x: 190, y: 390, n: 6 },
      { t: 'herb', x: 730, y: 90 }
    ],
    notes: [{ id: 'rota', x: 430, y: 382 }],
    interacts: [
      { t: 'mount', x: 620, y: 405, label: 'Gato mutante' }
    ],
    enemies: [
      { t: 'walker', x: 350, y: 220 },
      { t: 'crawler', x: 620, y: 280 },
      { t: 'dog', x: 390, y: 250 }
    ],
    lights: [
      { x: 130, y: 210, r: 88, c: '#ffcf8a' },
      { x: 650, y: 180, r: 92, c: '#9fe2ff' }
    ]
  },

  /* -------------------------------------------- DEPÓSITO */
  galpao: {
    name: 'Depósito Municipal',
    theme: 'lab',
    w: 800, h: 480,
    dark: 0.62,
    rain: false,

    walls: [
      [0, 0, 800, 18], [0, 0, 18, 480], [782, 0, 18, 480],
      [0, 462, 360, 18], [440, 462, 360, 18]
    ],

    props: [
      { t: 'shelf', x: 74, y: 84, w: 170, h: 42, solid: true },
      { t: 'crate', x: 280, y: 130, w: 38, h: 38, solid: true,
        breakable: true, crateId: 'galpao_supplies_1', ammo: 10 },
      { t: 'crate', x: 554, y: 322, w: 38, h: 38, solid: true,
        breakable: true, crateId: 'galpao_supplies_2', ammo: 8, loot: 'shell' },
      { t: 'crate', x: 134, y: 324, w: 38, h: 38, solid: true,
        breakable: true, crateId: 'galpao_supplies_3', ammo: 8 },
      { t: 'crate', x: 650, y: 400, w: 38, h: 38, solid: true,
        breakable: true, crateId: 'galpao_supplies_4', ammo: 14 },
      { t: 'crate', x: 420, y: 120, w: 38, h: 38, solid: true,
        breakable: true, crateId: 'galpao_supplies_5', ammo: 4, loot: 'shell' },
      { t: 'barrel', x: 700, y: 100, w: 22, h: 22, solid: true },
      { t: 'body', x: 470, y: 238, w: 20, h: 8 }
    ],

    doors: [
      {
        id: 'galpao_beco', label: 'Beco do Mercado',
        x: 360, y: 448, w: 80, h: 32, ix: 400, iy: 442,
        to: 'beco', toDoor: 'beco_galpao',
        arrive: { x: 560, y: 62 }
      }
    ],

    items: [{ t: 'herb', x: 690, y: 400 }],
    notes: [{ id: 'registro_galpao', x: 472, y: 242 }],
    enemies: [
      { t: 'brute', x: 430, y: 260, mutateChance: 0.5 },
      { t: 'walker', x: 650, y: 360 },
      { t: 'spitter', x: 680, y: 220 }
    ],
    lights: [
      { x: 180, y: 180, r: 110, c: '#d8f3ff' },
      { x: 610, y: 250, r: 120, c: '#ff5a4a' }
    ]
  }
};
