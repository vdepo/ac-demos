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
  const previewButton = modal.querySelector('[data-demo-result]');
  const shell = document.querySelector('.blueprint-shell');
  const error = document.getElementById('areaError');
  let opener;
  let previousOverflow;
  const successMessageText = document.getElementById('successMessageText');

  const openButtons = [
    document.getElementById('headerMeasureBtn'),
    document.getElementById('widgetMeasureBtn'),
  ];
  const closeButtons = [
    document.getElementById('modalCloseBtn'),
    document.getElementById('successCloseBtn'),
  ];

  function formatRub(amount) {
    return `${amount.toLocaleString('ru-RU')} ₽`;
  }

  function parseArea(raw) {
    if (!/^\d{1,3}([.,]\d{1,2})?$/.test(raw)) return null;
    const value = Number(raw.replace(',', '.'));
    return value >= 4 && value <= 120 ? value : null;
  }

  function goToCalc() {
    const header = document.querySelector('.site-header');
    const offset = getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
    calcWidget.style.scrollMarginTop = (offset + 12) + 'px';
    calcWidget.focus({ preventScroll: true });
    calcWidget.scrollIntoView({ block: 'start' });
  }

  document.getElementById('heroMeasureBtn').addEventListener('click', goToCalc);

  function getTotals() {
    const canvasCost = Math.round(state.area * 100) * state.rate / 100;
    const nodeCost = Math.round(state.area * 100) * state.nodeExtra / 100;
    return {
      canvasCost,
      nodeCost,
      total: canvasCost + nodeCost,
    };
  }

  function updateCalculation() {
    specCanvasLabel.textContent = state.type;
    specNodeLabel.textContent = state.node;
    if (state.area === null) {
      resultMeta.textContent = 'Проверьте площадь';
      specCanvasCost.textContent = specNodeCost.textContent = resultPrice.textContent = '—';
      modalCalcDetails.textContent = '';
      return;
    }
    const { canvasCost, nodeCost, total } = getTotals();
    const areaLabel = state.area.toLocaleString('ru-RU');
    const totalStr = formatRub(total);

    resultMeta.textContent = `${areaLabel} м² · ${state.type}`;
    specCanvasCost.textContent = formatRub(canvasCost);
    specNodeCost.textContent = formatRub(nodeCost);
    resultPrice.textContent = totalStr;

    modalCalcDetails.textContent = `${areaLabel} м² · ${state.type} · ${state.node} · ~${totalStr}`;
  }

  function selectCanvasType(canvasType) {
    canvasChips.forEach((chip) => {
      const isMatch = chip.dataset.type === canvasType;
      chip.classList.toggle('active', isMatch);
      chip.setAttribute('aria-pressed', String(isMatch));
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
      chip.setAttribute('aria-pressed', String(isMatch));
      if (isMatch) {
        state.node = chip.dataset.node;
        state.nodeExtra = Number(chip.dataset.extra) || 0;
      }
    });
    updateCalculation();
  }

  function setArea(raw, fromInput = false) {
    const value = parseArea(String(raw).trim());
    state.area = value;
    error.hidden = value !== null;
    error.textContent = value === null ? 'Введите площадь от 4 до 120 м². Например, 18,5.' : '';
    areaInput.setAttribute('aria-invalid', String(value === null));
    if (value !== null) {
      areaRange.value = value;
      areaRange.setAttribute('aria-valuetext', String(value).replace('.', ',') + ' м²');
      if (!fromInput) areaInput.value = String(value).replace('.', ',');
    }
    updateCalculation();
  }

  areaRange.addEventListener('input', () => setArea(areaRange.value));
  areaInput.addEventListener('input', () => setArea(areaInput.value, true));
  areaInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && state.area !== null) areaInput.blur();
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

      goToCalc();
    });
  });

  cityBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      cityBtns.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      state.city = btn.dataset.city;
    });
  });

  function openModal(event) {
    if (state.area === null) {
      goToCalc();
      areaInput.focus({ preventScroll: true });
      return;
    }
    opener = event.currentTarget;
    previousOverflow = document.body.style.overflow;
    modal.setAttribute('aria-labelledby', 'modalTitle');
    shell.inert = true;
    updateCalculation();
    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modal.querySelector('.city-btn.active').focus();
  }

  function closeModal() {
    modal.hidden = true;
    shell.inert = false;
    document.body.style.overflow = previousOverflow;
    opener?.focus({ preventScroll: true });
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
    if (modal.hidden) return;
    if (event.key === 'Tab') {
      const buttons = Array.from(modal.querySelectorAll('button')).filter(b => b.getClientRects().length);
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (!buttons.includes(document.activeElement) ||
          document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }
    if (event.key === 'Escape') {
      closeModal();
    }
  });

  previewButton.addEventListener('click', () => {
    successMessageText.textContent = `${state.city} · ${modalCalcDetails.textContent}`;
    modalFormView.hidden = true;
    modalSuccessView.hidden = false;
    modal.setAttribute('aria-labelledby', 'summaryTitle');
    modalSuccessView.querySelector('h2').focus();
  });

  document.getElementById('editEstimate').addEventListener('click', () => {
    closeModal();
    goToCalc();
  });

  selectCanvasType(state.type);
  selectNodeType(state.node);
  setArea(areaInput.value, true);
  document.documentElement.classList.add('interactive');
})();
