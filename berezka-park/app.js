/* Интерактив для stay.html (сравнение дома/номера + SPA Balneo + фильтр 6 домов)
   и tool.html (план выходных + быстрые сценарии + живой чек-лист с тегами к звонку). */
(function () {
  const HOUSES = {
    any: {
      name: 'Гостевой дом',
      short: 'подбор из 6 домов',
      question: 'Какой из 6 гостевых домов свободен на наши даты и сколько в нём спальных мест?'
    },
    ohotnik: {
      name: 'Дом Охотника',
      short: 'до 4 гостей',
      question: 'Свободен ли «Дом Охотника» (до 4 гостей: спальная зона и диван) на наши даты?'
    },
    terem: {
      name: 'Терем',
      short: 'до 7 гостей',
      question: 'Свободен ли дом «Терем» (до 7 гостей: 2 спальни и спальное место на печи с подогревом)?'
    },
    ivan: {
      name: 'Иван да Марья',
      short: 'до 8 гостей',
      question: 'Свободен ли дом «Иван да Марья» (до 8 гостей: 4 спальни с двуспальными кроватями)?'
    },
    les: {
      name: 'К лесу передом',
      short: 'до 8 гостей',
      question: 'Свободен ли дом «К лесу передом» (до 8 гостей: 2 спальни, просторный стол, веранда и балкон)?'
    },
    sadovnik: {
      name: 'Дом Садовника',
      short: 'до 8 гостей',
      question: 'Свободен ли «Дом Садовника» (до 8 гостей: 3 спальни на двух этажах, веранда и балкон)?'
    },
    melnik: {
      name: 'Дом Мельника',
      short: 'до 10 гостей',
      question: 'Свободен ли «Дом Мельника» (до 10 гостей: 3 спальни и балкон с видом на лес)?'
    }
  };

  /* ---------- 1. Страница stay.html ---------- */
  const stayControls = document.getElementById('stay-controls');
  const compareGrid = document.getElementById('compare-grid');
  const staySpaBtn = document.getElementById('stay-spa-toggle');
  const houseFilters = document.getElementById('house-filters');

  if (stayControls && compareGrid) {
    stayControls.hidden = false;
    let spaIncluded = false;

    const focusButtons = stayControls.querySelectorAll('[data-focus]');
    focusButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-focus') || 'both';
        compareGrid.setAttribute('data-focus', mode);
        focusButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
      });
    });

    function syncStayLinks() {
      const suffix = spaIncluded ? '&spa=1' : '';
      const ctaRoom = document.getElementById('cta-room');
      const ctaHouse = document.getElementById('cta-house');
      const noteRoom = document.getElementById('note-room');
      const noteHouse = document.getElementById('note-house');
      const spaPreviewRoom = document.getElementById('spa-preview-room');
      const spaPreviewHouse = document.getElementById('spa-preview-house');
      const staySpaStatus = document.getElementById('stay-spa-status');

      if (ctaRoom) {
        ctaRoom.href = 'tool.html?stay=room' + suffix;
        ctaRoom.textContent = spaIncluded ? 'Номер + SPA Balneo →' : 'Выходные в номере →';
      }
      if (ctaHouse) {
        ctaHouse.href = 'tool.html?stay=house' + suffix;
        ctaHouse.textContent = spaIncluded ? 'Дом + SPA Balneo →' : 'Выходные в доме →';
      }
      if (noteRoom) noteRoom.hidden = !spaIncluded;
      if (noteHouse) noteHouse.hidden = !spaIncluded;
      if (spaPreviewRoom) spaPreviewRoom.hidden = !spaIncluded;
      if (spaPreviewHouse) spaPreviewHouse.hidden = !spaIncluded;
      if (staySpaStatus) {
        staySpaStatus.textContent = spaIncluded
          ? 'SPA Balneo добавлен к сценариям номера и гостевого дома.'
          : 'SPA Balneo убран из сценариев.';
      }

      document.querySelectorAll('.house-cta').forEach((link) => {
        const base = link.getAttribute('data-base');
        if (base) link.setAttribute('href', base + suffix);
      });
    }

    if (staySpaBtn) {
      staySpaBtn.addEventListener('click', () => {
        spaIncluded = !spaIncluded;
        staySpaBtn.setAttribute('aria-pressed', String(spaIncluded));
        syncStayLinks();
      });
    }
    syncStayLinks();
  }

  if (houseFilters) {
    houseFilters.hidden = false;
    const chips = houseFilters.querySelectorAll('[data-cap]');
    const items = document.querySelectorAll('.house-item');
    const filterStatus = document.getElementById('filter-status');

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const cap = chip.getAttribute('data-cap') || 'all';
        let visibleCount = 0;

        items.forEach((item) => {
          const guests = Number(item.getAttribute('data-guests') || 0);
          const show =
            cap === 'all' ||
            (cap === 'small' && guests <= 7) ||
            (cap === 'large' && guests >= 8);
          item.hidden = !show;
          if (show) visibleCount += 1;
        });

        chips.forEach((c) => {
          const active = c === chip;
          c.classList.toggle('is-active', active);
          c.setAttribute('aria-pressed', String(active));
        });

        if (filterStatus) {
          filterStatus.textContent = 'Показано домов: ' + visibleCount + ' из 6.';
        }
      });
    });
  }

  /* ---------- 2. Страница tool.html ---------- */
  const sheet = document.getElementById('sheet');
  if (!sheet) return;

  sheet.hidden = false;

  const presetButtons = sheet.querySelectorAll('[data-preset]');
  const stayButtons = sheet.querySelectorAll('[data-stay]');
  const groupButtons = sheet.querySelectorAll('[data-group]');
  const addonButtons = sheet.querySelectorAll('[data-addon]');
  const houseWrap = document.getElementById('house-picker-wrap');
  const houseSelect = document.getElementById('house-select');
  const stayDiffEl = document.getElementById('stay-diff');
  const groupHintEl = document.getElementById('group-hint');
  const summaryBadgesEl = document.getElementById('summary-badges');
  const itineraryEl = document.getElementById('itinerary');
  const checklistEl = document.getElementById('call-checklist');
  const counterEl = document.getElementById('checklist-counter');
  const briefEl = document.getElementById('brief');
  const noticeEl = document.getElementById('notice');
  const copyBtn = document.getElementById('copy');
  const resetBtn = document.getElementById('reset');

  const params = new URLSearchParams(window.location.search);
  const initialStay =
    params.get('stay') === 'house' || window.location.hash === '#house'
      ? 'house'
      : 'room';
  const initialHouse = HOUSES[params.get('house')] ? params.get('house') : 'any';
  const validGroups = ['couple', 'family', 'friends'];
  const initialGroup = validGroups.includes(params.get('group'))
    ? params.get('group')
    : initialStay === 'house'
      ? 'family'
      : 'couple';

  const hasExplicitAddon =
    params.has('spa') || params.has('banya') || params.has('dinner');

  const state = {
    stay: initialStay,
    house: initialHouse,
    group: initialGroup,
    spa: params.get('spa') === '1',
    banya: params.get('banya') === '1',
    dinner: hasExplicitAddon ? params.get('dinner') === '1' : true
  };

  const checkedQuestions = new Set();

  function buildQuestions() {
    const list = [];

    if (state.stay === 'house') {
      const h = HOUSES[state.house] || HOUSES.any;
      list.push({
        id: 'stay-house-' + state.house,
        tag: 'Дом',
        text: h.question
      });
      list.push({
        id: 'house-details',
        tag: 'Дом',
        text: 'Что входит в стоимость проживания в гостевом доме и какие условия заезда?'
      });
    } else {
      list.push({
        id: 'stay-room',
        tag: 'Номер',
        text: 'Какие из 22 гостиничных номеров свободны на нужные даты и что входит в стоимость?'
      });
      list.push({
        id: 'room-bed',
        tag: 'Номер',
        text: 'Уточнить тип кровати, этаж и возможность дополнительного места в номере.'
      });
    }

    if (state.group === 'family') {
      list.push({
        id: 'group-family',
        tag: 'Гости',
        text: state.stay === 'house'
          ? 'Условия размещения с детьми в доме и распределение спальных мест.'
          : 'Условия размещения с детьми в номере и возможность доп. места.'
      });
    } else if (state.group === 'friends') {
      list.push({
        id: 'group-friends',
        tag: 'Гости',
        text: state.stay === 'house'
          ? 'Точное количество отдельных спальных мест для всей компании в доме.'
          : 'Сколько номеров потребуется на компанию и есть ли рядом стоящие варианты?'
      });
    } else {
      list.push({
        id: 'group-couple',
        tag: 'Гости',
        text: state.stay === 'house'
          ? 'Подходит ли выбранный дом для спокойного отдыха вдвоём (например, «Дом Охотника»)?'
          : 'Есть ли тихий вариант номера для спокойного отдыха вдвоём?'
      });
    }

    if (state.spa) {
      list.push({
        id: 'addon-spa-schedule',
        tag: 'SPA Balneo',
        accent: true,
        text: 'SPA Balneo: график работы, какие процедуры доступны на выбранные даты и нужна ли запись до заезда?'
      });
      list.push({
        id: 'addon-spa-format-' + state.stay,
        tag: 'SPA Balneo',
        accent: true,
        text: state.stay === 'house'
          ? 'Как удобнее спланировать день в SPA Balneo для гостей дома и совместить его с баней или ужином?'
          : 'Как удобнее совместить посещение SPA Balneo с заездом/выездом и отдыхом в номере?'
      });
    }

    if (state.banya) {
      list.push({
        id: 'addon-banya',
        tag: 'Баня',
        text: 'Банный комплекс: условия посещения, длительность сеанса и порядок предварительной записи.'
      });
    }

    if (state.dinner) {
      list.push({
        id: 'addon-dinner',
        tag: 'Ресторан «Охотник»',
        text: 'Ресторан «Охотник»: режим работы и нужно ли заранее бронировать стол на ужин?'
      });
    }

    if (!state.spa && !state.banya && !state.dinner) {
      list.push({
        id: 'addon-none',
        tag: 'Досуг',
        text: 'Какие услуги на территории работают в выбранные даты и требуют ли отдельной записи?'
      });
    }

    return list;
  }

  function syncUrl() {
    const next = new URLSearchParams();
    next.set('stay', state.stay);
    if (state.stay === 'house' && state.house !== 'any') {
      next.set('house', state.house);
    }
    next.set('group', state.group);
    if (state.spa) next.set('spa', '1');
    if (state.banya) next.set('banya', '1');
    if (state.dinner) next.set('dinner', '1');

    const query = next.toString();
    const target = window.location.pathname + (query ? '?' + query : '');
    try {
      window.history.replaceState(null, '', target);
    } catch {
      /* file:// or restricted origin — safe to ignore */
    }
  }

  function updateCounter(questions) {
    if (!counterEl) return;
    let done = 0;
    questions.forEach((q) => {
      if (checkedQuestions.has(q.id)) done += 1;
    });
    counterEl.textContent = done + ' из ' + questions.length + ' отмечено';
  }

  function renderPresets() {
    presetButtons.forEach((btn) => {
      const p = btn.getAttribute('data-preset');
      let active = false;
      if (p === 'room-spa') {
        active = state.stay === 'room' && state.spa && !state.banya;
      } else if (p === 'house-spa') {
        active = state.stay === 'house' && state.spa && !state.banya;
      } else if (p === 'house-banya') {
        active = state.stay === 'house' && state.banya && state.group === 'friends';
      }
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function render() {
    renderPresets();

    stayButtons.forEach((btn) => {
      const active = btn.getAttribute('data-stay') === state.stay;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (houseWrap) houseWrap.hidden = state.stay !== 'house';
    if (houseSelect) houseSelect.value = state.house;

    if (stayDiffEl) {
      stayDiffEl.textContent =
        state.stay === 'house'
          ? 'Выбран отдельный гостевой дом (6 домов в комплексе, 4–10 гостей): в чек-листе появились вопросы по спальням, размещению детей и условиям дома.'
          : 'Выбран гостиничный номер (22 номера в корпусе): в чек-листе появились вопросы про тип кровати, этаж и дополнительное место.';
    }

    if (groupHintEl) {
      const showFriendsRoomHint = state.stay === 'room' && state.group === 'friends';
      groupHintEl.hidden = !showFriendsRoomHint;
      if (showFriendsRoomHint) {
        groupHintEl.textContent = 'Для компании друзей может быть удобнее один из 6 гостевых домов (4–10 гостей) или несколько номеров рядом — оба варианта отражены в вопросах.';
      }
    }

    groupButtons.forEach((btn) => {
      const active = btn.getAttribute('data-group') === state.group;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    addonButtons.forEach((btn) => {
      const key = btn.getAttribute('data-addon');
      const active = Boolean(state[key]);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      const badge = btn.querySelector('.addon-state');
      if (badge) badge.textContent = active ? 'Вкл' : 'Выкл';
    });

    const houseInfo = HOUSES[state.house] || HOUSES.any;
    const stayLabel =
      state.stay === 'house'
        ? state.house === 'any'
          ? 'Гостевой дом'
          : 'Гостевой дом «' + houseInfo.name + '» (' + houseInfo.short + ')'
        : 'Гостиничный номер';

    if (summaryBadgesEl) {
      summaryBadgesEl.innerHTML = '';
      const badges = [
        {
          label: state.stay === 'house' ? '6 гостевых домов · 4–10 гостей' : '22 номера в корпусе',
          accent: false
        }
      ];
      if (state.spa) badges.push({ label: '+ SPA Balneo', accent: true });
      if (state.banya) badges.push({ label: '+ Банный комплекс', accent: false });
      if (state.dinner) badges.push({ label: '+ Ресторан «Охотник»', accent: false });

      badges.forEach((b) => {
        const span = document.createElement('span');
        span.className = 'summary-badge' + (b.accent ? ' summary-badge--amber' : '');
        span.textContent = b.label;
        summaryBadgesEl.appendChild(span);
      });
    }

    const routeParts = [stayLabel];
    if (state.spa) routeParts.push('SPA Balneo');
    if (state.banya) routeParts.push('Банный комплекс');
    if (state.dinner) routeParts.push('Прогулка и ужин в «Охотнике»');
    if (routeParts.length === 1) routeParts.push('Спокойный загородный отдых');

    if (itineraryEl) {
      itineraryEl.textContent = routeParts.join(' → ');
    }

    const questions = buildQuestions();
    if (checklistEl) {
      checklistEl.innerHTML = '';
      questions.forEach((q) => {
        const li = document.createElement('li');
        if (q.accent) li.className = 'is-spa-item';

        const label = document.createElement('label');
        label.className = 'check-row' + (checkedQuestions.has(q.id) ? ' is-done' : '');

        const input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = checkedQuestions.has(q.id);
        input.addEventListener('change', () => {
          if (input.checked) {
            checkedQuestions.add(q.id);
          } else {
            checkedQuestions.delete(q.id);
          }
          label.classList.toggle('is-done', input.checked);
          updateCounter(questions);
        });

        const content = document.createElement('span');
        content.className = 'check-row__body';

        const tagSpan = document.createElement('span');
        tagSpan.className = 'check-tag' + (q.accent ? ' check-tag--amber' : '');
        tagSpan.textContent = q.tag;

        const textSpan = document.createElement('span');
        textSpan.className = 'check-row__text';
        textSpan.textContent = q.text;

        content.appendChild(tagSpan);
        content.appendChild(textSpan);
        label.appendChild(input);
        label.appendChild(content);
        li.appendChild(label);
        checklistEl.appendChild(li);
      });
    }
    updateCounter(questions);

    const whoMap = {
      couple: 'вдвоём',
      family: 'семьёй с детьми',
      friends: 'компанией друзей'
    };
    const placeText =
      state.stay === 'house'
        ? state.house === 'any'
          ? 'в гостевом доме'
          : 'в гостевом доме «' + houseInfo.name + '»'
        : 'в гостиничном номере';

    const extras = [];
    if (state.spa) extras.push('посетить SPA Balneo');
    if (state.banya) extras.push('заглянуть в банный комплекс');
    if (state.dinner) extras.push('поужинать в ресторане «Охотник»');

    const extrasSentence = extras.length
      ? ' Хотим ' + extras.join(', ') + '.'
      : '';

    if (briefEl) {
      briefEl.textContent =
        'Здравствуйте! Планируем выходные ' +
        whoMap[state.group] +
        ' ' +
        placeText +
        '.' +
        extrasSentence +
        ' Подскажите, пожалуйста, какие даты свободны, что входит в стоимость и на какие услуги нужна отдельная запись?';
    }

    syncUrl();
  }

  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.getAttribute('data-preset');
      if (p === 'room-spa') {
        state.stay = 'room';
        state.house = 'any';
        state.group = 'couple';
        state.spa = true;
        state.banya = false;
        state.dinner = true;
      } else if (p === 'house-spa') {
        state.stay = 'house';
        state.group = 'family';
        state.spa = true;
        state.banya = false;
        state.dinner = true;
      } else if (p === 'house-banya') {
        state.stay = 'house';
        state.group = 'friends';
        state.spa = false;
        state.banya = true;
        state.dinner = true;
      }
      if (noticeEl) {
        noticeEl.textContent = 'Сценарий переключён. Ничего не отправлено — в демо нет бронирования.';
      }
      render();
    });
  });

  stayButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.stay = btn.getAttribute('data-stay') === 'house' ? 'house' : 'room';
      if (noticeEl) {
        noticeEl.textContent = 'Ничего не отправлено. В демо нет бронирования и проверки свободных дат.';
      }
      render();
    });
  });

  if (houseSelect) {
    houseSelect.addEventListener('change', () => {
      state.house = HOUSES[houseSelect.value] ? houseSelect.value : 'any';
      render();
    });
  }

  groupButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-group');
      if (validGroups.includes(val)) {
        state.group = val;
        render();
      }
    });
  });

  addonButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-addon');
      if (key in state) {
        state[key] = !state[key];
        render();
      }
    });
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const questions = buildQuestions();
      const lines = [
        'Парк-отель «Берёзка» — план выходных',
        itineraryEl ? itineraryEl.textContent : '',
        '',
        briefEl ? briefEl.textContent : '',
        '',
        'Что уточнить при звонке:',
        ...questions.map((q) => '• [' + q.tag + '] ' + q.text)
      ].join('\n');

      try {
        await navigator.clipboard.writeText(lines);
        if (noticeEl) {
          noticeEl.textContent = 'План и список вопросов скопированы. Ничего не отправлено.';
        }
      } catch {
        if (briefEl) {
          const range = document.createRange();
          range.selectNodeContents(briefEl);
          const sel = window.getSelection();
          if (sel) {
            sel.removeAllRanges();
            sel.addRange(range);
          }
        }
        if (noticeEl) {
          noticeEl.textContent = 'Текст выделен — скопируйте вручную. Ничего не отправлено.';
        }
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.stay = 'room';
      state.house = 'any';
      state.group = 'couple';
      state.spa = false;
      state.banya = false;
      state.dinner = true;
      checkedQuestions.clear();
      if (noticeEl) {
        noticeEl.textContent = 'Параметры сброшены. Ничего не отправлено.';
      }
      render();
    });
  }

  render();
})();
