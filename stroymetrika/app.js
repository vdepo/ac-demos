(() => {
  const TIERS = {
    cosmetic: {
      name: 'Косметический',
      minRate: 5500,
      maxRate: 7000,
      baseDays: 14,
      daysPerSqm: 0.25,
      note: 'Быстрое обновление отделки: шпаклёвка, покраска или обои, укладка ламината и замена розеток.',
    },
    standard: {
      name: 'Стандарт',
      minRate: 9500,
      maxRate: 11000,
      baseDays: 22,
      daysPerSqm: 0.37,
      note: 'Капитальный ремонт под ключ: выравнивание стен, электрика, сантехника, плитка и чистовая отделка.',
    },
    business: {
      name: 'Бизнес',
      minRate: 13500,
      maxRate: 16000,
      baseDays: 30,
      daysPerSqm: 0.45,
      note: 'Сложные инженерные узлы, теневые профили, скрытые двери, многоуровневое освещение и керамогранит.',
    },
    design: {
      name: 'С дизайн-проектом',
      minRate: 15500,
      maxRate: 18500,
      baseDays: 36,
      daysPerSqm: 0.5,
      note: 'Полный дизайн-проект с 3D-визуализацией, авторским надзором, комплектацией и клинингом при сдаче.',
    },
  };

  const state = {
    area: 54,
    tierKey: 'standard',
  };

  const areaRange = document.getElementById('area-range');
  const areaDisplay = document.getElementById('area-display');
  const presetButtons = document.querySelectorAll('.preset-btn');
  const tierButtons = document.querySelectorAll('.tier-btn');
  const calcBudget = document.getElementById('calc-budget');
  const calcTimeline = document.getElementById('calc-timeline');
  const calcMeta = document.getElementById('calc-meta');
  const calcCtaBtn = document.getElementById('calc-cta-btn');
  const heroCtaBtn = document.getElementById('hero-cta-btn');
  const headerCtaBtn = document.getElementById('header-cta-btn');

  const modalBackdrop = document.getElementById('estimate-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const successCloseBtn = document.getElementById('success-close-btn');
  const modalFormView = document.getElementById('modal-form-view');
  const modalSuccessView = document.getElementById('modal-success-view');
  const modalEstimateSummary = document.getElementById('modal-estimate-summary');
  const estimateForm = document.getElementById('estimate-form');
  const leadObjectSelect = document.getElementById('lead-object');
  const leadNameInput = document.getElementById('lead-name');
  const leadPhoneInput = document.getElementById('lead-phone');
  const formError = document.getElementById('form-error');
  const successSummary = document.getElementById('success-summary');

  function isValidPhone(phone) {
    return phone.replace(/\D/g, '').length >= 10;
  }

  function roundToThousand(num) {
    return Math.round(num / 1000) * 1000;
  }

  function formatRub(num) {
    return `${roundToThousand(num).toLocaleString('ru-RU')} ₽`;
  }

  function formatNumber(num) {
    return num.toLocaleString('ru-RU');
  }

  function getEstimate() {
    const tier = TIERS[state.tierKey];
    const minBudget = roundToThousand(state.area * tier.minRate);
    const maxBudget = roundToThousand(state.area * tier.maxRate);
    const days = Math.round(tier.baseDays + state.area * tier.daysPerSqm);

    return {
      tierName: tier.name,
      budgetText: `${formatNumber(minBudget)} – ${formatNumber(maxBudget)} ₽`,
      timelineText: `от ${days} дней`,
      note: tier.note,
      maxBudgetFormatted: formatRub(maxBudget),
    };
  }

  function renderCalculator() {
    const est = getEstimate();
    areaDisplay.textContent = String(state.area);
    areaRange.value = String(state.area);

    presetButtons.forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.area) === state.area);
    });

    tierButtons.forEach((btn) => {
      const isMatch = btn.dataset.tier === state.tierKey;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-checked', String(isMatch));
    });

    calcBudget.textContent = est.budgetText;
    calcTimeline.textContent = est.timelineText;
    calcMeta.textContent = `${est.note} Поэтапная оплата без предоплаты, экономия 10–30% на материалах.`;
    calcCtaBtn.textContent = `Вызвать сметчика бесплатно (${state.area} м²)`;
  }

  function openModal() {
    const est = getEstimate();
    modalEstimateSummary.textContent = `${state.area} м² · ${est.tierName} · ${est.budgetText}`;
    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    formError.hidden = true;
    formError.textContent = '';

    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => leadNameInput.focus(), 50);
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  areaRange.addEventListener('input', (event) => {
    state.area = Number(event.target.value);
    renderCalculator();
  });

  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.area = Number(btn.dataset.area);
      renderCalculator();
    });
  });

  tierButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tierKey = btn.dataset.tier;
      renderCalculator();
    });
  });

  [calcCtaBtn, heroCtaBtn, headerCtaBtn].forEach((btn) => {
    btn.addEventListener('click', openModal);
  });

  document.querySelectorAll('[data-calc-area]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const nextArea = Number(trigger.dataset.calcArea);
      const nextTier = trigger.dataset.calcTier;
      if (Number.isFinite(nextArea) && nextArea >= 15 && nextArea <= 220) {
        state.area = nextArea;
      }
      if (nextTier && TIERS[nextTier]) {
        state.tierKey = nextTier;
      }
      renderCalculator();
      openModal();
    });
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
    if (event.key === 'Escape' && !modalBackdrop.hidden) {
      closeModal();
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
    successSummary.textContent = `${nameVal}, заявка на выезд сметчика (${leadObjectSelect.value}, ${state.area} м², уровень «${est.tierName}») принята. Позвоним на ${phoneVal} для согласования времени.`;

    modalFormView.hidden = true;
    modalSuccessView.hidden = false;
    estimateForm.reset();
  });

  renderCalculator();
})();
