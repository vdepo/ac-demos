(() => {
  'use strict';

  const formatRub = (value) => {
    const rounded = Math.round(Number(value) || 0);
    return `${rounded.toLocaleString('ru-RU')} ₽`;
  };

  /* 1. Мобильное бургер-меню */
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  const setMenuState = (open) => {
    if (!burgerBtn || !mobileMenu) return;
    burgerBtn.classList.toggle('is-open', open);
    burgerBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.hidden = !open;
  };

  if (burgerBtn && mobileMenu) {
    burgerBtn.addEventListener('click', () => {
      const isOpen = burgerBtn.getAttribute('aria-expanded') === 'true';
      setMenuState(!isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        setMenuState(false);
      }
    });
  }

  /* 2. Живая фильтрация каталога и подстановка в форму */
  const filterState = {
    type: 'all',
    rooms: 'all',
    district: 'all',
  };

  const chips = Array.from(document.querySelectorAll('.chip[data-filter]'));
  const cards = Array.from(document.querySelectorAll('.property-card'));
  const catalogCounter = document.getElementById('catalogCounter');
  const emptyState = document.getElementById('emptyState');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const emptyResetBtn = document.getElementById('emptyResetBtn');

  const selectedObjectInput = document.getElementById('selectedObjectInput');
  const bookingSection = document.getElementById('booking');

  const applyFilters = () => {
    let visibleCount = 0;

    cards.forEach((card) => {
      const cardType = card.dataset.type || '';
      const cardRooms = card.dataset.rooms || '';
      const cardDistrict = card.dataset.district || '';

      const matchesType =
        filterState.type === 'all' || cardType === filterState.type;
      const matchesRooms =
        filterState.rooms === 'all' || cardRooms === filterState.rooms;
      const matchesDistrict =
        filterState.district === 'all' || cardDistrict === filterState.district;

      const isVisible = matchesType && matchesRooms && matchesDistrict;
      card.classList.toggle('is-hidden', !isVisible);

      if (isVisible) {
        visibleCount += 1;
      }
    });

    if (catalogCounter) {
      catalogCounter.innerHTML = `Найдено объектов: <strong>${visibleCount}</strong>`;
    }

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
  };

  const resetFilters = () => {
    filterState.type = 'all';
    filterState.rooms = 'all';
    filterState.district = 'all';

    chips.forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.value === 'all');
    });

    applyFilters();
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const group = chip.dataset.filter;
      const value = chip.dataset.value;
      if (!group || !value) return;

      filterState[group] = value;

      chips
        .filter((item) => item.dataset.filter === group)
        .forEach((item) => {
          item.classList.toggle('is-active', item.dataset.value === value);
        });

      applyFilters();
    });
  });

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', resetFilters);
  }

  if (emptyResetBtn) {
    emptyResetBtn.addEventListener('click', resetFilters);
  }

  document.querySelectorAll('.js-book-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.property-card');
      const title = card?.dataset.title || '';

      if (selectedObjectInput && title) {
        selectedObjectInput.value = title;
      }

      if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      setTimeout(() => {
        selectedObjectInput?.focus({ preventScroll: true });
      }, 350);
    });
  });

  /* 3. Ипотечный калькулятор */
  const calcPriceInput = document.getElementById('calcPriceInput');
  const calcPriceRange = document.getElementById('calcPriceRange');
  const calcDownInput = document.getElementById('calcDownInput');
  const calcDownRange = document.getElementById('calcDownRange');
  const calcTermInput = document.getElementById('calcTermInput');
  const calcTermRange = document.getElementById('calcTermRange');
  const calcRateInput = document.getElementById('calcRateInput');
  const calcRateRange = document.getElementById('calcRateRange');

  const calcDownRub = document.getElementById('calcDownRub');
  const monthlyPaymentEl = document.getElementById('monthlyPayment');
  const loanAmountEl = document.getElementById('loanAmount');
  const downPaymentAmountEl = document.getElementById('downPaymentAmount');
  const totalOverpaymentEl = document.getElementById('totalOverpayment');
  const totalPayoutEl = document.getElementById('totalPayout');
  const applyMortgageBtn = document.getElementById('applyMortgageBtn');

  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

  const updateMortgage = () => {
    if (!calcPriceInput || !calcDownInput || !calcTermInput || !calcRateInput) {
      return;
    }

    const price = clamp(Number(calcPriceInput.value) || 6450000, 1500000, 30000000);
    const downPct = clamp(Number(calcDownInput.value) || 20, 10, 80);
    const years = clamp(Number(calcTermInput.value) || 20, 1, 30);
    const annualRate = clamp(Number(calcRateInput.value) || 18.5, 2, 30);

    const downRub = price * (downPct / 100);
    const loan = Math.max(price - downRub, 0);
    const months = years * 12;
    const monthlyRate = annualRate / 100 / 12;

    let monthlyPayment = 0;
    if (monthlyRate === 0) {
      monthlyPayment = loan / months;
    } else {
      const factor = Math.pow(1 + monthlyRate, months);
      monthlyPayment = (loan * (monthlyRate * factor)) / (factor - 1);
    }

    const totalPayout = monthlyPayment * months;
    const overpayment = Math.max(totalPayout - loan, 0);

    if (calcDownRub) calcDownRub.textContent = formatRub(downRub);
    if (monthlyPaymentEl) monthlyPaymentEl.textContent = `${formatRub(monthlyPayment)}/мес`;
    if (loanAmountEl) loanAmountEl.textContent = formatRub(loan);
    if (downPaymentAmountEl) downPaymentAmountEl.textContent = formatRub(downRub);
    if (totalOverpaymentEl) totalOverpaymentEl.textContent = formatRub(overpayment);
    if (totalPayoutEl) totalPayoutEl.textContent = formatRub(totalPayout);
  };

  const bindSyncPair = (numberInput, rangeInput) => {
    if (!numberInput || !rangeInput) return;

    rangeInput.addEventListener('input', () => {
      numberInput.value = rangeInput.value;
      updateMortgage();
    });

    numberInput.addEventListener('input', () => {
      if (numberInput.value === '') return;
      rangeInput.value = numberInput.value;
      updateMortgage();
    });

    numberInput.addEventListener('change', () => {
      const min = Number(numberInput.min);
      const max = Number(numberInput.max);
      const val = clamp(Number(numberInput.value) || min, min, max);
      numberInput.value = String(val);
      rangeInput.value = String(val);
      updateMortgage();
    });
  };

  bindSyncPair(calcPriceInput, calcPriceRange);
  bindSyncPair(calcDownInput, calcDownRange);
  bindSyncPair(calcTermInput, calcTermRange);
  bindSyncPair(calcRateInput, calcRateRange);

  if (applyMortgageBtn && selectedObjectInput) {
    applyMortgageBtn.addEventListener('click', () => {
      const priceText = formatRub(calcPriceInput?.value || 6450000);
      const paymentText = monthlyPaymentEl?.textContent || '';
      if (!selectedObjectInput.value.trim()) {
        selectedObjectInput.value = `Ипотека: бюджет ${priceText} (платёж ~${paymentText})`;
      }
    });
  }

  /* 4. Форма заявки */
  const bookingForm = document.getElementById('bookingForm');
  const clientNameInput = document.getElementById('clientNameInput');
  const clientPhoneInput = document.getElementById('clientPhoneInput');
  const clientChannelSelect = document.getElementById('clientChannelSelect');
  const formStatus = document.getElementById('formStatus');

  if (bookingForm && formStatus) {
    bookingForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const name = clientNameInput?.value.trim() || '';
      const phone = clientPhoneInput?.value.trim() || '';
      const objectText = selectedObjectInput?.value.trim() || 'индивидуальный подбор в Тамбове';
      const channel = clientChannelSelect?.options[clientChannelSelect.selectedIndex]?.text || 'телефон';

      if (name.length < 2 || phone.replace(/\D/g, '').length < 7) {
        formStatus.hidden = false;
        formStatus.className = 'form-status is-error';
        formStatus.textContent = 'Пожалуйста, укажите имя и корректный номер телефона для связи.';
        return;
      }

      formStatus.hidden = false;
      formStatus.className = 'form-status is-success';
      formStatus.textContent = `${name}, заявка принята! Специалист Century21 «Адрес» свяжется с вами (${channel}) по запросу: «${objectText}».`;
      bookingForm.reset();
    });
  }

  applyFilters();
  updateMortgage();
})();
