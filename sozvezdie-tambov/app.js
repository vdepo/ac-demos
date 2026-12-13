(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const area = byId('area'), edge = byId('edge'), pick = byId('pick');
  const schedule = byId('schedule'), summary = byId('summary');
  const sizes = document.querySelectorAll('.sizes button');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pulse;
  motion.addEventListener?.('change', () => { if (motion.matches) pulse?.cancel(); });
  const lamps = document.querySelectorAll('.lamps button');
  const slots = document.querySelectorAll('.slots button');
  const figures = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 2});
  const number = n => figures.format(n);
  let count = 4;
  let description = '';

  function closeSchedule() {
    schedule.hidden = summary.hidden = true;
    pick.setAttribute('aria-expanded', 'false');
    slots.forEach(slot => slot.setAttribute('aria-pressed', 'false'));
    byId('detail').textContent = '';
  }

  function update() {
    closeSchedule();
    const raw = area.value.trim();
    const size = /^\d{1,3}([.,]\d{1,2})?$/.test(raw) ? Number(raw.replace(',', '.')) : NaN;
    const valid = size >= 5 && size <= 500;
    const rate = Number(edge.value);
    byId('rate').textContent = rate + ' ₽ за м²';
    byId('rim').setAttribute('fill', rate === 600 ? '#81a6dd' : '#162842');
    sizes.forEach(button => button.setAttribute('aria-pressed', String(valid && Number(button.value) === size)));
    lamps.forEach(button => button.setAttribute('aria-pressed', String(Number(button.value) === count)));
    document.querySelectorAll('#spots use').forEach((lamp, index) => {
      lamp.setAttribute('opacity', index < count ? '1' : '0');
    });
    byId('roomTitle').textContent = 'Схема потолка: ' + edge.selectedOptions[0].textContent + '. Точечных светильников: ' + count;
    area.setAttribute('aria-invalid', String(!valid));
    pick.disabled = !valid;
    byId('error').textContent = valid ? '' : 'Введите площадь от 5 до 500 м², например 18,5.';
    const formula = valid ? number(size) + ' м² × ' + rate + ' ₽ + ' + count + ' × 350 ₽' : 'Итог';
    const price = valid ? number(size * rate + count * 350) + ' ₽' : '—';
    if (byId('formula').textContent !== formula) byId('formula').textContent = formula;
    const total = byId('price');
    if (total.textContent !== price) {
      pulse?.cancel();
      if (valid && total.textContent && !motion.matches && total.animate) {
        pulse = total.animate([
          { transform: 'scale(1)' },
          { transform: 'scale(1.045)', color: '#1449cc' },
          { transform: 'scale(1)' }
        ], {duration: 180, easing: 'ease-out'});
      }
      total.textContent = price;
    }
    description = valid ? [number(size) + ' м²', edge.selectedOptions[0].textContent, 'точек света: ' + count, price].join(' · ') : '';
  }

  function reveal(target) {
    target.focus({preventScroll: true});
    target.scrollIntoView({block: 'nearest', behavior: 'instant'});
  }
  sizes.forEach(button => button.addEventListener('click', () => {
    area.value = button.value;
    update();
  }));
  area.addEventListener('input', update);
  edge.addEventListener('change', update);
  lamps.forEach(button => button.addEventListener('click', () => {
    count = Number(button.value);
    update();
  }));
  pick.addEventListener('click', () => {
    if (!schedule.hidden) return closeSchedule();
    schedule.hidden = false;
    pick.setAttribute('aria-expanded', 'true');
    reveal(byId('scheduleTitle'));
    schedule.scrollIntoView({block: 'nearest', behavior: 'instant'});
  });
  slots.forEach(slot => slot.addEventListener('click', () => {
    slots.forEach(other => other.setAttribute('aria-pressed', String(slot === other)));
    byId('detail').textContent = description + '. ' + slot.textContent + '.';
    summary.hidden = false;
    reveal(summary.querySelector('h3'));
    const block = schedule.offsetHeight <= window.innerHeight ? schedule : summary;
    block.scrollIntoView({block: 'nearest', behavior: 'instant'});
  }));
  byId('edit').addEventListener('click', () => {
    closeSchedule();
    reveal(area);
    byId('calc').scrollIntoView({block:'start', behavior:'instant'});
  });
  update();
  byId('caption').hidden = false;
  byId('example').hidden = true;
  byId('calc').hidden = false;
})();
