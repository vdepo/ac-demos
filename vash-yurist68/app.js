(() => {
  const TOPICS = {
    family: {
      title: 'Семейный вопрос',
      questions: [
        'Что именно мы обсуждаем в первую очередь: имущество или порядок общения с ребёнком?',
        'Какие пункты уже удалось согласовать, а какие остаются спорными?'
      ],
      prep: [
        'Короткий список договорённостей, по которым уже есть согласие',
        'Перечень спорных моментов без эмоциональных оценок',
        'Даты ключевых событий и ранее принятых решений'
      ],
      checklist: [
        'Записать, по каким вопросам стороны уже договорились',
        'Отдельно выписать спорные пункты (например, каникулы или график встреч)',
        'Вспомнить даты важных событий и переписки, не загружая сообщения на сайт',
        'Уточнить для себя желаемый результат первого разговора'
      ]
    },
    land: {
      title: 'Земельный вопрос',
      questions: [
        'В чём именно расхождение: граница участка, перенос забора, доступ к участку или порядок пользования?',
        'Если забор или ориентиры изменились, сохранились ли старые фотографии, схемы или планы?'
      ],
      prep: [
        'Имеющиеся планы, выписки или схемы участка (если есть на руках)',
        'Старые фотографии участка и ориентиров на местности',
        'Хронология изменений и переписка с соседями или СНТ'
      ],
      checklist: [
        'Собрать имеющиеся документы и схемы участка, если они есть на руках',
        'Найти старые фотографии, где видны прежние ориентиры или линия забора',
        'Записать примерные даты, когда возникло расхождение по границе',
        'Отметить, были ли уже устные разговоры или переписка с соседом'
      ]
    },
    job: {
      title: 'Трудовой вопрос',
      questions: [
        'Что именно изменилось на работе (график, обязанности, оплата) и каким образом об этом сообщили?',
        'Когда вы узнали об изменениях и что было предложено взамен?'
      ],
      prep: [
        'Трудовой договор и дополнительные соглашения (если есть)',
        'Даты сообщений в рабочем чате или уведомлений от работодателя',
        'Хронология событий до и после спорной ситуации'
      ],
      checklist: [
        'Проверить, есть ли на руках трудовой договор и дополнительные соглашения',
        'Зафиксировать даты сообщений в рабочем чате, не пересылая их в форму на сайте',
        'Записать, какие именно условия изменились и когда об этом сообщили',
        'Подготовить вопросы о возможных следующих шагах на встрече'
      ]
    }
  };

  const STAGES = {
    first: {
      label: 'Впервые обращаюсь',
      question: 'Какая исходная информация нужна юристу на первой встрече для оценки ситуации?'
    },
    past: {
      label: 'Уже есть переписка',
      question: 'Что именно из прошлой переписки или уведомлений полезно показать на консультации?'
    },
    meeting: {
      label: 'Назначена встреча',
      question: 'Что стоит подготовить и систематизировать к уже назначенной встрече?'
    }
  };

  const CLOSING_QUESTION = 'Что входит в первичную консультацию и на каких условиях она проводится?';
  const DEFAULT_TOPIC = 'family';
  const DEFAULT_STAGE = 'first';

  function readInitialState() {
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash.replace(/^#/, '');

    const rawTopic = params.get('topic') || hash;
    const rawStage = params.get('stage');

    return {
      topic: Object.hasOwn(TOPICS, rawTopic) ? rawTopic : DEFAULT_TOPIC,
      stage: Object.hasOwn(STAGES, rawStage) ? rawStage : DEFAULT_STAGE
    };
  }

  function syncUrl(topic, stage, isReset) {
    if (!window.history || typeof window.history.replaceState !== 'function') return;
    const url = new URL(window.location.href);
    if (isReset || (topic === DEFAULT_TOPIC && stage === DEFAULT_STAGE)) {
      url.searchParams.delete('topic');
      url.searchParams.delete('stage');
      if (Object.hasOwn(TOPICS, url.hash.replace(/^#/, ''))) {
        url.hash = '';
      }
    } else {
      url.searchParams.set('topic', topic);
      url.searchParams.set('stage', stage);
    }
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  }

  function initWidget(root) {
    const controlsWrap = root.querySelector('[data-controls]');
    const topicBtns = Array.from(root.querySelectorAll('[data-topic]'));
    const stageBtns = Array.from(root.querySelectorAll('[data-stage]'));
    const resetBtn = root.querySelector('[data-reset]');
    const printBtn = root.querySelector('[data-print]');

    const subjectEl = root.querySelector('[data-subject]');
    const stageLabelEl = root.querySelector('[data-stage-label]');
    const questionsEl = root.querySelector('[data-questions]');
    const prepListEl = root.querySelector('[data-prep-list]');
    const checklistEl = root.querySelector('[data-checklist]');
    const counterEl = root.querySelector('[data-checklist-counter]');
    const memoLinkEl = root.querySelector('[data-memo-link]');

    if (!topicBtns.length || !stageBtns.length || !questionsEl) return;

    if (controlsWrap) {
      controlsWrap.hidden = false;
    }

    const state = readInitialState();
    const checkedByTopic = {
      family: new Set(),
      land: new Set(),
      job: new Set()
    };

    function updateCounter() {
      if (!counterEl || !checklistEl) return;
      const total = TOPICS[state.topic].checklist.length;
      const done = checkedByTopic[state.topic].size;
      counterEl.textContent = `Отмечено ${done} из ${total}`;
    }

    function renderChecklist() {
      if (!checklistEl) return;
      const items = TOPICS[state.topic].checklist;
      const checkedSet = checkedByTopic[state.topic];
      checklistEl.innerHTML = '';

      items.forEach((text, index) => {
        const label = document.createElement('label');
        label.className = 'checklist-label' + (checkedSet.has(index) ? ' is-checked' : '');

        const input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = checkedSet.has(index);
        input.addEventListener('change', () => {
          if (input.checked) {
            checkedSet.add(index);
            label.classList.add('is-checked');
          } else {
            checkedSet.delete(index);
            label.classList.remove('is-checked');
          }
          updateCounter();
        });

        const span = document.createElement('span');
        span.textContent = text;

        label.append(input, span);
        checklistEl.append(label);
      });

      updateCounter();
    }

    function render(options = {}) {
      const topicData = TOPICS[state.topic];
      const stageData = STAGES[state.stage];

      topicBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.topic === state.topic));
      });

      stageBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.stage === state.stage));
      });

      if (subjectEl) {
        subjectEl.textContent = topicData.title;
      }
      if (stageLabelEl) {
        stageLabelEl.textContent = stageData.label;
      }

      const allQuestions = [
        topicData.questions[0],
        topicData.questions[1],
        stageData.question,
        CLOSING_QUESTION
      ];

      questionsEl.innerHTML = '';
      allQuestions.forEach((qText) => {
        const li = document.createElement('li');
        li.textContent = qText;
        questionsEl.append(li);
      });

      if (prepListEl) {
        prepListEl.innerHTML = '';
        topicData.prep.forEach((item) => {
          const li = document.createElement('li');
          li.textContent = item;
          prepListEl.append(li);
        });
      }

      renderChecklist();

      if (memoLinkEl) {
        memoLinkEl.href = `memo.html?topic=${encodeURIComponent(state.topic)}&stage=${encodeURIComponent(state.stage)}#${encodeURIComponent(state.topic)}`;
      }

      if (options.syncUrl !== false) {
        syncUrl(state.topic, state.stage, Boolean(options.isReset));
      }
    }

    topicBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.topic;
        if (!Object.hasOwn(TOPICS, next)) return;
        state.topic = next;
        render();
      });
    });

    stageBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.stage;
        if (!Object.hasOwn(STAGES, next)) return;
        state.stage = next;
        render();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.topic = DEFAULT_TOPIC;
        state.stage = DEFAULT_STAGE;
        Object.keys(checkedByTopic).forEach((key) => checkedByTopic[key].clear());
        render({ isReset: true });
      });
    }

    if (printBtn) {
      printBtn.addEventListener('click', () => {
        window.print();
      });
    }

    // Внешние триггеры на странице (например, кнопка из карточки кейса на главной)
    document.querySelectorAll('[data-select-topic]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const next = trigger.dataset.selectTopic;
        if (!Object.hasOwn(TOPICS, next)) return;
        state.topic = next;
        render();
        const targetBtn = topicBtns.find((b) => b.dataset.topic === next);
        if (targetBtn) {
          targetBtn.focus();
        }
      });
    });

    render({ syncUrl: false });
  }

  document.querySelectorAll('[data-memo-widget]').forEach(initWidget);
})();
