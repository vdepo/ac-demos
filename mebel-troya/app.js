(() => {
  const STORAGE_KEY = 'troya_atelier_state_v1';

  const ROOMS = [
    {
      name: 'Кухня',
      code: 'А-01',
      base: 85000,
      defaultShape: 1,
      shapes: [
        { label: 'Прямая до 3 м', mult: 1, dim: '2800 × 2350 мм' },
        { label: 'Угловая', mult: 1.3, dim: '3000 × 1800 мм' },
        { label: 'П-образная или с островом', mult: 1.6, dim: '3400 × 2400 мм' }
      ],
      tip: 'Сверьте габариты техники и расположение розеток.',
      checklist: [
        'Отметьте выводы воды, канализации, газа и вентиляции на стене.',
        'Выпишите точные модели и высоту холодильника, духовки и посудомойки.',
        'Проверьте на плане, хватит ли прохода при открытой дверце духовки.'
      ]
    },
    {
      name: 'Шкаф-купе',
      code: 'Б-02',
      base: 55000,
      defaultShape: 0,
      shapes: [
        { label: 'Компактный до 2 м', mult: 1, dim: '1900 × 2400 мм' },
        { label: 'Средний до 3,2 м', mult: 1.25, dim: '2800 × 2500 мм' },
        { label: 'Встроенный во всю стену', mult: 1.5, dim: '3600 × 2650 мм' }
      ],
      tip: 'Проверьте, не заденет ли ящик сдвижную створку.',
      checklist: [
        'Измерьте ширину и высоту ниши в трёх точках — у пола, по центру и у потолка.',
        'Учтите толщину плинтуса, натяжной потолок и выступы наличников.',
        'Разложите самую длинную вещь на плечиках и запишите высоту штанги.'
      ]
    },
    {
      name: 'Гардеробная',
      code: 'В-03',
      base: 68000,
      defaultShape: 0,
      shapes: [
        { label: 'Линейная', mult: 1, dim: '2400 × 1600 мм' },
        { label: 'Г-образная', mult: 1.3, dim: '2600 × 2000 мм' },
        { label: 'П-образная', mult: 1.6, dim: '2800 × 2400 мм' }
      ],
      tip: 'Замерьте проход с выдвинутыми корзинами.',
      checklist: [
        'Укажите на схеме дверь и направление её открывания внутрь или наружу.',
        'Посчитайте пары обуви, чемоданы и крупную технику для хранения.',
        'Закладывайте свободный проход с учётом глубины полок и выдвижных ящиков.'
      ]
    },
    {
      name: 'Гостиная',
      code: 'Г-04',
      base: 62000,
      defaultShape: 0,
      shapes: [
        { label: 'ТВ-тумба', mult: 1, dim: '2200 × 520 мм' },
        { label: 'Шкафы с витринами', mult: 1.3, dim: '2900 × 2200 мм' },
        { label: 'Во всю стену', mult: 1.55, dim: '3800 × 2450 мм' }
      ],
      tip: 'Предусмотрите вывод кабелей и вентиляцию техники.',
      checklist: [
        'Измерьте ширину и высоту телевизора вместе с подставкой или кронштейном.',
        'Отметьте блок розеток, антенный кабель и место для роутера.',
        'Заранее решите, какая техника останется за глухим фасадом, а какой нужен приток воздуха.'
      ]
    }
  ];

  const MATERIALS = [
    {
      name: 'Эмаль на МДФ',
      short: 'Матовая · ×1,15',
      mult: 1.15,
      fill: '#8C4327',
      stroke: '#4A2416',
      accent: '#DFB67A',
      swatchCss: 'linear-gradient(135deg, #9B4D30 0%, #8C4327 58%, #77361E 100%)',
      note: 'Глубокий цвет без кромок. В студии проверьте оттенок при дневном и тёплом свете.'
    },
    {
      name: 'Пластик HPL',
      short: 'Практичный · ×1,0',
      mult: 1,
      fill: '#465B4C',
      stroke: '#25352A',
      accent: '#D8C7A8',
      swatchCss: 'linear-gradient(135deg, #566B5C 0%, #44584A 60%, #374A3D 100%)',
      note: 'Износостойкая поверхность для активной кухни или прихожей. Посмотрите кромку вживую.'
    },
    {
      name: 'Шпон дерева',
      short: 'Текстура дуба · ×1,3',
      mult: 1.3,
      fill: 'url(#pat-veneer)',
      stroke: '#5C3C22',
      accent: '#2E4234',
      swatchCss: 'repeating-linear-gradient(6deg, #C59668 0px, #C59668 3px, #B48252 4px, #B48252 6px, #CFA276 7px, #CFA276 11px)',
      note: 'Живой рисунок древесины. Уточните направление волокон (вертикаль/горизонталь) на стыках.'
    },
    {
      name: 'Массив дерева',
      short: 'Тёплый орех · ×1,5',
      mult: 1.5,
      fill: 'url(#pat-solid)',
      stroke: '#3B2214',
      accent: '#DFB67A',
      swatchCss: 'repeating-linear-gradient(92deg, #6E452C 0px, #6E452C 5px, #5B3721 6px, #5B3721 9px, #7C4F34 10px, #7C4F34 14px)',
      note: 'Классическая филёнка и благородная фактура. Важно обсудить влажность в помещении.'
    }
  ];

  const EXTRAS = [
    'Замер и 3D-проект',
    'Петли с доводчиками',
    'Доставка и подъём'
  ];

  function clampIndex(val, max, fallback) {
    const n = Number(val);
    return Number.isInteger(n) && n >= 0 && n < max ? n : fallback;
  }

  function calcBudget(roomIdx, shapeIdx, matIdx) {
    const room = ROOMS[roomIdx];
    const shape = room.shapes[shapeIdx];
    const mat = MATERIALS[matIdx];
    const raw = room.base * shape.mult * mat.mult;
    const min = Math.round(raw / 1000) * 1000;
    const max = Math.round((min * 1.25) / 1000) * 1000;
    return {
      min,
      max,
      text: `Пример: ${min.toLocaleString('ru-RU')} – ${max.toLocaleString('ru-RU')} ₽`
    };
  }

  function buildSketchSvg(roomIdx, shapeIdx, matIdx) {
    const room = ROOMS[roomIdx];
    const shape = room.shapes[shapeIdx];
    const mat = MATERIALS[matIdx];

    const defs = `
      <defs>
        <pattern id="pat-veneer" width="32" height="64" patternUnits="userSpaceOnUse">
          <rect width="32" height="64" fill="#C49466"/>
          <path d="M4 0q-3 32 1 64M15 0q4 32-1 64M26 0q-3 32 1 64" fill="none" stroke="#9A683B" stroke-width="1.3" opacity=".45"/>
        </pattern>
        <pattern id="pat-solid" width="36" height="64" patternUnits="userSpaceOnUse">
          <rect width="36" height="64" fill="#6D442B"/>
          <path d="M6 0q2 32-2 64M19 0q-3 32 2 64M30 0q2 32-1 64" fill="none" stroke="#472917" stroke-width="1.5" opacity=".48"/>
        </pattern>
      </defs>
    `;

    let body = '';
    if (roomIdx === 0) {
      // Kitchen elevation
      body = `
        <rect x="44" y="42" width="94" height="236" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <rect x="138" y="42" width="164" height="78" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <rect x="302" y="42" width="144" height="78" fill="#E9DEC9" stroke="${mat.stroke}" stroke-width="2"/>
        <line x1="302" y1="81" x2="446" y2="81" stroke="#6E4B32" stroke-width="4"/>
        <rect x="446" y="42" width="110" height="78" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <!-- Backsplash & countertop -->
        <rect x="138" y="120" width="418" height="64" fill="#FAF5EE" stroke="${mat.stroke}" stroke-width="1.2"/>
        <rect x="138" y="184" width="418" height="9" fill="#261A13"/>
        <!-- Lower modules -->
        <rect x="138" y="193" width="84" height="85" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <rect x="222" y="193" width="84" height="85" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <rect x="306" y="193" width="84" height="85" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <rect x="390" y="193" width="82" height="85" fill="#232B26" stroke="${mat.stroke}" stroke-width="2"/>
        <rect x="472" y="193" width="84" height="85" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <!-- Oven detail & faucet -->
        <rect x="400" y="214" width="62" height="44" rx="2" fill="#353F38"/>
        <line x1="404" y1="205" x2="458" y2="205" stroke="${mat.accent}" stroke-width="3" stroke-linecap="round"/>
        <path d="M254 184v-24a10 10 0 0 1 20 0v6" fill="none" stroke="#261A13" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Drawers -->
        <line x1="472" y1="221" x2="556" y2="221" stroke="${mat.stroke}" stroke-width="1.6"/>
        <line x1="472" y1="249" x2="556" y2="249" stroke="${mat.stroke}" stroke-width="1.6"/>
        <g stroke="${mat.accent}" stroke-width="2.6" stroke-linecap="round">
          <line x1="498" y1="206" x2="530" y2="206"/>
          <line x1="498" y1="234" x2="530" y2="234"/>
          <line x1="498" y1="262" x2="530" y2="262"/>
          <line x1="126" y1="138" x2="126" y2="176"/>
        </g>
        <!-- Plinth -->
        <rect x="44" y="278" width="512" height="8" fill="#261A13"/>
      `;
    } else if (roomIdx === 1) {
      // Sliding wardrobe elevation
      body = `
        <rect x="74" y="34" width="452" height="252" fill="#F3EAD9" stroke="${mat.stroke}" stroke-width="2"/>
        <!-- Top & bottom tracks -->
        <rect x="74" y="34" width="452" height="10" fill="#2E4234"/>
        <rect x="74" y="276" width="452" height="10" fill="#2E4234"/>
        <!-- Three sliding doors -->
        <rect x="82" y="46" width="144" height="228" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <rect x="228" y="46" width="144" height="228" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <rect x="374" y="46" width="144" height="228" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <!-- Architectural horizontal divider & mirror inlay on center door -->
        <rect x="242" y="60" width="116" height="200" fill="#E8E4DC" stroke="${mat.stroke}" stroke-width="1.4" opacity=".9"/>
        <path d="M258 92l44-22M262 126l78-40" stroke="#FAF5EE" stroke-width="2.5" opacity=".75"/>
        <!-- Side profiles / handles -->
        <line x1="90" y1="54" x2="90" y2="266" stroke="${mat.accent}" stroke-width="3"/>
        <line x1="218" y1="54" x2="218" y2="266" stroke="${mat.accent}" stroke-width="3"/>
        <line x1="382" y1="54" x2="382" y2="266" stroke="${mat.accent}" stroke-width="3"/>
        <line x1="510" y1="54" x2="510" y2="266" stroke="${mat.accent}" stroke-width="3"/>
        <!-- Sliding arrows -->
        <path d="M132 160h38m-8-6l8 6-8 6M468 160h-38m8-6l-8 6 8 6" fill="none" stroke="#FAF5EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>
      `;
    } else if (roomIdx === 2) {
      // Walk-in wardrobe
      body = `
        <rect x="64" y="38" width="472" height="248" fill="#EFE6D6" stroke="${mat.stroke}" stroke-width="2"/>
        <!-- Left shelves -->
        <rect x="64" y="38" width="132" height="248" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <g stroke="${mat.stroke}" stroke-width="1.8">
          <line x1="64" y1="90" x2="196" y2="90"/>
          <line x1="64" y1="142" x2="196" y2="142"/>
          <line x1="64" y1="194" x2="196" y2="194"/>
          <line x1="64" y1="240" x2="196" y2="240"/>
        </g>
        <!-- Right drawers & shelves -->
        <rect x="404" y="38" width="132" height="248" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <g stroke="${mat.stroke}" stroke-width="1.8">
          <line x1="404" y1="90" x2="536" y2="90"/>
          <line x1="404" y1="142" x2="536" y2="142"/>
          <line x1="404" y1="194" x2="536" y2="194"/>
          <line x1="404" y1="240" x2="536" y2="240"/>
        </g>
        <!-- Center hanging rail -->
        <line x1="196" y1="78" x2="404" y2="78" stroke="#261A13" stroke-width="4"/>
        <line x1="196" y1="230" x2="404" y2="230" stroke="${mat.stroke}" stroke-width="3"/>
        <!-- Hangers -->
        <g fill="none" stroke="#2E4234" stroke-width="2.2">
          <path d="M250 78v10l-24 16h48l-24-16"/>
          <path d="M300 78v10l-24 16h48l-24-16"/>
          <path d="M350 78v10l-24 16h48l-24-16"/>
        </g>
        <!-- Drawer handles -->
        <g stroke="${mat.accent}" stroke-width="2.6" stroke-linecap="round">
          <line x1="452" y1="216" x2="488" y2="216"/>
          <line x1="452" y1="262" x2="488" y2="262"/>
        </g>
      `;
    } else {
      // Living room wall unit
      body = `
        <!-- Left tall bookcase -->
        <rect x="52" y="46" width="112" height="232" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <line x1="52" y1="106" x2="164" y2="106" stroke="${mat.stroke}" stroke-width="1.8"/>
        <line x1="52" y1="166" x2="164" y2="166" stroke="${mat.stroke}" stroke-width="1.8"/>
        <line x1="52" y1="222" x2="164" y2="222" stroke="${mat.stroke}" stroke-width="1.8"/>
        <!-- Low TV console -->
        <rect x="164" y="218" width="272" height="60" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <line x1="254" y1="218" x2="254" y2="278" stroke="${mat.stroke}" stroke-width="1.8"/>
        <line x1="346" y1="218" x2="346" y2="278" stroke="${mat.stroke}" stroke-width="1.8"/>
        <!-- TV screen -->
        <rect x="200" y="92" width="200" height="106" rx="4" fill="#232B26" stroke="#161C18" stroke-width="2"/>
        <rect x="290" y="198" width="20" height="20" fill="#261A13"/>
        <rect x="268" y="214" width="64" height="4" fill="#261A13"/>
        <!-- Right vitrine / wall cabinet -->
        <rect x="436" y="46" width="112" height="232" fill="${mat.fill}" stroke="${mat.stroke}" stroke-width="2"/>
        <rect x="448" y="58" width="88" height="148" fill="#EFE6D6" stroke="${mat.stroke}" stroke-width="1.4" opacity=".88"/>
        <line x1="448" y1="108" x2="536" y2="108" stroke="${mat.stroke}" stroke-width="1.4"/>
        <line x1="448" y1="158" x2="536" y2="158" stroke="${mat.stroke}" stroke-width="1.4"/>
        <!-- Handles -->
        <g stroke="${mat.accent}" stroke-width="2.6" stroke-linecap="round">
          <line x1="194" y1="234" x2="224" y2="234"/>
          <line x1="286" y1="234" x2="316" y2="234"/>
          <line x1="376" y1="234" x2="406" y2="234"/>
        </g>
        <rect x="52" y="278" width="496" height="8" fill="#261A13"/>
      `;
    }

    return `
      <svg viewBox="0 0 600 320" role="img" aria-label="Эскиз: ${room.name}, ${shape.label}, фасад — ${mat.name}">
        ${defs}
        <!-- Dimension line top -->
        <g stroke="#2E4234" stroke-width="1.1" opacity=".75">
          <line x1="48" y1="18" x2="552" y2="18"/>
          <line x1="48" y1="12" x2="48" y2="24"/>
          <line x1="552" y1="12" x2="552" y2="24"/>
        </g>
        <text x="300" y="14" text-anchor="middle" fill="#2E4234" font-family="Manrope, system-ui, sans-serif" font-size="11" font-weight="600">${shape.dim} · ${room.code}</text>
        ${body}
        <!-- Floor baseline -->
        <line x1="20" y1="286" x2="580" y2="286" stroke="#614E40" stroke-width="1.4"/>
        <text x="300" y="308" text-anchor="middle" fill="#614E40" font-family="Manrope, system-ui, sans-serif" font-size="11">${room.name} · ${shape.label} · ${mat.name}</text>
      </svg>
    `;
  }

  function loadInitialState() {
    const params = new URLSearchParams(window.location.search);
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
    } catch (_) {
      saved = {};
    }

    let room = saved.room ?? 0;
    if (/^#room[0-3]$/.test(window.location.hash)) {
      room = Number(window.location.hash.slice(-1));
    }
    if (params.has('room')) {
      room = clampIndex(params.get('room'), ROOMS.length, room);
    } else {
      room = clampIndex(room, ROOMS.length, 0);
    }

    const defaultShape = ROOMS[room].defaultShape;
    let shape = saved.shape ?? defaultShape;
    if (params.has('shape')) {
      shape = clampIndex(params.get('shape'), ROOMS[room].shapes.length, defaultShape);
    } else if (/^#room[0-3]$/.test(window.location.hash) || params.has('room')) {
      shape = defaultShape;
    } else {
      shape = clampIndex(shape, ROOMS[room].shapes.length, defaultShape);
    }

    const mat = clampIndex(params.has('mat') ? params.get('mat') : saved.mat, MATERIALS.length, 0);
    const extra = clampIndex(params.has('extra') ? params.get('extra') : saved.extra, EXTRAS.length, 0);

    return { room, shape, mat, extra };
  }

  function saveState(state, syncUrl) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // ignore storage errors
    }
    if (syncUrl && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set('room', String(state.room));
      url.searchParams.set('shape', String(state.shape));
      url.searchParams.set('mat', String(state.mat));
      url.searchParams.set('extra', String(state.extra));
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
  }

  /* 1. INDEX.HTML — Interactive Atelier Sketch Board */
  function initHomeBoard() {
    const board = document.getElementById('atelier-board');
    if (!board) return;

    const state = loadInitialState();
    const roomBtns = Array.from(board.querySelectorAll('[data-home-room]'));
    const matBtns = Array.from(board.querySelectorAll('[data-home-mat]'));
    const sketchBox = document.getElementById('home-sketch');
    const titleEl = document.getElementById('home-title');
    const subtitleEl = document.getElementById('home-subtitle');
    const swatchEl = document.getElementById('home-swatch');
    const matTitleEl = document.getElementById('home-mat-title');
    const matNoteEl = document.getElementById('home-mat-note');
    const tipEl = document.getElementById('home-tip');
    const listEl = document.getElementById('home-checklist');
    const budgetEl = document.getElementById('home-budget');
    const toolLink = document.getElementById('home-to-tool');
    const codeEl = document.getElementById('home-sheet-code');

    function renderHome() {
      const room = ROOMS[state.room];
      const shapeIdx = room.defaultShape;
      const shape = room.shapes[shapeIdx];
      const mat = MATERIALS[state.mat];
      const budget = calcBudget(state.room, shapeIdx, state.mat);

      roomBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(Number(btn.dataset.homeRoom) === state.room));
      });
      matBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(Number(btn.dataset.homeMat) === state.mat));
      });

      if (sketchBox) sketchBox.innerHTML = buildSketchSvg(state.room, shapeIdx, state.mat);
      if (codeEl) codeEl.textContent = `Лист ${room.code} · ${shape.dim}`;
      if (titleEl) titleEl.textContent = `${room.name} · ${shape.label}`;
      if (subtitleEl) subtitleEl.textContent = `Эскиз для предварительной оценки. Фасад: ${mat.name.toLowerCase()}.`;
      if (swatchEl) swatchEl.style.background = mat.swatchCss;
      if (matTitleEl) matTitleEl.textContent = mat.name;
      if (matNoteEl) matNoteEl.textContent = mat.note;
      if (tipEl) tipEl.textContent = room.tip;
      if (listEl) {
        listEl.innerHTML = room.checklist.map((item) => `<li>${item}</li>`).join('');
      }
      if (budgetEl) budgetEl.textContent = budget.text;
      if (toolLink) {
        toolLink.href = `tool.html?room=${state.room}&shape=${shapeIdx}&mat=${state.mat}#room${state.room}`;
      }
      saveState({ ...state, shape: shapeIdx }, false);
    }

    roomBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.room = Number(btn.dataset.homeRoom);
        state.shape = ROOMS[state.room].defaultShape;
        renderHome();
      });
    });

    matBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mat = Number(btn.dataset.homeMat);
        renderHome();
      });
    });

    renderHome();
  }

  /* 2. TOOL.HTML — Full Project Configurator */
  function initToolPage() {
    const category = document.getElementById('category');
    const shape = document.getElementById('shape');
    const material = document.getElementById('material');
    const extra = document.getElementById('extra');
    if (!category || !shape || !material || !extra) return;

    const state = loadInitialState();
    const remembered = new Map();
    remembered.set(state.room, state.shape);

    const roomPills = Array.from(document.querySelectorAll('[data-tool-room]'));
    const matSwatches = Array.from(document.querySelectorAll('[data-tool-mat]'));
    const sketchBox = document.getElementById('tool-sketch');
    const sampleEl = document.querySelector('.result .sample');
    const lineEl = document.getElementById('line');
    const facadeEl = document.getElementById('facade');
    const memoEl = document.getElementById('memo');
    const memoListEl = document.getElementById('memo-list');
    const budgetEl = document.getElementById('budget');
    const backLink = document.querySelector('.back');
    const copyBtn = document.getElementById('copy-memo');
    const resetBtn = document.getElementById('reset-config');
    const copyStatus = document.getElementById('copy-status');

    function populateShapes(roomIdx, desiredShapeIdx) {
      const shapes = ROOMS[roomIdx].shapes;
      shape.replaceChildren(...shapes.map((s) => new Option(s.label, s.label)));
      shape.selectedIndex = clampIndex(desiredShapeIdx, shapes.length, ROOMS[roomIdx].defaultShape);
    }

    function renderTool(syncUrl = true) {
      const i = category.selectedIndex;
      const s = shape.selectedIndex;
      const k = material.selectedIndex;
      const e = extra.selectedIndex;

      const room = ROOMS[i];
      const shapeObj = room.shapes[s];
      const mat = MATERIALS[k];
      const budget = calcBudget(i, s, k);

      roomPills.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(Number(btn.dataset.toolRoom) === i));
      });
      matSwatches.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(Number(btn.dataset.toolMat) === k));
      });

      if (sketchBox) sketchBox.innerHTML = buildSketchSvg(i, s, k);
      if (sampleEl) sampleEl.style.background = mat.swatchCss;
      if (lineEl) lineEl.textContent = `${room.name} · ${shapeObj.label.toLowerCase()}`;
      if (facadeEl) {
        facadeEl.textContent = `${mat.name}. Обсудить: ${extra.value.toLowerCase().replace('3d', '3D')}.`;
      }
      if (memoEl) memoEl.textContent = `${room.tip} ${mat.note}`;
      if (memoListEl) {
        memoListEl.innerHTML = room.checklist.map((item) => `<li>${item}</li>`).join('');
      }
      if (budgetEl) budgetEl.textContent = budget.text;
      if (backLink) backLink.href = `catalog.html#room${i}`;

      saveState({ room: i, shape: s, mat: k, extra: e }, syncUrl);
    }

    // Initialize controls from state
    category.selectedIndex = state.room;
    populateShapes(state.room, state.shape);
    material.selectedIndex = state.mat;
    extra.selectedIndex = state.extra;

    function switchRoom(newRoomIdx) {
      category.selectedIndex = newRoomIdx;
      const nextShape = remembered.has(newRoomIdx)
        ? remembered.get(newRoomIdx)
        : ROOMS[newRoomIdx].defaultShape;
      populateShapes(newRoomIdx, nextShape);
      renderTool(true);
    }

    category.addEventListener('change', () => switchRoom(category.selectedIndex));
    shape.addEventListener('change', () => {
      remembered.set(category.selectedIndex, shape.selectedIndex);
      renderTool(true);
    });
    material.addEventListener('change', () => renderTool(true));
    extra.addEventListener('change', () => renderTool(true));

    roomPills.forEach((btn) => {
      btn.addEventListener('click', () => switchRoom(Number(btn.dataset.toolRoom)));
    });
    matSwatches.forEach((btn) => {
      btn.addEventListener('click', () => {
        material.selectedIndex = Number(btn.dataset.toolMat);
        renderTool(true);
      });
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const i = category.selectedIndex;
        const s = shape.selectedIndex;
        const k = material.selectedIndex;
        const room = ROOMS[i];
        const shapeObj = room.shapes[s];
        const mat = MATERIALS[k];
        const budget = calcBudget(i, s, k);
        const text = [
          'Памятка для дизайнера — студия «Троя» (демо)',
          `Проект: ${room.name} · ${shapeObj.label} (${shapeObj.dim})`,
          `Фасад: ${mat.name}`,
          `Обсудить: ${extra.value}`,
          `Ориентир бюджета: ${budget.text} (условно, не прайс студии)`,
          `Главное проверить: ${room.tip}`
        ].join('\n');

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            if (copyStatus) copyStatus.textContent = 'Памятка скопирована в буфер. Ничего не отправлено.';
          } else {
            if (copyStatus) copyStatus.textContent = 'Скопируйте параметры вручную. Ничего не отправлено.';
          }
        } catch (_) {
          if (copyStatus) copyStatus.textContent = 'Буфер недоступен — запишите параметры вручную. Ничего не отправлено.';
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        remembered.clear();
        category.selectedIndex = 0;
        populateShapes(0, ROOMS[0].defaultShape);
        material.selectedIndex = 0;
        extra.selectedIndex = 0;
        if (copyStatus) copyStatus.textContent = 'Параметры сброшены к кухне. Ничего не отправлено.';
        renderTool(true);
      });
    }

    const controlsWrap = document.querySelector('.controls');
    if (controlsWrap) controlsWrap.hidden = false;
    renderTool(false);
  }

  initHomeBoard();
  initToolPage();
})();
