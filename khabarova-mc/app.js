(() => {
  const byId = name => document.getElementById(name);

  function syncUrl(params) {
    if (!window.history || !window.history.replaceState) return;
    const url = new URL(window.location.href);
    Object.entries(params).forEach(([key, value]) => {
      if (value === null || value === undefined || value === '') {
        url.searchParams.delete(key);
      } else {
        url.searchParams.set(key, String(value));
      }
    });
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  }

  /* 1. Живой поиск и фильтрация прайса (services.html) */
  if (byId('search')) {
    const input = byId('q');
    const clearBtn = byId('clear');
    const emptyState = byId('empty-state');
    const emptyReset = byId('empty-reset');
    const countEl = byId('count');
    const filters = [...document.querySelectorAll('[data-choice]')];
    const rows = [...document.querySelectorAll('.price-list [data-type]')];
    const clean = s => s.trim().toLowerCase().replaceAll('ё', 'е');
    const validTypes = new Set(filters.map(btn => btn.dataset.choice));

    const urlParams = new URLSearchParams(window.location.search);
    const paramType = urlParams.get('type');
    const paramQ = urlParams.get('q');

    let active = validTypes.has(paramType) ? paramType : 'all';
    if (paramQ) input.value = paramQ.slice(0, 60);

    function formatRub(n) {
      return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
    }

    function applyFilter() {
      const term = clean(input.value);
      let count = 0;
      let minPrice = Infinity;
      let maxPrice = 0;

      filters.forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.choice === active));
      });

      rows.forEach(row => {
        const nameEl = row.querySelector('.service-name');
        const haystack = clean((nameEl ? nameEl.textContent : '') + ' ' + (row.dataset.alias || ''));
        const matches = (active === 'all' || active === row.dataset.type) && haystack.includes(term);
        row.hidden = !matches;
        if (matches) {
          count += 1;
          const p = Number(row.dataset.price || 0);
          if (p > 0) {
            if (p < minPrice) minPrice = p;
            if (p > maxPrice) maxPrice = p;
          }
        }
      });

      if (count > 0) {
        const range = minPrice === maxPrice
          ? formatRub(minPrice)
          : formatRub(minPrice) + ' – ' + formatRub(maxPrice);
        countEl.textContent = 'Найдено: ' + count + ' из ' + rows.length + ' · ' + range;
      } else {
        countEl.textContent = 'Совпадений нет · 0 из ' + rows.length;
      }

      if (emptyState) emptyState.hidden = count > 0;
      clearBtn.hidden = !input.value && active === 'all';

      syncUrl({
        type: active === 'all' ? '' : active,
        q: input.value.trim()
      });
    }

    function resetFilter() {
      active = 'all';
      input.value = '';
      applyFilter();
      input.focus();
    }

    input.addEventListener('input', applyFilter);
    filters.forEach(button => {
      button.addEventListener('click', () => {
        active = button.dataset.choice;
        applyFilter();
      });
    });
    clearBtn.addEventListener('click', resetFilter);
    if (emptyReset) emptyReset.addEventListener('click', resetFilter);

    applyFilter();
    byId('search').hidden = false;
  }

  /* 2. Проверка часов работы регистратуры (tool.html) */
  if (!byId('day')) return;

  const panel = document.querySelector('.hours');
  const daySelect = byId('day');
  const timeSelect = byId('time');
  const resultCard = byId('result-card');
  const statusPill = byId('status-pill');
  const pickedLabel = byId('picked-label');
  const statusEl = byId('status');
  const reasonEl = byId('reason');
  const meterTrack = byId('day-meter-track');
  const meterWindow = byId('day-window');
  const meterMarker = byId('day-marker');
  const meterWindowLabel = byId('meter-window-label');
  const presetButtons = [...document.querySelectorAll('[data-preset-day]')];
  const weekRows = [...document.querySelectorAll('[data-week-day]')];

  const dayNames = [
    'Воскресенье',
    'Понедельник',
    'Вторник',
    'Среда',
    'Четверг',
    'Пятница',
    'Суббота'
  ];

  function formatHalfHour(val) {
    const hours = Math.floor(val / 2);
    const mins = val % 2 === 0 ? '00' : '30';
    return String(hours).padStart(2, '0') + ':' + mins;
  }

  function updateSchedule() {
    const day = Number(daySelect.value);
    const time = Number(timeSelect.value);
    const workday = day >= 2;
    const open = day === 6 ? 18 : 22;   // 09:00 или 11:00
    const close = day === 6 ? 32 : 36;  // 16:00 или 18:00
    const inHours = workday && time >= open && time < close;

    const timeText = formatHalfHour(time);
    pickedLabel.textContent = dayNames[day] + ' · ' + timeText;

    resultCard.dataset.state = inHours ? 'open' : 'closed';

    if (inHours) {
      statusPill.className = 'status-pill status-pill--open';
      statusPill.textContent = 'Открыто · рабочие часы';
      statusEl.textContent = 'Регистратура работает в выбранный час';
    } else if (!workday) {
      statusPill.className = 'status-pill status-pill--closed';
      statusPill.textContent = 'Выходной день';
      statusEl.textContent = 'Центр закрыт (выходной)';
    } else {
      statusPill.className = 'status-pill status-pill--closed';
      statusPill.textContent = 'Закрыто · нерабочее время';
      statusEl.textContent = 'Регистратура в этот час закрыта';
    }

    let reason = day === 6
      ? 'В субботу регистратура работает с 09:00 до 16:00.'
      : 'Со вторника по пятницу регистратура работает с 11:00 до 18:00.';

    if (!workday) {
      reason = 'Воскресенье и понедельник — выходные дни. Ближайший рабочий день для звонка — вторник, с 11:00 до 18:00.';
    } else if (time < open) {
      reason += ' В ' + timeText + ' центр ещё закрыт — позвонить можно с ' + formatHalfHour(open) + '.';
    } else if (time >= close) {
      reason += day === 6
        ? ' В ' + timeText + ' рабочий день уже завершён. Следующий рабочий день — вторник, с 11:00.'
        : day === 5
          ? ' В ' + timeText + ' рабочий день уже завершён. В субботу центр открыт с 09:00.'
          : ' В ' + timeText + ' рабочий день уже завершён. На следующий день можно позвонить с 11:00.';
    } else {
      reason += ' В ' + timeText + ' можно позвонить в регистратуру, чтобы уточнить стоимость и подобрать время приёма врача.';
    }
    reasonEl.textContent = reason;

    // Визуальная шкала дня (07:00 = 14 .. 21:00 = 42, диапазон = 28)
    const pct = v => Math.max(0, Math.min(100, ((v - 14) / 28) * 100));
    if (workday) {
      meterTrack.dataset.off = 'false';
      meterWindow.hidden = false;
      meterWindow.style.left = pct(open) + '%';
      meterWindow.style.width = (pct(close) - pct(open)) + '%';
      meterWindowLabel.textContent = day === 6 ? '09:00 – 16:00' : '11:00 – 18:00';
    } else {
      meterTrack.dataset.off = 'true';
      meterWindow.hidden = true;
      meterWindowLabel.textContent = 'Выходной';
    }
    meterMarker.style.left = pct(time) + '%';

    presetButtons.forEach(btn => {
      const isMatch = Number(btn.dataset.presetDay) === day && Number(btn.dataset.presetTime) === time;
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    weekRows.forEach(row => {
      row.dataset.active = String(Number(row.dataset.weekDay) === day);
    });

    syncUrl({ day, time });
  }

  const urlParams = new URLSearchParams(window.location.search);
  const pDay = urlParams.get('day');
  const pTime = urlParams.get('time');

  daySelect.value = pDay !== null && /^[0-6]$/.test(pDay) ? pDay : '2';
  timeSelect.value = pTime !== null && Number(pTime) >= 14 && Number(pTime) <= 42 ? pTime : '24';

  daySelect.addEventListener('change', updateSchedule);
  timeSelect.addEventListener('change', updateSchedule);

  presetButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      daySelect.value = btn.dataset.presetDay;
      timeSelect.value = btn.dataset.presetTime;
      updateSchedule();
    });
  });

  weekRows.forEach(row => {
    row.addEventListener('click', () => {
      daySelect.value = row.dataset.weekDay;
      updateSchedule();
    });
  });

  updateSchedule();
  panel.hidden = false;
})();
