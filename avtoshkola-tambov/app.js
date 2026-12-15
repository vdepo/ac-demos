(() => {
  'use strict';

  const CATEGORIES = {
    A: {
      code: 'A',
      name: 'Мотоцикл',
      price: '20 000 ₽',
      question: 'На каком мотоцикле проходят занятия? Экипировку нужно покупать отдельно?'
    },
    B: {
      code: 'B',
      name: 'Легковая',
      price: '47 000 ₽',
      question: 'Можно ли выбрать коробку передач? В стоимость входят топливо и все часы вождения?'
    },
    C: {
      code: 'C',
      name: 'Грузовая',
      price: '45 000 ₽',
      question: 'Откуда начинаются занятия на грузовике? Топливо оплачивается отдельно?'
    }
  };

  const ROOMS = {
    sovetskaya: {
      key: 'sovetskaya',
      num: '01',
      name: 'Советская',
      headerShort: 'Советская',
      shortPhone: '25-04-04',
      fullPhone: '+7 (4752) 25-04-04',
      telHref: 'tel:+74752250404',
      address: 'Тамбов, ул. Советская, д. 194 № 4, офис 418',
      landmark: 'Приём звонков по будням с 09:00 до 17:00',
      preposition: 'на Советской'
    },
    entuziastov: {
      key: 'entuziastov',
      num: '02',
      name: 'Бульвар Энтузиастов',
      headerShort: 'Б-р Энтузиастов',
      shortPhone: '42-23-23',
      fullPhone: '+7 (4752) 42-23-23',
      telHref: 'tel:+74752422323',
      address: 'Тамбов, б-р Энтузиастов, д. 1А/1',
      landmark: 'Ориентир: рядом с площадкой ГИБДД · Пн–Пт 09:00–17:00',
      preposition: 'на бульваре Энтузиастов'
    }
  };

  const STORAGE_KEY = 'avtoshkola_tambov_selection_v2';
  const byId = (id) => document.getElementById(id);

  function readSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function writeSaved(catKey, roomKey) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ cat: catKey, room: roomKey }));
    } catch {
      // ignore storage errors in restricted environments
    }
  }

  function syncHeader(room) {
    const headerPhone = byId('headerPhone');
    const headerBranch = byId('headerBranch');
    const headerNumber = byId('headerNumber');
    if (!headerPhone || !headerBranch || !headerNumber || !room) return;
    headerPhone.href = room.telHref;
    headerBranch.textContent = room.headerShort;
    headerNumber.textContent = room.shortPhone;
  }

  function parseInitialState() {
    const params = new URLSearchParams(window.location.search);
    const saved = readSaved();

    const urlCat = (params.get('cat') || '').toUpperCase();
    const urlRoom = (params.get('class') || params.get('room') || '').toLowerCase();

    const catKey = CATEGORIES[urlCat]
      ? urlCat
      : CATEGORIES[saved.cat]
        ? saved.cat
        : 'B';

    const roomKey = ROOMS[urlRoom]
      ? urlRoom
      : ROOMS[saved.room]
        ? saved.room
        : 'sovetskaya';

    return { catKey, roomKey };
  }

  const state = parseInitialState();
  syncHeader(ROOMS[state.roomKey]);

  const catButtons = Array.from(document.querySelectorAll('[data-cat]'));
  const roomButtons = Array.from(document.querySelectorAll('[data-room]'));
  if (!catButtons.length || !roomButtons.length) {
    return;
  }

  const statusLine = byId('status');
  const badge = byId('badge');
  const dashPrice = byId('dashPrice');
  const dashAddress = byId('dashAddress');
  const dashLandmark = byId('dashLandmark');
  const dashPhone = byId('dashPhone');
  const ticketCode = byId('ticketCode');
  const resultHeading = byId('result');
  const addressLine = byId('address');
  const costLine = byId('cost');
  const questionBox = byId('question');
  const copyBtn = byId('copyBtn');
  const resetBtn = byId('reset');

  let copyTimer = null;

  function updateUrl(catKey, roomKey) {
    if (!window.history || typeof window.history.replaceState !== 'function') return;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('cat', catKey);
      url.searchParams.set('class', roomKey);
      window.history.replaceState(null, '', url.toString());
    } catch {
      // ignore for file:// restrictions
    }
  }

  function render(syncUrl) {
    const cat = CATEGORIES[state.catKey] || CATEGORIES.B;
    const room = ROOMS[state.roomKey] || ROOMS.sovetskaya;

    catButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.cat === cat.code));
    });

    roomButtons.forEach((btn) => {
      const active = btn.dataset.room === room.key;
      btn.setAttribute('aria-pressed', String(active));
      const arrow = btn.querySelector('.room-arrow');
      if (arrow) arrow.textContent = active ? '✓' : '↗';
    });

    syncHeader(room);

    if (statusLine) {
      statusLine.textContent = `Категория ${cat.code} (${cat.name}, ${cat.price}) · класс «${room.name}».`;
    }
    if (badge) badge.textContent = `Категория ${cat.code}`;
    if (dashPrice) dashPrice.textContent = cat.price;
    if (dashAddress) dashAddress.textContent = `${room.name} — ${room.address}`;
    if (dashLandmark) dashLandmark.textContent = room.landmark;
    if (dashPhone) {
      dashPhone.href = room.telHref;
      dashPhone.textContent = room.fullPhone;
    }
    if (ticketCode) ticketCode.textContent = `${cat.code} / ${room.num}`;
    if (resultHeading) resultHeading.textContent = room.name;
    if (addressLine) addressLine.textContent = `${room.address} · ${room.shortPhone}`;
    if (costLine) costLine.textContent = `Цена на сайте школы: ${cat.price}`;
    if (questionBox) {
      questionBox.textContent =
        `Здравствуйте! Есть ли ${room.preposition} набор на категорию ${cat.code}? ` +
        `Когда начинается ближайшая группа? ${cat.question}`;
    }

    writeSaved(cat.code, room.key);
    if (syncUrl) updateUrl(cat.code, room.key);
  }

  catButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.cat;
      if (!CATEGORIES[next]) return;
      state.catKey = next;
      render(true);
    });
  });

  roomButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.room;
      if (!ROOMS[next]) return;
      state.roomKey = next;
      render(true);
    });
  });

  if (copyBtn && questionBox) {
    copyBtn.addEventListener('click', async () => {
      const text = questionBox.textContent || '';
      let copied = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch {
          copied = false;
        }
      }
      if (copyTimer) clearTimeout(copyTimer);
      copyBtn.textContent = copied ? 'Скопировано в буфер' : 'Выделите текст выше';
      copyTimer = setTimeout(() => {
        copyBtn.textContent = 'Скопировать вопрос';
      }, 2200);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.catKey = 'B';
      state.roomKey = 'sovetskaya';
      render(true);
      const firstCat = catButtons[0];
      if (firstCat) firstCat.focus({ preventScroll: true });
    });
  }

  render(false);
})();
