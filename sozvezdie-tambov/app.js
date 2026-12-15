(() => {
  const byId = id => document.getElementById(id);

  /* ===== 1. Index gallery rail ===== */
  const rail = document.querySelector('.rail');
  if (rail) {
    const buttons = [...rail.querySelectorAll('button')];
    const show = active => buttons.forEach(button => {
      const target = byId(button.getAttribute('aria-controls'));
      if (target) target.hidden = button !== active;
      button.setAttribute('aria-pressed', String(button === active));
    });
    buttons.forEach(button => button.addEventListener('click', () => show(button)));
    if (buttons.length) show(buttons[0]);
    rail.hidden = false;
  }

  /* ===== 2. Solutions comparison filter ===== */
  const filterBar = document.querySelector('[data-compare-filter]');
  const compareGrid = document.querySelector('[data-compare-grid]');
  if (filterBar && compareGrid) {
    const filterButtons = [...filterBar.querySelectorAll('button[data-filter]')];
    const cards = [...compareGrid.querySelectorAll('[data-category]')];
    const applyFilter = value => {
      filterButtons.forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.filter === value));
      });
      cards.forEach(card => {
        card.hidden = value !== 'all' && card.dataset.category !== value;
      });
    };
    filterButtons.forEach(btn => btn.addEventListener('click', () => applyFilter(btn.dataset.filter)));
    applyFilter('all');
  }

  /* ===== 3. Interactive lighting plan (tool.html) ===== */
  const sketch = byId('sketch');
  if (!sketch) return;

  const widthEl = byId('width');
  const lengthEl = byId('length');
  const lightingEl = byId('lighting');
  const edgeEl = byId('edge-type');
  const curtainEl = byId('curtain');
  const presetsWrap = byId('presets');
  const copyBtn = byId('copy-link');
  const resetBtn = byId('reset-plan');
  const copyStatus = byId('copy-status');

  const fmt = n => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(n);
  const clamp = (val, min, max, fallback) => {
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, Math.round(num * 10) / 10));
  };
  const attrs = (el, spec) => {
    if (!el) return;
    Object.entries(spec).forEach(([k, v]) => el.setAttribute(k, String(v)));
  };

  const VALID_LIGHTS = new Set(['track', 'lines', 'spot', 'pendant']);
  const VALID_EDGES = new Set(['shadow', 'floating', 'classic']);

  const LIGHT_NAMES = {
    track: 'ТРЕК',
    lines: 'СВЕТОВЫЕ ЛИНИИ',
    spot: 'ТОЧЕЧНЫЙ СВЕТ',
    pendant: 'ЛЮСТРА'
  };

  const EDGE_NAMES = {
    shadow: 'теневой профиль',
    floating: 'парящий с подсветкой',
    classic: 'классический стык'
  };

  /* Restore state from URL query params & #curtain hash */
  function loadFromUrl() {
    const params = new URLSearchParams(location.search);
    if (params.has('w')) widthEl.value = clamp(params.get('w'), 2, 8, 4);
    if (params.has('l')) lengthEl.value = clamp(params.get('l'), 2, 8, 3);
    if (params.has('light') && VALID_LIGHTS.has(params.get('light'))) {
      lightingEl.value = params.get('light');
    }
    if (params.has('edge') && VALID_EDGES.has(params.get('edge'))) {
      edgeEl.value = params.get('edge');
    }
    if (params.has('curtain')) {
      curtainEl.checked = params.get('curtain') === '1' || params.get('curtain') === 'true';
    }
    if (location.hash === '#curtain') {
      curtainEl.checked = true;
    }
  }

  function syncUrl() {
    const params = new URLSearchParams();
    params.set('w', Number(widthEl.value).toFixed(1));
    params.set('l', Number(lengthEl.value).toFixed(1));
    params.set('light', lightingEl.value);
    params.set('edge', edgeEl.value);
    params.set('curtain', curtainEl.checked ? '1' : '0');
    const next = `${location.pathname}?${params.toString()}`;
    try {
      history.replaceState(null, '', next);
    } catch (_) {
      /* ignore in restricted contexts */
    }
  }

  function updatePresetState() {
    if (!presetsWrap) return;
    const w = Number(widthEl.value).toFixed(1);
    const l = Number(lengthEl.value).toFixed(1);
    const light = lightingEl.value;
    const edge = edgeEl.value;
    const curtain = curtainEl.checked ? '1' : '0';
    presetsWrap.querySelectorAll('.preset-btn').forEach(btn => {
      const match =
        Number(btn.dataset.w).toFixed(1) === w &&
        Number(btn.dataset.l).toFixed(1) === l &&
        btn.dataset.light === light &&
        btn.dataset.edge === edge &&
        btn.dataset.curtain === curtain;
      btn.setAttribute('aria-pressed', String(match));
    });
  }

  function draw() {
    const width = Number(widthEl.value);
    const length = Number(lengthEl.value);
    const light = lightingEl.value;
    const edge = edgeEl.value;
    const niche = curtainEl.checked;

    const area = width * length;
    const perimeter = 2 * (width + length);

    /* SVG coordinate geometry inside 460 x 320 viewBox */
    const scale = Math.min(340 / width, 214 / length);
    const w = width * scale;
    const h = length * scale;
    const x = (460 - w) / 2;
    const y = (320 - h) / 2 + 8;

    byId('out-width').textContent = `${fmt(width)} м`;
    byId('out-length').textContent = `${fmt(length)} м`;
    byId('wide').textContent = `${fmt(width)} м (стена с окном)`;
    byId('long').textContent = `${fmt(length)} м`;
    byId('area').textContent = `${fmt(area)} м²`;
    byId('perimeter').textContent = `${fmt(perimeter)} м`;
    byId('edge-label').textContent = EDGE_NAMES[edge];
    byId('sheet-meta').textContent = `${fmt(width)} × ${fmt(length)} м · ${LIGHT_NAMES[light]} · ${EDGE_NAMES[edge].toUpperCase()}`;

    /* Room outline & perimeter style */
    attrs(byId('outline'), { x, y, width: w, height: h });
    attrs(byId('shadow-inner'), {
      x: x + 5,
      y: y + 5,
      width: Math.max(0, w - 10),
      height: Math.max(0, h - 10),
      'stroke-opacity': edge === 'shadow' ? '0.55' : '0'
    });
    attrs(byId('floating-glow'), {
      x: x + 2,
      y: y + 2,
      width: Math.max(0, w - 4),
      height: Math.max(0, h - 4),
      'stroke-opacity': edge === 'floating' ? '0.55' : '0'
    });

    /* Window indicator on top wall */
    const winPad = Math.min(36, w * 0.16);
    attrs(byId('window-bar'), {
      x1: x + winPad,
      y1: y,
      x2: x + w - winPad,
      y2: y
    });

    /* Dimension lines & ticks */
    attrs(byId('wide'), { x: 230, y: y - 20 });
    attrs(byId('long'), { transform: `translate(${x - 24} ${y + h / 2}) rotate(-90)` });
    attrs(byId('guides'), {
      d: `M${x} ${y - 10}h${w} M${x - 10} ${y}v${h}`
    });
    attrs(byId('ticks'), {
      d: `M${x} ${y - 15}v10 M${x + w} ${y - 15}v10 M${x - 15} ${y}h10 M${x - 15} ${y + h}h10`
    });

    /* Curtain niche along window wall */
    const nicheGroup = byId('niche-group');
    const nicheHeight = Math.min(24, Math.max(16, h * 0.13));
    if (niche) {
      nicheGroup.removeAttribute('display');
      attrs(byId('niche-box'), {
        x: x + 4,
        y: y + 4,
        width: Math.max(0, w - 8),
        height: nicheHeight
      });
      attrs(byId('niche'), {
        d: `M${x + 10} ${y + 4 + nicheHeight / 2}h${Math.max(0, w - 20)}`
      });
      attrs(byId('niche-label'), {
        x: x + w / 2,
        y: y + 4 + nicheHeight / 2 + 3.5
      });
      byId('niche-label').textContent = w > 170 ? 'НИША КАРНИЗА' : 'КАРНИЗ';
      byId('curtain-len').textContent = `${fmt(width)} м`;
      byId('curtain-sub').textContent = 'вдоль стены с окном';
    } else {
      nicheGroup.setAttribute('display', 'none');
      byId('curtain-len').textContent = 'Без ниши';
      byId('curtain-sub').textContent = 'можно включить слева';
    }

    /* Lighting layer */
    const lamps = byId('lamps');
    lamps.replaceChildren();
    const add = (tag, spec) => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      attrs(node, spec);
      lamps.append(node);
      return node;
    };

    const topOffset = niche ? nicheHeight + 8 : 6;
    const usableY = y + topOffset;
    const usableH = Math.max(40, h - topOffset - 6);
    const centerX = x + w / 2;
    const centerY = usableY + usableH / 2;

    const addSpot = (cx, cy, r = 5, haloR = 26) => {
      add('circle', { cx, cy, r: haloR, fill: 'url(#amberHalo)' });
      add('circle', { cx, cy, r, fill: '#D98A2B', stroke: '#1E2022', 'stroke-width': 1.8 });
    };

    let pointsLabel = '';
    let pointsSub = '';
    const questions = [];

    if (light === 'spot') {
      const cols = Math.max(2, Math.min(5, Math.round(width / 1.45)));
      const rows = Math.max(2, Math.min(4, Math.round(length / 1.45)));
      const total = cols * rows;
      for (let r = 0; r < rows; r++) {
        const fy = (r + 0.5) / rows;
        for (let c = 0; c < cols; c++) {
          const fx = (c + 0.5) / cols;
          addSpot(x + w * fx, usableY + usableH * fy, 4.5, 22);
        }
      }
      pointsLabel = `${total} точек`;
      pointsSub = `сетка ${cols} × ${rows} (ориентир)`;
      questions.push(
        `Для комнаты ${fmt(width)} × ${fmt(length)} м (площадь ${fmt(area)} м²) достаточно ли ориентировочно ${total} точечных светильников с учётом мебели и высоты потолка?`
      );
      questions.push(
        'Нужно ли разбить точечный свет на 2 отдельные клавиши выключателя для мягкого вечернего режима?'
      );
    } else if (light === 'pendant') {
      add('circle', { cx: centerX, cy: centerY, r: Math.min(56, Math.min(w, usableH) * 0.34), fill: 'url(#amberHalo)' });
      add('circle', {
        cx: centerX,
        cy: centerY,
        r: 18,
        fill: '#FAF7F2',
        'fill-opacity': 0.85,
        stroke: '#1E2022',
        'stroke-width': 1.8
      });
      add('circle', { cx: centerX, cy: centerY, r: 6, fill: '#D98A2B', stroke: '#1E2022', 'stroke-width': 1.6 });
      /* Subtle alignment crosshairs for chandelier center */
      add('path', {
        d: `M${centerX - 28} ${centerY}h10 M${centerX + 18} ${centerY}h10 M${centerX} ${centerY - 28}v10 M${centerX} ${centerY + 18}v10`,
        stroke: '#8E520B',
        'stroke-width': 1
      });
      pointsLabel = '1 люстра';
      pointsSub = 'центральный вывод';
      questions.push(
        `При ширине ${fmt(width)} м и длине ${fmt(length)} м вешаем люстру строго по центру потолка или смещаем её над столом / кроватью?`
      );
      questions.push(
        'Какая закладная нужна под вес и тип крепления выбранной люстры и на какой высоте её лучше оставить?'
      );
    } else if (light === 'lines') {
      const lineCount = length >= 4.2 ? 2 : 1;
      const lineLen = Math.round(width * 0.68 * 10) / 10;
      const ys = lineCount === 2 ? [usableY + usableH * 0.34, usableY + usableH * 0.68] : [centerY];
      ys.forEach(ly => {
        const lx1 = x + w * 0.16;
        const lx2 = x + w * 0.84;
        add('line', {
          x1: lx1,
          y1: ly,
          x2: lx2,
          y2: ly,
          stroke: '#D98A2B',
          'stroke-width': 14,
          'stroke-opacity': 0.22,
          'stroke-linecap': 'round'
        });
        add('line', {
          x1: lx1,
          y1: ly,
          x2: lx2,
          y2: ly,
          stroke: '#D98A2B',
          'stroke-width': 5,
          'stroke-linecap': 'round'
        });
        add('line', {
          x1: lx1,
          y1: ly,
          x2: lx2,
          y2: ly,
          stroke: '#FAF7F2',
          'stroke-width': 1.6,
          'stroke-linecap': 'round'
        });
      });
      const totalMeters = lineLen * lineCount;
      pointsLabel = `${lineCount} ${lineCount === 1 ? 'линия' : 'линии'}`;
      pointsSub = `≈ ${fmt(totalMeters)} м света (ориентир)`;
      questions.push(
        `Для комнаты ${fmt(width)} × ${fmt(length)} м подойдёт ли ${lineCount === 1 ? 'одна световая линия' : 'две параллельные световые линии'} общей длиной около ${fmt(totalMeters)} м?`
      );
      questions.push(
        'Какую ширину рассеивателя выбрать и где предусмотреть удобный доступ к блоку питания?'
      );
    } else {
      /* track */
      const spotsCount = Math.max(3, Math.min(6, Math.round(width * 0.85)));
      const tx1 = x + w * 0.14;
      const tx2 = x + w * 0.86;
      add('line', {
        x1: tx1,
        y1: centerY,
        x2: tx2,
        y2: centerY,
        stroke: '#1E2022',
        'stroke-width': 4.5,
        'stroke-linecap': 'round'
      });
      for (let i = 0; i < spotsCount; i++) {
        const f = spotsCount === 1 ? 0.5 : i / (spotsCount - 1);
        const sx = tx1 + 14 + (tx2 - tx1 - 28) * f;
        addSpot(sx, centerY, 5, 28);
      }
      const spotWord = spotsCount >= 5 ? 'спотов' : 'спота';
      pointsLabel = `${spotsCount} ${spotWord}`;
      pointsSub = '1 трек (ориентир)';
      questions.push(
        `Сравните в смете накладной и встроенный магнитный трек для комнаты ${fmt(width)} × ${fmt(length)} м — какой опуск потолка займёт каждый вариант?`
      );
      questions.push(
        `Хватит ли ориентировочно ${spotsCount} поворотных светильников на треке для подсветки основных зон мебели?`
      );
    }

    /* Perimeter profile question */
    if (edge === 'shadow') {
      questions.push(
        `Периметр ${fmt(perimeter)} м под теневой профиль: проверьте ровность стен вдоль окна при боковом свете — не потребует ли стык дополнительной подготовки?`
      );
    } else if (edge === 'floating') {
      questions.push(
        `Для парящего потолка по периметру ${fmt(perimeter)} м: какие стены подсвечиваем и где разместим блок питания с доступом для обслуживания?`
      );
    } else {
      questions.push(
        `Для классического примыкания по периметру ${fmt(perimeter)} м: уточните цвет маскировочной вставки и обход углов или труб.`
      );
    }

    /* Curtain niche question */
    if (niche) {
      questions.push(
        `Скрытый карниз вдоль стены ${fmt(width)} м: какая глубина ниши понадобится с учётом вылета подоконника, радиатора и количества рядов штор (1 или 2)?`
      );
    } else {
      questions.push(
        'Если позже решите добавить шторы в потолок, уточните у замерщика, стоит ли сразу предусмотреть закладную или нишу у окна.'
      );
    }

    byId('points').textContent = pointsLabel;
    byId('points-sub').textContent = pointsSub;
    byId('brief-summary').textContent = `${fmt(width)} × ${fmt(length)} м · S ${fmt(area)} м² · P ${fmt(perimeter)} м`;

    const listEl = byId('questions-list');
    listEl.replaceChildren();
    questions.forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      listEl.append(li);
    });
    byId('question').textContent = questions.join(' ');

    updatePresetState();
    syncUrl();
  }

  /* Preset buttons */
  if (presetsWrap) {
    presetsWrap.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        widthEl.value = btn.dataset.w;
        lengthEl.value = btn.dataset.l;
        lightingEl.value = btn.dataset.light;
        edgeEl.value = btn.dataset.edge;
        curtainEl.checked = btn.dataset.curtain === '1';
        copyStatus.textContent = '';
        draw();
      });
    });
    presetsWrap.hidden = false;
  }

  /* Copy link & Reset */
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      syncUrl();
      try {
        await navigator.clipboard.writeText(location.href);
        copyStatus.textContent = 'Ссылка на эскиз скопирована';
      } catch (_) {
        copyStatus.textContent = 'Скопируйте адрес из строки браузера';
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      widthEl.value = '4';
      lengthEl.value = '3';
      lightingEl.value = 'track';
      edgeEl.value = 'shadow';
      curtainEl.checked = false;
      copyStatus.textContent = '';
      draw();
    });
  }

  loadFromUrl();
  sketch.addEventListener('input', draw);
  sketch.addEventListener('change', draw);
  draw();
  sketch.hidden = false;
})();
