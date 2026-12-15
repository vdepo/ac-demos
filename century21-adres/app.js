(() => {
  'use strict';

  /* ==================== INDEX PAGE: HERO SCENARIO SWITCH ==================== */
  const heroSwitch = document.querySelector('#hero-switch');
  if (heroSwitch) {
    const heroData = {
      buy: {
        title: 'Сценарий покупателя: сравнить объекты без спешки',
        cta: 'Собрать памятку покупателя',
        href: 'brief.html?mode=buy',
        items: [
          'Сколько идти от остановки или парковки до подъезда и слышна ли дорога из спальни?',
          'Что входит в стоимость и что точно остаётся при переезде прежних владельцев?',
          'Какие ежемесячные расходы на содержание и сопутствующие траты учесть помимо цены?'
        ]
      },
      sell: {
        title: 'Сценарий продавца: обосновать цену и порядок показов',
        cta: 'Собрать памятку продавца',
        href: 'brief.html?mode=sell',
        items: [
          'С какими похожими объектами в районе корректно сравнить ваш до первой публикации?',
          'Что останется новому владельцу после переезда и какие документы проверить заранее?',
          'Как согласовать удобные окна для показов и формат обратной связи после каждого визита?'
        ]
      }
    };

    const titleEl = document.querySelector('#hero-title');
    const listEl = document.querySelector('#hero-list');
    const ctaEl = document.querySelector('#hero-cta');
    const buttons = heroSwitch.querySelectorAll('[data-hero-mode]');

    function renderHero(mode) {
      const data = heroData[mode] || heroData.buy;
      buttons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.heroMode === mode));
      });
      if (titleEl) titleEl.textContent = data.title;
      if (listEl) {
        listEl.innerHTML = data.items
          .map((text, idx) => `<li><span>0${idx + 1}</span>${text}</li>`)
          .join('');
      }
      if (ctaEl) {
        ctaEl.href = data.href;
        const label = ctaEl.querySelector('span');
        if (label) label.textContent = data.cta;
      }
    }

    heroSwitch.hidden = false;
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => renderHero(btn.dataset.heroMode));
    });
    renderHero(location.hash === '#sell' ? 'sell' : 'buy');
  }

  /* ==================== BRIEF PAGE: TACTILE QUESTION BUILDER ==================== */
  const briefControls = document.querySelector('#brief-controls');
  if (!briefControls) return;

  const MODE_META = {
    buy: { label: 'Покупка', verb: 'Хочу купить' },
    sell: { label: 'Продажа', verb: 'Хочу продать' }
  };

  const KIND_META = {
    flat: { label: 'Квартира', acc: 'квартиру', gen: 'квартиры' },
    house: { label: 'Дом', acc: 'дом', gen: 'дома' },
    land: { label: 'Участок', acc: 'участок', gen: 'участка' }
  };

  const PRIORITY_META = {
    budget: { label: 'Бюджет' },
    timeline: { label: 'Срок сделки' },
    viewings: { label: 'Показы' },
    docs: { label: 'Документы' }
  };

  /* Priority #1 question — always tailored to mode + kind + priority */
  const PRIORITY_QUESTIONS = {
    buy: {
      budget: {
        flat: 'Какие сопутствующие расходы, налоги и ежемесячные платежи за квартиру учесть помимо её цены?',
        house: 'Какие сопутствующие расходы на сделку и сезонное содержание дома (отопление, сети) учесть помимо цены?',
        land: 'Какие расходы на оформление, межевание и подключение коммуникаций к участку учесть помимо цены?'
      },
      timeline: {
        flat: 'Какой срок от первых просмотров до передачи ключей реалистичен и от чего он зависит?',
        house: 'Какой срок проверки дома, участка и выхода на сделку реалистичен и что может его сдвинуть?',
        land: 'Сколько времени займёт проверка категории земли, границ участка и оформление сделки?'
      },
      viewings: {
        flat: 'Как выстроить маршрут просмотров по дням, чтобы сравнить 2–3 квартиры в одинаковых условиях?',
        house: 'В какое время лучше смотреть дом, чтобы оценить подъезд, освещение и работу коммуникаций?',
        land: 'Когда и как организовать выезд на участок, чтобы увидеть подъездные пути и фактические границы?'
      },
      docs: {
        flat: 'Какие документы по праву собственности, перепланировкам и долгам проверить до внесения аванса?',
        house: 'Какие документы на дом, землю и узаконенные пристройки нужно проверить до задатка?',
        land: 'Как проверить межевание, категорию земли и отсутствие ограничений на строительство до покупки?'
      }
    },
    sell: {
      budget: {
        flat: 'Как обосновать стартовую цену квартиры по реальным аналогам и какие расходы на сделку учесть собственнику?',
        house: 'Как обосновать стартовую цену дома по реальным аналогам и какие расходы на сделку и налоги учесть собственнику?',
        land: 'Как определить ориентир цены участка по сопоставимым сделкам и какие расходы учесть при продаже?'
      },
      timeline: {
        flat: 'Какой срок продажи квартиры реалистичен сейчас и как привязать его к моему графику переезда?',
        house: 'Какой срок продажи дома реалистичен с учётом сезона и от каких шагов он зависит?',
        land: 'Какой срок экспозиции участка реалистичен и как подготовить его к быстрому выходу на сделку?'
      },
      viewings: {
        flat: 'Как согласовать удобные дни для показов квартиры и в каком формате вы сообщите итоги каждого визита?',
        house: 'Как согласовать удобный график показов дома и в каком формате вы сообщите об итогах каждого просмотра?',
        land: 'Как организовать показы участка на местности и кто будет встречать покупателей?'
      },
      docs: {
        flat: 'Какие документы, справки и квитанции по квартире подготовить до первой публикации объявления?',
        house: 'Какие документы на дом, участок и выполненные изменения нужно сверить до первой публикации?',
        land: 'Какие выписки и схему границ участка подготовить заранее, чтобы не тормозить сделку?'
      }
    }
  };

  /* Additional structured questions pool (each tagged with topic so #1 is never duplicated) */
  const EXTRA_POOL = {
    buy: {
      flat: [
        { topic: 'search', badge: 'Подбор и сравнение', text: 'Какие варианты в нужных районах стоит посмотреть в первую очередь и по каким критериям их сравнивать?' },
        { topic: 'handoff', badge: 'Комплектация', text: 'Что входит в стоимость квартиры и что точно остаётся при переезде прежних владельцев?' },
        { topic: 'context', badge: 'Дом и окружение', text: 'Как на месте проверить шум из спальни, состояние подъезда и реальный маршрут от остановки или парковки?' },
        { topic: 'docs', badge: 'Проверка объекта', text: 'Какие документы по собственникам и возможным перепланировкам запросить до внесения аванса?' },
        { topic: 'timeline', badge: 'Сроки передачи', text: 'Как заранее согласовать сроки освобождения квартиры и порядок расчётов?' }
      ],
      house: [
        { topic: 'utils', badge: 'Коммуникации и подъезд', text: 'Что уточнить о газе, воде, канализации и состоянии подъезда к дому в разное время года?' },
        { topic: 'handoff', badge: 'Комплектация и постройки', text: 'Что входит в стоимость дома, какие хозпостройки оформлены и что остаётся при переезде?' },
        { topic: 'docs', badge: 'Границы и постройки', text: 'Как проверить границы участка и соответствие фактических пристроек документам до сделки?' },
        { topic: 'budget', badge: 'Содержание дома', text: 'Какие реальные ежемесячные и сезонные расходы на отопление и обслуживание дома стоит заложить?' },
        { topic: 'viewings', badge: 'Осмотр на месте', text: 'На какие узлы дома (кровля, фундамент, котельная) обратить внимание на первом просмотре?' }
      ],
      land: [
        { topic: 'utils', badge: 'Коммуникации', text: 'Какие сети уже подведены к участку и где находятся ближайшие точки подключения электричества и газа?' },
        { topic: 'bounds', badge: 'Границы и подъезд', text: 'Где посмотреть схему подъезда и как сверить фактические границы участка на местности?' },
        { topic: 'docs', badge: 'Назначение земли', text: 'Какая категория и вид разрешённого использования у участка и есть ли ограничения на застройку?' },
        { topic: 'budget', badge: 'Полные затраты', text: 'Какие дополнительные расходы на межевание, вынос точек и подключение сетей учесть сверх цены?' },
        { topic: 'timeline', badge: 'Этапы оформления', text: 'Из каких этапов состоит оформление земли и сколько времени занимает регистрация?' }
      ]
    },
    sell: {
      flat: [
        { topic: 'analogs', badge: 'Сравнение с рынком', text: 'С какими похожими квартирами в ближайших домах корректно сравнить мою до публикации?' },
        { topic: 'handoff', badge: 'Подготовка и опись', text: 'Что из мебели и техники лучше оставить в квартире и как зафиксировать это в условиях продажи?' },
        { topic: 'viewings', badge: 'Показы и обратная связь', text: 'Как согласовать удобное время показов и как агент сообщит об итогах каждого просмотра?' },
        { topic: 'docs', badge: 'Квитанции и документы', text: 'Какие квитанции по коммунальным платежам и документы на изменения подготовить заранее?' },
        { topic: 'timeline', badge: 'График переезда', text: 'Как синхронизировать сроки продажи с освобождением квартиры или встречной покупкой?' }
      ],
      house: [
        { topic: 'utils', badge: 'Коммуникации и подъезд', text: 'Что важно рассказать покупателям о коммуникациях дома (газ, вода, канализация) и подъезде в разное время года?' },
        { topic: 'docs', badge: 'Документы и постройки', text: 'Какие изменения дома, пристроек и границ участка нужно сверить с документами до первой публикации?' },
        { topic: 'viewings', badge: 'Показы и обратная связь', text: 'Как согласовать удобный график показов дома и в каком формате вы сообщите об итогах каждого просмотра?' },
        { topic: 'analogs', badge: 'Ориентир по цене', text: 'С какими сопоставимыми домами в районе корректно сравнивать наш объект по цене и состоянию?' },
        { topic: 'handoff', badge: 'Передача объекта', text: 'Что из оборудования и инвентаря остаётся в доме и как зафиксировать это до задатка?' }
      ],
      land: [
        { topic: 'utils', badge: 'Подъезд и сети', text: 'Что точно указать в объявлении о подъезде к участку и ближайших коммуникациях?' },
        { topic: 'bounds', badge: 'Показ на местности', text: 'Как наглядно показать покупателям границы участка на местности и точки подключения?' },
        { topic: 'docs', badge: 'Готовность документов', text: 'Нужно ли обновить межевание или выписки до начала показов, чтобы не затянуть сделку?' },
        { topic: 'analogs', badge: 'Сравнение аналогов', text: 'С какими соседними участками корректно сравнивать наш по площади, подъезду и назначению?' },
        { topic: 'viewings', badge: 'Порядок показов', text: 'Как организовать выезды на участок и получать обратную связь после каждого просмотра?' }
      ]
    }
  };

  function buildBrief(mode, kind, priority) {
    const first = {
      badge: `На первом месте · ${PRIORITY_META[priority].label}`,
      text: PRIORITY_QUESTIONS[mode][priority][kind]
    };
    const pool = EXTRA_POOL[mode][kind];
    const rest = [];
    for (const item of pool) {
      if (item.topic === priority) continue;
      rest.push({ badge: item.badge, text: item.text });
      if (rest.length === 3) break;
    }
    return [first, ...rest];
  }

  /* State + URL sync */
  const params = new URLSearchParams(location.search);
  const validModes = ['buy', 'sell'];
  const validKinds = ['flat', 'house', 'land'];
  const validPriorities = ['budget', 'timeline', 'viewings', 'docs'];

  const state = {
    mode: validModes.includes(params.get('mode'))
      ? params.get('mode')
      : (location.hash === '#sell' ? 'sell' : 'buy'),
    kind: validKinds.includes(params.get('kind')) ? params.get('kind') : 'flat',
    priority: validPriorities.includes(params.get('priority')) ? params.get('priority') : 'budget'
  };

  const modeBtns = briefControls.querySelectorAll('[data-mode]');
  const kindBtns = briefControls.querySelectorAll('[data-kind]');
  const priorityBtns = briefControls.querySelectorAll('[data-priority]');
  const tagsEl = document.querySelector('#sheet-tags');
  const subjectEl = document.querySelector('#subject');
  const qListEl = document.querySelector('#question-list');
  const copyBtn = document.querySelector('#copy-brief');
  const copyStatus = document.querySelector('#copy-status');
  const resetBtn = document.querySelector('#reset-brief');
  const jumpCompareBtn = document.querySelector('#jump-compare');
  const presetSellHouseBtn = document.querySelector('#preset-sell-house');
  const presetBuyFlatBtn = document.querySelector('#preset-buy-flat');

  const cmpLeftTitle = document.querySelector('#cmp-left-title');
  const cmpLeftMeta = document.querySelector('#cmp-left-meta');
  const cmpLeftList = document.querySelector('#cmp-left-list');
  const cmpRightTitle = document.querySelector('#cmp-right-title');
  const cmpRightMeta = document.querySelector('#cmp-right-meta');
  const cmpRightList = document.querySelector('#cmp-right-list');
  const cmpDiffNote = document.querySelector('#cmp-diff-note');

  function syncUrl() {
    const next = new URLSearchParams();
    next.set('mode', state.mode);
    next.set('kind', state.kind);
    next.set('priority', state.priority);
    const url = `${location.pathname}?${next.toString()}`;
    history.replaceState(null, '', url);
  }

  function renderComparison(currentQuestions) {
    /* Contrast scenario: if user is viewing buy+flat, compare with sell+house (budget #1);
       otherwise compare with buy+flat (same priority or budget #1) so "compare with buying an apartment" is always one glance away. */
    const isBuyFlat = state.mode === 'buy' && state.kind === 'flat';
    const refMode = isBuyFlat ? 'sell' : 'buy';
    const refKind = isBuyFlat ? 'house' : 'flat';
    const refPriority = state.priority;
    const refQuestions = buildBrief(refMode, refKind, refPriority);

    if (jumpCompareBtn) {
      jumpCompareBtn.textContent = isBuyFlat
        ? 'Сравнить с продажей дома ↓'
        : 'Сравнить с покупкой квартиры ↓';
    }

    if (cmpLeftTitle) {
      cmpLeftTitle.textContent = `Ваш выбор: ${MODE_META[state.mode].label.toLowerCase()} ${KIND_META[state.kind].gen}`;
    }
    if (cmpLeftMeta) {
      cmpLeftMeta.textContent = `Приоритет №1 · ${PRIORITY_META[state.priority].label}`;
    }
    if (cmpLeftList) {
      cmpLeftList.innerHTML = currentQuestions
        .map((q, idx) => `<li><b>0${idx + 1}</b><span>${q.text}</span></li>`)
        .join('');
    }

    if (cmpRightTitle) {
      cmpRightTitle.textContent = `Для сравнения: ${MODE_META[refMode].label.toLowerCase()} ${KIND_META[refKind].gen}`;
    }
    if (cmpRightMeta) {
      cmpRightMeta.textContent = `Приоритет №1 · ${PRIORITY_META[refPriority].label}`;
    }
    if (cmpRightList) {
      cmpRightList.innerHTML = refQuestions
        .map((q, idx) => `<li><b>0${idx + 1}</b><span>${q.text}</span></li>`)
        .join('');
    }

    if (cmpDiffNote) {
      if (state.mode === 'sell' && state.kind === 'house') {
        cmpDiffNote.innerHTML =
          '<strong>В чём разница:</strong> при продаже дома в фокусе — обоснование цены аналогами, готовность коммуникаций и порядок показов; при покупке квартиры — сопутствующие расходы, сравнение районов, комплектация и шум на месте.';
      } else if (state.mode === 'buy') {
        cmpDiffNote.innerHTML =
          '<strong>В чём разница:</strong> покупателю важно проверить полную стоимость владения, бытовые детали и документы на объект, тогда как собственнику — корректные аналоги цены, подготовку к публикации и график показов.';
      } else {
        cmpDiffNote.innerHTML =
          '<strong>В чём разница:</strong> продавцу важно заранее снять вопросы покупателей по цене, документам и показам, а покупателю — сравнить несколько объектов по одинаковым критериям и понять итоговые расходы.';
      }
    }
  }

  function render() {
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode)));
    kindBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === state.kind)));
    priorityBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.priority === state.priority)));

    const questions = buildBrief(state.mode, state.kind, state.priority);

    if (tagsEl) {
      tagsEl.innerHTML = [
        `<span class="sheet-tag sheet-tag--gold">${MODE_META[state.mode].label}</span>`,
        `<span class="sheet-tag">${KIND_META[state.kind].label}</span>`,
        `<span class="sheet-tag">№1: ${PRIORITY_META[state.priority].label}</span>`
      ].join('');
    }

    if (subjectEl) {
      subjectEl.textContent = `${MODE_META[state.mode].verb} ${KIND_META[state.kind].acc}`;
    }

    if (qListEl) {
      qListEl.innerHTML = questions
        .map((q, idx) => {
          const isFirst = idx === 0;
          return (
            `<li class="question-item${isFirst ? ' question-item--priority' : ''}">` +
            `<span class="q-num">0${idx + 1}</span>` +
            `<div class="q-body">` +
            `<span class="q-badge">${q.badge}</span>` +
            `<span class="q-text">${q.text}</span>` +
            `</div></li>`
          );
        })
        .join('');
    }

    renderComparison(questions);
    syncUrl();
  }

  /* Wire controls */
  briefControls.hidden = false;
  if (presetSellHouseBtn) presetSellHouseBtn.hidden = false;
  if (presetBuyFlatBtn) presetBuyFlatBtn.hidden = false;

  modeBtns.forEach((b) => b.addEventListener('click', () => {
    state.mode = b.dataset.mode;
    if (copyStatus) copyStatus.textContent = '';
    render();
  }));

  kindBtns.forEach((b) => b.addEventListener('click', () => {
    state.kind = b.dataset.kind;
    if (copyStatus) copyStatus.textContent = '';
    render();
  }));

  priorityBtns.forEach((b) => b.addEventListener('click', () => {
    state.priority = b.dataset.priority;
    if (copyStatus) copyStatus.textContent = '';
    render();
  }));

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.mode = 'buy';
      state.kind = 'flat';
      state.priority = 'budget';
      if (copyStatus) copyStatus.textContent = 'Выбор сброшен к базовому сценарию.';
      render();
    });
  }

  if (jumpCompareBtn) {
    jumpCompareBtn.addEventListener('click', () => {
      const target = document.querySelector('#compare');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (presetSellHouseBtn) {
    presetSellHouseBtn.addEventListener('click', () => {
      state.mode = 'sell';
      state.kind = 'house';
      state.priority = 'budget';
      if (copyStatus) copyStatus.textContent = 'Открыт пример: продажа дома, бюджет на первом месте.';
      render();
    });
  }

  if (presetBuyFlatBtn) {
    presetBuyFlatBtn.addEventListener('click', () => {
      state.mode = 'buy';
      state.kind = 'flat';
      state.priority = 'budget';
      if (copyStatus) copyStatus.textContent = 'Открыт пример: покупка квартиры.';
      render();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const questions = buildBrief(state.mode, state.kind, state.priority);
      const header = `${MODE_META[state.mode].verb} ${KIND_META[state.kind].acc} (приоритет №1: ${PRIORITY_META[state.priority].label})`;
      const lines = questions.map((q, idx) => `${idx + 1}. ${q.text}`);
      const payload = `${header}\n\n${lines.join('\n')}\n\nПамятка CENTURY 21 «Адрес» (демо, ничего не отправлено).`;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(payload);
          if (copyStatus) copyStatus.textContent = 'Список из 4 вопросов скопирован в буфер обмена.';
        } else {
          if (copyStatus) copyStatus.textContent = 'Буфер обмена недоступен — выделите вопросы прямо в листе.';
        }
      } catch (_) {
        if (copyStatus) copyStatus.textContent = 'Не удалось скопировать автоматически — выделите текст в листе.';
      }
    });
  }

  render();
})();
