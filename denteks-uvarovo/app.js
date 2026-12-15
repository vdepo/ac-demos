(() => {
  const panel = document.querySelector('.builder');
  if (!panel) return;

  const subject = document.getElementById('subject');
  const dayButtons = [...panel.querySelectorAll('.days button')];
  const topicChips = [...panel.querySelectorAll('[data-select-topic]')];
  const nameEl = document.getElementById('name');
  const timeEl = document.getElementById('time');
  const statusEl = document.getElementById('day-status');
  const questionEl = document.getElementById('question');
  const copyBtn = document.getElementById('copy-memo');
  const STORAGE_KEY = 'denteks_uvarovo_memo_v1';

  let copyTimer = null;

  function getActiveDay() {
    return dayButtons.find(btn => btn.getAttribute('aria-pressed') === 'true') || dayButtons[0];
  }

  function findOptionByTopic(topicId) {
    if (!topicId) return -1;
    return [...subject.options].findIndex(
      opt => opt.id === topicId || opt.dataset.topic === topicId
    );
  }

  function findDayByKey(dayKey) {
    if (!dayKey) return null;
    return dayButtons.find(btn => btn.dataset.day === dayKey) || null;
  }

  function syncUrlAndStorage(topicId, dayKey) {
    try {
      const url = new URL(window.location.href);
      if (topicId) {
        url.searchParams.set('topic', topicId);
        url.hash = topicId;
      }
      if (dayKey) {
        url.searchParams.set('day', dayKey);
      }
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (_) {
      // Игнорируем ограничения history API в file:// или песочнице
    }

    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ topic: topicId, day: dayKey })
      );
    } catch (_) {
      // Приватный режим или отключённый localStorage
    }
  }

  function update(dayBtn, persist = true) {
    const activeDay = dayBtn || getActiveDay();
    const selectedOption = subject.selectedOptions[0] || subject.options[0];
    const topicId = selectedOption.dataset.topic || selectedOption.id || 'first';
    const dayKey = activeDay.dataset.day || 'weekday';

    dayButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn === activeDay));
    });

    topicChips.forEach(chip => {
      chip.setAttribute('aria-pressed', String(chip.dataset.selectTopic === topicId));
    });

    nameEl.textContent = selectedOption.value;
    timeEl.textContent = activeDay.dataset.time || '';
    if (statusEl) {
      statusEl.textContent = activeDay.dataset.status || '';
    }
    questionEl.textContent = selectedOption.dataset.note || '';

    if (persist) {
      syncUrlAndStorage(topicId, dayKey);
    }
  }

  function restoreState() {
    const params = new URLSearchParams(window.location.search);
    const hashTopic = window.location.hash.replace(/^#/, '').trim();
    const paramTopic = (params.get('topic') || '').trim();
    const paramDay = (params.get('day') || '').trim();

    let saved = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (_) {
      saved = null;
    }

    const chosenTopic = hashTopic || paramTopic || (saved && saved.topic) || '';
    const idx = findOptionByTopic(chosenTopic);
    if (idx >= 0) {
      subject.selectedIndex = idx;
    }

    const chosenDay =
      findDayByKey(paramDay) ||
      findDayByKey(saved && saved.day) ||
      dayButtons[0];

    update(chosenDay, false);
  }

  dayButtons.forEach(btn => {
    btn.addEventListener('click', () => update(btn, true));
  });

  topicChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const idx = findOptionByTopic(chip.dataset.selectTopic);
      if (idx >= 0) {
        subject.selectedIndex = idx;
        update(getActiveDay(), true);
      }
    });
  });

  subject.addEventListener('change', () => {
    update(getActiveDay(), true);
  });

  window.addEventListener('hashchange', () => {
    const hashTopic = window.location.hash.replace(/^#/, '').trim();
    const idx = findOptionByTopic(hashTopic);
    if (idx >= 0) {
      subject.selectedIndex = idx;
      update(getActiveDay(), false);
    }
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = [
        'Дентекс (Уварово, 2-й микрорайон, д. 8, кв. 51)',
        'Телефон: +7 980 675-75-95',
        `Тема: ${nameEl.textContent}`,
        `Часы работы: ${timeEl.textContent}`,
        `Вопрос: ${questionEl.textContent}`,
        'Дополнительно: уточнить свободное время и длительность визита.'
      ].join('\n');

      let copied = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch (_) {
          copied = false;
        }
      }

      if (!copied) {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        try {
          copied = document.execCommand('copy');
        } catch (_) {
          copied = false;
        }
        document.body.removeChild(area);
      }

      const defaultLabel = 'Скопировать памятку';
      copyBtn.textContent = copied ? 'Памятка скопирована' : 'Не удалось скопировать';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copyBtn.textContent = defaultLabel;
      }, 2200);
    });
  }

  restoreState();
  panel.hidden = false;
})();
