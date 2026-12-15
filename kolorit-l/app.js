(() => {
  const q = (id) => document.getElementById(id);

  // 1. Hero contour light switch (index.html)
  const lampBtn = q('lamp');
  if (lampBtn) {
    const label = q('lampLabel');
    const sub = q('lampSub');
    const mode = q('mode');
    const modeHint = q('modeHint');
    const calcLink = q('calcWidget');
    const svgDesc = q('svgDesc');

    const applyLightState = (off) => {
      document.body.classList.toggle('off', off);
      lampBtn.setAttribute('aria-pressed', String(!off));
      if (label) label.textContent = off ? 'Включить свет' : 'Выключить свет';
      if (sub) sub.textContent = off ? 'Контурный свет выключен' : 'Контурный свет активен';
      if (mode) mode.textContent = off ? 'Без подсветки' : 'Контурный свет';
      if (modeHint) modeHint.textContent = off ? 'Свечение вдоль стены: выкл' : 'Свечение вдоль стены: активно';
      if (svgDesc) {
        svgDesc.textContent = off
          ? 'Стык стены и натяжного потолка при выключенной контурной подсветке: виден аккуратный матовый рассеиватель в алюминиевом профиле.'
          : 'Техническая схема: стена, перекрытие, алюминиевый профиль, гарпунный замок полотна, светодиодная лента и рассеиватель с мягким контурным свечением вдоль стены.';
      }
      if (calcLink) {
        calcLink.href = off ? 'tool.html?light=off' : 'tool.html#glow';
        if (calcLink.firstChild) {
          calcLink.firstChild.textContent = off ? 'Расчёт без подсветки ' : 'Расчёт с подсветкой ';
        }
      }
    };

    lampBtn.addEventListener('click', () => {
      const nextOff = !document.body.classList.contains('off');
      applyLightState(nextOff);
    });
  }

  // 2. Ceiling calculator (tool.html)
  const area = q('areaInput');
  if (!area) return;

  const range = q('areaRange');
  const canvas = q('canvasChips');
  const node = q('nodeChips');
  const city = q('cityToggle');
  const areaError = q('areaError');
  const resultPrice = q('resultPrice');
  const summary = q('summary');
  const cost = q('cost');
  const resultCard = document.querySelector('.result-card');
  const miniPreview = q('miniPreview');
  const officeAddress = q('officeAddress');
  const officePhone = q('officePhone');
  const resetBtn = q('resetCalc');
  const presetBtns = Array.from(document.querySelectorAll('.preset-btn'));

  const CANVAS_RATES = [450, 490, 520, 1150];
  const NODE_RATES = [0, 280, 420];
  const NODE_KEYS = ['plain', 'shadow', 'glow'];
  const OFFICES = {
    'Тамбов': {
      address: 'Тамбов, ул. Чичерина, 9',
      phone: '+7 (4752) 58-27-40',
      tel: 'tel:+74752582740',
    },
    'Мичуринск': {
      address: 'Мичуринск, ул. Коммунистическая, 72',
      phone: '+7 (4754) 55-31-08',
      tel: 'tel:+74754553108',
    },
  };

  const PRESETS = {
    plain: { area: '22', canvas: 1, node: 0 },
    shadow: { area: '18', canvas: 2, node: 1 },
    glow: { area: '24', canvas: 0, node: 2 },
  };

  const money = (x) =>
    x.toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' ₽';

  const applyPreset = (key) => {
    const p = PRESETS[key];
    if (!p) return;
    area.value = p.area;
    canvas.selectedIndex = p.canvas;
    node.selectedIndex = p.node;
    render();
  };

  // Initialize from hash, URL params, or sessionStorage
  const params = new URLSearchParams(location.search);
  const hashKey = location.hash.replace('#', '');
  if (PRESETS[hashKey]) {
    const p = PRESETS[hashKey];
    area.value = p.area;
    canvas.selectedIndex = p.canvas;
    node.selectedIndex = p.node;
  } else {
    if (params.get('light') === 'off') {
      area.value = '24';
      node.selectedIndex = 0;
    }
    const qArea = params.get('area');
    if (qArea) area.value = qArea;
    const qCanvas = Number(params.get('canvas'));
    if (!Number.isNaN(qCanvas) && qCanvas >= 0 && qCanvas < canvas.options.length) {
      canvas.selectedIndex = qCanvas;
    }
    const qNode = Number(params.get('node'));
    if (!Number.isNaN(qNode) && qNode >= 0 && qNode < node.options.length) {
      node.selectedIndex = qNode;
    }
  }

  const qCity = (params.get('city') || '').toLowerCase();
  if (qCity === 'michurinsk' || qCity === 'мичуринск') {
    city.value = 'Мичуринск';
  } else if (qCity === 'tambov' || qCity === 'тамбов') {
    city.value = 'Тамбов';
  }

  function updateOffice() {
    const info = OFFICES[city.value] || OFFICES['Тамбов'];
    if (officeAddress) officeAddress.textContent = info.address;
    if (officePhone) {
      officePhone.textContent = info.phone;
      officePhone.href = info.tel;
    }
  }

  function updatePresetHighlight() {
    presetBtns.forEach((btn) => {
      const p = PRESETS[btn.dataset.preset];
      const active =
        p &&
        area.value.trim().replace(',', '.') === p.area &&
        canvas.selectedIndex === p.canvas &&
        node.selectedIndex === p.node;
      btn.setAttribute('aria-pressed', String(Boolean(active)));
    });
  }

  function render() {
    updateOffice();

    const nodeKey = NODE_KEYS[node.selectedIndex] || 'plain';
    if (miniPreview) miniPreview.setAttribute('data-node', nodeKey);
    if (resultCard) resultCard.classList.toggle('is-amber', nodeKey === 'glow');

    const raw = area.value.trim();
    const n = Number(raw.replace(',', '.'));
    const ok = /^\d{1,3}(?:[.,]\d{1,2})?$/.test(raw) && n >= 4 && n <= 120;

    area.setAttribute('aria-invalid', String(!ok));
    if (areaError) {
      areaError.classList.toggle('is-error', !ok);
      areaError.textContent = ok
        ? 'От 4 до 120 м², до двух знаков после запятой.'
        : 'Введите число от 4 до 120, например 18,5. Единицы измерения не нужны.';
    }

    if (resultCard) resultCard.classList.toggle('is-invalid', !ok);
    updatePresetHighlight();

    if (!ok) {
      resultPrice.textContent = 'Уточните площадь';
      summary.textContent = 'Допустимый диапазон: от 4 до 120 м²';
      cost.textContent = 'Исправьте значение площади слева для пересчёта.';
      return;
    }

    range.value = String(n);

    const m = CANVAS_RATES[canvas.selectedIndex] ?? 450;
    const p = NODE_RATES[node.selectedIndex] ?? 0;
    const total = n * (m + p);

    resultPrice.textContent = money(total);
    summary.textContent = [
      city.value,
      n.toLocaleString('ru-RU') + ' м²',
      canvas.value,
      node.value,
    ].join(' · ');

    cost.textContent =
      p === 0
        ? `Полотно: ${money(n * m)} (${money(m)}/м²). Профиль: без доплаты.`
        : `Полотно: ${money(n * m)} (${money(m)}/м²). Профиль: ${money(n * p)} (${money(p)}/м²).`;
  }

  range.addEventListener('input', () => {
    const val = Number(range.value);
    area.value = Number.isInteger(val) ? String(val) : range.value.replace('.', ',');
    render();
  });

  area.addEventListener('input', render);
  canvas.addEventListener('change', render);
  node.addEventListener('change', render);
  city.addEventListener('change', render);

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      area.value = '18';
      canvas.selectedIndex = 0;
      node.selectedIndex = 0;
      city.value = 'Тамбов';
      render();
    });
  }

  render();
})();
