(() => {
  'use strict';

  const byId = id => document.getElementById(id);

  const STYLES = {
    shadow: {
      index: '01 / 04',
      name: 'Теневой профиль',
      desc: 'Ровный тёмный зазор 6 мм по периметру без резиновой вставки.',
      rate: 1100,
      img: './assets/shadow.webp',
      alt: 'Визуализация узкого теневого зазора между стеной и потолком'
    },
    lines: {
      index: '02 / 04',
      name: 'Световые линии',
      desc: 'Встроенный линейный свет в плоскости потолка зонирует комнату.',
      rate: 1500,
      img: './assets/lines.webp',
      alt: 'Визуализация световых полос в плоскости потолка'
    },
    floating: {
      index: '03 / 04',
      name: 'Парящий потолок',
      desc: 'Мягкая LED-подсветка 3000K по периметру отделяет потолок от стен.',
      rate: 1300,
      img: './assets/floating.webp',
      alt: 'Визуализация парящего потолка с подсветкой вдоль стен'
    },
    classic: {
      index: '04 / 04',
      name: 'Классика',
      desc: 'Ровное матовое полотно без контурной подсветки под люстру или точки.',
      rate: 900,
      img: './assets/classic.webp',
      alt: 'Визуализация классического светлого потолка без контурной подсветки'
    }
  };

  const LAMP_RATE = 350;
  const MIN = 100;     // 1.00 m²
  const MAX = 30000;   // 300.00 m²

  const fmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
  const format = n => fmt.format(n);

  const stageImg = byId('stageImg');
  const stageIndex = byId('stageIndex');
  const stageName = byId('stageName');
  const stageDesc = byId('stageDesc');
  const stageRate = byId('stageRate');

  const calcThumb = byId('calcThumb');
  const choiceName = byId('choiceName');
  const choiceDesc = byId('choiceDesc');

  const areaInput = byId('area');
  const lessBtn = byId('less');
  const moreBtn = byId('more');
  const amountEl = byId('amount');
  const formulaEl = byId('formula');
  const errorEl = byId('areaError');
  const resetBtn = byId('resetCalc');

  const railButtons = [...document.querySelectorAll('#stageList .rail-item')];
  const stylePills = [...document.querySelectorAll('#stylePills button')];
  const workCards = [...document.querySelectorAll('#bentoGallery .work-card')];
  const pickButtons = [...document.querySelectorAll('.work-pick')];
  const areaPresets = [...document.querySelectorAll('.presets button')];
  const lampButtons = [...document.querySelectorAll('#lampPills button')];

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pulse;
  motion.addEventListener?.('change', () => pulse?.cancel());

  let currentStyle = 'shadow';
  let lampCount = 4;

  function parseHundredths() {
    const raw = areaInput.value.trim();
    if (!/^\d{1,3}(?:[.,]\d{1,2})?$/.test(raw)) return null;
    const [whole, frac = ''] = raw.split(/[.,]/);
    const val = Number(whole) * 100 + Number(frac.padEnd(2, '0'));
    return val >= MIN && val <= MAX ? val : null;
  }

  function renderStage() {
    const item = STYLES[currentStyle];
    stageImg.src = item.img;
    stageImg.alt = item.alt;
    stageIndex.textContent = item.index;
    stageName.textContent = item.name;
    stageDesc.textContent = item.desc;
    stageRate.textContent = 'Демо · ' + format(item.rate) + ' ₽/м²';

    calcThumb.src = item.img;
    calcThumb.alt = 'Миниатюра: ' + item.name;
    choiceName.textContent = item.name;
    choiceDesc.textContent = item.desc;

    railButtons.forEach(btn => {
      const active = btn.dataset.style === currentStyle;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });

    stylePills.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.style === currentStyle));
    });

    workCards.forEach(card => {
      card.classList.toggle('is-selected', card.dataset.style === currentStyle);
    });
  }

  function renderCalc() {
    const item = STYLES[currentStyle];
    const size = parseHundredths();
    const invalid = size === null;

    areaPresets.forEach(btn => {
      btn.setAttribute('aria-pressed', String(size === Number(btn.value) * 100));
    });

    lampButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(Number(btn.value) === lampCount));
    });

    areaInput.setAttribute('aria-invalid', String(invalid));
    lessBtn.disabled = invalid || size <= MIN;
    moreBtn.disabled = invalid || size >= MAX;

    errorEl.hidden = !invalid;
    errorEl.textContent = invalid
      ? (areaInput.value.trim() ? 'Введите площадь от 1 до 300 м², например 18,5.' : 'Укажите площадь комнаты.')
      : '';

    const totalNum = invalid ? null : Math.round((size * item.rate) / 100) + lampCount * LAMP_RATE;
    const nextText = invalid ? '—' : format(totalNum) + ' ₽';

    if (amountEl.textContent !== nextText) {
      pulse?.cancel();
      if (!invalid && amountEl.textContent && !motion.matches && amountEl.animate) {
        pulse = amountEl.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }],
          { duration: 170, easing: 'ease-out' }
        );
      }
      amountEl.textContent = nextText;
    }

    if (invalid) {
      formulaEl.textContent = 'Проверьте площадь для расчёта';
    } else {
      const areaLabel = format(size / 100) + ' м² × ' + format(item.rate) + ' ₽';
      const lampLabel = lampCount > 0 ? ' + ' + lampCount + ' шт. × ' + LAMP_RATE + ' ₽' : ' · без точечного света';
      formulaEl.textContent = areaLabel + lampLabel;
    }
  }

  function selectStyle(key, scrollToCalc = false) {
    if (!STYLES[key]) return;
    currentStyle = key;
    renderStage();
    renderCalc();
    if (scrollToCalc) {
      byId('calc-section').scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth', block: 'start' });
    }
  }

  function stepArea(delta) {
    const size = parseHundredths();
    if (size === null) return;
    const next = Math.min(MAX, Math.max(MIN, size + delta * 100));
    areaInput.value = format(next / 100);
    renderCalc();
  }

  railButtons.forEach(btn => btn.addEventListener('click', () => selectStyle(btn.dataset.style)));
  stylePills.forEach(btn => btn.addEventListener('click', () => selectStyle(btn.dataset.style)));
  pickButtons.forEach(btn => btn.addEventListener('click', () => selectStyle(btn.dataset.pick, true)));

  areaPresets.forEach(btn => btn.addEventListener('click', () => {
    areaInput.value = btn.value;
    renderCalc();
  }));

  lampButtons.forEach(btn => btn.addEventListener('click', () => {
    lampCount = Number(btn.value);
    renderCalc();
  }));

  areaInput.addEventListener('input', renderCalc);
  areaInput.addEventListener('change', renderCalc);
  lessBtn.addEventListener('click', () => stepArea(-1));
  moreBtn.addEventListener('click', () => stepArea(1));

  resetBtn.addEventListener('click', () => {
    currentStyle = 'shadow';
    lampCount = 4;
    areaInput.value = '20';
    renderStage();
    renderCalc();
  });

  // Reveal JS-powered controls
  pickButtons.forEach(btn => { btn.hidden = false; });
  byId('calculator').hidden = false;
  renderStage();
  renderCalc();
})();
