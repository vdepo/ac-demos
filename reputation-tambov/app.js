(() => {
  /* ==================== INDEX: JUNCTION FILTER ==================== */
  const junctionGrid = document.getElementById('junction-grid');
  const filterButtons = [...document.querySelectorAll('[data-junction-filter]')];
  if (junctionGrid && filterButtons.length) {
    const cards = [...junctionGrid.querySelectorAll('[data-junction]')];
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.junctionFilter;
        filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        cards.forEach((card) => {
          card.hidden = target !== 'all' && card.dataset.junction !== target;
        });
        junctionGrid.classList.toggle('is-single', target !== 'all');
      });
    });
  }

  /* ==================== TOOL: MULTI-ROOM BUILDER ==================== */
  const box = document.querySelector('.work');
  if (!box) return;

  const STORAGE_KEY = 'reputation-demo-rooms-v1';
  const MAX_ROOMS = 6;
  const VALID_TYPES = ['lines', 'shadow', 'floating', 'classic'];

  const roomsEl = document.getElementById('rooms');
  const addBtn = document.getElementById('add');
  const counterEl = document.getElementById('rooms-counter');
  const totalEl = document.getElementById('total');
  const roomCountEl = document.getElementById('room-count');
  const breakdownEl = document.getElementById('breakdown');
  const listEl = document.getElementById('list');
  const presetBar = document.getElementById('preset-bar');
  const copyBtn = document.getElementById('copy-list');
  const printBtn = document.getElementById('print-list');
  const copyStatusEl = document.getElementById('copy-status');
  const rowTpl = document.getElementById('row');

  function populateAreaOptions(selectEl) {
    if (selectEl.options.length > 0) return;
    const frag = document.createDocumentFragment();
    for (let i = 1; i <= 100; i += 1) {
      const opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = String(i);
      frag.append(opt);
    }
    selectEl.append(frag);
  }

  function pluralRooms(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return n + ' помещение';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return n + ' помещения';
    return n + ' помещений';
  }

  function getState() {
    return [...roomsEl.querySelectorAll('fieldset')].map((row) => ({
      room: row.querySelector('.room').value,
      area: Number(row.querySelector('.area').value),
      type: row.querySelector('.type').value,
    }));
  }

  function saveState(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore private mode storage errors */
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || !parsed.length) return null;
      return parsed.slice(0, MAX_ROOMS).filter(
        (item) => item && typeof item.room === 'string' && VALID_TYPES.includes(item.type)
      );
    } catch {
      return null;
    }
  }

  function render() {
    const rows = [...roomsEl.querySelectorAll('fieldset')];
    listEl.replaceChildren();
    breakdownEl.replaceChildren();

    let sum = 0;
    const byType = new Map();

    rows.forEach((row, i) => {
      row.querySelector('legend').textContent = 'Помещение ' + (i + 1);
      row.querySelector('.remove').hidden = rows.length === 1;

      const name = row.querySelector('.room').value;
      const area = Number(row.querySelector('.area').value) || 1;
      const option = row.querySelector('.type').selectedOptions[0];
      const note = option.dataset.note || '';

      const hintEl = row.querySelector('.room-hint');
      hintEl.replaceChildren();
      const strong = document.createElement('strong');
      strong.textContent = 'Уточнить на замере: ';
      hintEl.append(strong, note);

      const li = document.createElement('li');
      const heading = document.createElement('b');
      heading.textContent = name + ', ' + area + ' м² · ' + option.text;
      li.append(heading, note);
      listEl.append(li);

      sum += area;
      byType.set(option.text, (byType.get(option.text) || 0) + area);
    });

    totalEl.textContent = sum + ' м²';
    roomCountEl.textContent = pluralRooms(rows.length);
    counterEl.textContent = rows.length + ' из ' + MAX_ROOMS + ' помещений';
    addBtn.disabled = rows.length >= MAX_ROOMS;

    byType.forEach((areaSum, label) => {
      const chip = document.createElement('span');
      chip.className = 'breakdown-chip';
      const val = document.createElement('span');
      val.textContent = areaSum + ' м²';
      chip.append(label + ' ·', val);
      breakdownEl.append(chip);
    });

    saveState(getState());
  }

  function createRow(config = {}, focusNew = false) {
    if (roomsEl.children.length >= MAX_ROOMS) return;
    const row = rowTpl.content.firstElementChild.cloneNode(true);
    const index = roomsEl.children.length;

    const roomSel = row.querySelector('.room');
    const areaSel = row.querySelector('.area');
    const typeSel = row.querySelector('.type');

    populateAreaOptions(areaSel);

    if (config.room && [...roomSel.options].some((o) => o.value === config.room)) {
      roomSel.value = config.room;
    } else {
      roomSel.selectedIndex = index % roomSel.options.length;
    }

    const clampedArea = Math.min(100, Math.max(1, Number(config.area) || (index ? 12 : 20)));
    areaSel.value = String(clampedArea);

    if (config.type && VALID_TYPES.includes(config.type)) {
      typeSel.value = config.type;
    } else {
      typeSel.selectedIndex = index % VALID_TYPES.length;
    }

    row.querySelector('.remove').addEventListener('click', () => {
      row.remove();
      render();
      addBtn.focus();
    });

    row.querySelectorAll('.area-step').forEach((stepBtn) => {
      stepBtn.addEventListener('click', () => {
        const delta = Number(stepBtn.dataset.delta);
        const next = Math.min(100, Math.max(1, Number(areaSel.value) + delta));
        areaSel.value = String(next);
        render();
      });
    });

    roomsEl.append(row);
    if (focusNew) roomSel.focus();
  }

  function applyRooms(items) {
    roomsEl.replaceChildren();
    items.slice(0, MAX_ROOMS).forEach((item) => createRow(item, false));
    render();
  }

  function buildPlainSummary() {
    const rows = [...roomsEl.querySelectorAll('fieldset')];
    let sum = 0;
    const lines = ['Список для замера · Reputation (Тамбов · Демо)', ''];
    rows.forEach((row, i) => {
      const name = row.querySelector('.room').value;
      const area = Number(row.querySelector('.area').value) || 1;
      const opt = row.querySelector('.type').selectedOptions[0];
      sum += area;
      lines.push((i + 1) + '. ' + name + ' — ' + area + ' м² · ' + opt.text);
      lines.push('   Вопрос: ' + (opt.dataset.note || ''));
    });
    lines.push('');
    lines.push('Суммарная площадь: ' + sum + ' м²');
    lines.push('Примечание: черновик для замера, не является сметой.');
    return lines.join('\n');
  }

  roomsEl.addEventListener('change', render);
  addBtn.addEventListener('click', () => {
    createRow({}, true);
    render();
  });

  if (presetBar) {
    presetBar.hidden = false;
    presetBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-preset]');
      if (!btn) return;
      const kind = btn.dataset.preset;
      if (kind === 'two') {
        applyRooms([
          { room: 'Гостиная', area: 20, type: 'shadow' },
          { room: 'Кухня', area: 12, type: 'lines' },
        ]);
      } else if (kind === 'flat') {
        applyRooms([
          { room: 'Гостиная', area: 22, type: 'shadow' },
          { room: 'Кухня', area: 14, type: 'lines' },
          { room: 'Спальня', area: 15, type: 'floating' },
          { room: 'Прихожая', area: 7, type: 'classic' },
        ]);
      } else if (kind === 'reset') {
        applyRooms([{ room: 'Гостиная', area: 20, type: 'lines' }]);
      }
      copyStatusEl.textContent = '';
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = buildPlainSummary();
      try {
        await navigator.clipboard.writeText(text);
        copyStatusEl.textContent = 'Список скопирован в буфер обмена.';
      } catch {
        copyStatusEl.textContent = 'Не удалось скопировать автоматически — используйте кнопку «Печать» или выделите текст.';
      }
    });
  }

  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  // Initial hydration: saved state or default 1 room, with URL ?type= override on room 1
  const urlType = new URLSearchParams(location.search).get('type');
  const saved = loadState();
  if (saved && saved.length) {
    if (urlType && VALID_TYPES.includes(urlType)) {
      saved[0] = { ...saved[0], type: urlType };
    }
    applyRooms(saved);
  } else {
    const initialType = urlType && VALID_TYPES.includes(urlType) ? urlType : 'lines';
    applyRooms([{ room: 'Гостиная', area: 20, type: initialType }]);
  }

  box.hidden = false;
})();
