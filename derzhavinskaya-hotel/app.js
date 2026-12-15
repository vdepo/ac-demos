(() => {
  'use strict';

  const ROOMS = {
    single: {
      key: 'single',
      plate: 'Лист I / IV',
      shortLabel: 'Один гость',
      title: 'Одноместный стандарт',
      area: '12 м²',
      dims: '3,0 × 4,0 м',
      beds: 'Одна кровать 90 × 200 см',
      bedsCount: '1 спальное место',
      aisle: 'Проход к столу 110 см',
      tag: 'Командировка',
      note: 'Если в поездке нужен только рабочий стол и место для сна.'
    },
    dbl: {
      key: 'dbl',
      plate: 'Лист II / IV',
      shortLabel: 'Двое вместе',
      title: 'Двухместный DBL',
      area: '21 м²',
      dims: '4,2 × 5,0 м',
      beds: 'Одна кровать 160 × 200 см',
      bedsCount: '1 двуспальная кровать',
      aisle: 'Подходы по 90 см с двух сторон',
      tag: 'Для пары',
      note: 'Двуспальная кровать и рабочая зона в одной комнате.'
    },
    twin: {
      key: 'twin',
      plate: 'Лист III / IV',
      shortLabel: 'Двое отдельно',
      title: 'Двухместный TWIN',
      area: '20 м²',
      dims: '4,0 × 5,0 м',
      beds: 'Две кровати 90 × 200 см',
      bedsCount: '2 раздельные кровати',
      aisle: 'Проход между кроватями 75 см',
      tag: 'С коллегой или другом',
      note: 'Для поездки с коллегой или другом. У каждого своя кровать.'
    },
    triple: {
      key: 'triple',
      plate: 'Лист IV / IV',
      shortLabel: 'Трое гостей',
      title: 'Трёхместный стандарт',
      area: '21 м²',
      dims: '4,2 × 5,0 м',
      beds: 'Три кровати 90 × 200 см',
      bedsCount: '3 раздельные кровати',
      aisle: 'Проходы между кроватями по 55 см',
      tag: 'Для троих',
      note: 'Трое гостей в одном номере, каждому отдельная кровать.'
    }
  };

  function dimLineH(x1, x2, y, label, textYOffset = -6) {
    const mid = (x1 + x2) / 2;
    return `
      <g class="bp-dim">
        <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#A67C46" stroke-width="1"/>
        <line x1="${x1}" y1="${y - 4}" x2="${x1}" y2="${y + 4}" stroke="#A67C46" stroke-width="1"/>
        <line x1="${x2}" y1="${y - 4}" x2="${x2}" y2="${y + 4}" stroke="#A67C46" stroke-width="1"/>
        <text x="${mid}" y="${y + textYOffset}" text-anchor="middle" font-size="11" fill="#5E1D28">${label}</text>
      </g>`;
  }

  function dimLineV(x, y1, y2, label, side = 'left') {
    const mid = (y1 + y2) / 2;
    const tx = side === 'left' ? x - 8 : x + 8;
    const rot = side === 'left' ? `rotate(-90 ${tx} ${mid})` : `rotate(90 ${tx} ${mid})`;
    return `
      <g class="bp-dim">
        <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#A67C46" stroke-width="1"/>
        <line x1="${x - 4}" y1="${y1}" x2="${x + 4}" y2="${y1}" stroke="#A67C46" stroke-width="1"/>
        <line x1="${x - 4}" y1="${y2}" x2="${x + 4}" y2="${y2}" stroke="#A67C46" stroke-width="1"/>
        <text x="${tx}" y="${mid}" text-anchor="middle" font-size="11" fill="#5E1D28" transform="${rot}">${label}</text>
      </g>`;
  }

  function bedTop(x, y, w, h, pillows = 1, label = '90 × 200') {
    const pillowMarkup = pillows === 2
      ? `<rect x="${x + 7}" y="${y + 8}" width="${w / 2 - 11}" height="22" rx="4" fill="#FFFFFF" stroke="#A67C46" stroke-width="1"/>
         <rect x="${x + w / 2 + 4}" y="${y + 8}" width="${w / 2 - 11}" height="22" rx="4" fill="#FFFFFF" stroke="#A67C46" stroke-width="1"/>`
      : `<rect x="${x + 8}" y="${y + 8}" width="${w - 16}" height="22" rx="4" fill="#FFFFFF" stroke="#A67C46" stroke-width="1"/>`;

    return `
      <g class="bp-bed">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#FFFFFF" stroke="#5E1D28" stroke-width="1.6"/>
        <rect x="${x}" y="${y}" width="${w}" height="6" rx="2" fill="#A67C46"/>
        ${pillowMarkup}
        <line x1="${x + 2}" y1="${y + 38}" x2="${x + w - 2}" y2="${y + 38}" stroke="#A67C46" stroke-opacity="0.5" stroke-width="1"/>
        <rect x="${x + 2}" y="${y + h - 30}" width="${w - 4}" height="18" fill="#5E1D28" fill-opacity="0.14"/>
        <line x1="${x + 2}" y1="${y + h - 30}" x2="${x + w - 2}" y2="${y + h - 30}" stroke="#5E1D28" stroke-opacity="0.55" stroke-width="1"/>
        <line x1="${x + 2}" y1="${y + h - 12}" x2="${x + w - 2}" y2="${y + h - 12}" stroke="#5E1D28" stroke-opacity="0.55" stroke-width="1"/>
        <text x="${x + w / 2}" y="${y + h / 2 + 6}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#5E1D28">${label}</text>
      </g>`;
  }

  function renderBlueprint(key) {
    const room = ROOMS[key] || ROOMS.dbl;

    // Blueprint canvas: 560 x 370
    // Room coordinates vary proportionally by room width/length
    let rx = 74;
    let ry = 54;
    let rw = 412;
    let rh = 248;
    let wLabel = '4,2 м (420 см)';
    let hLabel = '5,0 м (500 см)';
    let interior = '';

    if (key === 'single') {
      rx = 128;
      ry = 62;
      rw = 304;
      rh = 232;
      wLabel = '3,0 м (300 см)';
      hLabel = '4,0 м (400 см)';
      interior = `
        <!-- Window (top wall) -->
        <rect x="${rx + 84}" y="${ry - 4}" width="136" height="8" fill="#FBF8F3" stroke="#5E1D28" stroke-width="1.3"/>
        <line x1="${rx + 84}" y1="${ry}" x2="${rx + 220}" y2="${ry}" stroke="#A67C46" stroke-width="1.2"/>
        <text x="${rx + 152}" y="${ry + 16}" text-anchor="middle" font-size="9.5" fill="#6B585B">окно</text>

        <!-- Door (bottom-right) -->
        <line x1="${rx + rw - 66}" y1="${ry + rh}" x2="${rx + rw - 16}" y2="${ry + rh}" stroke="#FBF8F3" stroke-width="6"/>
        <path d="M ${rx + rw - 66} ${ry + rh} A 50 50 0 0 1 ${rx + rw - 16} ${ry + rh - 50}" fill="none" stroke="#A67C46" stroke-dasharray="3 3" stroke-width="1"/>
        <line x1="${rx + rw - 16}" y1="${ry + rh}" x2="${rx + rw - 16}" y2="${ry + rh - 50}" stroke="#5E1D28" stroke-width="1.5"/>

        <!-- Wardrobe (bottom-left) -->
        <rect x="${rx + 14}" y="${ry + rh - 36}" width="76" height="28" fill="#F3ECE0" stroke="#5E1D28" stroke-width="1.1"/>
        <line x1="${rx + 14}" y1="${ry + rh - 22}" x2="${rx + 90}" y2="${ry + rh - 22}" stroke="#A67C46" stroke-dasharray="3 2" stroke-width="0.9"/>
        <text x="${rx + 52}" y="${ry + rh - 18}" text-anchor="middle" font-size="9" fill="#6B585B">шкаф</text>

        <!-- Single bed (left wall) -->
        ${bedTop(rx + 18, ry + 30, 82, 134, 1, '90 × 200')}

        <!-- Nightstand -->
        <rect x="${rx + 106}" y="${ry + 32}" width="26" height="26" rx="2" fill="#F3ECE0" stroke="#A67C46" stroke-width="1"/>
        <circle cx="${rx + 119}" cy="${ry + 45}" r="3" fill="#5E1D28" fill-opacity="0.35"/>

        <!-- Desk & chair (right wall) -->
        <rect x="${rx + rw - 60}" y="${ry + 36}" width="46" height="106" rx="2" fill="#F3ECE0" stroke="#5E1D28" stroke-width="1.1"/>
        <text x="${rx + rw - 37}" y="${ry + 92}" text-anchor="middle" font-size="9" fill="#6B585B" transform="rotate(-90 ${rx + rw - 37} ${ry + 92})">рабочий стол</text>
        <rect x="${rx + rw - 82}" y="${ry + 74}" width="18" height="30" rx="5" fill="#FFFFFF" stroke="#A67C46" stroke-width="1"/>

        <!-- Aisle measurement -->
        ${dimLineH(rx + 104, rx + rw - 84, ry + 132, 'проход 110 см', -6)}
      `;
    } else if (key === 'dbl') {
      rx = 74;
      ry = 54;
      rw = 412;
      rh = 248;
      wLabel = '4,2 м (420 см)';
      hLabel = '5,0 м (500 см)';
      interior = `
        <!-- Window (top wall) -->
        <rect x="${rx + 116}" y="${ry - 4}" width="180" height="8" fill="#FBF8F3" stroke="#5E1D28" stroke-width="1.3"/>
        <line x1="${rx + 116}" y1="${ry}" x2="${rx + 296}" y2="${ry}" stroke="#A67C46" stroke-width="1.2"/>
        <text x="${rx + 206}" y="${ry + 16}" text-anchor="middle" font-size="9.5" fill="#6B585B">окно</text>

        <!-- Door (bottom-right) -->
        <line x1="${rx + rw - 72}" y1="${ry + rh}" x2="${rx + rw - 18}" y2="${ry + rh}" stroke="#FBF8F3" stroke-width="6"/>
        <path d="M ${rx + rw - 72} ${ry + rh} A 54 54 0 0 1 ${rx + rw - 18} ${ry + rh - 54}" fill="none" stroke="#A67C46" stroke-dasharray="3 3" stroke-width="1"/>
        <line x1="${rx + rw - 18}" y1="${ry + rh}" x2="${rx + rw - 18}" y2="${ry + rh - 54}" stroke="#5E1D28" stroke-width="1.5"/>

        <!-- Wardrobe -->
        <rect x="${rx + 14}" y="${ry + rh - 36}" width="92" height="28" fill="#F3ECE0" stroke="#5E1D28" stroke-width="1.1"/>
        <text x="${rx + 60}" y="${ry + rh - 18}" text-anchor="middle" font-size="9" fill="#6B585B">шкаф</text>

        <!-- Nightstands -->
        <rect x="${rx + 96}" y="${ry + 36}" width="26" height="26" rx="2" fill="#F3ECE0" stroke="#A67C46" stroke-width="1"/>
        <rect x="${rx + 290}" y="${ry + 36}" width="26" height="26" rx="2" fill="#F3ECE0" stroke="#A67C46" stroke-width="1"/>

        <!-- Double bed centered -->
        ${bedTop(rx + 130, ry + 32, 152, 140, 2, '160 × 200 см')}

        <!-- Desk & chair (right wall) -->
        <rect x="${rx + rw - 54}" y="${ry + 44}" width="42" height="106" rx="2" fill="#F3ECE0" stroke="#5E1D28" stroke-width="1.1"/>
        <text x="${rx + rw - 33}" y="${ry + 100}" text-anchor="middle" font-size="9" fill="#6B585B" transform="rotate(-90 ${rx + rw - 33} ${ry + 100})">стол</text>
        <rect x="${rx + rw - 76}" y="${ry + 82}" width="18" height="30" rx="5" fill="#FFFFFF" stroke="#A67C46" stroke-width="1"/>

        <!-- Side approaches -->
        ${dimLineH(rx + 12, rx + 128, ry + 114, '90 см', -6)}
        ${dimLineH(rx + 284, rx + rw - 78, ry + 114, '90 см', -6)}
        ${dimLineH(rx + 130, rx + 282, ry + 194, 'свободная зона 105 см', 14)}
      `;
    } else if (key === 'twin') {
      rx = 82;
      ry = 54;
      rw = 396;
      rh = 248;
      wLabel = '4,0 м (400 см)';
      hLabel = '5,0 м (500 см)';
      interior = `
        <!-- Window (top wall) -->
        <rect x="${rx + 108}" y="${ry - 4}" width="180" height="8" fill="#FBF8F3" stroke="#5E1D28" stroke-width="1.3"/>
        <line x1="${rx + 108}" y1="${ry}" x2="${rx + 288}" y2="${ry}" stroke="#A67C46" stroke-width="1.2"/>
        <text x="${rx + 198}" y="${ry + 16}" text-anchor="middle" font-size="9.5" fill="#6B585B">окно</text>

        <!-- Door (bottom-right) -->
        <line x1="${rx + rw - 70}" y1="${ry + rh}" x2="${rx + rw - 16}" y2="${ry + rh}" stroke="#FBF8F3" stroke-width="6"/>
        <path d="M ${rx + rw - 70} ${ry + rh} A 54 54 0 0 1 ${rx + rw - 16} ${ry + rh - 54}" fill="none" stroke="#A67C46" stroke-dasharray="3 3" stroke-width="1"/>
        <line x1="${rx + rw - 16}" y1="${ry + rh}" x2="${rx + rw - 16}" y2="${ry + rh - 54}" stroke="#5E1D28" stroke-width="1.5"/>

        <!-- Wardrobe -->
        <rect x="${rx + 14}" y="${ry + rh - 36}" width="88" height="28" fill="#F3ECE0" stroke="#5E1D28" stroke-width="1.1"/>
        <text x="${rx + 58}" y="${ry + rh - 18}" text-anchor="middle" font-size="9" fill="#6B585B">шкаф</text>

        <!-- Two twin beds -->
        ${bedTop(rx + 28, ry + 32, 86, 138, 1, '90 × 200')}
        ${bedTop(rx + 186, ry + 32, 86, 138, 1, '90 × 200')}

        <!-- Shared nightstand between beds -->
        <rect x="${rx + 136}" y="${ry + 36}" width="28" height="28" rx="2" fill="#F3ECE0" stroke="#A67C46" stroke-width="1"/>
        <circle cx="${rx + 150}" cy="${ry + 50}" r="3" fill="#5E1D28" fill-opacity="0.35"/>

        <!-- Desk & chair (right wall) -->
        <rect x="${rx + rw - 54}" y="${ry + 44}" width="42" height="106" rx="2" fill="#F3ECE0" stroke="#5E1D28" stroke-width="1.1"/>
        <text x="${rx + rw - 33}" y="${ry + 100}" text-anchor="middle" font-size="9" fill="#6B585B" transform="rotate(-90 ${rx + rw - 33} ${ry + 100})">стол</text>
        <rect x="${rx + rw - 76}" y="${ry + 82}" width="18" height="30" rx="5" fill="#FFFFFF" stroke="#A67C46" stroke-width="1"/>

        <!-- Center aisle between twin beds -->
        ${dimLineH(rx + 116, rx + 184, ry + 114, '75 см', -6)}
        <!-- Passage at foot of beds -->
        ${dimLineH(rx + 114, rx + 272, ry + 196, 'проход в ногах 95 см', 14)}
      `;
    } else {
      // triple
      rx = 74;
      ry = 54;
      rw = 412;
      rh = 248;
      wLabel = '4,2 м (420 см)';
      hLabel = '5,0 м (500 см)';
      interior = `
        <!-- Window (top wall) -->
        <rect x="${rx + 116}" y="${ry - 4}" width="180" height="8" fill="#FBF8F3" stroke="#5E1D28" stroke-width="1.3"/>
        <line x1="${rx + 116}" y1="${ry}" x2="${rx + 296}" y2="${ry}" stroke="#A67C46" stroke-width="1.2"/>
        <text x="${rx + 206}" y="${ry + 16}" text-anchor="middle" font-size="9.5" fill="#6B585B">окно</text>

        <!-- Door (bottom-right) -->
        <line x1="${rx + rw - 70}" y1="${ry + rh}" x2="${rx + rw - 16}" y2="${ry + rh}" stroke="#FBF8F3" stroke-width="6"/>
        <path d="M ${rx + rw - 70} ${ry + rh} A 54 54 0 0 1 ${rx + rw - 16} ${ry + rh - 54}" fill="none" stroke="#A67C46" stroke-dasharray="3 3" stroke-width="1"/>
        <line x1="${rx + rw - 16}" y1="${ry + rh}" x2="${rx + rw - 16}" y2="${ry + rh - 54}" stroke="#5E1D28" stroke-width="1.5"/>

        <!-- Wardrobe -->
        <rect x="${rx + 14}" y="${ry + rh - 36}" width="84" height="28" fill="#F3ECE0" stroke="#5E1D28" stroke-width="1.1"/>
        <text x="${rx + 56}" y="${ry + rh - 18}" text-anchor="middle" font-size="9" fill="#6B585B">шкаф</text>

        <!-- Desk along bottom wall -->
        <rect x="${rx + 124}" y="${ry + rh - 36}" width="108" height="28" rx="2" fill="#F3ECE0" stroke="#5E1D28" stroke-width="1.1"/>
        <text x="${rx + 178}" y="${ry + rh - 18}" text-anchor="middle" font-size="9" fill="#6B585B">рабочий стол</text>

        <!-- Three single beds -->
        ${bedTop(rx + 20, ry + 32, 82, 134, 1, '90 × 200')}
        ${bedTop(rx + 165, ry + 32, 82, 134, 1, '90 × 200')}
        ${bedTop(rx + 310, ry + 32, 82, 134, 1, '90 × 200')}

        <!-- Compact side tables -->
        <rect x="${rx + 120}" y="${ry + 36}" width="26" height="24" rx="2" fill="#F3ECE0" stroke="#A67C46" stroke-width="1"/>
        <rect x="${rx + 266}" y="${ry + 36}" width="26" height="24" rx="2" fill="#F3ECE0" stroke="#A67C46" stroke-width="1"/>

        <!-- Aisles between 3 beds -->
        ${dimLineH(rx + 104, rx + 163, ry + 114, '55 см', -6)}
        ${dimLineH(rx + 249, rx + 308, ry + 114, '55 см', -6)}
        ${dimLineH(rx + 114, rx + 298, ry + 188, 'общий проход 110 см', 14)}
      `;
    }

    return `
      <svg class="blueprint-svg" viewBox="0 0 560 368" role="img" aria-label="Архитектурный план: ${room.title}, ${room.area}, ${room.beds}">
        <defs>
          <pattern id="atlas-grid-${room.key}" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#A67C46" stroke-opacity="0.13" stroke-width="0.7"/>
          </pattern>
        </defs>
        <rect x="0" y="0" width="560" height="368" fill="#FBF8F3"/>
        <rect x="8" y="8" width="544" height="352" fill="url(#atlas-grid-${room.key})" stroke="#A67C46" stroke-opacity="0.5" stroke-width="1"/>
        <rect x="13" y="13" width="534" height="342" fill="none" stroke="#5E1D28" stroke-opacity="0.22" stroke-width="0.75"/>

        <!-- Outer room dimensions -->
        ${dimLineH(rx, rx + rw, ry - 18, wLabel, -6)}
        ${dimLineV(rx - 20, ry, ry + rh, hLabel, 'left')}

        <!-- Room double-line architectural walls -->
        <rect x="${rx - 4}" y="${ry - 4}" width="${rw + 8}" height="${rh + 8}" fill="#F3ECE0" stroke="#5E1D28" stroke-width="1.2"/>
        <rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#FBF8F3" stroke="#5E1D28" stroke-width="2"/>

        ${interior}

        <!-- Architectural title stamp -->
        <g transform="translate(18, 316)">
          <rect x="0" y="0" width="524" height="34" fill="#FBF8F3" fill-opacity="0.95" stroke="#A67C46" stroke-opacity="0.55" stroke-width="0.9"/>
          <line x1="112" y1="0" x2="112" y2="34" stroke="#A67C46" stroke-opacity="0.45" stroke-width="0.8"/>
          <line x1="362" y1="0" x2="362" y2="34" stroke="#A67C46" stroke-opacity="0.45" stroke-width="0.8"/>
          <text x="12" y="14" font-size="9" fill="#A67C46" letter-spacing="1">${room.plate.toUpperCase()}</text>
          <text x="12" y="27" font-size="11" font-weight="600" fill="#5E1D28">${room.area}</text>
          <text x="124" y="14" font-size="9" fill="#6B585B">КАТЕГОРИЯ И СПАЛЬНЫЕ МЕСТА</text>
          <text x="124" y="27" font-size="11" font-weight="600" fill="#26181A">${room.title} · ${room.beds}</text>
          <text x="374" y="14" font-size="9" fill="#6B585B">ГАБАРИТЫ КОМНАТЫ</text>
          <text x="374" y="27" font-size="11" font-weight="600" fill="#5E1D28">${room.dims}</text>
        </g>
      </svg>`;
  }

  function getRoomFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get('room') || '').toLowerCase();
    if (ROOMS[q]) return q;
    const h = window.location.hash.replace(/^#/, '').toLowerCase();
    if (ROOMS[h]) return h;
    return null;
  }

  function initAtlas(root) {
    const buttons = [...root.querySelectorAll('[data-room-btn]')];
    if (!buttons.length) return;

    const stage = root.querySelector('[data-blueprint-stage]');
    const titleEl = root.querySelector('[data-spec-title]');
    const plateEl = root.querySelector('[data-spec-plate]');
    const tagEl = root.querySelector('[data-spec-tag]');
    const areaEl = root.querySelector('[data-spec-area]');
    const dimsEl = root.querySelector('[data-spec-dims]');
    const bedsEl = root.querySelector('[data-spec-beds]');
    const aisleEl = root.querySelector('[data-spec-aisle]');
    const noteEl = root.querySelector('[data-spec-note]');
    const linkEl = root.querySelector('[data-atlas-link]');
    const syncUrl = root.hasAttribute('data-sync-url');

    // Optional side-by-side compare panel on tool.html
    const compareSelect = root.querySelector('[data-compare-select]');
    const compareBox = root.querySelector('[data-compare-box]');

    let currentKey = 'dbl';

    function renderCompare() {
      if (!compareSelect || !compareBox) return;
      const otherKey = compareSelect.value;
      const a = ROOMS[currentKey];
      const b = ROOMS[otherKey];
      if (!otherKey || !b || otherKey === currentKey) {
        compareBox.hidden = true;
        compareBox.innerHTML = '';
        return;
      }
      compareBox.hidden = false;
      compareBox.innerHTML = `
        <div class="compare-grid">
          <div class="compare-col">
            <span class="compare-kicker">Выбранный вариант</span>
            <h3>${a.title}</h3>
            <dl class="compare-dl">
              <div><dt>Площадь</dt><dd>${a.area}</dd></div>
              <div><dt>Габариты</dt><dd>${a.dims}</dd></div>
              <div><dt>Кровати</dt><dd>${a.beds}</dd></div>
              <div><dt>Проходы</dt><dd>${a.aisle}</dd></div>
            </dl>
          </div>
          <div class="compare-col compare-col--alt">
            <span class="compare-kicker">Для сравнения</span>
            <h3>${b.title}</h3>
            <dl class="compare-dl">
              <div><dt>Площадь</dt><dd>${b.area}</dd></div>
              <div><dt>Габариты</dt><dd>${b.dims}</dd></div>
              <div><dt>Кровати</dt><dd>${b.beds}</dd></div>
              <div><dt>Проходы</dt><dd>${b.aisle}</dd></div>
            </dl>
          </div>
        </div>`;
    }

    function selectRoom(key, updateHistory = false) {
      const room = ROOMS[key] ? ROOMS[key] : ROOMS.dbl;
      currentKey = room.key;

      buttons.forEach((btn) => {
        const active = btn.dataset.roomBtn === room.key;
        btn.setAttribute('aria-pressed', String(active));
      });

      if (stage) stage.innerHTML = renderBlueprint(room.key);
      if (titleEl) titleEl.textContent = room.title;
      if (plateEl) plateEl.textContent = room.plate;
      if (tagEl) tagEl.textContent = room.tag;
      if (areaEl) areaEl.textContent = room.area;
      if (dimsEl) dimsEl.textContent = room.dims;
      if (bedsEl) bedsEl.textContent = room.beds;
      if (aisleEl) aisleEl.textContent = room.aisle;
      if (noteEl) noteEl.textContent = room.note;
      if (linkEl) linkEl.setAttribute('href', `tool.html?room=${room.key}`);

      if (syncUrl && updateHistory && window.history && window.history.replaceState) {
        const nextUrl = `${window.location.pathname}?room=${room.key}`;
        window.history.replaceState(null, '', nextUrl);
      }

      if (compareSelect) {
        // Keep compare choice sensible if user selects the same room
        if (compareSelect.value === room.key) {
          compareSelect.value = room.key === 'twin' ? 'triple' : 'twin';
        }
        renderCompare();
      }
    }

    buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => selectRoom(btn.dataset.roomBtn, true));
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          const next = buttons[(idx + 1) % buttons.length];
          next.focus();
          selectRoom(next.dataset.roomBtn, true);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = buttons[(idx - 1 + buttons.length) % buttons.length];
          prev.focus();
          selectRoom(prev.dataset.roomBtn, true);
        }
      });
    });

    if (compareSelect) {
      compareSelect.addEventListener('change', renderCompare);
    }

    const fromUrl = syncUrl ? getRoomFromUrl() : null;
    const initial = fromUrl || root.dataset.defaultRoom || 'dbl';
    selectRoom(initial, false);

    if (syncUrl) {
      window.addEventListener('hashchange', () => {
        const next = getRoomFromUrl();
        if (next) selectRoom(next, false);
      });
      window.addEventListener('popstate', () => {
        const next = getRoomFromUrl();
        if (next) selectRoom(next, false);
      });
    }
  }

  document.querySelectorAll('[data-atlas]').forEach(initAtlas);
})();
