(() => {
  'use strict';

  const STORAGE_KEY = 'novinka_care_state_v1';

  const SYMBOLS = {
    dryclean: {
      title: 'Профессиональная чистка (P)',
      svg: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="16" cy="16" r="12"/><text x="16" y="21" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor" stroke="none">P</text></svg>'
    },
    wash: {
      title: 'Бережная обработка',
      svg: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10l3.5 14h17L28 10"/><path d="M6.5 14.5q3.2-3 6.3 0t6.4 0 6.3 0"/><line x1="8" y1="28" x2="24" y2="28"/></svg>'
    },
    iron: {
      title: 'Контроль температуры',
      svg: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 23h22l-2.5-9.5H12.5C8.5 13.5 6 17 5 23z"/><path d="M12 13.5L14 8h10"/><circle cx="15" cy="18.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="20" cy="18.5" r="1.2" fill="currentColor" stroke="none"/></svg>'
    },
    nobleech: {
      title: 'Без домашнего отбеливания',
      svg: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 5L28 26H4L16 5z"/><line x1="6" y1="8" x2="26" y2="26"/><line x1="26" y1="8" x2="6" y2="26"/></svg>'
    },
    flatdry: {
      title: 'Бережная сушка',
      svg: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="5" width="22" height="22" rx="3"/><line x1="10" y1="16" x2="22" y2="16"/></svg>'
    }
  };

  const ITEMS = {
    suit: {
      title: 'Костюмы и одежда',
      subtitle: 'Пиджаки, брюки, юбки, пальто',
      code: 'ЯРЛЫК · КОСТЮМ / ОДЕЖДА',
      symbols: ['dryclean', 'iron', 'nobleech'],
      summary: 'Подготовьте обе части комплекта вместе и проверьте все карманы. Если на локтях или лацканах появился блеск ткани — покажите это приёмщику.',
      checklist: [
        'Проверьте внутренние и внешние карманы, выньте булавки и чеки.',
        'Если пиджак и брюки из одного комплекта — сдайте их вместе, чтобы оттенок остался единым.',
        'Отметьте свежие пятна и вспомните, чем их уже пробовали обрабатывать.'
      ],
      courierTip: 'Для курьера в Тамбове удобно подготовить вещи в чехле или на плечиках — условия и время забора уточните по телефону.',
      pickupTip: 'В пункте приёма осмотрите с приёмщиком пуговицы, подкладку и ярлык состава; способ чистки и срок назовут на месте.'
    },
    carpet: {
      title: 'Ковры и паласы',
      subtitle: 'Ковры, паласы, дорожки',
      code: 'ЯРЛЫК · КОВРЫ И ПАЛАСЫ',
      symbols: ['wash', 'flatdry', 'nobleech'],
      summary: 'Измерьте длину и ширину ковра, отметьте участки с пятнами и обратите внимание на состояние бахромы и клеевой основы.',
      checklist: [
        'Измерьте ковёр (длина × ширина) и сфотографируйте изнанку и крупный план ворса.',
        'Отдельно отметьте участки с пятнами, запахом или ослабленной бахромой.',
        'Не трите сложные пятна бытовым отбеливателем до осмотра технологом.'
      ],
      courierTip: 'Курьер может забрать ковёр по Тамбову: по телефону уточните габариты, как свернуть изделие ворсом внутрь и время приезда.',
      pickupTip: 'Если везёте ковёр в пункт приёма сами, сверните его рулоном ворсом внутрь и уточните по телефону часы работы выбранного пункта.'
    },
    curtains: {
      title: 'Шторы и портьеры',
      subtitle: 'Шторы, тюль, ламбрекены',
      code: 'ЯРЛЫК · ШТОРЫ И ПОРТЬЕРЫ',
      symbols: ['dryclean', 'wash', 'iron'],
      summary: 'Снимите все крючки, кольца и магнитные подхваты. Если на шторах есть шторная лента или подкладка блэкаут — предупредите приёмщика.',
      checklist: [
        'Уберите металлические и пластиковые крючки, зажимы и съёмные кисти.',
        'Проверьте бирку состава: натуральный лён, бархат и блэкаут требуют разного режима.',
        'Осмотрите нижний край на следы пыли, влаги или зацепок.'
      ],
      courierTip: 'Аккуратно сложите полотна по сгибам в чистый пакет для передачи курьеру — время забора и обратной доставки согласуйте по телефону.',
      pickupTip: 'В пункте приёма приёмщик проверит тип ткани и подкладки, чтобы подобрать сухую чистку или аквачистку без усадки.'
    },
    leather: {
      title: 'Кожа и мех',
      subtitle: 'Дублёнки, кожаные куртки, шубы',
      code: 'ЯРЛЫК · КОЖА И МЕХ',
      symbols: ['dryclean', 'flatdry', 'nobleech'],
      summary: 'Покажите потёртости на манжетах, воротнике и краях карманов, а также вставки из другого материала и несъёмную фурнитуру.',
      checklist: [
        'Проверьте, снимаются ли меховой воротник, пояс и декоративная фурнитура.',
        'Обратите внимание на потёртости и заломы на рукавах и карманах.',
        'Уточните у приёмщика, как может повести себя оттенок кожи после чистки.'
      ],
      courierTip: 'Для вывоза курьером по Тамбову храните изделие без плотного перегиба в дышащем чехле; детали забора уточните по телефону.',
      pickupTip: 'В пункте приёма специалист оценит толщину выделки и состояние мездры перед тем, как назвать цену и срок.'
    },
    dress: {
      title: 'Платья',
      subtitle: 'Свадебные, вечерние, деликатные',
      code: 'ЯРЛЫК · ДЕЛИКАТНЫЕ ПЛАТЬЯ',
      symbols: ['dryclean', 'nobleech', 'flatdry'],
      summary: 'Осмотрите подол, проверьте крепление бусин, пайеток и кружева. Заранее назовите дату события, к которой понадобится платье.',
      checklist: [
        'Проверьте, снимаются ли пояс, шлейф, броши и съёмные декоративные элементы.',
        'Осмотрите подол и подкладку на предмет зацепок и следов напитков.',
        'Назовите приёмщику дату, к которой платье должно быть готово.'
      ],
      courierTip: 'Передавайте платье курьеру в чехле, отдельно упаковав съёмный пояс или аксессуары; время визита уточните по телефону.',
      pickupTip: 'В пункте приёма удобно вместе с приёмщиком зафиксировать состояние декора и договориться, что сдаётся вместе с платьем.'
    },
    linen: {
      title: 'Домашний текстиль',
      subtitle: 'Пледы, подушки, одеяла',
      code: 'ЯРЛЫК · ДОМАШНИЙ ТЕКСТИЛЬ',
      symbols: ['wash', 'flatdry', 'iron'],
      summary: 'Для одеял и подушек важны не только размеры, но и состав наполнителя на ярлыке (пух, шерсть, синтетика).',
      checklist: [
        'Найдите на ярлыке состав наполнителя и чехла — или сообщите, если ярлык срезан.',
        'Проверьте целостность швов, чтобы наполнитель не выбивался при обработке.',
        'Уточните, нужно ли сдавать съёмный чехол отдельно от основного изделия.'
      ],
      courierTip: 'Объёмные пледы и одеяла удобно передать курьеру по Тамбову — уточните условия вывоза и возврата по телефону.',
      pickupTip: 'При сдаче в пункте приёма сложите текстиль в сумку или пакет; перед поездкой уточните часы работы выбранного пункта.'
    }
  };

  const POINTS = [
    {
      id: 0,
      short: 'Авиационная, 153',
      full: 'Тамбов, ул. Авиационная, 153',
      note: 'Центральный приёмный пункт · Перед поездкой уточните часы работы по телефону.',
      map: 'https://yandex.ru/maps/?text=%D0%A2%D0%B0%D0%BC%D0%B1%D0%BE%D0%B2%2C%20%D1%83%D0%BB.%20%D0%90%D0%B2%D0%B8%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%BD%D0%B0%D1%8F%2C%20153'
    },
    {
      id: 1,
      short: 'Коммунальная, 21А',
      full: 'Тамбов, ул. Коммунальная, 21А',
      note: 'Пункт приёма в Тамбове · Перед поездкой уточните часы работы по телефону.',
      map: 'https://yandex.ru/maps/?text=%D0%A2%D0%B0%D0%BC%D0%B1%D0%BE%D0%B2%2C%20%D1%83%D0%BB.%20%D0%9A%D0%BE%D0%BC%D0%BC%D1%83%D0%BD%D0%B0%D0%BB%D1%8C%D0%BD%D0%B0%D1%8F%2C%2021%D0%90'
    },
    {
      id: 2,
      short: 'Астраханская, 14',
      full: 'Тамбов, ул. Астраханская, 14',
      note: 'Пункт приёма в Тамбове · Перед поездкой уточните часы работы по телефону.',
      map: 'https://yandex.ru/maps/?text=%D0%A2%D0%B0%D0%BC%D0%B1%D0%BE%D0%B2%2C%20%D1%83%D0%BB.%20%D0%90%D1%81%D1%82%D1%80%D0%B0%D1%85%D0%B0%D0%BD%D1%81%D0%BA%D0%B0%D1%8F%2C%2014'
    }
  ];

  function loadInitialState() {
    const state = { item: 'suit', mode: 'courier', point: 0 };

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        if (ITEMS[saved.item]) state.item = saved.item;
        if (saved.mode === 'courier' || saved.mode === 'pickup') state.mode = saved.mode;
        if (Number.isInteger(saved.point) && POINTS[saved.point]) state.point = saved.point;
      }
    } catch (_) {
      /* ignore storage errors */
    }

    const params = new URLSearchParams(window.location.search);
    const qItem = params.get('item');
    const qMode = params.get('mode');
    const qPoint = params.get('point');

    if (qItem && ITEMS[qItem]) state.item = qItem;
    if (qMode === 'courier' || qMode === 'pickup') state.mode = qMode;
    if (qPoint !== null) {
      const idx = Number.parseInt(qPoint, 10);
      if (Number.isInteger(idx) && POINTS[idx]) state.point = idx;
    }

    const hashKey = window.location.hash.replace(/^#/, '');
    if (hashKey && ITEMS[hashKey]) {
      state.item = hashKey;
    }

    return state;
  }

  function saveState(state, syncUrl) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      /* ignore storage errors */
    }

    if (syncUrl && window.history && typeof window.history.replaceState === 'function') {
      const url = new URL(window.location.href);
      url.searchParams.set('item', state.item);
      url.searchParams.set('mode', state.mode);
      if (state.mode === 'pickup') {
        url.searchParams.set('point', String(state.point));
      } else {
        url.searchParams.delete('point');
      }
      url.hash = '';
      window.history.replaceState(null, '', url.pathname + url.search);
    }
  }

  function initWidget(root) {
    const isFullTool = root.getAttribute('data-care-tool') === 'full';
    const state = loadInitialState();

    const itemButtons = Array.from(root.querySelectorAll('[data-item]'));
    const modeButtons = Array.from(root.querySelectorAll('[data-mode]'));
    const pointButtons = Array.from(root.querySelectorAll('[data-point]'));
    const pointWrap = root.querySelector('[data-point-wrap]');

    const elCode = root.querySelector('[data-tag-code]');
    const elSymbols = root.querySelector('[data-tag-symbols]');
    const elTitle = root.querySelector('[data-tag-title]');
    const elSummary = root.querySelector('[data-tag-summary]');
    const elChecklist = root.querySelector('[data-tag-checklist]');
    const elModeBadge = root.querySelector('[data-tag-mode-badge]');
    const elAddress = root.querySelector('[data-tag-address]');
    const elModeTip = root.querySelector('[data-tag-mode-tip]');
    const elModeNote = root.querySelector('[data-tag-mode-note]');
    const elMapLink = root.querySelector('[data-tag-map]');
    const elFullLink = root.querySelector('[data-full-tool-link]');
    const elCopyBtn = root.querySelector('[data-copy-memo]');
    const elCopyStatus = root.querySelector('[data-copy-status]');

    let copyTimer = null;

    function buildPlainMemo() {
      const data = ITEMS[state.item];
      const pt = POINTS[state.point];
      const deliveryLine = state.mode === 'courier'
        ? 'Способ сдачи: Курьер по Тамбову (+7 (4752) 44-24-48)'
        : 'Способ сдачи: Пункт приёма — ' + pt.full;
      const tipLine = state.mode === 'courier' ? data.courierTip : data.pickupTip;
      return [
        'Еврохимчистка «Новинка» — Памятка перед сдачей (Демо)',
        'Вещь: ' + data.title,
        deliveryLine,
        '',
        'Что проверить:',
        ...data.checklist.map((c, i) => (i + 1) + '. ' + c),
        '',
        tipLine,
        'Телефон: +7 (4752) 44-24-48'
      ].join('\n');
    }

    function render() {
      const data = ITEMS[state.item] || ITEMS.suit;
      const pt = POINTS[state.point] || POINTS[0];
      const isCourier = state.mode === 'courier';

      itemButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-item') === state.item));
      });

      modeButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-mode') === state.mode));
      });

      pointButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(Number(btn.getAttribute('data-point')) === state.point));
      });

      if (pointWrap) {
        pointWrap.hidden = isCourier;
      }

      if (elCode) elCode.textContent = data.code;

      if (elSymbols) {
        elSymbols.innerHTML = data.symbols
          .map((key) => {
            const sym = SYMBOLS[key];
            return sym ? '<span title="' + sym.title + '">' + sym.svg + '</span>' : '';
          })
          .join('');
      }

      if (elTitle) elTitle.textContent = data.title;
      if (elSummary) elSummary.textContent = data.summary;

      if (elChecklist) {
        elChecklist.innerHTML = '';
        data.checklist.forEach((text, index) => {
          const li = document.createElement('li');
          if (isFullTool) {
            const label = document.createElement('label');
            label.className = 'tag-check-item';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = 'chk-' + state.item + '-' + index;
            const span = document.createElement('span');
            span.textContent = text;
            checkbox.addEventListener('change', () => {
              label.classList.toggle('is-done', checkbox.checked);
            });
            label.append(checkbox, span);
            li.append(label);
          } else {
            li.textContent = text;
          }
          elChecklist.append(li);
        });
      }

      if (elModeBadge) {
        elModeBadge.textContent = isCourier ? 'Курьер по Тамбову' : 'Пункт приёма';
      }

      if (elAddress) {
        elAddress.textContent = isCourier ? 'Курьерский забор и доставка по Тамбову' : pt.full;
      }

      if (elModeTip) {
        elModeTip.textContent = isCourier ? data.courierTip : data.pickupTip;
      }

      if (elModeNote) {
        elModeNote.textContent = isCourier
          ? 'Условия, время приезда курьера и обратной доставки уточните по телефону.'
          : pt.note;
      }

      if (elMapLink) {
        if (isCourier) {
          elMapLink.hidden = true;
        } else {
          elMapLink.hidden = false;
          elMapLink.href = pt.map;
        }
      }

      if (elFullLink) {
        const params = new URLSearchParams();
        params.set('item', state.item);
        params.set('mode', state.mode);
        if (!isCourier) params.set('point', String(state.point));
        elFullLink.href = 'tool.html?' + params.toString();
      }

      saveState(state, isFullTool);
    }

    itemButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-item');
        if (next && ITEMS[next]) {
          state.item = next;
          render();
        }
      });
    });

    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-mode');
        if (next === 'courier' || next === 'pickup') {
          state.mode = next;
          render();
        }
      });
    });

    pointButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number.parseInt(btn.getAttribute('data-point') || '0', 10);
        if (Number.isInteger(idx) && POINTS[idx]) {
          state.point = idx;
          state.mode = 'pickup';
          render();
        }
      });
    });

    if (elCopyBtn) {
      elCopyBtn.addEventListener('click', () => {
        const text = buildPlainMemo();
        const done = (msg) => {
          if (elCopyStatus) elCopyStatus.textContent = msg;
          clearTimeout(copyTimer);
          copyTimer = setTimeout(() => {
            if (elCopyStatus) elCopyStatus.textContent = 'Демо · Ничего не отправлено';
          }, 3200);
        };

        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(text).then(
            () => done('Памятка скопирована · Ничего не отправлено'),
            () => done('Скопируйте текст вручную · Ничего не отправлено')
          );
        } else {
          done('Буфер недоступен · Ничего не отправлено');
        }
      });
    }

    render();
  }

  document.querySelectorAll('[data-care-tool]').forEach(initWidget);
})();
