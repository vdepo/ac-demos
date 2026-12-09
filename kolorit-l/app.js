(() => {
  const state = {
    area: 18,
    type: 'Матовый ПВХ',
    rate: 450,
    node: 'Базовый профиль',
    nodeExtra: 0,
    city: 'Тамбов',
  };

  const areaRange = document.getElementById('areaRange');
  const areaInput = document.getElementById('areaInput');
  const canvasChips = document.querySelectorAll('#canvasChips .option-btn');
  const nodeChips = document.querySelectorAll('#nodeChips .node-btn');
  const canvasHint = document.getElementById('canvasHint');

  const resultMeta = document.getElementById('resultMeta');
  const specCanvasLabel = document.getElementById('specCanvasLabel');
  const specCanvasCost = document.getElementById('specCanvasCost');
  const specNodeLabel = document.getElementById('specNodeLabel');
  const specNodeCost = document.getElementById('specNodeCost');
  const resultPrice = document.getElementById('resultPrice');

  const calcWidget = document.getElementById('calcWidget');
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

  function getTotals() {
    const canvasCost = state.area * state.rate;
    const nodeCost = state.area * state.nodeExtra;
    return {
      canvasCost,
      nodeCost,
      total: canvasCost + nodeCost,
    };
  }

  function updateCalculation() {
    const { canvasCost, nodeCost, total } = getTotals();
    const totalStr = formatRub(total);

    resultMeta.textContent = `${state.area} м² · ${state.type}`;
    specCanvasLabel.textContent = state.type;
    specCanvasCost.textContent = formatRub(canvasCost);
    specNodeLabel.textContent = state.node;
    specNodeCost.textContent = formatRub(nodeCost);
    resultPrice.textContent = totalStr;

    modalCalcDetails.textContent = `${state.area} м² · ${state.type} · ${state.node} · ~${totalStr}`;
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

  function selectNodeType(nodeType) {
    nodeChips.forEach((chip) => {
      const isMatch = chip.dataset.node === nodeType;
      chip.classList.toggle('active', isMatch);
      if (isMatch) {
        state.node = chip.dataset.node;
        state.nodeExtra = Number(chip.dataset.extra) || 0;
      }
    });
    updateCalculation();
  }

  function setArea(newArea) {
    state.area = clampArea(newArea);
    areaInput.value = state.area;
    areaRange.value = state.area;
    updateCalculation();
  }

  areaRange.addEventListener('input', () => {
    setArea(areaRange.value);
  });

  areaInput.addEventListener('input', () => {
    const raw = areaInput.value.trim();
    if (raw === '') return;
    state.area = clampArea(raw);
    areaRange.value = state.area;
    updateCalculation();
  });

  areaInput.addEventListener('blur', () => {
    setArea(areaInput.value);
  });

  canvasChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectCanvasType(chip.dataset.type);
    });
  });

  nodeChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectNodeType(chip.dataset.node);
    });
  });

  projectCalcBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetType = btn.dataset.canvasSelect;
      const targetNode = btn.dataset.nodeSelect;
      const targetArea = btn.dataset.areaSelect;

      if (targetArea) setArea(targetArea);
      if (targetType) selectCanvasType(targetType);
      if (targetNode) selectNodeType(targetNode);

      if (calcWidget) {
        calcWidget.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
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
    const { total } = getTotals();
    const totalStr = formatRub(total);
    successMessageText.textContent = `${nameVal}, заявка на бесплатный замер в г. ${state.city} (${state.area} м², ${state.type}, ${state.node}, ориентир ${totalStr}) принята. Перезвоним на ${clientPhone.value.trim()}.`;
    modalFormView.hidden = true;
    modalSuccessView.hidden = false;
    measureForm.reset();
  });

  updateCalculation();
})();
