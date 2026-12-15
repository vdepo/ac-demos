(() => {
  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = 'abc_tambov_branch';

  const BRANCHES = {
    sov: {
      address: 'Советская, 67Б',
      stop: 'остановка «Дом-музей Чичерина»'
    },
    pion: {
      address: 'Пионерская, 14/3',
      stop: 'остановка «Динамо»'
    }
  };

  function getSavedBranch() {
    try {
      const val = sessionStorage.getItem(STORAGE_KEY);
      return val === 'pion' || val === 'sov' ? val : 'sov';
    } catch {
      return 'sov';
    }
  }

  function saveBranch(code) {
    if (code !== 'sov' && code !== 'pion') return;
    try {
      sessionStorage.setItem(STORAGE_KEY, code);
    } catch {
      // Ignore storage errors in private/restricted modes.
    }
  }

  /* 1. Interactive notebook warm-up on index.html */
  const warmupEl = $('warmup');
  if (warmupEl) {
    warmupEl.hidden = false;

    const tasks = [
      {
        before: 'Jo ',
        after: ' two languages.',
        options: ['speak', 'speaks'],
        correctIndex: 1,
        ok: 'Верно! Jo speaks. Как и после he или she, у глагола здесь добавляется окончание -s.',
        hint: 'Сравните: I speak, но Jo speaks. Попробуйте вариант с окончанием -s.'
      },
      {
        before: 'We ',
        after: ' English together.',
        options: ['study', 'studies'],
        correctIndex: 0,
        ok: 'Верно! We study. После we глагол остаётся в начальной форме без -s.',
        hint: 'С местоимением we окончание -s не нужно — выберите базовую форму study.'
      },
      {
        before: '',
        after: ' you ready for class?',
        options: ['Is', 'Are'],
        correctIndex: 1,
        ok: 'Верно! Are you ready? С местоимением you используется форма are.',
        hint: 'Вспомните связку с you: she is, но are you.'
      }
    ];

    let currentTask = 0;
    const stepEl = $('warmup-step');
    const sentenceEl = $('warmup-sentence');
    const quizEl = $('warmup-quiz');
    const answerEl = $('answer');
    const nextBtn = $('warmup-next');

    function renderTask(index) {
      const task = tasks[index];
      stepEl.textContent = `Разминка · ${index + 1} из ${tasks.length}`;
      sentenceEl.textContent = '';

      if (task.before) {
        sentenceEl.append(document.createTextNode(task.before));
      }
      const gap = document.createElement('span');
      gap.id = 'missing';
      gap.textContent = '___';
      sentenceEl.append(gap);
      sentenceEl.append(document.createTextNode(task.after));

      quizEl.replaceChildren(
        ...task.options.map((label, optionIndex) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = label;
          btn.setAttribute('aria-pressed', 'false');
          btn.addEventListener('click', () => {
            const buttons = quizEl.querySelectorAll('button');
            buttons.forEach((b, idx) => b.setAttribute('aria-pressed', String(idx === optionIndex)));
            const isRight = optionIndex === task.correctIndex;
            gap.textContent = isRight ? label : '___';
            gap.classList.toggle('is-correct', isRight);
            answerEl.textContent = isRight ? task.ok : task.hint;
          });
          return btn;
        })
      );

      answerEl.textContent = 'Какое слово подходит? Это короткая разминка, не тест на уровень.';
      nextBtn.textContent = index === tasks.length - 1 ? 'Сначала (1 из 3) ↺' : `Следующая фраза (${index + 2}/${tasks.length}) →`;
    }

    nextBtn.addEventListener('click', () => {
      currentTask = (currentTask + 1) % tasks.length;
      renderTask(currentTask);
    });

    renderTask(0);
  }

  /* 2. Branch preference switcher on courses.html */
  const coursesBar = $('courses-branch-bar');
  if (coursesBar) {
    coursesBar.hidden = false;
    const branchButtons = coursesBar.querySelectorAll('[data-course-branch]');
    const toolLinks = document.querySelectorAll('[data-tool-link]');

    let activeBranch = getSavedBranch();

    function syncCoursesBranch(branchCode) {
      activeBranch = branchCode;
      saveBranch(branchCode);
      branchButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.courseBranch === branchCode));
      });
      toolLinks.forEach((link) => {
        const params = new URLSearchParams();
        if (link.dataset.track) params.set('track', link.dataset.track);
        params.set('branch', branchCode);
        link.href = `tool.html?${params.toString()}`;
      });
    }

    branchButtons.forEach((btn) => {
      btn.addEventListener('click', () => syncCoursesBranch(btn.dataset.courseBranch));
    });

    syncCoursesBranch(activeBranch);
  }

  /* 3. Course & memo builder on tool.html */
  const sheetEl = $('sheet');
  if (sheetEl) {
    sheetEl.hidden = false;
    const presetsBar = $('presets-bar');
    if (presetsBar) presetsBar.hidden = false;

    const AGE_CONFIG = {
      school: {
        label: 'Школьник',
        who: 'Ищу занятия для школьника.',
        goals: [
          {
            id: 'exam',
            label: 'Для экзамена',
            course: 'подготовки к школьным экзаменам',
            hint: 'Ориентир: подготовка к экзаменам для школьника. Формат и конкретный экзамен уточняются в школе.',
            intent: '',
            topic: 'К каким экзаменам сейчас готовите и как подобрать группу по срокам?'
          },
          {
            id: 'study',
            label: 'Для учёбы',
            course: 'английского для школьников',
            hint: 'Ориентир: курс английского для школьников с опорой на учебные задачи.',
            intent: 'Нужна помощь в учёбе.',
            topic: 'Как определить стартовый уровень?'
          },
          {
            id: 'talk',
            label: 'Для общения',
            course: 'английского для школьников',
            hint: 'Ориентир: курс английского для школьников с акцентом на разговорную практику.',
            intent: 'Цель — уверенное общение.',
            topic: 'Как определить стартовый уровень?'
          }
        ]
      },
      adult: {
        label: 'Взрослый',
        who: 'Ищу курс для себя.',
        goals: [
          {
            id: 'talk',
            label: 'Для общения',
            course: 'общего английского',
            hint: 'Ориентир: общий английский для взрослых — поездки и живые диалоги.',
            intent: 'Хочу свободнее общаться.',
            topic: 'Как определить стартовый уровень?'
          },
          {
            id: 'work',
            label: 'Для работы',
            course: 'делового английского',
            hint: 'Ориентир: деловой английский для рабочих разговоров и задач.',
            intent: 'Хочу уверенно вести рабочие разговоры.',
            topic: 'Как определить стартовый уровень?'
          },
          {
            id: 'exam',
            label: 'Для экзамена',
            course: 'подготовки к международному экзамену',
            hint: 'Ориентир: подготовка к экзамену для взрослых. Актуальный формат уточняется в школе.',
            intent: '',
            topic: 'К каким экзаменам сейчас готовите?'
          }
        ]
      },
      preschool: {
        label: 'Дошкольник',
        who: 'Ищу занятия для дошкольника.',
        goals: [
          {
            id: 'first',
            label: 'Для первых фраз',
            course: 'английского для дошкольников',
            hint: 'Ориентир: курс английского для дошкольников — знакомство с первыми фразами.',
            intent: 'Начинаем с первых фраз.',
            topic: 'Как проходят игровые занятия?'
          },
          {
            id: 'listen',
            label: 'Для понимания на слух',
            course: 'английского для дошкольников',
            hint: 'Ориентир: курс английского для дошкольников с акцентом на восприятие речи на слух.',
            intent: 'Хотим научиться понимать речь на слух.',
            topic: 'Как проходят игровые занятия?'
          }
        ]
      }
    };

    const state = {
      age: 'adult',
      goalId: 'talk',
      branch: getSavedBranch()
    };

    const query = new URLSearchParams(location.search);
    const qBranch = query.get('branch');
    if (qBranch === 'sov' || qBranch === 'pion') {
      state.branch = qBranch;
      saveBranch(qBranch);
    }

    const qTrack = query.get('track');
    if (qTrack === 'kids') {
      state.age = 'school';
      state.goalId = 'study';
    } else if (qTrack === 'school-exam') {
      state.age = 'school';
      state.goalId = 'exam';
    } else if (qTrack === 'preschool') {
      state.age = 'preschool';
      state.goalId = 'first';
    } else if (qTrack === 'work') {
      state.age = 'adult';
      state.goalId = 'work';
    } else if (qTrack === 'general') {
      state.age = 'adult';
      state.goalId = 'talk';
    } else if (qTrack === 'exam') {
      state.age = 'adult';
      state.goalId = 'exam';
    }

    const ageButtons = document.querySelectorAll('[data-age]');
    const goalGroup = $('goal-group');
    const branchButtons = document.querySelectorAll('[data-branch]');
    const presetButtons = document.querySelectorAll('[data-preset]');
    const briefEl = $('brief');
    const noticeEl = $('notice');
    const pillWho = $('pill-who');
    const pillGoal = $('pill-goal');
    const pillBranch = $('pill-branch');
    const trackHint = $('track-hint');

    function getCurrentGoal() {
      const config = AGE_CONFIG[state.age];
      return config.goals.find((g) => g.id === state.goalId) || config.goals[0];
    }

    function syncPresets() {
      presetButtons.forEach((btn) => {
        const p = btn.dataset.preset;
        const active =
          (p === 'school-exam' && state.age === 'school' && state.goalId === 'exam') ||
          (p === 'kids' && state.age === 'school' && state.goalId === 'study') ||
          (p === 'work' && state.age === 'adult' && state.goalId === 'work') ||
          (p === 'preschool' && state.age === 'preschool' && state.goalId === 'first');
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    function renderGoals() {
      const config = AGE_CONFIG[state.age];
      const currentGoal = getCurrentGoal();
      state.goalId = currentGoal.id;

      goalGroup.replaceChildren(
        ...config.goals.map((goal) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'choice-btn';
          btn.textContent = goal.label;
          btn.setAttribute('aria-pressed', String(goal.id === state.goalId));
          btn.addEventListener('click', () => {
            state.goalId = goal.id;
            renderAll();
          });
          return btn;
        })
      );
    }

    function renderAll() {
      const config = AGE_CONFIG[state.age];
      const goal = getCurrentGoal();
      const branch = BRANCHES[state.branch];

      ageButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.age === state.age));
      });

      renderGoals();

      branchButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.branch === state.branch));
      });

      syncPresets();

      pillWho.textContent = config.label;
      pillGoal.textContent = goal.label;
      pillBranch.textContent = `Филиал: ${branch.address}`;
      trackHint.textContent = goal.hint;

      const interest =
        state.age === 'adult' || goal.id === 'exam'
          ? `Интересует курс ${goal.course}.`
          : '';

      briefEl.textContent = [
        'Здравствуйте!',
        config.who,
        interest,
        goal.intent,
        `Есть ли группа по адресу ${branch.address} (${branch.stop})?`,
        goal.topic,
        'Когда проходят занятия и сколько они стоят?'
      ]
        .filter(Boolean)
        .join(' ');

      noticeEl.textContent = 'Ничего не отправлено. Скопируйте текст и передайте школе сами.';
    }

    ageButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.age = btn.dataset.age;
        const available = AGE_CONFIG[state.age].goals;
        if (!available.some((g) => g.id === state.goalId)) {
          state.goalId = available[0].id;
        }
        renderAll();
      });
    });

    branchButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.branch = btn.dataset.branch;
        saveBranch(state.branch);
        renderAll();
      });
    });

    presetButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.preset;
        if (p === 'school-exam') {
          state.age = 'school';
          state.goalId = 'exam';
        } else if (p === 'kids') {
          state.age = 'school';
          state.goalId = 'study';
        } else if (p === 'work') {
          state.age = 'adult';
          state.goalId = 'work';
        } else if (p === 'preschool') {
          state.age = 'preschool';
          state.goalId = 'first';
        }
        renderAll();
      });
    });

    const copyBtn = $('copy');
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(briefEl.textContent);
        noticeEl.textContent = 'Памятка скопирована. Ничего не отправлено.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(briefEl);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        noticeEl.textContent = 'Текст выделен — нажмите «Копировать». Ничего не отправлено.';
      }
    });

    renderAll();
  }
})();
