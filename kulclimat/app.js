(() => {
  const builder = document.getElementById('builder');
  if (!builder) return;

  builder.hidden = false;

  const $ = (id) => document.getElementById(id);
  const modeButtons = Array.from(builder.querySelectorAll('[data-mode]'));
  const symptomButtons = Array.from(builder.querySelectorAll('[data-issue]'));

  const areaEl = $('area');
  const sunEl = $('sun');
  const focusEl = $('focus');
  const lastEl = $('last');
  const installPanel = $('install');
  const maintPanel = $('maint');
  const briefEl = $('brief');
  const questionsEl = $('questions-list');
  const ticketBadgeEl = $('ticket-badge');
  const tipEl = $('symptom-tip');
  const noticeEl = $('notice');
  const copyBtn = $('copy');
  const resetBtn = $('reset');

  const INSTALL_DATA = {
    quiet: {
      label: 'тишина ночью',
      questions: [
        'Какие модели работают тише в ночном режиме и какой уровень шума у внутреннего блока?',
        'Подойдёт ли инверторная система для спальни при такой площади комнаты?'
      ]
    },
    place: {
      label: 'расположение блока',
      questions: [
        'Куда лучше повесить внутренний блок, чтобы поток воздуха шёл вдоль потолка и не дул на кровать или рабочий стол?',
        'Где оптимально разместить наружный блок и как пройдёт трасса с дренажом?'
      ]
    },
    cost: {
      label: 'стоимость установки',
      questions: [
        'Что входит в базовый монтаж и какие расходные материалы оплачиваются отдельно?',
        'Если нужен демонтаж старой системы или монтаж в два этапа на время ремонта, как это рассчитывается?'
      ]
    }
  };

  const ISSUE_DATA = {
    clean: {
      summary: 'Нужна плановая чистка кондиционера.',
      warn: false,
      tipTitle: 'Что подготовить к плановому обслуживанию',
      tipText: 'Сфотографируйте или запишите модель с наклейки сбоку внутреннего блока и освободите доступ к нему.',
      questions: [
        'Что именно входит в плановую чистку внутреннего и наружного блоков?',
        'Нужно ли заранее назвать модель с наклейки на корпусе блока?'
      ]
    },
    weak: {
      summary: 'Кондиционер слабо охлаждает комнату.',
      warn: false,
      tipTitle: 'Важно до заказа заправки',
      tipText: 'Слабое охлаждение не всегда означает нехватку хладагента — причина может быть в загрязнении фильтров или теплообменника. Сначала обсудите диагностику.',
      questions: [
        'Можно ли сначала провести диагностику, прежде чем решать вопрос с заправкой хладагента?',
        'Входит ли в осмотр проверка чистоты теплообменника и температуры воздуха на выходе?'
      ]
    },
    noise: {
      summary: 'В кондиционере появился посторонний шум.',
      warn: true,
      tipTitle: 'Наблюдение по шуму для мастера (не диагноз)',
      tipText: 'Отметьте, слышен ли шум сразу при запуске, только на высокой скорости вентилятора или постоянно — это сэкономит время на проверке.',
      questions: [
        'Какие данные о режиме работы и скорости вентилятора нужны мастеру до визита?',
        'Включает ли проверка шума осмотр крыльчатки, корпуса и креплений наружного блока?',
        'Можно ли сначала сделать диагностику на месте до согласования работ?'
      ]
    },
    leak: {
      summary: 'Из внутреннего блока кондиционера течёт вода.',
      warn: true,
      tipTitle: 'Подготовка к осмотру при протечке (не диагноз)',
      tipText: 'Заметьте, капает ли вода сразу после включения или спустя время, и проверьте, свободен ли доступ к дренажной трубке.',
      questions: [
        'Как подготовиться к осмотру дренажной системы и поддона до приезда мастера?',
        'Входит ли прочистка дренажа в стандартное обслуживание внутреннего блока?',
        'Стоит ли временно отключить кондиционер до визита, если вода продолжает капать?'
      ]
    }
  };

  const LAST_SERVICE_TEXT = {
    unknown: 'Не помню, когда его обслуживали в последний раз.',
    less_year: 'Последнее обслуживание было меньше года назад.',
    more_year: 'Последнее обслуживание было больше года назад.'
  };

  const STORAGE_KEY = 'kulclimat_brief_v2';

  const state = {
    mode: 'install',
    area: '16–25',
    sun: 'на юг или запад',
    focus: 'quiet',
    issue: 'clean',
    last: 'unknown'
  };

  function loadInitialState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (saved && typeof saved === 'object') {
        if (saved.mode === 'install' || saved.mode === 'service') state.mode = saved.mode;
        if (typeof saved.area === 'string') state.area = saved.area;
        if (typeof saved.sun === 'string') state.sun = saved.sun;
        if (INSTALL_DATA[saved.focus]) state.focus = saved.focus;
        if (ISSUE_DATA[saved.issue]) state.issue = saved.issue;
        if (LAST_SERVICE_TEXT[saved.last]) state.last = saved.last;
      }
    } catch {
      // ignore storage restrictions
    }

    const params = new URLSearchParams(window.location.search);
    const paramMode = params.get('mode');
    const paramIssue = params.get('issue');
    const paramFocus = params.get('focus');

    if (window.location.hash === '#service' || paramMode === 'service') {
      state.mode = 'service';
    } else if (paramMode === 'install') {
      state.mode = 'install';
    }

    if (paramIssue && ISSUE_DATA[paramIssue]) {
      state.mode = 'service';
      state.issue = paramIssue;
    }

    if (paramFocus && INSTALL_DATA[paramFocus]) {
      state.mode = 'install';
      state.focus = paramFocus;
    }
  }

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage restrictions
    }

    const params = new URLSearchParams();
    params.set('mode', state.mode);
    if (state.mode === 'service') {
      params.set('issue', state.issue);
    } else {
      params.set('focus', state.focus);
    }
    const nextUrl = `${window.location.pathname}?${params.toString()}${state.mode === 'service' ? '#service' : ''}`;
    try {
      window.history.replaceState(null, '', nextUrl);
    } catch {
      // ignore history restrictions
    }
  }

  function buildFullCopyText(summary, questions) {
    const qLines = questions.map((q, idx) => `${idx + 1}. ${q}`).join('\n');
    return `${summary}\n\nВопросы мастеру:\n${qLines}`;
  }

  let currentCopyText = '';

  function render() {
    const isService = state.mode === 'service';

    modeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === state.mode));
    });

    symptomButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.issue === state.issue));
    });

    installPanel.hidden = isService;
    maintPanel.hidden = !isService;

    if (areaEl.value !== state.area) areaEl.value = state.area;
    if (sunEl.value !== state.sun) sunEl.value = state.sun;
    if (focusEl.value !== state.focus) focusEl.value = state.focus;
    if (lastEl.value !== state.last) lastEl.value = state.last;

    let summary = '';
    let questions = [];

    if (isService) {
      const issueInfo = ISSUE_DATA[state.issue] || ISSUE_DATA.clean;
      summary = `${issueInfo.summary} ${LAST_SERVICE_TEXT[state.last] || LAST_SERVICE_TEXT.unknown}`;
      questions = issueInfo.questions;
      ticketBadgeEl.textContent = 'Обслуживание';

      tipEl.className = issueInfo.warn ? 'symptom-tip is-warn' : 'symptom-tip';
      tipEl.innerHTML = `<strong>${issueInfo.tipTitle}</strong>${issueInfo.tipText}`;
    } else {
      const focusInfo = INSTALL_DATA[state.focus] || INSTALL_DATA.quiet;
      const areaText = state.area === 'unknown'
        ? 'Площадь комнаты ещё не уточнял.'
        : `Площадь комнаты: ${state.area} м².`;
      summary = `Хочу установить кондиционер. ${areaText} Окна выходят: ${state.sun}. В приоритете: ${focusInfo.label}.`;
      questions = focusInfo.questions;
      ticketBadgeEl.textContent = 'Установка';
    }

    briefEl.textContent = summary;
    questionsEl.innerHTML = '';
    questions.forEach((q) => {
      const li = document.createElement('li');
      li.textContent = q;
      questionsEl.appendChild(li);
    });

    currentCopyText = buildFullCopyText(summary, questions);
    noticeEl.textContent = 'Ничего не отправлено. Данные остаются только в вашем браузере.';
    persistState();
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode === 'service' ? 'service' : 'install';
      render();
    });
  });

  symptomButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (ISSUE_DATA[btn.dataset.issue]) {
        state.mode = 'service';
        state.issue = btn.dataset.issue;
        render();
      }
    });
  });

  areaEl.addEventListener('change', () => {
    state.area = areaEl.value;
    render();
  });

  sunEl.addEventListener('change', () => {
    state.sun = sunEl.value;
    render();
  });

  focusEl.addEventListener('change', () => {
    state.focus = focusEl.value;
    render();
  });

  lastEl.addEventListener('change', () => {
    state.last = lastEl.value;
    render();
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(currentCopyText);
      noticeEl.textContent = 'Памятка скопирована в буфер. Ничего не отправлено.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(briefEl);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      noticeEl.textContent = 'Текст выделен — скопируйте его вручную. Ничего не отправлено.';
    }
  });

  resetBtn.addEventListener('click', () => {
    state.area = '16–25';
    state.sun = 'на юг или запад';
    state.focus = 'quiet';
    state.issue = 'clean';
    state.last = 'unknown';
    render();
    noticeEl.textContent = 'Параметры сброшены. Ничего не отправлено.';
  });

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#service' && state.mode !== 'service') {
      state.mode = 'service';
      render();
    }
  });

  loadInitialState();
  render();
})();
