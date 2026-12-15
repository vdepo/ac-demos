(() => {
  const TOPICS = {
    credit: {
      code: '№ 01 / 05',
      shortCode: '№ 01',
      tag: 'Ситуация · Кредитные платежи',
      title: 'Платежи по кредиту',
      summary:
        'Начните с точных цифр и графика: важно разделить основной долг, проценты и возможные неустойки до того, как выбирать порядок действий.',
      questions: [
        'Как узнать точную сумму долга и проверить начисления?',
        'Можно ли обсудить новый график с банком и на каких условиях?',
        'Как сравнить расходы и риски разных вариантов действий?',
        'Какие шаги имеют смысл сейчас, а с чем не стоит торопиться?'
      ],
      docs: [
        'Кредитный договор и актуальный график платежей.',
        'Сведения о последних внесённых суммах и датах просрочки.',
        'Уточните по телефону, понадобятся ли выписки из банка.'
      ]
    },
    collectors: {
      code: '№ 02 / 05',
      shortCode: '№ 02',
      tag: 'Ситуация · Общение со взыскателями',
      title: 'Звонки взыскателей',
      summary:
        'Главное — спокойно фиксировать, кто именно звонит и на какое основание ссылается, не принимая поспешных решений под давлением.',
      questions: [
        'Как выяснить, от имени какой организации поступают звонки?',
        'Как проверить сведения о передаче или сумме долга?',
        'Что отметить в журнале обращений для консультации?',
        'Как безопасно показать юристу сообщения и записи разговоров?'
      ],
      docs: [
        'Даты, время и частота звонков или сообщений.',
        'Названия организаций, которые называли звонившие, и суть требований.',
        'Уточните на встрече, как безопасно показать переписку.'
      ]
    },
    court: {
      code: '№ 03 / 05',
      shortCode: '№ 03',
      tag: 'Ситуация · Судебная корреспонденция',
      title: 'Письмо из суда',
      summary:
        'Здесь критичны точные даты получения и вид документа — разговор с юристом лучше начинать именно с них.',
      questions: [
        'Что именно за документ пришёл и как проверить его подлинность?',
        'Какие процессуальные даты имеют значение в этом случае?',
        'Что можно и нужно сделать до следующей встречи?',
        'Какие копии документов понадобятся, если потребуется ответ?'
      ],
      docs: [
        'Само письмо со всеми приложениями и названием документа.',
        'Почтовый конверт или уведомление с датой получения.',
        'Отмеченные в тексте сроки — выпишите их отдельно на лист.'
      ]
    },
    bailiffs: {
      code: '№ 04 / 05',
      shortCode: '№ 04',
      tag: 'Ситуация · Исполнительное производство',
      title: 'Постановление приставов',
      summary:
        'Важно сверить номер производства, основание взыскания и перечень счетов, с которых уже идут удержания.',
      questions: [
        'На основании какого документа открыто производство и как его проверить?',
        'Какие удержания возможны, а какие поступления требуют особого внимания?',
        'Как запросить материалы и сверить уже списанные суммы?',
        'Какие действия имеет смысл обсудить с юристом в первую очередь?'
      ],
      docs: [
        'Копия постановления или номер исполнительного производства.',
        'Выписки о недавних списаниях со счетов, если они уже были.',
        'Документы, на которые ссылается постановление (если есть на руках).'
      ]
    },
    multiple: {
      code: '№ 05 / 05',
      shortCode: '№ 05',
      tag: 'Ситуация · Несколько обязательств',
      title: 'Несколько займов сразу',
      summary:
        'Когда кредиторов несколько, первый шаг — свести их в один спокойный список на бумаге с датами и остатками.',
      questions: [
        'Как упорядочить список кредиторов, чтобы увидеть общую картину?',
        'По каким обязательствам риски и сроки ближе всего?',
        'Что проверить в договорах до любых новых соглашений?',
        'Как выстроить план действий, не усугубляя долговую нагрузку?'
      ],
      docs: [
        'Простой список всех кредиторов с примерными остатками и датами платежей.',
        'Имеющиеся договоры, уведомления о просрочке или письма.',
        'Перечень обязательных ежемесячных расходов семьи для ориентира.'
      ]
    }
  };

  const STORAGE_TOPIC_KEY = 'by_demo_topic';
  const STORAGE_CHECKS_KEY = 'by_demo_visit_checks';

  function safeGetStorage(key) {
    try {
      return window.sessionStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      window.sessionStorage.setItem(key, value);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  function getUrlTopic() {
    const params = new URLSearchParams(window.location.search);
    const t = params.get('topic');
    return t && Object.prototype.hasOwnProperty.call(TOPICS, t) ? t : null;
  }

  function renderList(el, items) {
    if (!el) return;
    el.innerHTML = '';
    for (const text of items) {
      const li = document.createElement('li');
      li.textContent = text;
      el.appendChild(li);
    }
  }

  function renderCompareCard(cardEl, slotLabel, topicKey) {
    const item = TOPICS[topicKey];
    if (!cardEl || !item) return;
    const badge = cardEl.querySelector('.compare-badge');
    const heading = cardEl.querySelector('h3');
    const focus = cardEl.querySelector('.compare-focus');
    const lists = cardEl.querySelectorAll('.compare-list');

    if (badge) badge.textContent = `${slotLabel} · ${item.shortCode}`;
    if (heading) heading.textContent = item.title;
    if (focus) focus.textContent = item.summary;
    if (lists[0]) renderList(lists[0], item.questions.slice(0, 3));
    if (lists[1]) renderList(lists[1], item.docs.slice(0, 2));
  }

  // ===== 1. Index page: Dossier + Memo Comparison =====
  const choicesBox = document.getElementById('choices');
  const briefSheet = document.getElementById('brief');
  if (choicesBox && briefSheet) {
    const numEl = document.getElementById('number');
    const tagEl = document.getElementById('sheet-tag');
    const caseEl = document.getElementById('case');
    const summaryEl = document.getElementById('sheet-summary');
    const questionsEl = document.getElementById('questions');
    const docsEl = document.getElementById('docs-list');
    const toVisitLink = document.getElementById('to-visit-link');
    const backBtn = document.getElementById('back');
    const selectA = document.getElementById('compare-a');
    const selectB = document.getElementById('compare-b');
    const cardA = document.getElementById('compare-card-a');
    const cardB = document.getElementById('compare-card-b');

    const buttons = [...choicesBox.querySelectorAll('[data-topic]')];
    briefSheet.tabIndex = -1;

    function applyTopic(topicKey, { moveFocus = false, updateUrl = true } = {}) {
      const item = TOPICS[topicKey] || TOPICS.credit;
      const validKey = TOPICS[topicKey] ? topicKey : 'credit';

      for (const btn of buttons) {
        btn.setAttribute('aria-pressed', String(btn.dataset.topic === validKey));
      }

      if (numEl) numEl.textContent = item.code;
      if (tagEl) tagEl.textContent = item.tag;
      if (caseEl) caseEl.textContent = item.title;
      if (summaryEl) summaryEl.textContent = item.summary;
      renderList(questionsEl, item.questions);
      renderList(docsEl, item.docs);

      if (toVisitLink) {
        toVisitLink.href = `visit.html?topic=${encodeURIComponent(validKey)}`;
      }

      safeSetStorage(STORAGE_TOPIC_KEY, validKey);

      if (updateUrl && window.history && window.history.replaceState) {
        const url = new URL(window.location.href);
        url.searchParams.set('topic', validKey);
        window.history.replaceState(null, '', url.pathname + url.search + url.hash);
      }

      // Keep comparator slot A synced if user clicks a situation, and pick a distinct slot B
      if (selectA && selectB) {
        selectA.value = validKey;
        if (selectB.value === validKey) {
          selectB.value = validKey === 'court' ? 'collectors' : 'court';
        }
        renderCompareCard(cardA, 'Памятка А', selectA.value);
        renderCompareCard(cardB, 'Памятка Б', selectB.value);
      }

      if (moveFocus) {
        briefSheet.focus({ preventScroll: true });
        if (window.innerWidth <= 960 && briefSheet.getBoundingClientRect().top > window.innerHeight * 0.65) {
          briefSheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }

    for (const btn of buttons) {
      btn.addEventListener('click', () => {
        applyTopic(btn.dataset.topic, { moveFocus: true, updateUrl: true });
      });
    }

    if (backBtn) {
      backBtn.hidden = false;
      backBtn.addEventListener('click', () => {
        const active = choicesBox.querySelector('[aria-pressed="true"]') || buttons[0];
        if (active) active.focus({ preventScroll: true });
        choicesBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

    if (selectA && selectB) {
      selectA.addEventListener('change', () => {
        renderCompareCard(cardA, 'Памятка А', selectA.value);
      });
      selectB.addEventListener('change', () => {
        renderCompareCard(cardB, 'Памятка Б', selectB.value);
      });
    }

    const initialTopic = getUrlTopic() || safeGetStorage(STORAGE_TOPIC_KEY) || 'credit';
    applyTopic(initialTopic, { moveFocus: false, updateUrl: Boolean(getUrlTopic()) });
  }

  // ===== 2. Visit page: Checklist persistence + topic handoff =====
  const checklistRoot = document.getElementById('visit-checklist');
  if (checklistRoot) {
    const inputs = [...checklistRoot.querySelectorAll('.check-input[data-check-id]')];
    const countEl = document.getElementById('checklist-count');
    const barEl = document.getElementById('checklist-bar');
    const resetBtn = document.getElementById('checklist-reset');
    const topicBanner = document.getElementById('visit-topic-banner');
    const topicNameEl = document.getElementById('visit-topic-name');
    const backTopicLink = document.getElementById('visit-back-topic');

    const activeTopic = getUrlTopic() || safeGetStorage(STORAGE_TOPIC_KEY);
    if (activeTopic && TOPICS[activeTopic] && topicBanner && topicNameEl && backTopicLink) {
      topicNameEl.textContent = TOPICS[activeTopic].title;
      backTopicLink.href = `index.html?topic=${encodeURIComponent(activeTopic)}`;
      topicBanner.hidden = false;
    }

    function loadChecks() {
      const raw = safeGetStorage(STORAGE_CHECKS_KEY);
      if (!raw) return {};
      try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    }

    function saveChecks(state) {
      safeSetStorage(STORAGE_CHECKS_KEY, JSON.stringify(state));
    }

    function updateProgress() {
      const done = inputs.filter((inp) => inp.checked).length;
      const total = inputs.length;
      if (countEl) countEl.textContent = `${done} из ${total} пунктов`;
      if (barEl) barEl.style.width = total ? `${Math.round((done / total) * 100)}%` : '0%';
    }

    const saved = loadChecks();
    for (const inp of inputs) {
      const id = inp.dataset.checkId;
      if (id && saved[id]) inp.checked = true;
      inp.addEventListener('change', () => {
        const next = loadChecks();
        next[id] = inp.checked;
        saveChecks(next);
        updateProgress();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        for (const inp of inputs) inp.checked = false;
        saveChecks({});
        updateProgress();
      });
    }

    updateProgress();
  }

  // ===== 3. Offices page: Copy address helper =====
  const copyButtons = [...document.querySelectorAll('[data-copy-address]')];
  for (const btn of copyButtons) {
    btn.addEventListener('click', async () => {
      const address = btn.getAttribute('data-copy-address') || '';
      const feedback = btn.parentElement && btn.parentElement.querySelector('.copy-feedback');
      let copied = false;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(address);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (feedback) {
        feedback.textContent = copied
          ? 'Адрес скопирован (ничего не отправлено)'
          : `Адрес: ${address}`;
        clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(() => {
          feedback.textContent = '';
        }, 3200);
      }
    });
  }
})();
