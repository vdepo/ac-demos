(() => {
  'use strict';
  document.documentElement.classList.add('app-ready');

  /* 1. Herbarium category filter on plants.html */
  const filterGroup = document.querySelector('[data-herbarium-filter]');
  if (filterGroup) {
    const buttons = Array.from(filterGroup.querySelectorAll('[data-filter]'));
    const entries = Array.from(document.querySelectorAll('.plate-entry[data-category]'));

    const applyFilter = (category) => {
      buttons.forEach((btn) => {
        const active = btn.dataset.filter === category;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      entries.forEach((entry) => {
        const visible = category === 'all' || entry.dataset.category === category;
        entry.hidden = !visible;
      });
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
    });
  }

  /* 2. Interactive garden memo builder on tool.html */
  const optionsPanel = document.getElementById('options');
  if (!optionsPanel) return;

  const AREAS = {
    orchard: {
      sheet: 'Лист 01 · Плодовый сад',
      plants: 'Яблоня и малина',
      latin: 'Malus domestica · Rubus idaeus',
      plate: 'assets/orchard.svg',
      plateAlt: 'Ботанический лист 01: яблоня и малина',
      leafHref: 'plants.html#leaf0',
      tags: ['Яблоня · дерево с раскидистой кроной', 'Малина · отдельный солнечный ряд'],
      gardenQuestion:
        'Как проверить совместимость сортов яблонь и подобрать малину по сроку созревания? Назовите размеры участка и расскажите, какие сорта уже растут рядом.',
      sunByLight: {
        sun: 'На участке солнечно большую часть дня. Какие сорта яблони и малины лучше подойдут для открытого солнечного места?',
        shade: 'Часть дня участок в тени. Какие сорта яблони и малины переносят полутень и куда лучше сдвинуть ряд малины?',
        unsure: 'Я пока не знаю, сколько часов солнца на участке. В какие часы лучше проверить освещённость перед посадкой плодовых?'
      },
      prepBase: 'Измерьте свободное место под взрослую крону и запишите названия уже растущих рядом плодовых деревьев.'
    },
    flowers: {
      sheet: 'Лист 02 · Цветник',
      plants: 'Ирис и пион',
      latin: 'Iris germanica · Paeonia lactiflora',
      plate: 'assets/flowers.svg',
      plateAlt: 'Ботанический лист 02: ирис и пион',
      leafHref: 'plants.html#leaf1',
      tags: ['Ирис · стройный акцент цветника', 'Пион · пышный многолетний куст'],
      gardenQuestion:
        'Как подобрать ирис и пион по высоте и срокам цветения? Какое расстояние оставить между кустами, чтобы они не перекрывали друг друга?',
      sunByLight: {
        sun: 'Клумба на солнце большую часть дня. Какие сорта ириса и пиона лучше держат цветение на открытом солнце?',
        shade: 'Часть дня цветник в тени. Хватит ли ирису и пиону света в полутени и какие сорта лучше рассмотреть?',
        unsure: 'Я пока не знаю, сколько солнца попадает на клумбу. В какие часы лучше понаблюдать за тенью от дома и забора?'
      },
      prepBase: 'Отметьте главную точку обзора цветника (от окна или дорожки) и замерьте глубину будущей клумбы.'
    },
    trees: {
      sheet: 'Лист 03 · Озеленение',
      plants: 'Липа и туя',
      latin: 'Tilia cordata · Thuja occidentalis',
      plate: 'assets/trees.svg',
      plateAlt: 'Ботанический лист 03: липа и туя',
      leafHref: 'plants.html#leaf2',
      tags: ['Липа · тень и силуэт кроны', 'Туя · круглогодичная зелёная ограда'],
      gardenQuestion:
        'Как далеко от ограды, дорожки и построек посадить липу или тую с учётом размеров взрослого дерева?',
      sunByLight: {
        sun: 'Участок солнечный большую часть дня. Какие формы липы и туи подойдут для открытого места без подгорания хвои?',
        shade: 'Часть дня место в тени. Как липа и туя развиваются в полутени и не вытянется ли крона?',
        unsure: 'Я пока не знаю точный режим солнца у ограды. Как оценить освещённость и ветер до выбора деревьев?'
      },
      prepBase: 'Набросайте схему с отступами от забора, дорожек, проводов и подземных коммуникаций.'
    }
  };

  const ASSIST = {
    pickup: {
      deliveryQuestion:
        'Можно ли забрать саженцы самостоятельно, какой адрес выдачи и как лучше упаковать корни для перевозки?',
      prepExtra: 'Уточните габариты багажника и время работы точки выдачи до выезда.'
    },
    delivery: {
      deliveryQuestion:
        'Как организована доставка саженцев по Тамбову и области, сколько она стоит и входит ли в неё разгрузка?',
      prepExtra: 'Подготовьте ориентиры подъезда к участку и место для временного размещения саженцев в тени.'
    },
    planting: {
      deliveryQuestion:
        'Можно ли заказать доставку вместе с посадкой, как подготовить землю заранее и как поливать растения после посадки?',
      prepExtra: 'Уточните состояние почвы на месте посадки и возможность подключения воды для полива.'
    }
  };

  const state = { area: 'orchard', light: 'sun', assist: 'pickup' };

  const loadInitialState = () => {
    const hashArea = window.location.hash.replace('#', '');
    if (AREAS[hashArea]) state.area = hashArea;
  };

  const el = (id) => document.getElementById(id);

  const render = () => {
    const areaData = AREAS[state.area];
    const assistData = ASSIST[state.assist];

    optionsPanel.querySelectorAll('[data-control]').forEach((group) => {
      const key = group.dataset.control;
      group.querySelectorAll('.choice-pill').forEach((btn) => {
        const selected = btn.dataset.value === state[key];
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-pressed', String(selected));
      });
    });

    el('sheet-label').textContent = areaData.sheet;
    el('plants').textContent = areaData.plants;
    el('latin').textContent = areaData.latin;

    const plateImg = el('result-plate');
    if (plateImg) {
      plateImg.src = areaData.plate;
      plateImg.alt = areaData.plateAlt;
    }

    const tagsBox = el('plant-tags');
    if (tagsBox) {
      tagsBox.innerHTML = '';
      areaData.tags.forEach((text) => {
        const span = document.createElement('span');
        span.textContent = text;
        tagsBox.appendChild(span);
      });
    }

    el('garden').textContent = areaData.gardenQuestion;
    el('sun').textContent = areaData.sunByLight[state.light];
    el('delivery').textContent = assistData.deliveryQuestion;
    el('prep-note').textContent = `${areaData.prepBase} ${assistData.prepExtra}`;

    const herbariumLink = el('herbarium-link');
    if (herbariumLink) herbariumLink.href = areaData.leafHref;

    const status = el('copy-status');
    if (status) status.textContent = '';
  };

  optionsPanel.addEventListener('click', (event) => {
    const btn = event.target.closest('.choice-pill');
    if (!btn) return;
    const group = btn.closest('[data-control]');
    if (!group) return;
    const key = group.dataset.control;
    const value = btn.dataset.value;
    if (!key || !value || state[key] === value) return;
    state[key] = value;
    render();
  });

  const copyBtn = el('copy-memo');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const areaData = AREAS[state.area];
      const assistData = ASSIST[state.assist];
      const lines = [
        `Памятка для питомника растений в Тамбове (${areaData.sheet})`,
        `Растения для обсуждения: ${areaData.plants} (${areaData.latin})`,
        `1. ${areaData.gardenQuestion}`,
        `2. ${areaData.sunByLight[state.light]}`,
        `3. ${assistData.deliveryQuestion}`,
        `Телефон питомника: +7 903 129-41-40`
      ].join('\n');

      const status = el('copy-status');
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(lines);
        } else {
          const area = document.createElement('textarea');
          area.value = lines;
          area.setAttribute('readonly', '');
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          document.body.removeChild(area);
        }
        if (status) status.textContent = 'Памятка скопирована в буфер обмена · ничего никуда не отправлено.';
      } catch (_) {
        if (status) status.textContent = 'Не удалось скопировать автоматически — текст памятки можно выделить выше.';
      }
    });
  }

  loadInitialState();
  render();
})();
