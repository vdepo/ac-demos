(() => {
  const app = document.getElementById('tool-app');
  if (!app) return;

  const STORAGE_KEY = 'vip100_mich_tool_v2';
  const VALID_JOBS = ['service', 'inspect', 'parts'];
  const VALID_PARTS = ['need', 'own'];
  const VALID_INSTALL = ['yes', 'no'];

  const state = {
    job: 'parts',
    part: 'need',
    install: 'yes',
  };

  function loadInitialState() {
    let saved = null;
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (_) {
      saved = null;
    }

    if (saved) {
      if (VALID_JOBS.includes(saved.job)) state.job = saved.job;
      if (VALID_PARTS.includes(saved.part)) state.part = saved.part;
      if (VALID_INSTALL.includes(saved.install)) state.install = saved.install;
    }

    const params = new URLSearchParams(location.search);
    const jobParam = params.get('job');
    const partParam = params.get('part');
    const installParam = params.get('install');

    if (VALID_JOBS.includes(jobParam)) state.job = jobParam;
    if (VALID_PARTS.includes(partParam)) state.part = partParam;
    if (VALID_INSTALL.includes(installParam)) state.install = installParam;
  }

  function persistState() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // sessionStorage недоступен
    }
    const params = new URLSearchParams();
    params.set('job', state.job);
    params.set('part', state.part);
    params.set('install', state.install);
    const nextUrl = `${location.pathname}?${params.toString()}`;
    try {
      history.replaceState(null, '', nextUrl);
    } catch (_) {
      // file:// или ограниченный контекст
    }
  }

  function buildScenario() {
    const jobLabels = {
      service: 'Плановое обслуживание',
      inspect: 'Диагностика',
      parts: 'Подбор запчасти',
    };

    const isOwn = state.part === 'own';
    const withInstall = state.install === 'yes';
    const questions = [];

    let topic = jobLabels[state.job];
    let summary = '';
    let diffText = '';

    if (state.job === 'parts') {
      if (isOwn && withInstall) {
        topic = 'Своя запчасть + установка в сервисе';
        summary = 'Деталь уже у вас на руках. Главное — подтвердить совместимость до разбора узла и уточнить стоимость работ.';
        questions.push('Принимаете ли в работу деталь клиента и проверите ли её совместимость с моей машиной до начала разбора?');
        questions.push('Сколько стоит сама установка и потребуются ли сопутствующие расходники (крепёж, прокладки, жидкости)?');
        questions.push('Если деталь не подойдёт при снятии старой, сможете ли подобрать замену на месте?');
        questions.push('Когда можно подъехать и сколько ориентировочно займёт работа на подъёмнике?');
        diffText = 'С установкой фокус на цене работы, сопутствующем крепеже и плане «Б», если деталь не подойдёт. Без установки — только сверка детали и артикула.';
      } else if (isOwn && !withInstall) {
        topic = 'Проверка уже купленной детали (без установки)';
        summary = 'Установка не нужна — уточняем только совместимость детали, комплектность и условия осмотра.';
        questions.push('Можно ли сверить по модели и году выпуска, подойдёт ли уже купленная деталь к моей модификации?');
        questions.push('Какие данные с упаковки или самой детали (артикул, маркировка) продиктовать для проверки?');
        questions.push('Нужны ли к этой детали дополнительные элементы комплекта, которые обычно меняют парой или вместе с ней?');
        questions.push('Когда удобно заехать или позвонить, чтобы показать деталь мастеру?');
        diffText = 'Без установки вы не тратите время на согласование поста и стоимости работ — уточняете только совместимость и комплектность. Переключите на «С установкой», чтобы добавить вопросы про цену монтажа и расходники.';
      } else if (!isOwn && withInstall) {
        topic = 'Подбор детали в VIP 100 + установка';
        summary = 'Запчасть заказываете через стол заказов и сразу ставите в сервисе — просите раздельный расчёт.';
        questions.push('Есть ли подходящая деталь на складе или под заказ, какие есть оригиналы и проверенные аналоги?');
        questions.push('Назовите, пожалуйста, отдельно цену детали и отдельно стоимость её установки на мою модель.');
        questions.push('Что может понадобиться дополнительно при замене (крепёж, жидкости, регулировка после установки)?');
        questions.push('Когда деталь приедет и на какое время можно согласовать визит на подъёмник?');
        diffText = 'С установкой важно попросить раздельную смету (деталь отдельно, работа отдельно) и синхронизировать приезд детали с визитом в бокс.';
      } else {
        topic = 'Только подбор и заказ запчасти (без установки)';
        summary = 'Нужна сама деталь без работ на подъёмнике — уточняем наличие, аналоги и срок доставки.';
        questions.push('Какие варианты детали подойдут на мою модель и год выпуска (оригинал и аналоги) и сколько они стоят?');
        questions.push('Есть ли позиция в наличии на Кооперативной, 100, а если под заказ — через сколько дней приедет?');
        questions.push('Какая комплектность идёт в коробке и нужны ли дополнительные уплотнители или крепёж?');
        questions.push('Как оформляется заказ и как проверяется совместимость перед выдачей?');
        diffText = 'Без установки вопросы сфокусированы на цене, наличии, сроке поставки и комплектности. Переключите на «С установкой», чтобы добавить расчёт работ и время на подъёмнике.';
      }
    } else if (state.job === 'service') {
      topic = withInstall
        ? 'Плановое ТО и замена деталей'
        : 'Плановое обслуживание (уточнение состава работ)';
      summary = isOwn
        ? 'Расходники или детали уже куплены вами — уточните регламент работ и доплаты.'
        : 'Нужны работы и расходники сервиса — попросите расписать смету по пунктам.';
      questions.push('Какие работы входят в плановое обслуживание для моей модели и сколько стоит базовый комплекс?');
      if (isOwn) {
        questions.push('Можно ли приехать со своими расходниками и деталями, и меняется ли от этого стоимость работ?');
      } else {
        questions.push('Какие масла, фильтры и расходники есть в наличии и сколько они стоят отдельно от работы?');
      }
      if (withInstall) {
        questions.push('Если во время ТО понадобится замена сопутствующей детали, согласуете ли цену до начала установки?');
        questions.push('Сколько времени машина проведёт на подъёмнике и когда удобно записаться?');
      } else {
        questions.push('Какие расходники стоит докупить заранее, если часть работ я планирую сделать позже?');
        questions.push('Когда можно подъехать на осмотр и уточнение списка работ?');
      }
      diffText = withInstall
        ? 'С установкой в памятке есть пункт о согласовании допработ до монтажа и времени на подъёмнике.'
        : 'Без установки акцент на перечне регламентных работ и списке расходников на будущее.';
    } else {
      topic = withInstall
        ? 'Диагностика с возможной установкой детали'
        : 'Только диагностика (без ремонта сразу)';
      summary = 'Фиксируем цену самой проверки до начала работ и порядок согласования ремонта.';
      questions.push('Сколько стоит сама диагностика (подвески, тормозов или компьютерная), если ремонт я решу отложить?');
      if (isOwn) {
        questions.push('У меня уже есть купленная деталь — сможете заодно проверить, подойдёт ли она для устранения проблемы?');
      } else {
        questions.push('Если выявится неисправность, сможете ли сразу посчитать варианты запчастей и сроки их поставки?');
      }
      if (withInstall) {
        questions.push('Договоримся заранее: после проверки вы называете цену детали и установки отдельно и ждёте моего решения?');
        questions.push('Если решу ставить деталь сразу, сколько времени займёт ремонт и когда лучше приехать?');
      } else {
        questions.push('Выдадите ли понятный список того, что требует замены срочно, а что может подождать?');
        questions.push('Сколько времени занимает сама проверка и в какой день удобнее подъехать?');
      }
      diffText = withInstall
        ? 'С установкой вы заранее фиксируете правило «сначала смета на деталь и работу, потом ремонт».'
        : 'Без установки вы получаете чистую диагностику и список приоритетных замен без обязательства ремонтироваться сразу.';
    }

    return {
      topic,
      summary,
      questions,
      diffText,
      badges: [
        { text: jobLabels[state.job], accent: true },
        { text: isOwn ? 'Деталь уже куплена' : 'Запчасть нужна', accent: false },
        { text: withInstall ? 'С установкой' : 'Без установки', accent: false },
      ],
    };
  }

  function render() {
    app.querySelectorAll('[data-control]').forEach((btn) => {
      const key = btn.dataset.control;
      const val = btn.dataset.value;
      btn.setAttribute('aria-pressed', String(state[key] === val));
    });

    const data = buildScenario();

    const badgesEl = document.getElementById('memo-badges');
    badgesEl.replaceChildren(
      ...data.badges.map((item) => {
        const span = document.createElement('span');
        span.className = item.accent ? 'memo-badge is-accent' : 'memo-badge';
        span.textContent = item.text;
        return span;
      })
    );

    document.getElementById('topic').textContent = data.topic;
    document.getElementById('memo-summary').textContent = data.summary;
    document.getElementById('diff-text').textContent = data.diffText;

    const listEl = document.getElementById('questions');
    listEl.replaceChildren(
      ...data.questions.map((text) => {
        const li = document.createElement('li');
        li.textContent = text;
        return li;
      })
    );

    const copyStatus = document.getElementById('copy-status');
    if (copyStatus) copyStatus.textContent = '';

    persistState();
  }

  app.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-control]');
    if (!btn) return;
    const key = btn.dataset.control;
    const val = btn.dataset.value;
    if (!key || !val) return;
    state[key] = val;
    render();
  });

  const resetBtn = document.getElementById('reset-tool');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.job = 'parts';
      state.part = 'need';
      state.install = 'yes';
      render();
    });
  }

  const copyBtn = document.getElementById('copy-memo');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const data = buildScenario();
      const text = [
        `VIP 100 (Мичуринск, ул. Кооперативная, 100) — ${data.topic}`,
        ...data.questions.map((q, idx) => `${idx + 1}. ${q}`),
      ].join('\n');
      const statusEl = document.getElementById('copy-status');
      try {
        await navigator.clipboard.writeText(text);
        if (statusEl) statusEl.textContent = 'Памятка скопирована в буфер обмена.';
      } catch (_) {
        if (statusEl) statusEl.textContent = 'Скопируйте вопросы вручную из списка выше.';
      }
    });
  }

  loadInitialState();
  render();
  app.hidden = false;
})();
