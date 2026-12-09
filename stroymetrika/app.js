(() => {
  const HOUSING_TYPES = {
    new: {
      label: 'Новостройка',
      rateMultiplier: 1.0,
      extraDays: 0,
    },
    secondary: {
      label: 'Вторичка',
      rateMultiplier: 1.14,
      extraDays: 6,
    },
  };

  const FORMATS = {
    cosmetic: {
      label: 'Косметический',
      minRate: 5500,
      maxRate: 7000,
      baseDays: 14,
      daysPerSqm: 0.25,
      note: 'Обновление отделки: шпаклёвка, покраска или обои, напольное покрытие, замена розеток и светильников.',
    },
    capital: {
      label: 'Капитальный',
      minRate: 9500,
      maxRate: 11500,
      baseDays: 22,
      daysPerSqm: 0.38,
      note: 'Полный ремонт под ключ: выравнивание стен, разводка электрики и сантехники, плитка и чистовая отделка.',
    },
    designer: {
      label: 'Дизайнерский',
      minRate: 13500,
      maxRate: 16500,
      baseDays: 30,
      daysPerSqm: 0.48,
      note: 'Сложные инженерные узлы, теневые профили, скрытые двери, многоуровневый свет и авторский контроль.',
    },
  };

  const DESIGN_PROJECT = {
    no: {
      label: 'Без дизайн-проекта',
      rateAdd: 0,
      extraDays: 0,
    },
    yes: {
      label: 'С 3D-проектом',
      rateAdd: 1800,
      extraDays: 10,
    },
  };

  const state = {
    housing: 'new',
    area: 54,
    format: 'capital',
    design: 'no',
  };

  const areaRange = document.getElementById('area-range');
  const areaDisplay = document.getElementById('area-display');
  const housingButtons = document.querySelectorAll('[data-housing]');
  const presetButtons = document.querySelectorAll('[data-area]');
  const formatButtons = document.querySelectorAll('[data-format]');
  const designButtons = document.querySelectorAll('[data-design]');

  const calcBudget = document.getElementById('calc-budget');
  const calcTimeline = document.getElementById('calc-timeline');
  const calcNote = document.getElementById('calc-note');
  const calcCtaBtn = document.getElementById('calc-cta-btn');

  const filterTabs = document.querySelectorAll('[data-filter]');
  const caseCards = document.querySelectorAll('.case-card');
  const presetCaseButtons = document.querySelectorAll('[data-preset-area]');

  const burgerBtn = document.getElementById('burger-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  const faqTriggers = document.querySelectorAll('.faq-trigger');

  const modalBackdrop = document.getElementById('estimate-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const successCloseBtn = document.getElementById('success-close-btn');
  const modalFormView = document.getElementById('modal-form-view');
  const modalSuccessView = document.getElementById('modal-success-view');
  const modalEstimateSummary = document.getElementById('modal-estimate-summary');
  const estimateForm = document.getElementById('estimate-form');
  const leadNameInput = document.getElementById('lead-name');
  const leadPhoneInput = document.getElementById('lead-phone');
  const formError = document.getElementById('form-error');
  const successSummary = document.getElementById('success-summary');

  function roundToThousand(num) {
    return Math.round(num / 1000) * 1000;
  }

  function formatNumber(num) {
    return num.toLocaleString('ru-RU');
  }

  function isValidPhone(phone) {
    return phone.replace(/\D/g, '').length >= 10;
  }

  function getEstimate() {
    const housing = HOUSING_TYPES[state.housing];
    const format = FORMATS[state.format];
    const design = DESIGN_PROJECT[state.design];

    const minRate = format.minRate * housing.rateMultiplier + design.rateAdd;
    const maxRate = format.maxRate * housing.rateMultiplier + design.rateAdd;

    const minBudget = roundToThousand(state.area * minRate);
    const maxBudget = roundToThousand(state.area * maxRate);
    const days = Math.round(
      format.baseDays + state.area * format.daysPerSqm + housing.extraDays + design.extraDays
    );

    return {
      housingLabel: housing.label,
      formatLabel: format.label,
      designLabel: design.label,
      budgetText: `${formatNumber(minBudget)} – ${formatNumber(maxBudget)} ₽`,
      timelineText: `от ${days} дней`,
      note: format.note,
    };
  }

  function renderCalculator() {
    const est = getEstimate();

    areaDisplay.textContent = String(state.area);
    areaRange.value = String(state.area);

    housingButtons.forEach((btn) => {
      const active = btn.dataset.housing === state.housing;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });

    presetButtons.forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.area) === state.area);
    });

    formatButtons.forEach((btn) => {
      const active = btn.dataset.format === state.format;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });

    designButtons.forEach((btn) => {
      const active = btn.dataset.design === state.design;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });

    calcBudget.textContent = est.budgetText;
    calcTimeline.textContent = est.timelineText;
    calcNote.textContent = `${est.housingLabel} · ${est.note} Предоплата 0 ₽.`;
    calcCtaBtn.textContent = `Получить детальную смету (${state.area} м²)`;
  }

  function setMobileMenuOpen(isOpen) {
    burgerBtn.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.hidden = !isOpen;
  }

  function openModal() {
    const est = getEstimate();
    const designText = state.design === 'yes' ? ' · 3D-проект' : '';
    modalEstimateSummary.textContent = `${est.housingLabel} · ${state.area} м² · ${est.formatLabel}${designText} · ${est.budgetText}`;
    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    formError.hidden = true;
    formError.textContent = '';

    setMobileMenuOpen(false);
    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => leadNameInput.focus(), 40);
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  // Calculator listeners
  areaRange.addEventListener('input', (event) => {
    state.area = Number(event.target.value);
    renderCalculator();
  });

  housingButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.housing = btn.dataset.housing;
      renderCalculator();
    });
  });

  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.area = Number(btn.dataset.area);
      renderCalculator();
    });
  });

  formatButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.format = btn.dataset.format;
      renderCalculator();
    });
  });

  designButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.design = btn.dataset.design;
      renderCalculator();
    });
  });

  // Portfolio filter tabs
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      filterTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      });

      caseCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(' ');
        const visible = filter === 'all' || categories.includes(filter);
        card.hidden = !visible;
      });
    });
  });

  // Portfolio preset triggers
  presetCaseButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextHousing = btn.dataset.presetHousing;
      const nextArea = Number(btn.dataset.presetArea);
      const nextFormat = btn.dataset.presetFormat;
      const nextDesign = btn.dataset.presetDesign;

      if (HOUSING_TYPES[nextHousing]) state.housing = nextHousing;
      if (Number.isFinite(nextArea) && nextArea >= 15 && nextArea <= 220) state.area = nextArea;
      if (FORMATS[nextFormat]) state.format = nextFormat;
      if (DESIGN_PROJECT[nextDesign]) state.design = nextDesign;

      renderCalculator();
      openModal();
    });
  });

  // Mobile menu
  burgerBtn.addEventListener('click', () => {
    const currentlyOpen = burgerBtn.getAttribute('aria-expanded') === 'true';
    setMobileMenuOpen(!currentlyOpen);
  });

  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => setMobileMenuOpen(false));
  });

  // FAQ accordion
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panel = trigger.nextElementSibling;
      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) {
        panel.hidden = expanded;
      }
    });
  });

  // Modal triggers
  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', openModal);
  });

  modalCloseBtn.addEventListener('click', closeModal);
  if (successCloseBtn) {
    successCloseBtn.addEventListener('click', closeModal);
  }

  modalBackdrop.addEventListener('click', (event) => {
    if (event.target === modalBackdrop) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!modalBackdrop.hidden) {
        closeModal();
      }
      if (burgerBtn.getAttribute('aria-expanded') === 'true') {
        setMobileMenuOpen(false);
      }
    }
  });

  estimateForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const nameVal = leadNameInput.value.trim();
    const phoneVal = leadPhoneInput.value.trim();

    if (nameVal.length < 2) {
      formError.textContent = 'Пожалуйста, укажите ваше имя.';
      formError.hidden = false;
      leadNameInput.focus();
      return;
    }

    if (!isValidPhone(phoneVal)) {
      formError.textContent = 'Введите корректный номер телефона (минимум 10 цифр).';
      formError.hidden = false;
      leadPhoneInput.focus();
      return;
    }

    formError.hidden = true;
    const est = getEstimate();
    successSummary.textContent = `${nameVal}, заявка на выезд сметчика (${est.housingLabel}, ${state.area} м², ${est.formatLabel}) принята. Перезвоним на ${phoneVal}.`;

    modalFormView.hidden = true;
    modalSuccessView.hidden = false;
    estimateForm.reset();
  });

  renderCalculator();
})();
