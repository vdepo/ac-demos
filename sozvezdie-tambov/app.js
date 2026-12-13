(() => {
  'use strict';

  const byId = id => document.getElementById(id);

  const areaInput = byId('area');
  const slider = byId('areaSlider');
  const pickBtn = byId('pick');
  const schedule = byId('schedule');
  const summary = byId('summary');
  const editBtn = byId('edit');

  const sizeButtons = [...document.querySelectorAll('.sizes button')];
  const edgeButtons = [...document.querySelectorAll('#edgeGroup button')];
  const lampButtons = [...document.querySelectorAll('.lamps button')];
  const dayButtons = [...document.querySelectorAll('.day-tabs button')];
  const slotButtons = [...document.querySelectorAll('.slots button')];
  const solutionButtons = [...document.querySelectorAll('.sol-btn')];
  const solutionCards = [...document.querySelectorAll('.sol-card')];

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pulse;
  motion.addEventListener?.('change', () => {
    if (motion.matches) pulse?.cancel();
  });

  const fmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
  const num = n => fmt.format(n);

  const LAMP_RATE = 350;
  let rate = 600;
  let edgeLabel = 'Классика со вставкой';
  let lampCount = 4;
  let selectedDay = 'Будни';
  let description = '';

  // The outgoing picture stays opaque until the new one has decoded and faded in.
  const frame = document.querySelector('.hero-frame');
  const scenes = new Map([[600, frame.querySelector('img')]]);
  let requested = 600;
  let generation = 0;
  async function showScene(next) {
    if (requested === next) return;
    requested = next;
    const token = ++generation;
    if (!scenes.has(next)) {
      const photo = document.querySelector('.sol-card[data-profile="' + next + '"] img').cloneNode();
      photo.loading = 'eager';
      photo.dataset.scene = next;
      photo.setAttribute('aria-hidden', 'true');
      frame.append(photo);
      scenes.set(next, photo);
    }
    const photo = scenes.get(next);
    try {
      await photo.decode();
    } catch {
      if (token === generation) requested = 0;
      return;
    }
    if (token !== generation) return;
    if (photo.classList.contains('on')) return;
    const outgoing = frame.querySelector('.on');
    for (const layer of scenes.values()) {
      layer.classList.toggle('outgoing', layer === outgoing);
      layer.classList.toggle('on', layer === photo);
      layer.setAttribute('aria-hidden', String(layer !== photo));
    }
  }

  function closeSchedule() {
    schedule.hidden = true;
    summary.hidden = true;
    pickBtn.setAttribute('aria-expanded', 'false');
    slotButtons.forEach(btn => btn.setAttribute('aria-pressed', 'false'));
    byId('detail').textContent = '';
  }

  function update() {
    closeSchedule();

    const raw = areaInput.value.trim();
    const size = /^\d{1,3}([.,]\d{1,2})?$/.test(raw) ? Number(raw.replace(',', '.')) : NaN;
    const valid = size >= 5 && size <= 500;

    if (valid) slider.value = Math.min(120, Math.round(size));
    const at = Number(slider.value);
    slider.style.setProperty('--pos', ((at - 5) / 115 * 100) + '%');
    const exact = valid && at === size;
    byId('sliderHint').textContent = exact || !valid
      ? 'Ползунок до 120 м². Точное значение введите в поле выше.'
      : 'На шкале ' + num(at) + ' м². В расчёте — ' + num(size) + ' м² из поля.';
    slider.setAttribute('aria-valuetext', num(at) + ' м²');
    showScene(rate);
    byId('rate').textContent = num(rate) + ' ₽ за м²';

    sizeButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(valid && Number(btn.value) === size));
    });

    edgeButtons.forEach(btn => {
      btn.tabIndex = Number(btn.dataset.rate) === rate ? 0 : -1;
      btn.setAttribute('aria-checked', String(Number(btn.dataset.rate) === rate));
    });

    solutionCards.forEach(card => {
      const active = Number(card.dataset.profile) === rate;
      card.classList.toggle('is-active', active);
      const button = card.querySelector('.sol-btn');
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-label', card.querySelector('h3').textContent + (active ? ': перейти к расчёту' : ': подставить в расчёт'));
    });

    lampButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(Number(btn.value) === lampCount));
    });

    areaInput.setAttribute('aria-invalid', String(!valid));
    pickBtn.disabled = !valid;
    byId('error').textContent = valid ? '' : 'Введите площадь от 5 до 500 м², например 18,5.';

    if (valid) {
      const baseSum = Math.round(size * 100) * rate / 100;
      const lampSum = lampCount * LAMP_RATE;
      const totalSum = baseSum + lampSum;

      byId('lineBaseLabel').textContent = edgeLabel + ' (' + num(size) + ' м²)';
      byId('lineBaseVal').textContent = num(baseSum) + ' ₽';
      byId('lineLampLabel').textContent = lampCount > 0 ? 'Точечный свет (' + lampCount + ' шт.)' : 'Точечный свет';
      byId('lineLampVal').textContent = lampCount > 0 ? num(lampSum) + ' ₽' : '0 ₽';

      const formulaText = num(size) + ' м² × ' + num(rate) + ' ₽' + (lampCount > 0 ? ' + ' + lampCount + ' × ' + LAMP_RATE + ' ₽' : '');
      byId('formula').textContent = formulaText;

      byId('perMeter').textContent = num(totalSum / size) + ' ₽';
      const priceEl = byId('price');
      const nextPrice = num(totalSum) + ' ₽';
      if (priceEl.textContent !== nextPrice) {
        pulse?.cancel();
        if (priceEl.textContent && !motion.matches && priceEl.animate) {
          pulse = priceEl.animate(
            [{ transform: 'scale(1)' }, { transform: 'scale(1.035)' }, { transform: 'scale(1)' }],
            { duration: 170, easing: 'ease-out' }
          );
        }
        priceEl.textContent = nextPrice;
      }

      description = [num(size) + ' м²', edgeLabel, 'светильников: ' + lampCount, nextPrice].join(' · ');
    } else {
      byId('lineBaseLabel').textContent = edgeLabel;
      byId('lineBaseVal').textContent = '—';
      byId('lineLampLabel').textContent = 'Точечный свет (' + lampCount + ' шт.)';
      byId('lineLampVal').textContent = '—';
      byId('formula').textContent = 'Проверьте площадь для расчёта';
      byId('perMeter').textContent = '—';
      byId('price').textContent = '—';
      description = '';
    }
  }

  function reveal(target) {
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  sizeButtons.forEach(btn => btn.addEventListener('click', () => {
    areaInput.value = btn.value;
    update();
  }));

  areaInput.addEventListener('input', update);
  slider.addEventListener('input', () => {
    areaInput.value = slider.value;
    update();
  });

  edgeButtons.forEach((button, index) => button.addEventListener('keydown', event => {
    const target = {ArrowRight: index + 1, ArrowDown: index + 1,
      ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: edgeButtons.length - 1}[event.key];
    if (typeof target !== 'number') return;
    event.preventDefault();
    const next = edgeButtons[(target + edgeButtons.length) % edgeButtons.length];
    next.click();
    next.focus({preventScroll:true});
  }));

  edgeButtons.forEach(btn => btn.addEventListener('click', () => {
    rate = Number(btn.dataset.rate);
    edgeLabel = btn.dataset.label;
    update();
  }));

  solutionButtons.forEach(btn => btn.addEventListener('click', () => {
    const targetRate = Number(btn.dataset.setEdge);
    const matched = edgeButtons.find(b => Number(b.dataset.rate) === targetRate);
    if (matched) {
      rate = targetRate;
      edgeLabel = matched.dataset.label;
      update();
      matched.focus({preventScroll:true});
    }
    byId('calc').scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth', block: 'start' });
  }));

  lampButtons.forEach(btn => btn.addEventListener('click', () => {
    lampCount = Number(btn.value);
    update();
  }));

  pickBtn.addEventListener('click', () => {
    if (!schedule.hidden) return closeSchedule();
    schedule.hidden = false;
    pickBtn.setAttribute('aria-expanded', 'true');
    reveal(byId('scheduleTitle'));
    schedule.scrollIntoView({block:'nearest',behavior:'instant'});
  });

  dayButtons.forEach(btn => btn.addEventListener('click', () => {
    selectedDay = btn.dataset.day;
    dayButtons.forEach(other => other.setAttribute('aria-pressed', String(other === btn)));
    const activeSlot = slotButtons.find(s => s.getAttribute('aria-pressed') === 'true');
    if (activeSlot && !summary.hidden) {
      byId('detail').textContent = description + '. Окно: ' + selectedDay + ', ' + activeSlot.dataset.time + '.';
    }
  }));

  slotButtons.forEach(btn => btn.addEventListener('click', () => {
    slotButtons.forEach(other => other.setAttribute('aria-pressed', String(other === btn)));
    byId('detail').textContent = description + '. Окно: ' + selectedDay + ', ' + btn.dataset.time + '.';
    summary.hidden = false;
    reveal(summary.querySelector('h4'));
    summary.scrollIntoView({block:'nearest',behavior:'instant'});
  }));

  editBtn.addEventListener('click', () => {
    closeSchedule();
    reveal(areaInput);
    byId('calc-section').scrollIntoView({ block: 'start', behavior: 'instant' });
  });

  // The shared anchor handler always requests smooth scrolling.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      if (!motion.matches) return;
      const target = byId(link.hash.slice(1));
      if (!target) return;
      event.stopImmediatePropagation();
      event.preventDefault();
      target.scrollIntoView({block:'start', behavior:'instant'});
    }, true);
  });

  // Reveal JS controls and initialize
  solutionButtons.forEach(btn => { btn.hidden = false; });
  byId('example').hidden = true;
  byId('calc').hidden = false;
  update();
})();
