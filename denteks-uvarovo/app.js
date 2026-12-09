(() => {
  const state = {
    service: 'Лечение зубов (кариес)',
    day: 'Пн–Вт (ближайший)',
    isSaturday: false,
    time: '11:30',
  };

  const serviceChips = document.querySelectorAll('#serviceChips .option-btn');
  const serviceHint = document.getElementById('serviceHint');
  const dayChips = document.querySelectorAll('#dayChips .day-chip');
  const timeChips = document.querySelectorAll('#timeChips .time-chip');
  const widgetSummaryText = document.getElementById('widgetSummaryText');
  const serviceBookBtns = document.querySelectorAll('.service-book-btn');

  // Hero embedded booking form
  const heroBookingForm = document.getElementById('heroBookingForm');
  const heroName = document.getElementById('heroName');
  const heroPhone = document.getElementById('heroPhone');
  const heroFormError = document.getElementById('heroFormError');

  // Modal elements
  const modal = document.getElementById('bookingModal');
  const modalFormView = document.getElementById('modalFormView');
  const modalSuccessView = document.getElementById('modalSuccessView');
  const modalSelectedDetails = document.getElementById('modalSelectedDetails');
  const bookingForm = document.getElementById('bookingForm');
  const patientName = document.getElementById('patientName');
  const patientPhone = document.getElementById('patientPhone');
  const formError = document.getElementById('formError');
  const successMessageText = document.getElementById('successMessageText');

  // Toast
  const bookingToast = document.getElementById('bookingToast');
  const toastText = document.getElementById('toastText');
  let toastTimer = null;

  // Mobile menu
  const menuToggleBtn = document.getElementById('menuToggleBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerLinks = document.querySelectorAll('.drawer-link');

  // FAQ accordion
  const faqItems = document.querySelectorAll('#faqAccordion .faq-item');

  const openButtons = [
    document.getElementById('headerBookBtn'),
    document.getElementById('drawerBookBtn'),
    document.getElementById('contactsBookBtn'),
    document.getElementById('mobileBarBookBtn'),
  ];

  const closeButtons = [
    document.getElementById('modalCloseBtn'),
    document.getElementById('successCloseBtn'),
  ];

  function isValidPhone(phone) {
    return phone.replace(/\D/g, '').length >= 10;
  }

  function updateSummary() {
    const text = `${state.service} · ${state.day}, ${state.time}`;
    if (widgetSummaryText) widgetSummaryText.textContent = text;
    if (modalSelectedDetails) modalSelectedDetails.textContent = text;
  }

  function selectService(serviceName) {
    serviceChips.forEach((chip) => {
      const isMatch = chip.dataset.service === serviceName;
      chip.classList.toggle('active', isMatch);
      if (isMatch) {
        state.service = chip.dataset.service;
        if (serviceHint) serviceHint.textContent = chip.dataset.note || '';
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

  function showToast(message) {
    if (!bookingToast || !toastText) return;
    toastText.textContent = message;
    bookingToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      bookingToast.hidden = true;
    }, 4500);
  }

  function showSuccessModal(nameVal, phoneVal) {
    if (!modal || !modalFormView || !modalSuccessView || !successMessageText) return;
    successMessageText.textContent = `${nameVal}, заявка на «${state.service}» (${state.day}, ${state.time}) принята. Администратор перезвонит на ${phoneVal} для подтверждения.`;
    modalFormView.hidden = true;
    modalSuccessView.hidden = false;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function openModal() {
    closeDrawer();
    updateSummary();
    if (!modal) return;
    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    formError.hidden = true;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      if (patientName) patientName.focus();
    }, 50);
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  function openDrawer() {
    if (!menuToggleBtn || !mobileDrawer) return;
    menuToggleBtn.setAttribute('aria-expanded', 'true');
    mobileDrawer.hidden = false;
  }

  function closeDrawer() {
    if (!menuToggleBtn || !mobileDrawer) return;
    menuToggleBtn.setAttribute('aria-expanded', 'false');
    mobileDrawer.hidden = true;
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

  if (heroBookingForm) {
    heroBookingForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const nameVal = heroName ? heroName.value.trim() : '';
      const phoneVal = heroPhone ? heroPhone.value.trim() : '';

      if (nameVal.length < 2 || !isValidPhone(phoneVal)) {
        if (heroFormError) heroFormError.hidden = false;
        return;
      }

      if (heroFormError) heroFormError.hidden = true;
      heroBookingForm.reset();
      showToast(`Заявка принята: ${state.service}, ${state.day}, ${state.time}`);
      showSuccessModal(nameVal, phoneVal);
    });
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const nameVal = patientName ? patientName.value.trim() : '';
      const phoneVal = patientPhone ? patientPhone.value.trim() : '';

      if (nameVal.length < 2 || !isValidPhone(phoneVal)) {
        if (formError) formError.hidden = false;
        return;
      }

      if (formError) formError.hidden = true;
      bookingForm.reset();
      showToast(`Заявка принята: ${state.service}, ${state.day}, ${state.time}`);
      showSuccessModal(nameVal, phoneVal);
    });
  }

  openButtons.forEach((btn) => {
    if (btn) btn.addEventListener('click', openModal);
  });

  closeButtons.forEach((btn) => {
    if (btn) btn.addEventListener('click', closeModal);
  });

  if (modal) {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
  }

  if (menuToggleBtn && mobileDrawer) {
    menuToggleBtn.addEventListener('click', () => {
      const isExpanded = menuToggleBtn.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });
  }

  drawerLinks.forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  faqItems.forEach((item) => {
    const questionBtn = item.querySelector('.faq-question');
    const answerEl = item.querySelector('.faq-answer');
    if (!questionBtn || !answerEl) return;

    questionBtn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach((other) => {
        const otherBtn = other.querySelector('.faq-question');
        const otherAnswer = other.querySelector('.faq-answer');
        other.classList.remove('is-open');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherAnswer) otherAnswer.hidden = true;
      });

      if (willOpen) {
        item.classList.add('is-open');
        questionBtn.setAttribute('aria-expanded', 'true');
        answerEl.hidden = false;
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (modal && !modal.hidden) closeModal();
      if (mobileDrawer && !mobileDrawer.hidden) closeDrawer();
    }
  });

  updateSummary();
})();
