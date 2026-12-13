(() => {
  'use strict';

  const byId = id => document.getElementById(id);

  const areaInput = byId('area');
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

    byId('rate').textContent = num(rate) + ' ₽ за м²';

    sizeButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(valid && Number(btn.value) === size));
    });

    edgeButtons.forEach(btn => {
      btn.setAttribute('aria-checked', String(Number(btn.dataset.rate) === rate));
    });

    solutionCards.forEach(card => {
      card.classList.toggle('is-active', Number(card.dataset.profile) === rate);
    });

    lampButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(Number(btn.value) === lampCount));
    });

    areaInput.setAttribute('aria-invalid', String(!valid));
    pickBtn.disabled = !valid;
    byId('error').textContent = valid ? '' : 'Введите площадь от 5 до 500 м², например 18,5.';

    if (valid) {
      const baseSum = Math.round(size * rate);
      const lampSum = lampCount * LAMP_RATE;
      const totalSum = baseSum + lampSum;

      byId('lineBaseLabel').textContent = edgeLabel + ' (' + num(size) + ' м²)';
      byId('lineBaseVal').textContent = num(baseSum) + ' ₽';
      byId('lineLampLabel').textContent = lampCount > 0 ? 'Точечный свет (' + lampCount + ' шт.)' : 'Точечный свет';
      byId('lineLampVal').textContent = lampCount > 0 ? num(lampSum) + ' ₽' : '0 ₽';

      const formulaText = num(size) + ' м² × ' + num(rate) + ' ₽' + (lampCount > 0 ? ' + ' + lampCount + ' × ' + LAMP_RATE + ' ₽' : '');
      byId('formula').textContent = formulaText;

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
    }
    byId('calc-section').scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth', block: 'start' });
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
  }));

  editBtn.addEventListener('click', () => {
    closeSchedule();
    reveal(areaInput);
    byId('calc-section').scrollIntoView({ block: 'start', behavior: 'instant' });
  });

  // Reveal JS controls and initialize
  solutionButtons.forEach(btn => { btn.hidden = false; });
  byId('example').hidden = true;
  byId('calc').hidden = false;
  update();
})();
