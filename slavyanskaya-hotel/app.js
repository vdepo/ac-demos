(() => {
  const ROOMS = [
    { id: 'room1', name: 'Эконом', single: 5300, pair: 5800, group: 'base' },
    { id: 'room2', name: 'Одноместный стандарт', single: 5500, pair: 6100, group: 'base' },
    { id: 'room3', name: 'Стандарт с доп. местом', single: 5700, pair: 6700, group: 'extra' },
    { id: 'room4', name: 'Стандарт с балконом', single: 5800, pair: 6800, group: 'extra' },
    { id: 'room5', name: 'Двухместный стандарт', single: 6200, pair: 6200, group: 'flat' },
    { id: 'room6', name: 'Трёхместный стандарт', single: 6600, pair: 6600, group: 'flat' },
    { id: 'room7', name: 'Стандарт с диваном', single: 6800, pair: 7900, group: 'extra' },
    { id: 'room8', name: 'Полулюкс', single: 8500, pair: 9500, group: 'suite' }
  ];

  const STORAGE_KEY = 'slavyanskaya_folio_v1';
  const fmtNum = new Intl.NumberFormat('ru-RU');
  const money = (n) => `${fmtNum.format(n)}\u00A0₽`;

  function pluralNights(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} ночь`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} ночи`;
    return `${n} ночей`;
  }

  function pluralGuests(n) {
    return n === 1 ? '1 гость' : '2 гостя';
  }

  function clampNights(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return 2;
    return Math.min(30, Math.max(1, Math.round(num)));
  }

  function getRoomById(id) {
    return ROOMS.find((r) => r.id === id) || ROOMS[0];
  }

  function readInitialState() {
    let saved = null;
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (_) {
      saved = null;
    }

    const params = new URLSearchParams(window.location.search);
    const hashRoom = window.location.hash.replace(/^#/, '');
    const roomParam = params.get('room') || (ROOMS.some((r) => r.id === hashRoom) ? hashRoom : '');
    const guestsParam = params.get('guests');
    const nightsParam = params.get('nights');

    const roomId = ROOMS.some((r) => r.id === roomParam)
      ? roomParam
      : (saved && ROOMS.some((r) => r.id === saved.roomId) ? saved.roomId : 'room1');

    const guests = guestsParam === '1' || guestsParam === '2'
      ? Number(guestsParam)
      : (saved && (saved.guests === 1 || saved.guests === 2) ? saved.guests : 2);

    const nights = nightsParam
      ? clampNights(nightsParam)
      : (saved && saved.nights ? clampNights(saved.nights) : 2);

    return { roomId, guests, nights };
  }

  function saveState(state, syncUrl) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // ignore storage quota errors
    }
    if (syncUrl && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set('room', state.roomId);
      url.searchParams.set('guests', String(state.guests));
      url.searchParams.set('nights', String(state.nights));
      url.hash = state.roomId;
      window.history.replaceState(null, '', url.toString());
    }
  }

  /* ==================== FOLIO CALCULATOR (index.html & tool.html) ==================== */
  function initCalculator() {
    const root = document.querySelector('[data-folio-calc]');
    if (!root) return;

    const isToolPage = root.getAttribute('data-folio-calc') === 'full';
    const roomSelect = root.querySelector('#room');
    const roomChips = [...root.querySelectorAll('[data-room-pick]')];
    const guestBtns = [...root.querySelectorAll('[data-guests-pick]')];
    const stepMinus = root.querySelector('[data-nights-step="-1"]');
    const stepPlus = root.querySelector('[data-nights-step="1"]');
    const nightsDisplay = root.querySelector('#nights-display');
    const presetBtns = [...root.querySelectorAll('[data-nights-set]')];

    const categoryEl = root.querySelector('#category');
    const guestsEl = root.querySelector('#guests');
    const rateEl = root.querySelector('#rate');
    const lengthEl = root.querySelector('#length');
    const totalEl = root.querySelector('#total');
    const totalLabelEl = root.querySelector('#total-nights-label');

    const segOnePrice = root.querySelector('#seg-price-1');
    const segTwoPrice = root.querySelector('#seg-price-2');

    const cmpOnePill = root.querySelector('#cmp-one-pill');
    const cmpTwoPill = root.querySelector('#cmp-two-pill');
    const cmpOneSum = root.querySelector('#cmp-one-sum');
    const cmpTwoSum = root.querySelector('#cmp-two-sum');
    const cmpDiffNote = root.querySelector('#cmp-diff-note');

    const fullToolLink = root.querySelector('#open-full-tool');
    const copyBtn = root.querySelector('#copy-folio');
    const compareGrid = document.getElementById('compare-grid');

    const state = readInitialState();

    function renderCompareGrid() {
      if (!compareGrid) return;
      const currentRoom = getRoomById(state.roomId);
      const currentRate = state.guests === 1 ? currentRoom.single : currentRoom.pair;
      const currentTotal = currentRate * state.nights;

      compareGrid.innerHTML = '';
      ROOMS.forEach((item) => {
        const itemRate = state.guests === 1 ? item.single : item.pair;
        const itemTotal = itemRate * state.nights;
        const delta = itemTotal - currentTotal;
        const isCurrent = item.id === state.roomId;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'compare-tile';
        btn.setAttribute('aria-pressed', String(isCurrent));
        btn.dataset.compareRoom = item.id;

        let deltaText = 'Выбран сейчас';
        if (!isCurrent) {
          if (delta === 0) deltaText = 'Та же сумма';
          else deltaText = delta > 0 ? `+${money(delta)} к текущему` : `−${money(Math.abs(delta))} от текущего`;
        }

        btn.innerHTML = `
          <span class="compare-tile-name">${item.name}</span>
          <div>
            <div class="compare-tile-sum">${money(itemTotal)}</div>
            <div class="compare-tile-delta">${deltaText}</div>
          </div>
        `;

        btn.addEventListener('click', () => {
          state.roomId = item.id;
          render(true);
        });

        compareGrid.appendChild(btn);
      });
    }

    function render(shouldSyncUrl) {
      const room = getRoomById(state.roomId);
      const rateSingle = room.single;
      const ratePair = room.pair;
      const activeRate = state.guests === 1 ? rateSingle : ratePair;
      const totalSingle = rateSingle * state.nights;
      const totalPair = ratePair * state.nights;
      const activeTotal = activeRate * state.nights;
      const diffTotal = totalPair - totalSingle;

      if (roomSelect) roomSelect.value = room.id;

      roomChips.forEach((chip) => {
        const chipRoom = getRoomById(chip.dataset.roomPick);
        const chipRate = state.guests === 1 ? chipRoom.single : chipRoom.pair;
        chip.setAttribute('aria-pressed', String(chip.dataset.roomPick === room.id));
        const rateSlot = chip.querySelector('.room-chip-rate');
        if (rateSlot) rateSlot.textContent = `${money(chipRate)} / ночь`;
      });

      guestBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(Number(btn.dataset.guestsPick) === state.guests));
      });

      if (segOnePrice) segOnePrice.textContent = `${money(rateSingle)}/сут`;
      if (segTwoPrice) segTwoPrice.textContent = `${money(ratePair)}/сут`;

      if (nightsDisplay) nightsDisplay.textContent = pluralNights(state.nights);
      if (stepMinus) stepMinus.disabled = state.nights <= 1;
      if (stepPlus) stepPlus.disabled = state.nights >= 30;

      presetBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(Number(btn.dataset.nightsSet) === state.nights));
      });

      if (categoryEl) categoryEl.textContent = room.name;
      if (guestsEl) guestsEl.textContent = pluralGuests(state.guests);
      if (rateEl) rateEl.textContent = `${money(activeRate)} / сутки`;
      if (lengthEl) lengthEl.textContent = `${money(activeRate)} × ${pluralNights(state.nights)}`;
      if (totalLabelEl) totalLabelEl.textContent = `Итого за ${pluralNights(state.nights)}`;
      if (totalEl) totalEl.textContent = money(activeTotal);

      if (cmpOneSum) cmpOneSum.textContent = money(totalSingle);
      if (cmpTwoSum) cmpTwoSum.textContent = money(totalPair);
      if (cmpOnePill) cmpOnePill.classList.toggle('is-active', state.guests === 1);
      if (cmpTwoPill) cmpTwoPill.classList.toggle('is-active', state.guests === 2);

      if (cmpDiffNote) {
        if (diffTotal === 0) {
          cmpDiffNote.textContent = `Для «${room.name}» тариф единый: цена за ${pluralNights(state.nights)} одинакова для 1 и 2 гостей.`;
        } else {
          cmpDiffNote.textContent = `Разница между 1 и 2 гостями за ${pluralNights(state.nights)} — ${money(diffTotal)} (+${money(ratePair - rateSingle)} за ночь).`;
        }
      }

      if (fullToolLink) {
        fullToolLink.href = `tool.html?room=${room.id}&guests=${state.guests}&nights=${state.nights}#${room.id}`;
      }

      const compareHeading = document.getElementById('compare-context');
      if (compareHeading) {
        compareHeading.textContent = `${pluralGuests(state.guests)} · ${pluralNights(state.nights)} · завтрак включён`;
      }

      renderCompareGrid();
      saveState(state, isToolPage && shouldSyncUrl);
    }

    if (roomSelect) {
      roomSelect.addEventListener('change', () => {
        state.roomId = roomSelect.value;
        render(true);
      });
    }

    roomChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        state.roomId = chip.dataset.roomPick;
        render(true);
      });
    });

    guestBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.guests = Number(btn.dataset.guestsPick);
        render(true);
      });
    });

    if (stepMinus) {
      stepMinus.addEventListener('click', () => {
        state.nights = clampNights(state.nights - 1);
        render(true);
      });
    }

    if (stepPlus) {
      stepPlus.addEventListener('click', () => {
        state.nights = clampNights(state.nights + 1);
        render(true);
      });
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.nights = clampNights(btn.dataset.nightsSet);
        render(true);
      });
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const room = getRoomById(state.roomId);
        const rate = state.guests === 1 ? room.single : room.pair;
        const total = rate * state.nights;
        const summary = `Отель «Славянская» (демо-расчёт): ${room.name}, ${pluralGuests(state.guests)}, ${pluralNights(state.nights)} — ${money(total)} (${money(rate)}/сутки, завтрак включён).`;

        const notify = (msg) => {
          if (typeof window.acToast === 'function') window.acToast(msg);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(summary)
            .then(() => notify('Расчёт скопирован в буфер. Ничего не отправлено.'))
            .catch(() => notify('Скопируйте сумму из счёта — ничего не отправлено.'));
        } else {
          notify('Демо-расчёт готов. Ничего не отправлено.');
        }
      });
    }

    window.addEventListener('hashchange', () => {
      const hashId = window.location.hash.replace(/^#/, '');
      if (ROOMS.some((r) => r.id === hashId)) {
        state.roomId = hashId;
        render(false);
      }
    });

    render(false);
  }

  /* ==================== ROOMS COMPARISON TABLE (rooms.html) ==================== */
  function initRoomsTable() {
    const table = document.querySelector('[data-rooms-table]');
    if (!table) return;

    const rows = [...table.querySelectorAll('tbody tr[data-room-id]')];
    const filterBtns = [...document.querySelectorAll('[data-room-filter]')];
    const horizonBtns = [...document.querySelectorAll('[data-room-horizon]')];
    const horizonLabel = document.getElementById('rooms-horizon-note');

    let activeFilter = 'all';
    let activeNights = 1;

    function updateTable() {
      filterBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.roomFilter === activeFilter));
      });
      horizonBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(Number(btn.dataset.roomHorizon) === activeNights));
      });

      if (horizonLabel) {
        horizonLabel.textContent = activeNights === 1
          ? 'Показан базовый тариф за 1 сутки с завтраком.'
          : `Показан расчёт за ${pluralNights(activeNights)} с завтраком (переключите срок выше).`;
      }

      rows.forEach((row) => {
        const group = row.dataset.roomGroup;
        const single = Number(row.dataset.single);
        const pair = Number(row.dataset.pair);
        const roomId = row.dataset.roomId;

        const visible = activeFilter === 'all' || group === activeFilter;
        row.hidden = !visible;

        const singleCell = row.querySelector('[data-col="single"]');
        const pairCell = row.querySelector('[data-col="pair"]');
        const diffCell = row.querySelector('[data-col="diff"]');
        const calcLink = row.querySelector('[data-col="link"]');

        const singleSum = single * activeNights;
        const pairSum = pair * activeNights;
        const diffSum = pairSum - singleSum;

        if (singleCell) {
          singleCell.innerHTML = `<span class="rate-price">${money(singleSum)}</span><span class="rate-sub">${activeNights === 1 ? 'за 1 сутки' : `${money(single)} × ${activeNights}`}</span>`;
        }
        if (pairCell) {
          pairCell.innerHTML = `<span class="rate-price">${money(pairSum)}</span><span class="rate-sub">${activeNights === 1 ? 'за 1 сутки' : `${money(pair)} × ${activeNights}`}</span>`;
        }
        if (diffCell) {
          diffCell.innerHTML = diffSum === 0
            ? '<span class="diff-badge diff-badge--flat">Единый тариф</span>'
            : `<span class="diff-badge diff-badge--plus">+${money(diffSum)}</span>`;
        }
        if (calcLink) {
          calcLink.href = `tool.html?room=${roomId}&guests=2&nights=${activeNights}#${roomId}`;
        }
      });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.roomFilter;
        updateTable();
      });
    });

    horizonBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeNights = Number(btn.dataset.roomHorizon) || 1;
        updateTable();
      });
    });

    updateTable();
  }

  initCalculator();
  initRoomsTable();
})();
