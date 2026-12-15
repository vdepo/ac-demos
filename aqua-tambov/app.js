(() => {
  'use strict';

  const STORAGE_KEY = 'aqua_tambov_calc_v1';
  const WATER_LABELS = {
    ostrovskaya: '«Островская»',
    vodlab: 'VodLab',
  };
  const WHERE_LABELS = {
    home: 'Домой',
    office: 'В офис',
  };
  const DELIVERY_TIPS = {
    home: {
      note: 'Для дома: уточните у оператора условия обмена тары и удобное время доставки до двери.',
      items: [
        'Подойдёт механическая или электрическая помпа, либо настольный кулер.',
        'При первой сдаче спросите оператора, подойдёт ли ваша текущая тара.',
      ],
    },
    office: {
      note: 'Для офиса: уточните условия обмена и доставки, подготовьте данные для пропуска и режим приёмки.',
      items: [
        'Подготовьте пропуск, пост охраны и контакт ответственного на приёмке.',
        'Для офиса чаще выбирают напольный кулер с регулярной санитарной обработкой.',
      ],
    },
  };

  function clampInt(val, min, max, fallback) {
    const n = Number.parseInt(val, 10);
    if (Number.isNaN(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function bottleSvg(kind) {
    const fill =
      kind === 'full'
        ? '#0284C7'
        : kind === 'return'
          ? '#E0F2FE'
          : kind === 'shortage'
            ? '#FEF3C7'
            : '#BAE6FD';
    const stroke =
      kind === 'full'
        ? '#0A3D62'
        : kind === 'shortage'
          ? '#D97706'
          : '#0284C7';
    const dash = kind === 'shortage' ? ' stroke-dasharray="2.5 2"' : '';
    return `<svg class="mini-bottle" viewBox="0 0 20 30" aria-hidden="true"><rect x="6" y="1" width="8" height="3.5" rx="1" fill="${stroke}"/><path d="M6.5 4.5H13.5V7.5C13.5 9.5 18 9.2 18 13V26.5Q18 29 15.5 29H4.5Q2 29 2 26.5V13C2 9.2 6.5 9.5 6.5 7.5Z" fill="${fill}" stroke="${stroke}" stroke-width="1.5"${dash}/></svg>`;
  }

  function renderBottleStrip(container, count, kind, emptyLabel = '0 шт.', maxIcons = 8) {
    if (!container) return;
    if (count <= 0) {
      container.innerHTML = `<span class="viz-more">${emptyLabel}</span>`;
      return;
    }
    const shown = Math.min(count, maxIcons);
    let html = '';
    for (let i = 0; i < shown; i += 1) {
      html += bottleSvg(kind);
    }
    if (count > maxIcons) {
      html += `<span class="viz-more">+${count - maxIcons}</span>`;
    }
    container.innerHTML = html;
  }

  function loadInitialState() {
    const state = { where: 'home', water: 'ostrovskaya', full: 2, empty: 1 };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        if (saved.where === 'home' || saved.where === 'office') state.where = saved.where;
        if (saved.water === 'ostrovskaya' || saved.water === 'vodlab') state.water = saved.water;
        state.full = clampInt(saved.full, 1, 100, 2);
        state.empty = clampInt(saved.empty, 0, 100, 1);
      }
    } catch (_) {
      // ignore storage errors
    }

    const params = new URLSearchParams(window.location.search);
    const pWhere = params.get('where');
    const pWater = params.get('water');
    const pFull = params.get('full');
    const pEmpty = params.get('empty');
    if (pWhere === 'home' || pWhere === 'office') state.where = pWhere;
    if (pWater === 'ostrovskaya' || pWater === 'vodlab') state.water = pWater;
    if (pFull !== null) state.full = clampInt(pFull, 1, 100, state.full);
    if (pEmpty !== null) state.empty = clampInt(pEmpty, 0, 100, state.empty);
    return state;
  }

  function saveState(state, syncUrl) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // ignore storage errors
    }
    if (syncUrl && window.history && window.history.replaceState) {
      const q = new URLSearchParams({
        where: state.where,
        water: state.water,
        full: String(state.full),
        empty: String(state.empty),
      });
      window.history.replaceState(null, '', `${window.location.pathname}?${q.toString()}`);
    }
  }

  function initCalculator() {
    const root = document.querySelector('[data-calc]');
    if (!root) return;

    const syncUrl = root.getAttribute('data-sync-url') === 'true';
    const state = loadInitialState();

    const fullInput = root.querySelector('#full');
    const emptyInput = root.querySelector('#empty');
    const fullErr = root.querySelector('#full-error');
    const emptyErr = root.querySelector('#empty-error');

    const elLitres = root.querySelector('#litres');
    const elOrder = root.querySelector('#order');
    const elTag = root.querySelector('#result-tag');
    const elBrandTag = root.querySelector('#result-brand-tag');
    const elLedger = root.querySelector('.ledger');
    const elInbound = root.querySelector('#inbound');
    const elOutbound = root.querySelector('#outbound');
    const elBalance = root.querySelector('#balance');
    const elBoxes = root.querySelector('#boxes');
    const elNote = root.querySelector('#note');
    const elChecklist = root.querySelector('#delivery-checklist');

    const elVizEq = root.querySelector('[data-viz-eq]');
    const elVizFull = root.querySelector('[data-viz="full"]');
    const elVizEmpty = root.querySelector('[data-viz="empty"]');
    const elVizBalance = root.querySelector('[data-viz="balance"]');
    const elVizSubFull = root.querySelector('[data-viz-sub="full"]');
    const elVizSubEmpty = root.querySelector('[data-viz-sub="empty"]');
    const elVizSubBalance = root.querySelector('[data-viz-sub="balance"]');
    const elVizBalanceLabel = root.querySelector('[data-viz-label="balance"]');
    const elVizBalanceLane = root.querySelector('[data-viz-lane="balance"]');

    const whereBtns = root.querySelectorAll('[data-where]');
    const waterBtns = root.querySelectorAll('[data-water]');
    const stepBtns = root.querySelectorAll('[data-step]');
    const presetBtns = document.querySelectorAll('[data-preset]');
    const rowPresets = document.querySelectorAll('[data-row-preset]');
    const toolLinks = document.querySelectorAll('[data-tool-link]');
    const compareCards = document.querySelectorAll('[data-compare-card]');
    const modeJumpBtns = document.querySelectorAll('[data-set-mode]');

    fullInput.value = String(state.full);
    emptyInput.value = String(state.empty);

    function syncControlsUI() {
      whereBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.where === state.where));
      });
      waterBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.water === state.water));
      });
      compareCards.forEach((card) => {
        card.classList.toggle('is-active', card.dataset.compareCard === state.where);
      });
      const currentKey = `${state.full}:${state.empty}:${state.where}`;
      presetBtns.forEach((btn) => {
        if (btn.classList.contains('preset-btn')) {
          btn.classList.toggle('is-active', btn.dataset.preset === currentKey);
        }
      });
      rowPresets.forEach((row) => {
        row.classList.toggle('is-active', row.dataset.rowPreset === currentKey);
      });
    }

    function renderDeliveryChecklist(where) {
      const tip = DELIVERY_TIPS[where] || DELIVERY_TIPS.home;
      if (elNote) elNote.textContent = tip.note;
      if (elChecklist) {
        elChecklist.innerHTML = tip.items.map((item) => `<li>${item}</li>`).join('');
      }
    }

    function update() {
      const n = fullInput.valueAsNumber;
      const m = emptyInput.valueAsNumber;
      const fullOk = fullInput.checkValidity() && Number.isInteger(n) && n >= 1 && n <= 100;
      const emptyOk = emptyInput.checkValidity() && Number.isInteger(m) && m >= 0 && m <= 100;

      fullInput.setAttribute('aria-invalid', String(!fullOk));
      emptyInput.setAttribute('aria-invalid', String(!emptyOk));
      if (fullErr) fullErr.hidden = fullOk;
      if (emptyErr) emptyErr.hidden = emptyOk;

      const ok = fullOk && emptyOk;
      if (elLedger) elLedger.hidden = !ok;

      if (!ok) {
        elLitres.textContent = 'Проверьте числа';
        elOrder.textContent = 'Целое число: от 1 до 100 полных бутылей и от 0 до 100 пустых.';
        elBoxes.textContent = '';
        elBoxes.dataset.tone = 'warn';
        if (elNote) elNote.textContent = 'Исправьте количество бутылей, чтобы увидеть объём и остаток тары.';
        if (elChecklist) elChecklist.innerHTML = '';
        return;
      }

      state.full = n;
      state.empty = m;
      syncControlsUI();
      saveState(state, syncUrl);

      const litres = n * 19;
      const exchanged = Math.min(m, n);
      const diff = n - m; // >0 не хватает тары, <0 лишние пустые, 0 ровно

      if (elTag) {
        elTag.textContent = state.where === 'office' ? 'Доставка в офис' : 'Доставка домой';
      }
      if (elBrandTag) {
        elBrandTag.textContent = `${WATER_LABELS[state.water]} · 19 л`;
      }
      elLitres.textContent = `${litres} л`;
      elOrder.textContent = `${WHERE_LABELS[state.where]} · ${WATER_LABELS[state.water]} · ${n} × 19 л`;

      if (elInbound) elInbound.textContent = `${n} шт. (${litres} л)`;
      if (elOutbound) elOutbound.textContent = `${exchanged} шт.`;

      if (elBalance) {
        elBalance.className = '';
        if (diff > 0) {
          elBalance.textContent = `−${diff} шт. (не хватает)`;
          elBalance.classList.add('ledger-bal-warn');
        } else if (diff < 0) {
          elBalance.textContent = `+${Math.abs(diff)} шт. (лишние)`;
          elBalance.classList.add('ledger-bal-extra');
        } else {
          elBalance.textContent = '0 (ровный обмен)';
          elBalance.classList.add('ledger-bal-ok');
        }
      }

      if (diff > 0) {
        elBoxes.dataset.tone = 'warn';
        elBoxes.textContent =
          m === 0
            ? `Пустых бутылей на обмен нет (0). Не хватает тары: ${diff} шт. — уточните стоимость тары и условия возврата до заказа.`
            : `Уйдёт на обмен: ${exchanged} шт. Не хватает тары: ${diff} шт. — уточните у оператора условия по дополнительной таре.`;
      } else if (diff < 0) {
        elBoxes.dataset.tone = 'info';
        elBoxes.textContent = `Уйдёт на обмен: ${exchanged} шт. Лишних пустых бутылей: ${Math.abs(diff)} шт. — уточните, можно ли вернуть их отдельно.`;
      } else {
        elBoxes.dataset.tone = 'ok';
        elBoxes.textContent = `Уйдёт на обмен: ${exchanged} шт. Пустых бутылей ровно столько, сколько нужно — ровный обмен 1 к 1.`;
      }

      renderDeliveryChecklist(state.where);

      // Живая схема движения бутылей
      if (elVizEq) elVizEq.textContent = `${n} × 19 л = ${litres} л`;
      if (elVizSubFull) elVizSubFull.textContent = `${n} шт. · ${litres} л`;
      if (elVizSubEmpty) elVizSubEmpty.textContent = `${exchanged} из ${n} шт.`;

      renderBottleStrip(elVizFull, n, 'full', '0 шт.', 8);
      renderBottleStrip(elVizEmpty, exchanged, 'return', '0 шт.', 8);

      if (elVizBalance && elVizBalanceLabel) {
        if (diff > 0) {
          if (elVizBalanceLane) elVizBalanceLane.dataset.tone = 'warn';
          elVizBalanceLabel.textContent = 'Не хватает тары';
          if (elVizSubBalance) elVizSubBalance.textContent = `−${diff} шт. без пары`;
          renderBottleStrip(elVizBalance, diff, 'shortage', '0 шт.', 8);
        } else if (diff < 0) {
          if (elVizBalanceLane) elVizBalanceLane.dataset.tone = 'info';
          elVizBalanceLabel.textContent = 'Лишние пустые';
          if (elVizSubBalance) elVizSubBalance.textContent = `+${Math.abs(diff)} шт. сверх обмена`;
          renderBottleStrip(elVizBalance, Math.abs(diff), 'extra', '0 шт.', 8);
        } else {
          if (elVizBalanceLane) elVizBalanceLane.dataset.tone = 'ok';
          elVizBalanceLabel.textContent = 'Остаток тары';
          if (elVizSubBalance) elVizSubBalance.textContent = 'Все бутыли в паре';
          elVizBalance.innerHTML = '<span class="viz-more">Ровный обмен 1 : 1</span>';
        }
      }

      // Обновляем ссылки на tool.html с текущими параметрами
      const q = new URLSearchParams({
        where: state.where,
        water: state.water,
        full: String(state.full),
        empty: String(state.empty),
      }).toString();
      toolLinks.forEach((link) => {
        link.setAttribute('href', `tool.html?${q}`);
      });
    }

    whereBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.where = btn.dataset.where === 'office' ? 'office' : 'home';
        syncControlsUI();
        update();
      });
    });

    waterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.water = btn.dataset.water === 'vodlab' ? 'vodlab' : 'ostrovskaya';
        syncControlsUI();
        update();
      });
    });

    stepBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const [field, deltaStr] = (btn.dataset.step || '').split(':');
        const delta = Number.parseInt(deltaStr, 10) || 0;
        const input = field === 'full' ? fullInput : emptyInput;
        const min = field === 'full' ? 1 : 0;
        const current = clampInt(input.value, min, 100, min);
        const next = clampInt(current + delta, min, 100, min);
        input.value = String(next);
        update();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const [f, e, w] = (btn.dataset.preset || '').split(':');
        fullInput.value = String(clampInt(f, 1, 100, 2));
        emptyInput.value = String(clampInt(e, 0, 100, 1));
        if (w === 'home' || w === 'office') state.where = w;
        syncControlsUI();
        update();
        if (btn.classList.contains('ref-apply-btn')) {
          const calcSection = document.getElementById('calc') || root;
          calcSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    modeJumpBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.where = btn.dataset.setMode === 'office' ? 'office' : 'home';
        if (state.where === 'office' && clampInt(fullInput.value, 1, 100, 2) < 4) {
          fullInput.value = '6';
          emptyInput.value = '4';
        } else if (state.where === 'home' && clampInt(fullInput.value, 1, 100, 2) >= 6) {
          fullInput.value = '2';
          emptyInput.value = '1';
        }
        syncControlsUI();
        update();
        const calcSection = document.getElementById('calc') || root;
        calcSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    fullInput.addEventListener('input', update);
    emptyInput.addEventListener('input', update);

    syncControlsUI();
    update();
  }

  function initCatalogFilter() {
    const bar = document.querySelector('[data-catalog-filter]');
    if (!bar) return;

    const pills = bar.querySelectorAll('[data-filter]');
    const cards = document.querySelectorAll('[data-cat]');
    const countEl = document.querySelector('[data-catalog-count]');

    function applyFilter(cat) {
      let visible = 0;
      cards.forEach((card) => {
        const match = cat === 'all' || card.dataset.cat === cat;
        card.hidden = !match;
        if (match) visible += 1;
      });
      pills.forEach((pill) => {
        pill.setAttribute('aria-pressed', String(pill.dataset.filter === cat));
      });
      if (countEl) {
        countEl.textContent = `Показано: ${visible} из ${cards.length}`;
      }
    }

    pills.forEach((pill) => {
      pill.addEventListener('click', () => applyFilter(pill.dataset.filter || 'all'));
    });

    applyFilter('all');
  }

  initCalculator();
  initCatalogFilter();
})();
