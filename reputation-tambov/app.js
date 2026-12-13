(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const gallery = byId('gallery');
  const area = byId('area');
  const less = byId('less');
  const more = byId('more');
  const presets = [...document.querySelectorAll('.presets button')];
  const amount = byId('amount');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pulse;
  motion.addEventListener?.('change', () => pulse?.cancel());
  const formatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
  const format = n => formatter.format(n);
  const styles = [...gallery.querySelectorAll('input[type="radio"]')].map(input => {
    const card = input.closest('.scene');
    const rateText = byId('rate-' + input.value).textContent.split('₽')[0];
    return {
      input, card,
      name: card.querySelector('.style').textContent,
      description: card.querySelector('.description').textContent,
      rate: Number(rateText.replace(/\s/g, ''))
    };
  });

  // Both the comparison and the estimate read the displayed card prices.
  const rateList = byId('rateList');
  for (const style of styles) {
    const row = document.createElement('div');
    const name = document.createElement('dt');
    const rate = document.createElement('dd');
    name.textContent = style.name;
    rate.textContent = format(style.rate) + ' ₽/м²';
    row.append(name, rate);
    rateList.append(row);
  }
  rateList.hidden = false;

  // Keep the area in hundredths of a square metre, never parse a partial value.
  const min = 100;
  const max = 30000;
  function hundredths() {
    const value = area.value.trim();
    if (!/^\d{1,3}(?:[.,]\d{1,2})?$/.test(value)) return null;
    const [whole, fraction = ''] = value.split(/[.,]/);
    const n = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
    return n >= min && n <= max ? n : null;
  }

  let lastState;
  function update() {
    const style = styles.find(item => item.input.checked);
    if (!style) return;
    const size = hundredths();
    const state = style.input.value + ':' + (size ?? (area.value.trim() ? 'invalid' : 'empty'));
    if (state === lastState) return;
    lastState = state;
    for (const button of presets) {
      button.setAttribute('aria-pressed', String(size === Number(button.value) * 100));
    }
    for (const item of styles) item.card.classList.toggle('active', item === style);
    byId('choice').textContent = style.name;
    byId('effect').textContent = style.description;
    byId('selectedName').textContent = style.name + '. ';
    const invalid = size === null;
    area.setAttribute('aria-invalid', String(invalid));
    less.disabled = invalid || size === min;
    more.disabled = invalid || size === max;
    byId('error').hidden = !invalid;
    byId('error').textContent = invalid
      ? (area.value.trim() ? 'Введите от 1 до 300 м², до двух знаков после запятой.' : 'Укажите площадь комнаты.')
      : '';
    const nextAmount = invalid ? '—' : format(Math.round(size * style.rate / 100)) + ' ₽';
    const animate = amount.textContent && !invalid && amount.textContent !== nextAmount;
    amount.textContent = nextAmount;
    pulse?.cancel();
    if (animate && !motion.matches && amount.animate) {
      pulse = amount.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.045)' }, { transform: 'scale(1)' }],
        { duration: 180, easing: 'ease-out' }
      );
    }
    const formula = byId('formula');
    if (invalid) {
      formula.textContent = '';
    } else {
      const rate = document.createElement('span');
      rate.textContent = format(style.rate) + ' ₽/м²';
      formula.replaceChildren(format(size / 100) + ' м² × ', rate);
    }
  }

  function step(delta) {
    const size = hundredths();
    if (size === null) return;
    const next = Math.min(max, Math.max(min, size + delta * 100));
    area.value = format(next / 100);
    update();
  }

  for (const button of presets) {
    button.addEventListener('click', () => {
      area.value = button.value;
      update();
    });
  }
  area.addEventListener('input', update);
  area.addEventListener('change', update);
  less.addEventListener('click', () => step(-1));
  more.addEventListener('click', () => step(1));
  gallery.addEventListener('change', update);
  window.addEventListener('pageshow', update);
  byId('guide').textContent = 'Выберите потолок и укажите площадь.';
  for (const item of styles) item.input.hidden = false;
  update();
  gallery.classList.add('ready');
  byId('calculator').hidden = false;
})();
