(() => {
  const panel = document.getElementById('options');
  if (!panel) return;

  const STORAGE_KEY = 'jazz_tambov_picker_v2';
  const SMALL_MAX = 25;
  const LARGE_MAX = 80;

  const guestsInput = document.getElementById('guests');
  const errorEl = document.getElementById('guest-error');
  const stageButtons = Array.from(document.querySelectorAll('[data-stage-choice]'));
  const presetButtons = Array.from(document.querySelectorAll('[data-preset-guests]'));
  const stepDownBtn = document.getElementById('step-down');
  const stepUpBtn = document.getElementById('step-up');

  const resultCard = document.getElementById('result-card');
  const badgeEl = document.getElementById('result-badge');
  const roomEl = document.getElementById('room');
  const seatsEl = document.getElementById('seats');
  const reasonEl = document.getElementById('stage-status');
  const tipEl = document.getElementById('tip');
  const meterWrap = document.getElementById('meter-wrap');
  const meterLabel = document.getElementById('meter-label');
  const meterPercent = document.getElementById('meter-percent');
  const meterFill = document.getElementById('meter-fill');
  const cmpSmall = document.getElementById('cmp-small');
  const cmpSmallText = document.getElementById('cmp-small-text');
  const cmpLarge = document.getElementById('cmp-large');
  const cmpLargeText = document.getElementById('cmp-large-text');

  function readSaved() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return {
        guests: Number.isInteger(parsed.guests) && parsed.guests >= 1 && parsed.guests <= 999 ? parsed.guests : null,
        stage: typeof parsed.stage === 'boolean' ? parsed.stage : null
      };
    } catch {
      return null;
    }
  }

  function writeSaved(guests, stage) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ guests, stage }));
    } catch {
      /* sessionStorage недоступен в приватном режиме */
    }
  }

  function parseStageParam(value) {
    if (value === 'yes' || value === '1' || value === 'true') return true;
    if (value === 'no' || value === '0' || value === 'false') return false;
    return null;
  }

  function formatPlacesGenitive(count) {
    const abs = Math.abs(count) % 100;
    const mod = abs % 10;
    if (abs >= 11 && abs <= 14) return count + ' мест';
    if (mod === 1) return count + ' места';
    return count + ' мест';
  }

  // Инициализация: URL-параметры имеют приоритет; если их нет, восстанавливаем из sessionStorage.
  const params = new URLSearchParams(window.location.search);
  const saved = readSaved();
  const hasGuestsParam = params.has('guests');
  const hasStageParam = params.has('stage');

  let initialGuests = 20;
  if (hasGuestsParam) {
    const parsedGuests = Number.parseInt(params.get('guests') || '', 10);
    if (Number.isInteger(parsedGuests) && parsedGuests >= 1 && parsedGuests <= 999) {
      initialGuests = parsedGuests;
    }
  } else if (saved && saved.guests !== null) {
    initialGuests = saved.guests;
  }

  let stageSelected = false;
  if (hasStageParam) {
    const parsedStage = parseStageParam(params.get('stage'));
    stageSelected = parsedStage !== null ? parsedStage : false;
  } else if (!hasGuestsParam && saved && saved.stage !== null) {
    stageSelected = saved.stage;
  }

  guestsInput.value = String(initialGuests);

  function syncUrlAndStorage(guestsVal, isValid) {
    if (!isValid) return;
    writeSaved(guestsVal, stageSelected);
    try {
      const next = new URLSearchParams(window.location.search);
      next.set('guests', String(guestsVal));
      next.set('stage', stageSelected ? 'yes' : 'no');
      const nextUrl = window.location.pathname + '?' + next.toString() + window.location.hash;
      window.history.replaceState(null, '', nextUrl);
    } catch {
      /* file:// или ограниченный history API */
    }
  }

  function updateControlsUI(guestsVal, isValid) {
    stageButtons.forEach((btn) => {
      const isYes = btn.getAttribute('data-stage-choice') === 'yes';
      btn.setAttribute('aria-pressed', String(isYes === stageSelected));
    });

    presetButtons.forEach((btn) => {
      const presetVal = Number.parseInt(btn.getAttribute('data-preset-guests') || '', 10);
      btn.setAttribute('aria-pressed', String(isValid && guestsVal === presetVal));
    });
  }

  function update() {
    const raw = guestsInput.value.trim();
    const isIntegerString = /^\d+$/.test(raw);
    const n = isIntegerString ? Number.parseInt(raw, 10) : Number.NaN;
    const ok = isIntegerString && n >= 1 && n <= 999;

    guestsInput.setAttribute('aria-invalid', String(!ok));
    errorEl.hidden = ok;
    errorEl.textContent = ok ? '' : 'Укажите целое число гостей от 1 до 999, например 25 или 26.';

    updateControlsUI(n, ok);

    if (!ok) {
      resultCard.dataset.state = 'invalid';
      badgeEl.textContent = 'Нужно уточнить число';
      roomEl.textContent = 'Проверьте число гостей';
      seatsEl.textContent = 'После исправления сразу покажем подходящий зал и запас мест.';
      reasonEl.textContent = stageSelected
        ? 'Выбор сцены сохранён: включена сцена (Большой зал, до 80 гостей).'
        : 'Сцена не выбрана. Малый зал вмещает до 25 гостей, Большой — до 80.';
      tipEl.textContent = '';
      meterWrap.hidden = true;
      cmpSmall.dataset.active = 'false';
      cmpLarge.dataset.active = 'false';
      cmpSmallText.textContent = 'До 25 гостей, без сцены.';
      cmpLargeText.textContent = 'До 80 гостей, есть сцена.';
      return;
    }

    syncUrlAndStorage(n, true);

    if (n > LARGE_MAX) {
      const shortage = n - LARGE_MAX;
      resultCard.dataset.state = 'overflow';
      badgeEl.textContent = 'Предупреждение · нехватка мест';
      roomEl.textContent = 'Свыше 80 мест';
      seatsEl.textContent =
        'Гостей: ' + n + '. Максимальная вместимость Большого зала — 80 гостей (не хватает ' +
        formatPlacesGenitive(shortage) + '). В указанных залах не хватит мест для всей компании.';
      reasonEl.textContent = stageSelected
        ? 'Выбор сцены сохранён (Да): сцена есть в Большом зале, но он рассчитан максимум на 80 гостей.'
        : 'Сцена не выбрана, но даже Большой зал рассчитан максимум на 80 гостей.';
      tipEl.textContent = 'Уточните у кафе по телефону, возможен ли другой формат встречи или разделение компании.';
      meterWrap.hidden = false;
      meterLabel.textContent = 'Заполненность Большого зала: ' + n + ' из 80';
      meterPercent.textContent = 'Превышение на ' + shortage;
      meterFill.style.setProperty('--taken', '100%');

      cmpSmall.dataset.active = 'warn';
      cmpLarge.dataset.active = 'warn';
      cmpSmallText.textContent = 'Не подходит: превышен лимит 25 гостей.';
      cmpLargeText.textContent = 'Не хватает ' + formatPlacesGenitive(shortage) + ' (лимит 80).';
      return;
    }

    const useLarge = n > SMALL_MAX || stageSelected;
    const max = useLarge ? LARGE_MAX : SMALL_MAX;
    const pct = Math.min(Math.round((n / max) * 100), 100);

    resultCard.dataset.state = useLarge ? 'large' : 'small';
    badgeEl.textContent = useLarge
      ? (stageSelected ? 'Со сценой · до 80 гостей' : 'Просторный зал · до 80 гостей')
      : 'Камерный зал · до 25 гостей';
    roomEl.textContent = useLarge ? 'Большой зал' : 'Малый зал';
    seatsEl.textContent =
      'Гостей: ' + n + ' из ' + max + '. ' +
      (n === max ? 'Ровно по вместимости зала.' : 'Запас мест: ' + (max - n) + '.');

    if (useLarge && stageSelected && n <= SMALL_MAX) {
      reasonEl.textContent =
        'Выбрана сцена — поэтому подобран Большой зал (в Малом зале сцены нет). Выбор сцены сохраняется при смене числа гостей.';
    } else if (useLarge && stageSelected && n > SMALL_MAX) {
      reasonEl.textContent =
        'Гостей больше 25 и выбрана сцена — оба условия ведут в Большой зал со сценой.';
    } else if (useLarge) {
      reasonEl.textContent =
        'Гостей больше 25 — порог Малого зала превышен, поэтому подобран Большой зал (до 80 гостей).';
    } else {
      reasonEl.textContent =
        'Сцена не выбрана и компания укладывается в лимит 25 гостей — подойдёт камерный Малый зал.';
    }

    tipEl.textContent = stageSelected
      ? 'В большом зале есть сцена. Уточните у администратора оборудование и вместимость с учётом свободной площадки.'
      : (useLarge
        ? 'Если планируете танцы или выступление, уточните у администратора рассадку и свободную площадку.'
        : 'Обсудите с кафе расстановку столов и сколько останется места для танцев при такой посадке.');

    meterWrap.hidden = false;
    meterLabel.textContent = 'Заполненность: ' + n + ' из ' + max;
    meterPercent.textContent = pct + '%';
    meterFill.style.setProperty('--taken', pct + '%');

    if (useLarge) {
      cmpSmall.dataset.active = 'false';
      cmpLarge.dataset.active = 'true';
      cmpSmallText.textContent = n > SMALL_MAX
        ? 'Не подходит: гостей больше 25.'
        : 'Не подходит: в Малом зале нет сцены.';
      cmpLargeText.textContent = stageSelected
        ? 'Выбран: вместимость до 80 и есть сцена.'
        : 'Выбран: вмещает ' + n + ' из 80 гостей.';
    } else {
      cmpSmall.dataset.active = 'true';
      cmpLarge.dataset.active = 'false';
      cmpSmallText.textContent = 'Выбран: вмещает ' + n + ' из 25 гостей.';
      cmpLargeText.textContent = 'Доступен как запасной вариант или если понадобится сцена.';
    }
  }

  // Слушатели событий: смена гостей никогда не сбрасывает stageSelected!
  guestsInput.addEventListener('input', update);

  stageButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      stageSelected = btn.getAttribute('data-stage-choice') === 'yes';
      update();
    });
  });

  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-preset-guests');
      if (val) {
        guestsInput.value = val;
        update();
      }
    });
  });

  if (stepDownBtn) {
    stepDownBtn.addEventListener('click', () => {
      const current = Number.parseInt(guestsInput.value, 10);
      const next = Number.isInteger(current) ? Math.max(1, current - 1) : 20;
      guestsInput.value = String(next);
      update();
    });
  }

  if (stepUpBtn) {
    stepUpBtn.addEventListener('click', () => {
      const current = Number.parseInt(guestsInput.value, 10);
      const next = Number.isInteger(current) ? Math.min(999, current + 1) : 20;
      guestsInput.value = String(next);
      update();
    });
  }

  panel.hidden = false;
  update();
})();
