(() => {
  /* 1. Interactive ISO 216 format comparison on index.html */
  const explorer = document.querySelector('[data-format-explorer]');
  if (explorer) {
    const formatInfo = {
      'А4': {
        title: 'Формат А4 — 210 × 297 мм',
        share: 'Целый лист (1/1)',
        desc: 'Подходит для подробного прайса, афиши на дверь, меню или схемы проезда. Много места для таблиц и крупного текста.',
        linkLabel: 'Собрать бриф на листовку А4',
        href: 'tool.html?product=leaflet&format=%D0%904#leaflet'
      },
      'А5': {
        title: 'Формат А5 — 148 × 210 мм',
        share: '1/2 листа А4',
        desc: 'Удобный формат для программы мероприятия, рекламного флаера или меню доставки. Помещается в сумку и хорошо читается с обеих сторон.',
        linkLabel: 'Собрать бриф на листовку А5',
        href: 'tool.html?product=leaflet&format=%D0%905#leaflet'
      },
      'А6': {
        title: 'Формат А6 — 105 × 148 мм',
        share: '1/4 листа А4',
        desc: 'Компактный вкладыш в заказ, купон или пригласительный. Удобно раздавать в руки — оставьте на макете главное предложение и крупный контакт.',
        linkLabel: 'Собрать бриф на листовку А6',
        href: 'tool.html?product=leaflet&format=%D0%906#leaflet'
      }
    };

    const tabs = Array.from(explorer.querySelectorAll('[data-pick-format]'));
    const zones = Array.from(explorer.querySelectorAll('[data-zone]'));
    const titleEl = document.getElementById('fdTitle');
    const shareEl = document.getElementById('fdShare');
    const descEl = document.getElementById('fdDesc');
    const linkEl = document.getElementById('fdLink');
    const linkLabelEl = document.getElementById('fdLinkLabel');

    function selectFormat(code) {
      const info = formatInfo[code];
      if (!info) return;
      tabs.forEach((btn) => {
        const active = btn.dataset.pickFormat === code;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      zones.forEach((zone) => {
        zone.classList.toggle('is-active', zone.dataset.zone === code);
      });
      if (titleEl) titleEl.textContent = info.title;
      if (shareEl) shareEl.textContent = info.share;
      if (descEl) descEl.textContent = info.desc;
      if (linkEl) linkEl.setAttribute('href', info.href);
      if (linkLabelEl) linkLabelEl.textContent = info.linkLabel;
    }

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => selectFormat(btn.dataset.pickFormat));
    });
    zones.forEach((zone) => {
      zone.addEventListener('click', () => selectFormat(zone.dataset.zone));
    });
  }

  /* 2. Interactive print brief builder on tool.html */
  const get = (id) => document.getElementById(id);
  const panel = get('settings');
  if (!panel) return;

  const productKeys = ['box', 'leaflet', 'sticker', 'calendar'];
  const sizes = [
    ['Нужен совет', '100 × 100 × 50 мм', '200 × 150 × 100 мм'],
    ['А5', 'А6', 'А4', 'Нужен совет'],
    ['Круг, 40 мм', '50 × 70 мм', 'Нужен совет'],
    ['Карманный', 'Настольный домик', 'Нужен совет']
  ];
  const formatDimensions = {
    'А4': 'А4 (210 × 297 мм)',
    'А5': 'А5 (148 × 210 мм)',
    'А6': 'А6 (105 × 148 мм)'
  };
  const tips = [
    'Попросите развёртку под размер изделия, до того как разместите текст.',
    'Укажите число сторон и уточните, нужен ли сгиб.',
    'Уточните тип поверхности и условия использования.',
    'Для настольного варианта уточните размер основания и число листов.'
  ];
  const questions = [
    'Есть ли развёртка под этот размер?',
    'Как изменится цена при печати с двух сторон?',
    'Какую основу посоветуете для наклеек?',
    'Какие варианты бумаги и крепления доступны?'
  ];

  const item = get('product');
  const size = get('format');
  const qty = get('count');
  const artwork = get('artwork');
  const button = get('copy');
  const resetBtn = get('reset');
  const proof = get('result');
  const statusEl = get('status');
  const qtyError = get('qtyError');
  const helpEl = get('help');
  const productPills = get('productPills');
  const formatChips = get('formatChips');
  const qtyChips = get('qtyChips');
  const sumProduct = get('sumProduct');
  const sumFormat = get('sumFormat');
  const sumQty = get('sumQty');

  function syncProductPills() {
    if (!productPills) return;
    productPills.querySelectorAll('[data-product-index]').forEach((btn) => {
      const active = Number(btn.dataset.productIndex) === item.selectedIndex;
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function renderFormatChips() {
    if (!formatChips) return;
    const options = sizes[item.selectedIndex];
    formatChips.replaceChildren(
      ...options.map((label) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chip-btn';
        btn.textContent = label;
        btn.setAttribute('aria-pressed', String(size.value === label));
        btn.addEventListener('click', () => {
          size.value = label;
          update();
        });
        return btn;
      })
    );
  }

  function syncFormatChips() {
    if (!formatChips) return;
    formatChips.querySelectorAll('.chip-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.textContent === size.value));
    });
  }

  function syncQtyChips(validQty) {
    if (!qtyChips) return;
    qtyChips.querySelectorAll('[data-qty]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(validQty === Number(btn.dataset.qty)));
    });
  }

  function chooseSize(preferredFormat) {
    const list = sizes[item.selectedIndex];
    size.replaceChildren(...list.map((label) => new Option(label, label)));
    if (preferredFormat && list.includes(preferredFormat)) {
      size.value = preferredFormat;
    }
    if (helpEl) {
      helpEl.textContent = tips[item.selectedIndex] + ' Размеры приведены для примера.';
    }
    syncProductPills();
    renderFormatChips();
  }

  function persistState() {
    try {
      const params = new URLSearchParams();
      params.set('product', productKeys[item.selectedIndex]);
      params.set('format', size.value);
      if (qty.value !== '') params.set('qty', qty.value);
      params.set('artwork', artwork.value);
      const nextUrl = `${location.pathname}?${params.toString()}#${productKeys[item.selectedIndex]}`;
      history.replaceState(null, '', nextUrl);
    } catch {
      /* ignore history restrictions in sandboxed environments */
    }
  }

  function update() {
    if (statusEl) statusEl.textContent = 'Ничего не отправлено · демо-режим';

    const raw = qty.value.trim();
    const num = Number(raw);
    const isZero = raw !== '' && num === 0;
    const ok = raw !== '' && Number.isInteger(num) && num >= 1 && num <= 1000000;

    button.disabled = !ok;
    qty.setAttribute('aria-invalid', String(!ok));
    if (qtyError) {
      qtyError.hidden = ok;
      qtyError.textContent = isZero
        ? 'Нулевой тираж не печатается. Введите целое число от 1 до 1 000 000, например 500.'
        : 'Введите целое число от 1 до 1 000 000, например 500.';
    }

    const displayFormat = formatDimensions[size.value] || size.value;

    if (sumProduct) sumProduct.textContent = item.value;
    if (sumFormat) sumFormat.textContent = displayFormat;
    if (sumQty) sumQty.textContent = ok ? `${num.toLocaleString('ru-RU')} шт.` : 'Укажите тираж';

    syncFormatChips();
    syncQtyChips(ok ? num : -1);

    proof.textContent = ok
      ? [
          'Добрый день! Хочу уточнить стоимость печати.',
          `Изделие: ${item.value.toLowerCase()}.`,
          `Размер или формат: ${displayFormat}.`,
          `Тираж: ${num} шт.`,
          `Макет: ${artwork.value.toLowerCase()}.`,
          `${questions[item.selectedIndex]} Когда можно получить тираж?`
        ].join('\n')
      : 'Подсказка: тираж должен быть целым числом от 1 до 1 000 000 (например, 500). При нулевом тираже запрос не формируется.';

    persistState();
  }

  if (productPills) {
    productPills.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-product-index]');
      if (!btn) return;
      item.selectedIndex = Number(btn.dataset.productIndex);
      chooseSize();
      update();
    });
  }

  if (qtyChips) {
    qtyChips.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-qty]');
      if (!btn) return;
      qty.value = btn.dataset.qty;
      update();
    });
  }

  panel.addEventListener('input', (e) => {
    if (e.target === item) chooseSize();
    update();
  });

  panel.addEventListener('change', (e) => {
    if (e.target === item) chooseSize();
    update();
  });

  button.addEventListener('click', async () => {
    if (button.disabled) return;
    const value = proof.textContent;
    try {
      await navigator.clipboard.writeText(value);
      if (value === proof.textContent && statusEl) {
        statusEl.textContent = 'Бриф скопирован. Ничего не отправлено';
      }
    } catch {
      const r = document.createRange();
      r.selectNodeContents(proof);
      const s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
      if (statusEl) {
        statusEl.textContent = 'Текст выделен. Выберите «Копировать». Ничего не отправлено';
      }
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      item.selectedIndex = 0;
      qty.value = '100';
      artwork.selectedIndex = 0;
      chooseSize();
      update();
      if (statusEl) statusEl.textContent = 'Параметры сброшены. Ничего не отправлено';
    });
  }

  // Restore initial state from query params or hash
  const params = new URLSearchParams(location.search);
  const paramProduct = params.get('product');
  const hashProduct = location.hash.slice(1);
  const presetIndex = productKeys.indexOf(paramProduct || hashProduct);
  if (presetIndex >= 0) item.selectedIndex = presetIndex;

  const paramQty = params.get('qty');
  if (paramQty !== null) qty.value = paramQty;

  const paramArtwork = params.get('artwork');
  if (paramArtwork) {
    const match = Array.from(artwork.options).find((o) => o.value === paramArtwork);
    if (match) artwork.value = paramArtwork;
  }

  chooseSize(params.get('format'));
  update();
  panel.hidden = false;
  button.hidden = false;
  if (resetBtn) resetBtn.hidden = false;
})();
