(function () {
  'use strict';

  const STORAGE_KEY = 'sfera_plan_state_v1';
  const VALID_ROOMS = ['balcony', 'kitchen', 'room'];
  const VALID_SIDES = ['left', 'right', 'both'];
  const VALID_GOALS = ['noise', 'vent', 'warmth'];

  const ROOMS = {
    balcony: {
      name: 'Балкон или лоджия',
      short: 'Балкон',
      tag: 'БАЛКОН / ЛОДЖИЯ',
      badge: 'Балкон · остекление по парапету',
      focusChip: 'Парапет, отлив и шкаф',
      zoneShort: 'парапет и боковые шкафы',
      questions: {
        left: [
          'Выдержит ли текущий парапет вес выбранного остекления или потребуется усиление?',
          'Не упрётся ли открытая левая створка в будущий шкаф или сушилку с левой стороны балкона?',
          'Как устроены верхний козырёк, нижний отлив и примыкания, чтобы не затекал дождь?',
          'Если планируется тёплая лоджия, как лучше увязать остекление с утеплением и вентиляцией?'
        ],
        right: [
          'Выдержит ли текущий парапет вес выбранного остекления или потребуется усиление?',
          'Не перекроет ли открытая правая створка проход или место под шкаф в правом углу балкона?',
          'Как защитить стыки козырьком, отливом и доборными профилями под будущую обшивку?',
          'Хватит ли одной правой створки для проветривания и безопасного мытья остекления снаружи?'
        ],
        both: [
          'Выдержит ли текущий парапет вес остекления с двумя открывающимися створками?',
          'Остаётся ли место по бокам балкона под шкафы, если открываются обе крайние створки?',
          'Какие доборные профили нужны сверху и по бокам, чтобы потом спокойно утеплить стены и потолок?',
          'Как организовать сквозное проветривание и защиту от летнего перегрева на солнечной стороне?'
        ]
      },
      sashDetails: {
        left: 'Створка поворачивается к левому углу балкона. Проверьте, чтобы там не планировался высокий шкаф или сушилка.',
        right: 'Створка поворачивается к правому углу балкона. Проверьте проход к ней и свободное место для правого шкафа.',
        both: 'Открываются обе крайние створки. Убедитесь, что по левому и правому углам балкона не планируются глухие шкафы.'
      },
      eyeCheck: {
        left: 'встаньте на балконе и проверьте, свободно ли место слева от проёма — не помешают ли боковой шкаф, стеллаж или сушилка.',
        right: 'встаньте на балконе и проверьте правый угол — хватит ли места для поворота правой створки внутрь и прохода к ней.',
        both: 'осмотрите оба боковых угла балкона: если в одном углу планируется шкаф, крайнюю створку рядом с ним лучше оставить глухой.'
      },
      checklist: {
        space: 'Проверил(а) свободное место для открывания створки с учётом боковых шкафов и сушилки на балконе.',
        photo: 'Сделал(а) 1–2 фото парапета и верхней плиты балкона, чтобы замерщик оценил примыкания.',
        extra: 'Определил(а), будет ли балкон холодным (защита от ветра и осадков) или с последующим утеплением и отделкой.'
      },
      measureHint: 'Изнутри оценить общую длину остекления, высоту от парапета до верхней плиты и состояние ограждения.'
    },
    kitchen: {
      name: 'Кухня',
      short: 'Кухня',
      tag: 'КУХНЯ',
      badge: 'Кухня · рабочая зона у окна',
      focusChip: 'Смеситель, мойка и пар',
      zoneShort: 'столешница и смеситель',
      questions: {
        left: [
          'Остаётся ли свободный зазор над смесителем, мойкой или мелкой техникой при повороте левой створки?',
          'Не заденет ли открытая левая створка навесной шкаф, вытяжку или край кухонного фартука?',
          'Какой режим микропроветривания поможет быстро отводить пар при готовке без сквозняка?',
          'Как состыковать подоконник со столешницей и защитить откосы от влаги и перепадов температуры?'
        ],
        right: [
          'Остаётся ли свободный зазор над смесителем и мойкой при полном открытии правой створки?',
          'Не мешают ли справа навесные шкафы, холодильник или светильник при повороте створки внутрь?',
          'Удобно ли дотягиваться до ручки правой створки через столешницу — на какой высоте её лучше поставить?',
          'Какой стеклопакет и проветривание снизят риск запотевания стекла во время готовки?'
        ],
        both: [
          'Проходят ли обе крайние створки над смесителем, мойкой и предметами на столешнице?',
          'Не упираются ли створки в боковые кухонные шкафы слева и справа от проёма?',
          'На какой высоте удобнее расположить ручки, чтобы легко открывать окно через рабочую поверхность?',
          'Какие откосы и режим проветривания лучше подойдут для влажной кухонной зоны?'
        ]
      },
      sashDetails: {
        left: 'Створка поворачивается к левому откосу. Проверьте высоту над столешницей, техникой и навесным шкафом слева.',
        right: 'Створка поворачивается к правому откосу над рабочей зоной. Проверьте, не заденет ли она излив смесителя или шкаф справа.',
        both: 'Открываются обе крайние створки. Убедитесь, что обе проходят выше крана и не упираются в кухонные шкафы.'
      },
      eyeCheck: {
        left: 'посмотрите на левую часть подоконника и столешницы — не мешают ли смеситель, чайник или край верхнего шкафа.',
        right: 'проверьте правую сторону у мойки и рабочей зоны — пройдёт ли нижний край створки выше излива крана.',
        both: 'осмотрите обе стороны столешницы и высоту смесителя, чтобы обе крайние створки могли открываться без помех.'
      },
      checklist: {
        space: 'Проверил(а), не упрётся ли открытая створка в смеситель, край столешницы или навесной шкаф.',
        photo: 'Сделал(а) 1–2 фото окна вместе со столешницей и мойкой, чтобы показать расположение крана.',
        extra: 'Отметил(а), бывает ли сейчас конденсат при готовке и удобно ли тянуться к оконной ручке.'
      },
      measureHint: 'Прикинуть расстояние от подоконника до смесителя и боковых шкафов кухни.'
    },
    room: {
      name: 'Комната или спальня',
      short: 'Комната',
      tag: 'КОМНАТА / СПАЛЬНЯ',
      badge: 'Комната · жилое окно',
      focusChip: 'Шум, откосы и мебель',
      zoneShort: 'мебель, шторы и радиатор',
      questions: {
        left: [
          'Какой стеклопакет лучше сдерживает уличный шум с учётом стороны выхода окна?',
          'Поместится ли поворот левой створки без удара о ближайший шкаф, стол или карниз со шторами?',
          'Нужен ли режим микропроветривания и на какой высоте удобнее расположить ручку?',
          'Какой глубины сделать подоконник, чтобы не перекрывать тёплый воздух от радиатора?'
        ],
        right: [
          'Какой стеклопакет и контур уплотнения лучше сберегают тишину и тепло в комнате?',
          'Свободна ли правая сторона у окна от стеллажа, рабочего стола и плотных портьер?',
          'Удобно ли будет мыть центральную глухую часть, если открывается только правая створка?',
          'Как оформить откосы и ширину подоконника, чтобы окно не запотевало зимой?'
        ],
        both: [
          'Какой стеклопакет лучше подойдёт под уровень шума и сторону света в этой комнате?',
          'Свободно ли пространство слева и справа от проёма для поворота обеих крайних створок?',
          'Будет ли удобно мыть центральную секцию изнутри при двух открывающихся крайних створках?',
          'Какие режимы проветривания и глубина подоконника оптимальны с учётом батареи под окном?'
        ]
      },
      sashDetails: {
        left: 'Створка поворачивается внутрь к левому откосу. Убедитесь, что рядом нет стеллажа, высокого шкафа или плотной шторы на карнизе.',
        right: 'Створка поворачивается внутрь к правому откосу. Проверьте расстояние до рабочего стола, тумбы и правого края шторы.',
        both: 'Обе крайние створки открываются к откосам — удобно проветривать комнату и безопасно мыть глухую центральную секцию.'
      },
      eyeCheck: {
        left: 'встаньте у окна и мысленно откройте левую створку внутрь на себя — проверьте расстояние до шкафа, стола и штор.',
        right: 'встаньте у окна и проверьте правую сторону — не мешают ли стеллаж, кровать, рабочий стол или карниз.',
        both: 'проверьте обе стороны у откосов: хватает ли места, чтобы открыть левую и правую створки для уборки и мытья.'
      },
      checklist: {
        space: 'Проверил(а) свободное место для поворота выбранной створки рядом с мебелью и шторами.',
        photo: 'Сделал(а) 1–2 обзорных фото окна с расстояния, чтобы показать мебель и радиатор.',
        extra: 'Отметил(а), что беспокоит сейчас: уличный шум, сквозняк от рамы или перегрев от солнца.'
      },
      measureHint: 'Прикинуть общую ширину и высоту проёма и расстояние до ближайшей мебели.'
    }
  };

  const SIDES = {
    left: {
      badge: 'Левая створка активна',
      hardware: 'Петли слева · ручка справа',
      fixed: 'Глухие: центр и правая',
      title: 'Открывается левая створка (петли слева, ручка справа)',
      briefPhrase: 'левую створку (петли слева, ручка справа)'
    },
    right: {
      badge: 'Правая створка активна',
      hardware: 'Петли справа · ручка слева',
      fixed: 'Глухие: левая и центр',
      title: 'Открывается правая створка (петли справа, ручка слева)',
      briefPhrase: 'правую створку (петли справа, ручка слева)'
    },
    both: {
      badge: 'Обе крайние створки активны',
      hardware: 'Петли по краям · две ручки',
      fixed: 'Глухая: центральная секция',
      title: 'Открываются обе крайние створки (левая и правая)',
      briefPhrase: 'обе крайние створки (левую и правую)'
    }
  };

  const GOALS = {
    noise: {
      label: 'Меньше уличного шума',
      note: 'Обсудить формулу стеклопакета и плотность прижима для снижения уличного шума.'
    },
    vent: {
      label: 'Удобное проветривание',
      note: 'Обсудить откидной режим, ступенчатое микропроветривание и удобную высоту ручек.'
    },
    warmth: {
      label: 'Сохранение тепла',
      note: 'Уточнить теплозащиту стеклопакета, герметичность монтажного шва и примыканий.'
    }
  };

  function readInitialState() {
    let saved = {};
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw) || {};
    } catch (_) {
      saved = {};
    }

    const params = new URLSearchParams(window.location.search);
    let room = params.get('room') || saved.room || 'room';
    let side = params.get('side') || saved.side || 'left';
    let goal = params.get('goal') || saved.goal || 'noise';

    if (window.location.hash === '#balcony' && !params.get('room')) {
      room = 'balcony';
    }

    if (!VALID_ROOMS.includes(room)) room = 'room';
    if (!VALID_SIDES.includes(side)) side = 'left';
    if (!VALID_GOALS.includes(goal)) goal = 'noise';

    return { room, side, goal };
  }

  function persistState(state, updateUrl) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Игнорируем ограничения приватного режима
    }
    if (updateUrl && window.history && typeof window.history.replaceState === 'function') {
      const url = new URL(window.location.href);
      url.searchParams.set('room', state.room);
      url.searchParams.set('side', state.side);
      if (document.getElementById('tool-controls')) {
        url.searchParams.set('goal', state.goal);
      }
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
  }

  function renderQuestionList(listEl, items) {
    if (!listEl) return;
    listEl.textContent = '';
    items.forEach(function (q) {
      const li = document.createElement('li');
      li.textContent = q;
      listEl.appendChild(li);
    });
  }

  function renderSpecChips(container, sideData, roomData) {
    if (!container) return;
    container.textContent = '';
    const labels = [
      sideData.fixed,
      'Режим: поворот + откидывание',
      'Зона: ' + roomData.zoneShort
    ];
    labels.forEach(function (txt) {
      const span = document.createElement('span');
      span.className = 'spec-chip';
      span.textContent = txt;
      container.appendChild(span);
    });
  }

  // ===== ГЛАВНАЯ СТРАНИЦА (index.html) =====
  function initHomePage() {
    const controls = document.getElementById('home-controls');
    const tracing = document.getElementById('tracing');
    if (!controls || !tracing) return;

    const state = readInitialState();
    const roomButtons = controls.querySelectorAll('[data-room]');
    const sideButtons = controls.querySelectorAll('[data-side]');
    const hitLayer = document.getElementById('sash-hit-layer');
    const hitButtons = hitLayer ? hitLayer.querySelectorAll('[data-hit-side]') : [];

    const openLeft = document.getElementById('open-left');
    const openRight = document.getElementById('open-right');
    const fixedLeft = document.getElementById('fixed-left');
    const fixedRight = document.getElementById('fixed-right');
    const ctxRoom = document.getElementById('home-ctx-room');
    const ctxKitchen = document.getElementById('home-ctx-kitchen');
    const ctxBalcony = document.getElementById('home-ctx-balcony');

    const stageRoomBadge = document.getElementById('stage-room-badge');
    const readoutEyebrow = document.getElementById('readout-eyebrow');
    const readoutPill = document.getElementById('readout-pill');
    const readoutTitle = document.getElementById('readout-title');
    const readoutDetail = document.getElementById('readout-detail');
    const readoutSpecs = document.getElementById('readout-specs');
    const questionsTitle = document.getElementById('questions-title');
    const compareFocusChip = document.getElementById('compare-focus-chip');
    const questionList = document.getElementById('question-list');
    const checkEyeNote = document.getElementById('check-eye-note');
    const openPlanLink = document.getElementById('open-plan');

    tracing.removeAttribute('hidden');
    if (hitLayer) hitLayer.removeAttribute('hidden');

    function setSvgGroupVisible(el, visible) {
      if (!el) return;
      if (visible) {
        el.removeAttribute('hidden');
        el.style.display = 'inline';
      } else {
        el.setAttribute('hidden', '');
        el.style.display = 'none';
      }
    }

    function updateHome(pushUrl) {
      const roomData = ROOMS[state.room];
      const sideData = SIDES[state.side];

      roomButtons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.dataset.room === state.room));
      });
      sideButtons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.dataset.side === state.side));
      });

      const showLeft = state.side === 'left' || state.side === 'both';
      const showRight = state.side === 'right' || state.side === 'both';
      setSvgGroupVisible(openLeft, showLeft);
      setSvgGroupVisible(openRight, showRight);
      setSvgGroupVisible(fixedLeft, !showLeft);
      setSvgGroupVisible(fixedRight, !showRight);

      setSvgGroupVisible(ctxRoom, state.room === 'room');
      setSvgGroupVisible(ctxKitchen, state.room === 'kitchen');
      setSvgGroupVisible(ctxBalcony, state.room === 'balcony');

      if (stageRoomBadge) stageRoomBadge.textContent = roomData.badge;

      tracing.setAttribute(
        'aria-label',
        roomData.name + '. ' + sideData.title + '. Условная схема вида изнутри.'
      );

      if (readoutEyebrow) readoutEyebrow.textContent = 'Активная створка · ' + roomData.short;
      if (readoutPill) readoutPill.textContent = sideData.hardware;
      if (readoutTitle) readoutTitle.textContent = sideData.title;
      if (readoutDetail) readoutDetail.textContent = roomData.sashDetails[state.side];
      renderSpecChips(readoutSpecs, sideData, roomData);

      if (questionsTitle) {
        questionsTitle.textContent = 'Вопросы замерщику: ' + roomData.short.toLowerCase();
      }
      if (compareFocusChip) compareFocusChip.textContent = roomData.focusChip;
      renderQuestionList(questionList, roomData.questions[state.side]);

      if (checkEyeNote) {
        checkEyeNote.textContent = '';
        const strong = document.createElement('strong');
        strong.textContent = 'Без рулетки: ';
        checkEyeNote.appendChild(strong);
        checkEyeNote.appendChild(document.createTextNode(roomData.eyeCheck[state.side]));
      }

      if (openPlanLink) {
        openPlanLink.href = 'tool.html?room=' + encodeURIComponent(state.room) + '&side=' + encodeURIComponent(state.side);
      }

      persistState(state, pushUrl);
    }

    roomButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.room = btn.dataset.room;
        updateHome(true);
      });
    });

    sideButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.side = btn.dataset.side;
        updateHome(true);
      });
    });

    hitButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.side = btn.dataset.hitSide;
        updateHome(true);
      });
    });

    updateHome(false);
  }

  // ===== СТРАНИЦА ЛИСТА ПОДГОТОВКИ К ЗАМЕРУ (tool.html) =====
  function initToolPage() {
    const controls = document.getElementById('tool-controls');
    if (!controls) return;

    const state = readInitialState();
    const roomButtons = controls.querySelectorAll('[data-tool-room]');
    const sideButtons = controls.querySelectorAll('[data-tool-side]');
    const goalButtons = controls.querySelectorAll('[data-tool-goal]');
    const checkboxes = controls.querySelectorAll('input[type="checkbox"][data-check]');

    const sheetHeading = document.getElementById('sheet-heading');
    const sheetBadge = document.getElementById('sheet-badge');
    const svgRoomTag = document.getElementById('svg-room-tag');
    const toolDiagram = document.getElementById('tool-diagram');
    const toolLeft = document.getElementById('tool-left');
    const toolRight = document.getElementById('tool-right');
    const toolFixedLeft = document.getElementById('tool-fixed-left');
    const toolFixedRight = document.getElementById('tool-fixed-right');
    const ctxRoom = document.getElementById('ctx-room');
    const ctxKitchen = document.getElementById('ctx-kitchen');
    const ctxBalcony = document.getElementById('ctx-balcony');

    const readoutEyebrow = document.getElementById('tool-readout-eyebrow');
    const readoutPill = document.getElementById('tool-readout-pill');
    const readoutTitle = document.getElementById('tool-readout-title');
    const readoutDetail = document.getElementById('tool-readout-detail');
    const readoutSpecs = document.getElementById('tool-readout-specs');
    const qTitle = document.getElementById('tool-q-title');
    const focusChip = document.getElementById('tool-focus-chip');
    const qList = document.getElementById('tool-q-list');
    const briefEl = document.getElementById('brief');
    const noticeEl = document.getElementById('notice');
    const copyBtn = document.getElementById('copy');
    const printBtn = document.getElementById('print-sheet');

    function setToolSvgVisible(el, visible) {
      if (!el) return;
      if (visible) {
        el.removeAttribute('hidden');
        el.style.display = 'inline';
      } else {
        el.setAttribute('hidden', '');
        el.style.display = 'none';
      }
    }

    function updateTool(pushUrl) {
      const roomData = ROOMS[state.room];
      const sideData = SIDES[state.side];
      const goalData = GOALS[state.goal];

      roomButtons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.dataset.toolRoom === state.room));
      });
      sideButtons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.dataset.toolSide === state.side));
      });
      goalButtons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.dataset.toolGoal === state.goal));
      });

      if (sheetHeading) sheetHeading.textContent = 'Лист подготовки · ' + roomData.name;
      if (sheetBadge) sheetBadge.textContent = sideData.badge;
      if (svgRoomTag) svgRoomTag.textContent = roomData.tag;

      const showLeft = state.side === 'left' || state.side === 'both';
      const showRight = state.side === 'right' || state.side === 'both';
      setToolSvgVisible(toolLeft, showLeft);
      setToolSvgVisible(toolRight, showRight);
      setToolSvgVisible(toolFixedLeft, !showLeft);
      setToolSvgVisible(toolFixedRight, !showRight);

      setToolSvgVisible(ctxRoom, state.room === 'room');
      setToolSvgVisible(ctxKitchen, state.room === 'kitchen');
      setToolSvgVisible(ctxBalcony, state.room === 'balcony');

      if (toolDiagram) {
        toolDiagram.setAttribute(
          'aria-label',
          roomData.name + '. ' + sideData.title + '. Условная схема вида изнутри.'
        );
      }

      if (readoutEyebrow) readoutEyebrow.textContent = 'Активная створка · ' + roomData.short;
      if (readoutPill) readoutPill.textContent = sideData.hardware;
      if (readoutTitle) readoutTitle.textContent = sideData.title;
      if (readoutDetail) readoutDetail.textContent = roomData.sashDetails[state.side];
      renderSpecChips(readoutSpecs, sideData, roomData);

      if (qTitle) {
        qTitle.textContent = 'Вопросы замерщику: ' + roomData.name.toLowerCase();
      }
      if (focusChip) focusChip.textContent = roomData.focusChip;
      const questions = roomData.questions[state.side];
      renderQuestionList(qList, questions);

      // Обновляем формулировки чек-листа под помещение
      ['space', 'photo', 'extra'].forEach(function (key) {
        const span = controls.querySelector('[data-check-text="' + key + '"]');
        if (span && roomData.checklist[key]) {
          span.textContent = roomData.checklist[key];
        }
      });

      // Собираем готовую памятку
      const checkedNotes = [];
      checkboxes.forEach(function (box) {
        if (box.checked) {
          const key = box.dataset.check;
          if (roomData.checklist[key]) {
            checkedNotes.push('✓ ' + roomData.checklist[key]);
          }
        }
      });

      const lines = [
        'Объект: ' + roomData.name + ' (завод «Сфера», Тамбов).',
        'Открывание (вид изнутри): хочу открывать ' + sideData.briefPhrase + '.',
        'Приоритет: ' + goalData.label + '. ' + goalData.note,
        'До замера без рулетки: ' + roomData.measureHint,
        'Вопросы замерщику:',
        '1) ' + questions[0],
        '2) ' + questions[1],
        '3) ' + questions[2]
      ];
      if (checkedNotes.length) {
        lines.push('Отмечено при осмотре: ' + checkedNotes.join(' '));
      }
      lines.push('Точные размеры и итоговую комплектацию уточнить на замере.');

      if (briefEl) briefEl.textContent = lines.join('\n');
      if (noticeEl) noticeEl.textContent = 'Ничего не отправлено. Данные остаются только в вашем браузере.';

      persistState(state, pushUrl);
    }

    roomButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.room = btn.dataset.toolRoom;
        updateTool(true);
      });
    });

    sideButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.side = btn.dataset.toolSide;
        updateTool(true);
      });
    });

    goalButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.goal = btn.dataset.toolGoal;
        updateTool(true);
      });
    });

    checkboxes.forEach(function (box) {
      box.addEventListener('change', function () {
        updateTool(false);
      });
    });

    if (copyBtn && briefEl && noticeEl) {
      const defaultCopyLabel = copyBtn.textContent;
      let copyTimer = null;
      copyBtn.addEventListener('click', async function () {
        try {
          await navigator.clipboard.writeText(briefEl.textContent);
          noticeEl.textContent = 'Лист скопирован в буфер. Ничего не отправлено.';
          copyBtn.textContent = 'Скопировано в буфер';
          clearTimeout(copyTimer);
          copyTimer = setTimeout(function () {
            copyBtn.textContent = defaultCopyLabel;
          }, 2000);
        } catch (_) {
          const range = document.createRange();
          range.selectNodeContents(briefEl);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          noticeEl.textContent = 'Текст выделен — нажмите «Копировать». Ничего не отправлено.';
        }
      });
    }

    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }

    updateTool(false);
  }

  initHomePage();
  initToolPage();
})();
