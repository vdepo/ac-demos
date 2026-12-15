(() => {
  const finishes = [
    {
      key: 'walnut',
      title: 'Орех',
      surface: 'Тёплый шпон с рисунком волокон',
      pair: 'Светлая штукатурка, дуб или тёплый паркет',
      hardware: 'Матовая бронза или тёплая латунь',
      advice: 'Сравните направление и тон рисунка дерева на двери и на полу.'
    },
    {
      key: 'linen',
      title: 'Лён',
      surface: 'Светлая эмаль с мягкой фактурой',
      pair: 'Тёплые стены, бежевый камень, высокий плинтус',
      hardware: 'Матовая бронза или сатиновый никель',
      advice: 'Приложите образец к стене и сравните оттенки тёплого белого при разном свете.'
    },
    {
      key: 'graphite',
      title: 'Графит',
      surface: 'Глубокая матовая эмаль',
      pair: 'Контрастные светлые стены, строгий плинтус',
      hardware: 'Матовая бронза или чёрный графит',
      advice: 'Сравните тёмное полотно с плинтусом и фурнитурой — при тёплом свете оно смягчается.'
    }
  ];

  const lights = {
    day: 'Дневной свет',
    warm: 'Тёплый вечер (2700K)',
    cool: 'Пасмурный день'
  };

  const walls = {
    plaster: 'Тёплая штукатурка',
    stone: 'Известняк'
  };

  const query = new URLSearchParams(location.search);
  const initialTone = finishes.find(f => f.key === query.get('tone'));
  const initialLight = Object.prototype.hasOwnProperty.call(lights, query.get('light')) ? query.get('light') : 'day';
  const initialWall = Object.prototype.hasOwnProperty.call(walls, query.get('wall')) ? query.get('wall') : 'plaster';

  const tonesGroup = document.querySelector('#tones');
  const toneButtons = [...document.querySelectorAll('#tones button[data-finish]')];
  const lightGroup = document.querySelector('#lighting');
  const lightButtons = [...document.querySelectorAll('#lighting button[data-light]')];
  const wallGroup = document.querySelector('#walls');
  const wallButtons = [...document.querySelectorAll('#walls button[data-wall]')];

  const room = document.querySelector('.room');
  const noteEl = document.querySelector('#note');
  const specSurface = document.querySelector('#spec-surface');
  const specPair = document.querySelector('#spec-pair');
  const specHardware = document.querySelector('#spec-hardware');
  const stageCaption = document.querySelector('#stage-caption');

  const slip = document.querySelector('.swatch-slip');
  const kit = document.querySelector('.kit');

  const internalFiles = new Set(['index.html', 'measure.html', 'stores.html']);
  const navLinks = [...document.querySelectorAll('a[href]')]
    .filter(link => internalFiles.has(link.getAttribute('href')))
    .map(link => [link, link.getAttribute('href')]);

  let currentFinish = initialTone || (tonesGroup ? finishes[0] : null);
  let currentLight = initialLight;
  let currentWall = initialWall;

  const savedKit = query.get('kit');
  let packed = /^[01]{4}$/.test(savedKit) ? savedKit : '0000';

  function refreshLinks() {
    const params = new URLSearchParams();
    if (currentFinish) params.set('tone', currentFinish.key);
    if (currentLight && currentLight !== 'day') params.set('light', currentLight);
    if (currentWall && currentWall !== 'plaster') params.set('wall', currentWall);
    if (packed.includes('1')) params.set('kit', packed);
    const qs = params.toString();
    for (const [link, file] of navLinks) {
      link.href = qs ? `${file}?${qs}` : file;
    }
  }

  function updateStageCaption() {
    if (!stageCaption || !currentFinish) return;
    stageCaption.textContent = `${currentFinish.title} · ${lights[currentLight]} · ${walls[currentWall]}`;
  }

  function pickFinish(item) {
    currentFinish = item;
    toneButtons.forEach((btn, idx) => {
      btn.setAttribute('aria-pressed', String(finishes[idx] === item));
    });
    if (room) {
      room.dataset.finish = item.key;
    }
    if (noteEl) {
      noteEl.textContent = `${item.title}. ${item.advice}`;
    }
    if (specSurface) specSurface.textContent = item.surface;
    if (specPair) specPair.textContent = item.pair;
    if (specHardware) specHardware.textContent = item.hardware;
    updateStageCaption();
    refreshLinks();
  }

  function pickLight(mode) {
    currentLight = mode;
    lightButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.light === mode));
    });
    if (room) room.dataset.light = mode;
    updateStageCaption();
    refreshLinks();
  }

  function pickWall(mode) {
    currentWall = mode;
    wallButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.wall === mode));
    });
    if (room) room.dataset.wall = mode;
    updateStageCaption();
    refreshLinks();
  }

  if (tonesGroup && toneButtons.length) {
    toneButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => pickFinish(finishes[idx]));
    });
    pickFinish(currentFinish);
    tonesGroup.hidden = false;
  }

  if (lightGroup && lightButtons.length) {
    lightButtons.forEach(btn => {
      btn.addEventListener('click', () => pickLight(btn.dataset.light));
    });
    pickLight(currentLight);
    lightGroup.hidden = false;
  }

  if (wallGroup && wallButtons.length) {
    wallButtons.forEach(btn => {
      btn.addEventListener('click', () => pickWall(btn.dataset.wall));
    });
    pickWall(currentWall);
    wallGroup.hidden = false;
  }

  // Блок выбранного оттенка на внутренних страницах
  if (slip && initialTone) {
    slip.hidden = false;
    slip.dataset.finish = initialTone.key;
    const chosenEl = document.querySelector('#chosen');
    if (chosenEl) chosenEl.textContent = initialTone.title;
    const metaEl = document.querySelector('#chosen-meta');
    if (metaEl) {
      metaEl.textContent = `${initialTone.surface} · ${lights[currentLight]}`;
    }
  }

  // Интерактивный чек-лист на measure.html
  if (kit) {
    const items = [...kit.querySelectorAll('input[type="checkbox"]')];
    const output = kit.querySelector('output');
    const progressBar = kit.querySelector('.kit-progress-bar');
    const copyBtn = document.querySelector('#copy-checklist');
    const copyStatus = document.querySelector('#copy-status');

    items.forEach((box, idx) => {
      box.checked = packed[idx] === '1';
    });

    function updateKit() {
      packed = items.map(box => (box.checked ? '1' : '0')).join('');
      const done = items.filter(box => box.checked).length;
      if (output) {
        output.textContent = `Собрано: ${done} из ${items.length}`;
      }
      if (progressBar) {
        progressBar.style.width = `${Math.round((done / items.length) * 100)}%`;
      }
      refreshLinks();
    }

    kit.addEventListener('change', updateKit);
    updateKit();
    kit.hidden = false;

    if (copyBtn && copyStatus) {
      copyBtn.addEventListener('click', async () => {
        const lines = [
          'Памятка к замеру дверей (Булат, Тамбов):',
          currentFinish ? `Выбранный оттенок в примерке: ${currentFinish.title}` : 'Оттенок из примерки: не выбран',
          ...items.map(box => {
            const labelText = box.parentElement ? box.parentElement.textContent.trim() : '';
            return `${box.checked ? '[x]' : '[ ]'} ${labelText}`;
          })
        ];
        const text = lines.join('\n');
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            copyStatus.textContent = 'Памятка скопирована в буфер обмена. Ничего не отправлено.';
          } else {
            copyStatus.textContent = 'Скопируйте пункты вручную. Ничего не отправлено.';
          }
        } catch {
          copyStatus.textContent = 'Доступ к буферу ограничен браузером. Ничего не отправлено.';
        }
      });
    }
  }

  // Копирование адресов на stores.html
  const copyAddressButtons = [...document.querySelectorAll('[data-copy-address]')];
  if (copyAddressButtons.length) {
    copyAddressButtons.forEach(btn => {
      btn.addEventListener('click', async () => {
        const addr = btn.getAttribute('data-copy-address') || '';
        const statusId = btn.getAttribute('data-status-target');
        const statusEl = statusId ? document.getElementById(statusId) : null;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(addr);
            if (statusEl) {
              statusEl.textContent = 'Адрес скопирован. Ничего не отправлено.';
            }
          } else if (statusEl) {
            statusEl.textContent = 'Выделите адрес выше вручную. Ничего не отправлено.';
          }
        } catch {
          if (statusEl) {
            statusEl.textContent = 'Не удалось скопировать автоматически. Ничего не отправлено.';
          }
        }
      });
    });
  }

  refreshLinks();
})();
