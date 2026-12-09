(() => {
  const THEME_KEY = 'kolorit-theme';
  const themeToggle = document.getElementById('themeToggle');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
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
    area: 18,
    type: 'Матовый ПВХ',
    rate: 450,
    city: 'Тамбов',
  };

  const areaRange = document.getElementById('areaRange');
  const areaInput = document.getElementById('areaInput');
  const canvasChips = document.querySelectorAll('#canvasChips .canvas-chip');
  const canvasHint = document.getElementById('canvasHint');
  const resultMeta = document.getElementById('resultMeta');
  const resultPrice = document.getElementById('resultPrice');
  const projectCalcBtns = document.querySelectorAll('.project-calc-btn');

  const modal = document.getElementById('measureModal');
  const modalFormView = document.getElementById('modalFormView');
  const modalSuccessView = document.getElementById('modalSuccessView');
  const modalCalcDetails = document.getElementById('modalCalcDetails');
  const cityBtns = document.querySelectorAll('#cityToggle .city-btn');
  const measureForm = document.getElementById('measureForm');
  const clientName = document.getElementById('clientName');
  const clientPhone = document.getElementById('clientPhone');
  const formError = document.getElementById('formError');
  const successMessageText = document.getElementById('successMessageText');

  const openButtons = [
    document.getElementById('headerMeasureBtn'),
    document.getElementById('heroMeasureBtn'),
    document.getElementById('widgetMeasureBtn'),
  ];
  const closeButtons = [
    document.getElementById('modalCloseBtn'),
    document.getElementById('successCloseBtn'),
  ];

  function formatRub(amount) {
    return `${amount.toLocaleString('ru-RU')} ₽`;
  }

  function clampArea(val) {
    const num = Number(val);
    if (Number.isNaN(num)) return 18;
    return Math.min(120, Math.max(4, Math.round(num)));
  }

  function updateCalculation() {
    const total = state.area * state.rate;
    const priceStr = formatRub(total);
    resultMeta.textContent = `${state.area} м² · ${state.type}`;
    resultPrice.textContent = priceStr;
    modalCalcDetails.textContent = `${state.area} м² · ${state.type} · ~${priceStr}`;
  }

  function selectCanvasType(canvasType) {
    canvasChips.forEach((chip) => {
      const isMatch = chip.dataset.type === canvasType;
      chip.classList.toggle('active', isMatch);
      if (isMatch) {
        state.type = chip.dataset.type;
        state.rate = Number(chip.dataset.rate) || 450;
        canvasHint.textContent = chip.dataset.desc || '';
      }
    });
    updateCalculation();
  }

  areaRange.addEventListener('input', () => {
    state.area = clampArea(areaRange.value);
    areaInput.value = state.area;
    updateCalculation();
  });

  areaInput.addEventListener('input', () => {
    const raw = areaInput.value.trim();
    if (raw === '') return;
    state.area = clampArea(raw);
    areaRange.value = state.area;
    updateCalculation();
  });

  areaInput.addEventListener('blur', () => {
    state.area = clampArea(areaInput.value);
    areaInput.value = state.area;
    areaRange.value = state.area;
    updateCalculation();
  });

  canvasChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectCanvasType(chip.dataset.type);
    });
  });

  projectCalcBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetType = btn.dataset.canvasSelect;
      if (targetType) {
        selectCanvasType(targetType);
      }
      openModal();
    });
  });

  cityBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      cityBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.city = btn.dataset.city;
    });
  });

  function openModal() {
    updateCalculation();
    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    formError.hidden = true;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => clientName.focus(), 50);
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

  measureForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const nameVal = clientName.value.trim();
    const phoneDigits = clientPhone.value.replace(/\D/g, '');

    if (nameVal.length < 2 || phoneDigits.length < 10) {
      formError.hidden = false;
      return;
    }

    formError.hidden = true;
    const totalStr = formatRub(state.area * state.rate);
    successMessageText.textContent = `${nameVal}, заявка на бесплатный замер в г. ${state.city} (${state.area} м², ${state.type}, ориентир ${totalStr}) принята. Перезвоним на ${clientPhone.value.trim()}.`;
    modalFormView.hidden = true;
    modalSuccessView.hidden = false;
    measureForm.reset();
  });

  updateCalculation();
})();
