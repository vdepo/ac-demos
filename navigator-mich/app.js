(() => {
  const SERVICE_CATALOG = {
    'Плановое ТО': {
      price: 'от 1 500 ₽',
      duration: '45–60 мин',
      includes: 'Замена масла, масляного и воздушного фильтров + осмотр ходовой и уровней жидкостей.',
    },
    'Компьютерная диагностика': {
      price: 'от 1 000 ₽',
      duration: '30–40 мин',
      includes: 'Сканирование ЭБУ, чтение и расшифровка ошибок, проверка датчиков и автоэлектрики.',
    },
    'Ремонт ходовой и тормозов': {
      price: 'от 1 200 ₽',
      duration: '60–90 мин',
      includes: 'Осмотр подвески на подъёмнике, замена колодок, дисков, амортизаторов и шаровых.',
    },
    'Шиномонтаж': {
      price: 'от 1 600 ₽',
      duration: '30–45 мин',
      includes: 'Сезонная переобувка, балансировка, проверка давления и аккуратный ремонт проколов.',
    },
  };

  const state = {
    service: 'Плановое ТО',
    day: 'Сегодня',
    time: '13:00',
  };

  // Header mobile drawer
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileDrawer.hidden = isExpanded;
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });
  }

  // Hero Quick Service Calculator
  const calcTabs = document.querySelectorAll('.calc-tab[data-calc-service]');
  const calcPrice = document.getElementById('calc-price');
  const calcDuration = document.getElementById('calc-duration');
  const calcIncludes = document.getElementById('calc-includes');
  const calcBookBtn = document.getElementById('calc-book-btn');

  // Booking Widget elements
  const form = document.getElementById('quick-booking-form');
  const bookingWidget = document.getElementById('booking-widget');
  const successBox = document.getElementById('booking-success');
  const errorEl = document.getElementById('widget-error');
  const resetBtn = document.getElementById('reset-widget-btn');

  const previewService = document.getElementById('preview-service');
  const previewDatetime = document.getElementById('preview-datetime');
  const summaryService = document.getElementById('summary-service');
  const summaryDatetime = document.getElementById('summary-datetime');
  const summaryCar = document.getElementById('summary-car');
  const summaryPhone = document.getElementById('summary-phone');

  const carInput = document.getElementById('car-input');
  const phoneInput = document.getElementById('phone-input');

  const serviceButtons = document.querySelectorAll('.option-btn[data-service]');
  const dayButtons = document.querySelectorAll('.day-btn[data-day]');
  const timeButtons = document.querySelectorAll('.slot-btn[data-time]');
  const bookServiceButtons = document.querySelectorAll('[data-book-service]');

  // Modal elements
  const modal = document.getElementById('callback-modal');
  const modalFormView = document.getElementById('modal-form-view');
  const modalSuccessView = document.getElementById('modal-success-view');
  const modalForm = document.getElementById('modal-callback-form');
  const modalError = document.getElementById('modal-error');
  const modalCar = document.getElementById('modal-car');
  const modalPhone = document.getElementById('modal-phone');

  function isValidPhone(value) {
    const digits = value.replace(/\D/g, '');
    return digits.length >= 10;
  }

  function updateCalculatorUI(serviceName) {
    const meta = SERVICE_CATALOG[serviceName];
    if (!meta) return;

    calcTabs.forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.calcService === serviceName);
    });

    if (calcPrice) calcPrice.textContent = meta.price;
    if (calcDuration) calcDuration.textContent = meta.duration;
    if (calcIncludes) calcIncludes.textContent = meta.includes;
  }

  function updatePreview() {
    if (previewService) previewService.textContent = state.service;
    if (previewDatetime) previewDatetime.textContent = `${state.day}, ${state.time}`;
  }

  function selectService(serviceName) {
    state.service = serviceName;
    serviceButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.service === serviceName);
    });
    updateCalculatorUI(serviceName);
    updatePreview();
  }

  function scrollToBooking(focusInput = true) {
    if (successBox && form) {
      successBox.hidden = true;
      form.hidden = false;
    }
    if (errorEl) {
      errorEl.hidden = true;
    }
    if (bookingWidget) {
      bookingWidget.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (focusInput && carInput) {
      setTimeout(() => {
        carInput.focus();
      }, 350);
    }
  }

  calcTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.calcService;
      if (target) {
        selectService(target);
      }
    });
  });

  if (calcBookBtn) {
    calcBookBtn.addEventListener('click', () => {
      scrollToBooking(true);
    });
  }

  serviceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.service) {
        selectService(btn.dataset.service);
      }
    });
  });

  dayButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      dayButtons.forEach((item) => item.classList.remove('active'));
      btn.classList.add('active');
      state.day = btn.dataset.day || 'Сегодня';
      updatePreview();
    });
  });

  timeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      timeButtons.forEach((item) => item.classList.remove('active'));
      btn.classList.add('active');
      state.time = btn.dataset.time || '13:00';
      updatePreview();
    });
  });

  bookServiceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetService = btn.dataset.bookService;
      if (targetService) {
        selectService(targetService);
      }
      scrollToBooking(true);
    });
  });

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      errorEl.hidden = true;

      const car = carInput.value.trim();
      const phone = phoneInput.value.trim();

      if (car.length < 2) {
        errorEl.textContent = 'Укажите марку и модель автомобиля.';
        errorEl.hidden = false;
        carInput.focus();
        return;
      }

      if (!isValidPhone(phone)) {
        errorEl.textContent = 'Введите корректный номер телефона (минимум 10 цифр).';
        errorEl.hidden = false;
        phoneInput.focus();
        return;
      }

      summaryService.textContent = state.service;
      summaryDatetime.textContent = `${state.day}, ${state.time}`;
      summaryCar.textContent = car;
      summaryPhone.textContent = phone;

      form.hidden = true;
      successBox.hidden = false;
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      successBox.hidden = true;
      form.hidden = false;
      form.reset();
      errorEl.hidden = true;
    });
  }

  // FAQ Accordion
  const faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach((question) => {
    question.addEventListener('click', () => {
      const isOpen = question.getAttribute('aria-expanded') === 'true';
      const answer = question.nextElementSibling;
      question.setAttribute('aria-expanded', String(!isOpen));
      if (answer) {
        answer.hidden = isOpen;
      }
    });
  });

  // Callback Modal
  function openModal() {
    if (!modal) return;
    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    modalError.hidden = true;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      if (modalCar) modalCar.focus();
    }, 50);
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', openModal);
  });

  document.querySelectorAll('[data-close-modal]').forEach((trigger) => {
    trigger.addEventListener('click', closeModal);
  });

  if (modal) {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal && !modal.hidden) {
      closeModal();
    }
  });

  if (modalForm) {
    modalForm.addEventListener('submit', (event) => {
      event.preventDefault();
      modalError.hidden = true;

      if (modalCar.value.trim().length < 2) {
        modalError.textContent = 'Укажите марку авто или кратко опишите вопрос.';
        modalError.hidden = false;
        modalCar.focus();
        return;
      }

      if (!isValidPhone(modalPhone.value.trim())) {
        modalError.textContent = 'Введите корректный номер телефона.';
        modalError.hidden = false;
        modalPhone.focus();
        return;
      }

      modalForm.reset();
      modalFormView.hidden = true;
      modalSuccessView.hidden = false;
    });
  }

  selectService(state.service);
})();
