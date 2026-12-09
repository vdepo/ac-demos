(() => {
  const THEME_KEY = 'denteks-theme';
  const themeToggle = document.getElementById('themeToggle');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        // Ignore storage errors in restricted environments
      }
    });
  }

  const state = {
    service: 'Лечение зубов (кариес)',
    day: 'Пн–Вт (ближайший)',
    isSaturday: false,
    time: '11:30',
  };

  const serviceChips = document.querySelectorAll('#serviceChips .chip');
  const serviceHint = document.getElementById('serviceHint');
  const dayChips = document.querySelectorAll('#dayChips .day-chip');
  const timeChips = document.querySelectorAll('#timeChips .time-chip');
  const widgetSummaryText = document.getElementById('widgetSummaryText');
  const serviceBookBtns = document.querySelectorAll('.service-book-btn');

  const modal = document.getElementById('bookingModal');
  const modalFormView = document.getElementById('modalFormView');
  const modalSuccessView = document.getElementById('modalSuccessView');
  const modalSelectedDetails = document.getElementById('modalSelectedDetails');
  const bookingForm = document.getElementById('bookingForm');
  const patientName = document.getElementById('patientName');
  const patientPhone = document.getElementById('patientPhone');
  const formError = document.getElementById('formError');
  const successMessageText = document.getElementById('successMessageText');

  const openButtons = [
    document.getElementById('headerBookBtn'),
    document.getElementById('heroBookBtn'),
    document.getElementById('widgetBookBtn'),
  ];
  const closeButtons = [
    document.getElementById('modalCloseBtn'),
    document.getElementById('successCloseBtn'),
  ];

  function updateSummary() {
    const text = `${state.service} · ${state.day}, ${state.time}`;
    widgetSummaryText.textContent = text;
    modalSelectedDetails.textContent = text;
  }

  function selectService(serviceName) {
    serviceChips.forEach((chip) => {
      const isMatch = chip.dataset.service === serviceName;
      chip.classList.toggle('active', isMatch);
      if (isMatch) {
        state.service = chip.dataset.service;
        serviceHint.textContent = chip.dataset.note || '';
      }
    });
    updateSummary();
  }

  function syncWeekdaySlots() {
    timeChips.forEach((chip) => {
      const weekdayOnly = chip.dataset.weekdayOnly === 'true';
      if (state.isSaturday && weekdayOnly) {
        chip.disabled = true;
        if (chip.classList.contains('active')) {
          chip.classList.remove('active');
          const fallback = document.querySelector('#timeChips .time-chip:not(:disabled)');
          if (fallback) {
            fallback.classList.add('active');
            state.time = fallback.dataset.time;
          }
        }
      } else {
        chip.disabled = false;
      }
    });
  }

  serviceChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectService(chip.dataset.service);
    });
  });

  serviceBookBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetService = btn.dataset.serviceSelect;
      if (targetService) {
        selectService(targetService);
      }
      openModal();
    });
  });

  dayChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      dayChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.day = chip.dataset.day;
      state.isSaturday = chip.dataset.saturday === 'true';
      syncWeekdaySlots();
      updateSummary();
    });
  });

  timeChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      if (chip.disabled) return;
      timeChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.time = chip.dataset.time;
      updateSummary();
    });
  });

  function openModal() {
    updateSummary();
    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    formError.hidden = true;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => patientName.focus(), 50);
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  openButtons.forEach((btn) => {
    if (btn) btn.addEventListener('click', openModal);
  });

  closeButtons.forEach((btn) => {
    if (btn) btn.addEventListener('click', closeModal);
  });

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });

  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const nameVal = patientName.value.trim();
    const phoneDigits = patientPhone.value.replace(/\D/g, '');

    if (nameVal.length < 2 || phoneDigits.length < 10) {
      formError.hidden = false;
      return;
    }

    formError.hidden = true;
    successMessageText.textContent = `${nameVal}, заявка на «${state.service}» (${state.day}, ${state.time}) принята. Администратор перезвонит на ${patientPhone.value.trim()} для подтверждения.`;
    modalFormView.hidden = true;
    modalSuccessView.hidden = false;
    bookingForm.reset();
  });

  updateSummary();
})();
