(() => {
  const ROOMS = {
    standard: { label: 'Стандарт', price: 3200 },
    comfort: { label: 'Комфорт', price: 4100 },
    'junior-suite': { label: 'Полулюкс', price: 5400 },
    suite: { label: 'Люкс', price: 7200 },
  };

  const AGGREGATOR_RATE = 0.15;

  const siteHeader = document.getElementById('siteHeader');
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  const bookingSection = document.getElementById('booking');
  const bookingForm = document.getElementById('bookingForm');
  const checkInInput = document.getElementById('checkIn');
  const checkOutInput = document.getElementById('checkOut');
  const guestsSelect = document.getElementById('guests');
  const roomSelect = document.getElementById('roomCategory');

  const nightsLabel = document.getElementById('nightsLabel');
  const directTotalEl = document.getElementById('directTotal');
  const savingsTotalEl = document.getElementById('savingsTotal');

  const roomSelectButtons = document.querySelectorAll('[data-room-select]');
  const roomRows = document.querySelectorAll('.room-row');

  const bookingModal = document.getElementById('bookingModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalRoomEl = document.getElementById('modalRoom');
  const modalDatesEl = document.getElementById('modalDates');
  const modalGuestsEl = document.getElementById('modalGuests');
  const modalTotalEl = document.getElementById('modalTotal');
  const modalSavingEl = document.getElementById('modalSaving');
  const confirmTelegramLink = document.getElementById('confirmTelegramLink');
  const copySummaryBtn = document.getElementById('copySummaryBtn');
  const copyStatusEl = document.getElementById('copyStatus');

  function formatDateInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function addDays(dateString, days) {
    const parts = dateString.split('-').map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    date.setDate(date.getDate() + days);
    return formatDateInput(date);
  }

  function formatRuDate(dateString) {
    if (!dateString) return '—';
    const parts = dateString.split('-').map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  function formatCurrency(amount) {
    return `${amount.toLocaleString('ru-RU')} ₽`;
  }

  function pluralizeNights(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `${count} ночь`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} ночи`;
    return `${count} ночей`;
  }

  function pluralizeGuests(count) {
    return count === 1 ? '1 гость' : `${count} гостя`;
  }

  function getNightsCount(checkIn, checkOut) {
    if (!checkIn || !checkOut) return 1;
    const inDate = new Date(`${checkIn}T00:00:00`);
    const outDate = new Date(`${checkOut}T00:00:00`);
    const diff = Math.round((outDate - inDate) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  }

  function syncDates() {
    const today = formatDateInput(new Date());
    const tomorrow = addDays(today, 1);

    checkInInput.min = today;
    if (!checkInInput.value || checkInInput.value < today) {
      checkInInput.value = today;
    }

    const minOut = addDays(checkInInput.value, 1);
    checkOutInput.min = minOut;
    if (!checkOutInput.value || checkOutInput.value <= checkInInput.value) {
      checkOutInput.value = checkInInput.value === today ? tomorrow : minOut;
    }
  }

  function highlightSelectedRoomRow(roomKey) {
    roomRows.forEach((row) => {
      row.classList.toggle('is-selected', row.dataset.room === roomKey);
    });
  }

  function calculateBooking() {
    syncDates();
    const roomKey = roomSelect.value in ROOMS ? roomSelect.value : 'standard';
    const room = ROOMS[roomKey];
    const nights = getNightsCount(checkInInput.value, checkOutInput.value);
    const guestsCount = Number(guestsSelect.value) || 2;
    const directTotal = room.price * nights;
    const aggregatorPrice = Math.round(directTotal / (1 - AGGREGATOR_RATE));
    const savings = aggregatorPrice - directTotal;

    nightsLabel.textContent = pluralizeNights(nights);
    directTotalEl.textContent = formatCurrency(directTotal);
    savingsTotalEl.textContent = formatCurrency(savings);
    highlightSelectedRoomRow(roomKey);

    return {
      roomKey,
      roomLabel: room.label,
      nightlyPrice: room.price,
      checkIn: checkInInput.value,
      checkOut: checkOutInput.value,
      nights,
      guestsCount,
      directTotal,
      savings,
    };
  }

  function buildBookingMessage(data) {
    return [
      'Здравствуйте! Хочу забронировать номер напрямую в гостинице «Державинская» (Тамбов):',
      `Категория: ${data.roomLabel} (${formatCurrency(data.nightlyPrice)}/сут)`,
      `Заезд: ${formatRuDate(data.checkIn)}`,
      `Выезд: ${formatRuDate(data.checkOut)} (${pluralizeNights(data.nights)})`,
      `Гости: ${pluralizeGuests(data.guestsCount)}`,
      `Итого напрямую: ${formatCurrency(data.directTotal)} (экономия 15% — ${formatCurrency(data.savings)})`,
    ].join('\n');
  }

  function openBookingModal() {
    const data = calculateBooking();
    const messageText = buildBookingMessage(data);

    modalRoomEl.textContent = `${data.roomLabel} (${formatCurrency(data.nightlyPrice)}/сут)`;
    modalDatesEl.textContent = `${formatRuDate(data.checkIn)} — ${formatRuDate(data.checkOut)} (${pluralizeNights(data.nights)})`;
    modalGuestsEl.textContent = pluralizeGuests(data.guestsCount);
    modalTotalEl.textContent = formatCurrency(data.directTotal);
    modalSavingEl.textContent = formatCurrency(data.savings);

    confirmTelegramLink.href = `https://t.me/+74752430672?text=${encodeURIComponent(messageText)}`;
    confirmTelegramLink.dataset.summaryText = messageText;
    copyStatusEl.textContent = '';

    bookingModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeBookingModal() {
    bookingModal.hidden = true;
    document.body.style.overflow = '';
  }

  function toggleMobileMenu(forceOpen) {
    const shouldOpen = typeof forceOpen === 'boolean'
      ? forceOpen
      : burgerBtn.getAttribute('aria-expanded') !== 'true';

    burgerBtn.setAttribute('aria-expanded', String(shouldOpen));
    mobileDrawer.classList.toggle('is-open', shouldOpen);
    mobileDrawer.setAttribute('aria-hidden', String(!shouldOpen));
    document.body.style.overflow = shouldOpen ? 'hidden' : '';
  }

  function handleHeaderScroll() {
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 36);
  }

  checkInInput.addEventListener('change', calculateBooking);
  checkOutInput.addEventListener('change', calculateBooking);
  guestsSelect.addEventListener('change', calculateBooking);
  roomSelect.addEventListener('change', calculateBooking);

  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();
    openBookingModal();
  });

  roomSelectButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const targetRoom = button.dataset.roomSelect;
      if (targetRoom && targetRoom in ROOMS) {
        roomSelect.value = targetRoom;
        calculateBooking();
        bookingSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  modalCloseBtn.addEventListener('click', closeBookingModal);
  bookingModal.addEventListener('click', (event) => {
    if (event.target === bookingModal) {
      closeBookingModal();
    }
  });

  copySummaryBtn.addEventListener('click', async () => {
    const text = confirmTelegramLink.dataset.summaryText || '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      copyStatusEl.textContent = 'Параметры брони скопированы';
    } catch {
      copyStatusEl.textContent = 'Не удалось скопировать автоматически — отправьте заявку через Telegram';
    }
  });

  burgerBtn.addEventListener('click', () => toggleMobileMenu());
  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => toggleMobileMenu(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!bookingModal.hidden) closeBookingModal();
      if (mobileDrawer.classList.contains('is-open')) toggleMobileMenu(false);
    }
  });

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });

  handleHeaderScroll();
  calculateBooking();
})();
