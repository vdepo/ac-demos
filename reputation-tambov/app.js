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

  const keys = Object.keys(STYLES);
  const LAMP_RATE = 350;
  const MIN = 100;     // 1.00 m²
  const MAX = 30000;   // 300.00 m²

  const fmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
  const format = n => fmt.format(n);

  const stage = byId('stage');
  const dialog = byId('lightbox');
  const comparison = [...document.querySelectorAll('.compare-card')];
  const cornice = byId('corniceToggle');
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
  let withCornice = false;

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
    const progress = (keys.indexOf(currentStyle) + 1) / keys.length;
    byId('stageProgress').style.width = (progress * 100) + '%';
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
      btn.tabIndex = active ? 0 : -1;
    });

    stylePills.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.style === currentStyle));
    });

    comparison.forEach(card => {
      const active = card.dataset.style === currentStyle;
      card.classList.toggle('is-selected', active);
      card.querySelector('.choice-badge').hidden = !active;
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

    cornice.setAttribute('aria-pressed', String(withCornice));
    const extra = withCornice ? Number(cornice.value) : 0;
    const totalNum = invalid ? null : Math.round((size * item.rate) / 100) + lampCount * LAMP_RATE + extra;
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
      const corniceLabel = withCornice ? ' + ' + format(extra) + ' ₽ (скрытый карниз)' : '';
      formulaEl.textContent = areaLabel + lampLabel + corniceLabel;
    }
  }

  function selectStyle(key, scrollToCalc = false) {
    if (!STYLES[key]) return;
    currentStyle = key;
    renderStage();
    renderCalc();
    if (scrollToCalc) {
      byId('calcTitle').focus({ preventScroll: true });
      byId('calcTitle').scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth', block: 'start' });
    }
  }

  function stepArea(delta) {
    const size = parseHundredths();
    if (size === null) return;
    const next = Math.min(MAX, Math.max(MIN, size + delta * 100));
    areaInput.value = format(next / 100);
    renderCalc();
  }

  function adjacent(key, step) {
    return keys[(keys.indexOf(key) + step + keys.length) % keys.length];
  }

  // Keep the stage and the preview separate, including their arrow keys.
  const keySteps = { ArrowLeft: -1, ArrowRight: 1 };
  const modified = event => event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
  stage.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => selectStyle(adjacent(currentStyle, Number(button.dataset.step))));
  });
  stage.addEventListener('keydown', event => {
    if (modified(event) || dialog.open || event.target.closest('a')) return;
    const onRail = event.target.closest('.rail-item');
    const step = keySteps[event.key] || (onRail && { ArrowUp: -1, ArrowDown: 1 }[event.key]);
    if (!step) return;
    event.preventDefault();
    selectStyle(adjacent(currentStyle, step));
    if (onRail) railButtons.find(btn => btn.dataset.style === currentStyle).focus();
  });

  if (typeof dialog.showModal === 'function') {
    let viewerKey;
    let opener;
    function preview(key) {
      viewerKey = key;
      const item = STYLES[key];
      const card = comparison.find(node => node.dataset.style === key);
      byId('viewerImg').src = item.img;
      byId('viewerImg').alt = item.alt;
      byId('viewerIndex').textContent = item.index;
      byId('viewerTitle').textContent = item.name;
      byId('viewerDesc').textContent = item.desc;
      byId('viewerSpecs').replaceChildren(card.querySelector('dl').cloneNode(true));
    }

    document.querySelectorAll('.work-zoom').forEach(button => {
      button.addEventListener('click', () => {
        opener = button;
        preview(button.dataset.zoom);
        dialog.returnValue = '';
        dialog.showModal();
        dialog.scrollTop = 0;
      });
      button.hidden = false;
    });
    dialog.querySelectorAll('[data-step]').forEach(button => {
      button.addEventListener('click', () => preview(adjacent(viewerKey, Number(button.dataset.step))));
    });
    dialog.addEventListener('keydown', event => {
      if (modified(event) || !keySteps[event.key]) return;
      event.preventDefault();
      preview(adjacent(viewerKey, keySteps[event.key]));
    });
    byId('viewerClose').addEventListener('click', () => dialog.close());
    byId('viewerPick').addEventListener('click', () => dialog.close('calculate'));
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      if (dialog.returnValue === 'calculate') selectStyle(viewerKey, true);
      else opener?.focus({ preventScroll: true });
    });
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

  cornice.addEventListener('click', () => {
    withCornice = !withCornice;
    renderCalc();
  });

  resetBtn.addEventListener('click', () => {
    withCornice = false;
    currentStyle = 'shadow';
    lampCount = 4;
    areaInput.value = '20';
    renderStage();
    renderCalc();
  });

  // In reduced-motion mode use native anchors instead of the shared smooth scroll.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      if (motion.matches) event.stopImmediatePropagation();
    }, { capture: true });
  });

  // Reveal JS-powered controls
  stage.querySelectorAll('[hidden]').forEach(el => { el.hidden = false; });
  byId('calcLinkLabel').textContent = 'Рассчитать под вашу площадь';
  const viewport = stage.querySelector('.stage-viewport');
  viewport.tabIndex = 0;
  viewport.setAttribute('aria-label', 'Варианты потолка. Листайте стрелками влево и вправо.');
  pickButtons.forEach(btn => { btn.hidden = false; });
  byId('calculator').hidden = false;
  renderStage();
  renderCalc();
})();
