(() => {
  const VALID_TASKS = ['change', 'choose', 'inspect'];
  const VALID_RIM_RE = /^R(1[3-9]|2[0-2])$/;
  const VALID_COUNT_RE = /^[0-3]$/;

  const TASK_LABELS = {
    change: 'Поменять шины',
    choose: 'Подобрать комплект',
    inspect: 'Осмотр шины'
  };

  const COUNT_LABELS = ['Четыре колеса', 'Одно колесо', 'Два колеса', 'Три колеса'];

  const SCENARIOS = {
    change: {
      title: 'Поменять шины',
      q1: (countIdx) =>
        countIdx === 0
          ? 'Сколько стоит шиномонтаж моего комплекта из четырёх колёс?'
          : countIdx === 2
            ? 'Сколько стоит переобуть пару колёс на одной оси?'
            : 'Сколько стоит шиномонтаж для выбранного числа колёс?',
      q2: () => 'Входит ли балансировка и нужно ли отдельно менять вентили?',
      q3: (rim) =>
        rim
          ? `Для диаметра ${rim} какие ещё данные о шине или дисках назвать заранее?`
          : 'Могу ли я показать фотографию маркировки мастеру на месте?',
      q4: () => 'Уточните актуальные часы работы и когда лучше подъехать на ул. Лаврова, 161?',
      prep: 'Запишите или сфотографируйте маркировку на боковине (например, 205/55 R16) и уточните, собраны ли шины на отдельных дисках.'
    },
    choose: {
      title: 'Подобрать комплект',
      q1: (countIdx) =>
        countIdx === 2
          ? 'Какие шины есть в наличии или под заказ парой на одну ось?'
          : 'Какие модели в этом размере доступны сейчас или под заказ?',
      q2: () => 'Можно ли сразу уточнить стоимость шин и установки на месте?',
      q3: (rim) =>
        rim
          ? `Кроме диаметра ${rim}, какие точные цифры с боковины (ширина/профиль/индекс) вам продиктовать?`
          : 'Можно ли прислать фото маркировки в Telegram, чтобы проверить подходящие варианты?',
      q4: () => 'Уточните часы работы и порядок получения или установки после согласования?',
      prep: 'Перепишите всю строку с боковины (ширина/профиль/диаметр и индекс нагрузки), а также сезонность (лето/зима, шипы или фрикционные).'
    },
    inspect: {
      title: 'Осмотр шины',
      q1: (countIdx) =>
        countIdx === 1
          ? 'Когда мастер сможет осмотреть одно колесо и оценить состояние шины?'
          : 'Когда мастер сможет осмотреть выбранные колёса на посту?',
      q2: () => 'Как согласовать стоимость ремонта или замены после осмотра, до начала работ?',
      q3: (rim) =>
        rim
          ? `Для размера ${rim} можно ли заранее прислать фото повреждения или протектора в Telegram?`
          : 'Можно ли показать фото боковины и повреждения мастеру до снятия колеса?',
      q4: () => 'Уточните часы работы сегодня и нужно ли снимать колесо самостоятельно перед визитом?',
      prep: 'Сделайте фото места повреждения или износа при дневном свете и снимите маркировку с датой выпуска (DOT). По фото диагноз не ставится — решение мастер принимает при очном осмотре.'
    }
  };

  function getTokenDetails(rimNumber) {
    const num = rimNumber || '16';
    const mm = Math.round(Number(num) * 25.4);
    return {
      width: {
        val: '205',
        unit: 'ширина профиля',
        title: 'Ширина шины в миллиметрах',
        desc: 'Расстояние между крайними точками накачанной шины. Влияет на ширину пятна контакта и подбор новой резины под диск.',
        formula: '205 мм = ширина сечения протектора и боковин'
      },
      profile: {
        val: '55',
        unit: 'высота профиля',
        title: 'Процент высоты от ширины',
        desc: 'Показывает высоту боковины в процентах от ширины шины, а не в миллиметрах. Чем меньше число, тем ниже профиль.',
        formula: '205 мм × 55% ≈ 113 мм высота боковины'
      },
      radial: {
        val: 'R',
        unit: 'тип конструкции',
        title: 'Радиальная конструкция корда',
        desc: 'Буква R означает радиальное расположение нитей корда, а не «радиус». Это стандарт для большинства современных легковых шин.',
        formula: 'R = Radial (радиальный каркас)'
      },
      rim: {
        val: `R${num}`,
        unit: 'посадочный диаметр',
        title: 'Диаметр диска в дюймах',
        desc: 'Число после буквы R — внутренний диаметр шины и посадочный диаметр колёсного диска. Именно его чаще всего спрашивают при записи на шиномонтаж.',
        formula: `${num}″ × 25,4 мм ≈ ${mm} мм посадочный обод`
      },
      index: {
        val: '91V',
        unit: 'нагрузка и скорость',
        title: 'Индексы нагрузки и скорости',
        desc: 'Число (91) задаёт максимальную нагрузку на одно колесо (615 кг), буква (V) — расчётный предел скорости (до 240 км/ч). Важно при подборе новых шин.',
        formula: '91 → до 615 кг/колесо · V → до 240 км/ч'
      }
    };
  }

  function buildToolUrl(task, rim, count) {
    const query = new URLSearchParams();
    if (VALID_RIM_RE.test(rim)) query.set('rim', rim);
    if (VALID_COUNT_RE.test(String(count)) && String(count) !== '0') query.set('count', String(count));
    const qs = query.toString();
    const safeTask = VALID_TASKS.includes(task) ? task : 'change';
    return `tool.html${qs ? `?${qs}` : ''}#${safeTask}`;
  }

  function buildSizeUrl(task, rim, count) {
    const query = new URLSearchParams();
    const safeTask = VALID_TASKS.includes(task) ? task : 'change';
    query.set('task', safeTask);
    if (VALID_RIM_RE.test(rim)) query.set('rim', rim);
    query.set('count', VALID_COUNT_RE.test(String(count)) ? String(count) : '0');
    return `size.html?${query.toString()}`;
  }

  // 1. Интерактивная SVG-диаграмма боковины (index.html и size.html)
  const sidewallWidgets = [];

  document.querySelectorAll('[data-sidewall-widget]').forEach((widget) => {
    let activeToken = 'rim';
    let currentRimNum = '16';

    const zones = widget.querySelectorAll('.svg-zone[data-token]');
    const callouts = widget.querySelectorAll('.svg-callout[data-callout]');
    const buttons = widget.querySelectorAll('.token-btn[data-token]');
    const valEl = widget.querySelector('[data-readout-val]');
    const unitEl = widget.querySelector('[data-readout-unit]');
    const titleEl = widget.querySelector('[data-readout-title]');
    const descEl = widget.querySelector('[data-readout-desc]');
    const formulaEl = widget.querySelector('[data-readout-formula]');

    function renderDiagram() {
      const details = getTokenDetails(currentRimNum)[activeToken];
      zones.forEach((z) => {
        z.classList.toggle('is-active', z.dataset.token === activeToken);
      });
      callouts.forEach((c) => {
        c.classList.toggle('is-active', c.dataset.callout === activeToken);
      });
      buttons.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.token === activeToken));
      });
      if (details) {
        if (valEl) valEl.textContent = details.val;
        if (unitEl) unitEl.textContent = details.unit;
        if (titleEl) titleEl.textContent = details.title;
        if (descEl) descEl.textContent = details.desc;
        if (formulaEl) formulaEl.textContent = details.formula;
      }
      widget.querySelectorAll('[data-svg-rim-num], [data-btn-rim-num]').forEach((el) => {
        el.textContent = currentRimNum;
      });
      widget.querySelectorAll('[data-svg-rim-label]').forEach((el) => {
        el.textContent = `Ø ${currentRimNum}"`;
      });
      document.querySelectorAll('[data-live-code]').forEach((el) => {
        el.textContent = `205/55 R${currentRimNum} 91V`;
      });
      document.querySelectorAll('[data-live-rim-text]').forEach((el) => {
        el.textContent = `R${currentRimNum}`;
      });
    }

    function setToken(token) {
      if (!getTokenDetails(currentRimNum)[token]) return;
      activeToken = token;
      renderDiagram();
    }

    function setRim(rimStr) {
      currentRimNum = VALID_RIM_RE.test(rimStr) ? rimStr.slice(1) : '16';
      renderDiagram();
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => setToken(btn.dataset.token));
    });

    zones.forEach((zone) => {
      zone.addEventListener('click', () => setToken(zone.dataset.token));
      zone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setToken(zone.dataset.token);
        }
      });
    });

    renderDiagram();
    sidewallWidgets.push({ setRim, setToken });
  });

  // 2. Главная страница: пульт быстрого выбора
  const station = document.querySelector('.service-bar');
  if (station) {
    const taskEl = station.querySelector('#task');
    const rimEl = station.querySelector('#rim');
    const qtyEl = station.querySelector('#qty');
    const actionEl = station.querySelector('.to-master');
    const decodeLinks = document.querySelectorAll('.decode, .decode-full');
    const tryR16 = document.querySelector('[data-try-r16]');

    function syncHome() {
      const task = taskEl.value;
      const rim = rimEl.value;
      const count = qtyEl.value;
      actionEl.href = buildToolUrl(task, rim, count);
      const sizeHref =
        task === 'change' && !rim && count === '0'
          ? 'size.html'
          : buildSizeUrl(task, rim, count);
      decodeLinks.forEach((link) => {
        link.href = sizeHref;
      });
      sidewallWidgets.forEach((w) => w.setRim(rim || 'R16'));
      if (tryR16) {
        const targetRim = rim || 'R16';
        tryR16.href = buildToolUrl(task, targetRim, count);
        tryR16.textContent = `Подготовить памятку для ${targetRim} →`;
      }
    }

    station.addEventListener('change', syncHome);
    window.addEventListener('pageshow', syncHome);
    syncHome();
    station.hidden = false;
  }

  // 3. Страница size.html: восстановление и возврат параметров
  const returnBtn = document.querySelector('#returnToWheel');
  if (returnBtn) {
    const params = new URLSearchParams(location.search);
    const task = params.get('task');
    const rim = params.get('rim') || '';
    const count = params.get('count') || '0';

    if (VALID_RIM_RE.test(rim)) {
      sidewallWidgets.forEach((w) => w.setRim(rim));
    }

    if (VALID_TASKS.includes(task)) {
      const safeRim = VALID_RIM_RE.test(rim) ? rim : '';
      const safeCount = VALID_COUNT_RE.test(count) ? Number(count) : 0;
      const backHref = buildToolUrl(task, safeRim, safeCount);

      returnBtn.href = backHref;
      returnBtn.textContent = 'Вернуться к своему выбору →';

      const returnHeading = document.querySelector('#returnHeading');
      const returnDesc = document.querySelector('#returnDesc');
      if (returnHeading) returnHeading.textContent = 'К разговору с мастером';
      if (returnDesc) {
        returnDesc.textContent = `${TASK_LABELS[task]} · ${safeRim || 'диаметр не выбран'} · ${COUNT_LABELS[safeCount]}`;
      }

      const banner = document.querySelector('#savedStateBanner');
      const summary = document.querySelector('#savedStateSummary');
      const returnTopBtn = document.querySelector('#returnTopBtn');
      if (banner && summary && returnTopBtn) {
        summary.textContent = `${TASK_LABELS[task]} · ${safeRim || 'диаметр не указан'} · ${COUNT_LABELS[safeCount]}`;
        returnTopBtn.href = backHref;
        banner.hidden = false;
      }
    }
  }

  // 4. Страница tool.html: конструктор памятки с сохранением состояния
  const fieldsBox = document.querySelector('#fields');
  if (fieldsBox) {
    const taskBtns = [...fieldsBox.querySelectorAll('[data-task-btn]')];
    const countBtns = [...fieldsBox.querySelectorAll('[data-count-btn]')];
    const rimBtns = [...fieldsBox.querySelectorAll('[data-rim-btn]')];

    const answerEl = document.querySelector('#answer');
    const configEl = document.querySelector('#config');
    const q1El = document.querySelector('#q1');
    const q2El = document.querySelector('#q2');
    const q3El = document.querySelector('#q3');
    const q4El = document.querySelector('#q4');
    const prepEl = document.querySelector('#prepTip');
    const sizeHelpLinks = [
      document.querySelector('#sizeHelp'),
      document.querySelector('#sizeHelpInline')
    ].filter(Boolean);
    const resetBtn = document.querySelector('#reset');
    const copyBtn = document.querySelector('#copyMemoBtn');
    const copyStatus = document.querySelector('#copyStatus');

    const params = new URLSearchParams(location.search);
    const hashTask = location.hash.slice(1);
    const queryTask = params.get('task');

    const state = {
      task: VALID_TASKS.includes(hashTask)
        ? hashTask
        : VALID_TASKS.includes(queryTask)
          ? queryTask
          : 'change',
      rim: VALID_RIM_RE.test(params.get('rim') || '') ? params.get('rim') : '',
      count: VALID_COUNT_RE.test(params.get('count') || '') ? Number(params.get('count')) : 0
    };

    function syncUrl() {
      const nextUrl = buildToolUrl(state.task, state.rim, state.count);
      if (history && history.replaceState) {
        history.replaceState(null, '', nextUrl);
      }
    }

    function renderTool(shouldUpdateUrl = true) {
      const sc = SCENARIOS[state.task];

      taskBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.taskBtn === state.task));
      });
      countBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(Number(btn.dataset.countBtn) === state.count));
      });
      rimBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.rimBtn === state.rim));
      });

      if (answerEl) answerEl.textContent = sc.title;
      if (configEl) {
        const rimLabel = state.rim ? `Диаметр обода: ${state.rim}` : 'Диаметр пока не знаю';
        configEl.textContent = `${rimLabel} · ${COUNT_LABELS[state.count]}`;
      }
      if (q1El) q1El.textContent = sc.q1(state.count);
      if (q2El) q2El.textContent = sc.q2(state.count);
      if (q3El) q3El.textContent = sc.q3(state.rim);
      if (q4El) q4El.textContent = sc.q4();
      if (prepEl) prepEl.textContent = sc.prep;

      const helpHref = buildSizeUrl(state.task, state.rim, state.count);
      sizeHelpLinks.forEach((link) => {
        link.href = helpHref;
      });

      if (copyStatus) copyStatus.textContent = '';
      if (shouldUpdateUrl) syncUrl();
    }

    taskBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.task = btn.dataset.taskBtn;
        renderTool(true);
      });
    });

    countBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.count = Number(btn.dataset.countBtn);
        renderTool(true);
      });
    });

    rimBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.rim = btn.dataset.rimBtn;
        renderTool(true);
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.task = 'change';
        state.rim = '';
        state.count = 0;
        renderTool(true);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const lines = [
          `Навигатор (Мичуринск, ул. Лаврова, 161)`,
          `Задача: ${answerEl ? answerEl.textContent : ''}`,
          `Параметры: ${configEl ? configEl.textContent : ''}`,
          `Вопросы:`,
          `1. ${q1El ? q1El.textContent : ''}`,
          `2. ${q2El ? q2El.textContent : ''}`,
          `3. ${q3El ? q3El.textContent : ''}`,
          `4. ${q4El ? q4El.textContent : ''}`
        ].join('\n');

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(lines);
            if (copyStatus) copyStatus.textContent = 'Памятка скопирована в буфер. Ничего не отправлено.';
          } else {
            if (copyStatus) copyStatus.textContent = 'Буфер обмена недоступен в этом браузере. Ничего не отправлено.';
          }
        } catch {
          if (copyStatus) copyStatus.textContent = 'Не удалось скопировать автоматически. Ничего не отправлено.';
        }
      });
    }

    fieldsBox.hidden = false;
    renderTool(false);
  }
})();
