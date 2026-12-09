(() => {
  const state = {
    activeTab: 'parts',
    selectedNode: 'ТО и фильтры',
    selectedService: 'Плановое ТО и замена масла',
  };

  // Header & Mobile Menu
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    mobileDrawer.hidden = !open;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      setDrawerOpen(mobileDrawer.hidden);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  // Dual-Flow Tabs
  const tabButtons = document.querySelectorAll('.seg-btn[data-tab]');
  const partsForm = document.getElementById('panel-parts');
  const serviceForm = document.getElementById('panel-service');
  const flowSuccess = document.getElementById('flow-success');
  const resetFlowBtn = document.getElementById('reset-flow-btn');

  const partsError = document.getElementById('parts-error');
  const serviceError = document.getElementById('service-error');

  function switchTab(tabName) {
    state.activeTab = tabName;
    if (flowSuccess) flowSuccess.hidden = true;
    if (partsError) partsError.hidden = true;
    if (serviceError) serviceError.hidden = true;

    tabButtons.forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    if (partsForm) partsForm.hidden = tabName !== 'parts';
    if (serviceForm) serviceForm.hidden = tabName !== 'service';
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.tab || 'parts');
    });
  });

  // VIN Input Live Validation & Counter
  const vinInput = document.getElementById('vin-input');
  const vinShell = document.getElementById('vin-shell');
  const vinCounter = document.getElementById('vin-counter');
  const vinStatusMsg = document.getElementById('vin-status-msg');
  const vinSampleBtn = document.getElementById('vin-sample-btn');

  const VIN_ALLOWED_REGEX = /^[A-HJ-NPR-Z0-9]+$/;
  const VIN_FULL_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/;
  const VIN_FORBIDDEN_REGEX = /[IOQ]/;

  function evaluateVin(rawValue) {
    const cleaned = rawValue.toUpperCase().replace(/\s+/g, '');
    if (vinInput && vinInput.value !== cleaned) {
      vinInput.value = cleaned;
    }

    const len = cleaned.length;
    if (vinCounter) vinCounter.textContent = `${len} / 17`;

    if (!vinShell || !vinStatusMsg) return false;

    vinShell.classList.remove('is-valid', 'is-invalid');
    vinStatusMsg.classList.remove('is-valid', 'is-invalid');

    if (len === 0) {
      vinStatusMsg.textContent = 'Введите 17 символов латиницей и цифрами';
      return false;
    }

    if (VIN_FORBIDDEN_REGEX.test(cleaned)) {
      vinShell.classList.add('is-invalid');
      vinStatusMsg.classList.add('is-invalid');
      vinStatusMsg.textContent = 'Буквы I, O, Q не используются в VIN-коде';
      return false;
    }

    if (!VIN_ALLOWED_REGEX.test(cleaned)) {
      vinShell.classList.add('is-invalid');
      vinStatusMsg.classList.add('is-invalid');
      vinStatusMsg.textContent = 'Используйте только латинские буквы и цифры';
      return false;
    }

    if (len < 17) {
      vinStatusMsg.textContent = `Осталось ввести ещё ${17 - len} симв.`;
      return false;
    }

    if (VIN_FULL_REGEX.test(cleaned)) {
      vinShell.classList.add('is-valid');
      vinStatusMsg.classList.add('is-valid');
      vinStatusMsg.textContent = 'Формат VIN корректен (17/17)';
      return true;
    }

    return false;
  }

  if (vinInput) {
    vinInput.addEventListener('input', () => {
      evaluateVin(vinInput.value);
    });
  }

  if (vinSampleBtn && vinInput) {
    vinSampleBtn.addEventListener('click', () => {
      vinInput.value = 'XW8ZZZ61ZJG012345';
      evaluateVin(vinInput.value);
      vinInput.focus();
    });
  }

  // "Где найти VIN?" Popover
  const vinHelpToggle = document.getElementById('vin-help-toggle');
  const vinHelpPopover = document.getElementById('vin-help-popover');
  const vinHelpClose = document.getElementById('vin-help-close');

  function setVinHelp(open) {
    if (!vinHelpToggle || !vinHelpPopover) return;
    vinHelpPopover.hidden = !open;
    vinHelpToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  if (vinHelpToggle && vinHelpPopover) {
    vinHelpToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setVinHelp(vinHelpPopover.hidden);
    });

    if (vinHelpClose) {
      vinHelpClose.addEventListener('click', () => setVinHelp(false));
    }

    document.addEventListener('click', (e) => {
      if (!vinHelpPopover.hidden && !vinHelpPopover.contains(e.target) && e.target !== vinHelpToggle) {
        setVinHelp(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!vinHelpPopover.hidden) setVinHelp(false);
        if (mobileDrawer && !mobileDrawer.hidden) setDrawerOpen(false);
      }
    });
  }

  // Quick Node Chips (Tab 1)
  const nodeChips = document.querySelectorAll('.node-chip[data-node]');
  function selectNode(nodeName) {
    state.selectedNode = nodeName;
    nodeChips.forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.node === nodeName);
    });
  }

  nodeChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectNode(chip.dataset.node || 'ТО и фильтры');
    });
  });

  // Service Type Options (Tab 2)
  const serviceOpts = document.querySelectorAll('.service-opt[data-service]');
  function selectServiceType(serviceName) {
    state.selectedService = serviceName;
    serviceOpts.forEach((opt) => {
      opt.classList.toggle('active', opt.dataset.service === serviceName);
    });
  }

  serviceOpts.forEach((opt) => {
    opt.addEventListener('click', () => {
      selectServiceType(opt.dataset.service || 'Плановое ТО и замена масла');
    });
  });

  // Validation & Confirmation Helpers
  function isValidPhone(value) {
    return value.replace(/\D/g, '').length >= 10;
  }

  const successTag = document.getElementById('success-tag');
  const successTitle = document.getElementById('success-title');
  const successDesc = document.getElementById('success-desc');
  const successSummary = document.getElementById('success-summary');

  function showConfirmation({ tag, title, desc, rows }) {
    if (!flowSuccess || !successSummary) return;
    if (successTag) successTag.textContent = tag;
    if (successTitle) successTitle.textContent = title;
    if (successDesc) successDesc.textContent = desc;

    successSummary.innerHTML = '';
    rows.forEach(({ label, value, mono }) => {
      const row = document.createElement('div');
      row.className = 'summary-row';
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      if (mono) dd.classList.add('mono-val');
      row.append(dt, dd);
      successSummary.appendChild(row);
    });

    if (partsForm) partsForm.hidden = true;
    if (serviceForm) serviceForm.hidden = true;
    flowSuccess.hidden = false;
  }

  // Submit Tab 1: VIN Parts Lookup
  const partsNote = document.getElementById('parts-note');
  const installCheckbox = document.getElementById('install-checkbox');
  const partsPhone = document.getElementById('parts-phone');

  if (partsForm) {
    partsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (partsError) partsError.hidden = true;

      const vinValid = vinInput ? evaluateVin(vinInput.value) : false;
      if (!vinValid) {
        if (partsError) {
          partsError.textContent = 'Введите корректный 17-значный VIN-номер (без букв I, O, Q).';
          partsError.hidden = false;
        }
        if (vinInput) vinInput.focus();
        return;
      }

      const phoneVal = partsPhone ? partsPhone.value.trim() : '';
      if (!isValidPhone(phoneVal)) {
        if (partsError) {
          partsError.textContent = 'Укажите корректный номер телефона (минимум 10 цифр).';
          partsError.hidden = false;
        }
        if (partsPhone) partsPhone.focus();
        return;
      }

      const noteVal = partsNote ? partsNote.value.trim() : '';
      const nodeDisplay = noteVal ? `${state.selectedNode} (${noteVal})` : state.selectedNode;
      const withInstall = installCheckbox && installCheckbox.checked ? 'Да, установка в боксе VIP 100' : 'Только подбор запчастей';

      showConfirmation({
        tag: 'ПОДБОР ПО VIN · VIP 100',
        title: 'Заявка на подбор принята',
        desc: 'Проверим оригинал и лучшие аналоги по VIN, пришлём цену и сроки доставки в Мичуринск.',
        rows: [
          { label: 'VIN-код', value: vinInput.value, mono: true },
          { label: 'Узел / деталь', value: nodeDisplay },
          { label: 'Установка', value: withInstall },
          { label: 'Контакт', value: phoneVal, mono: true },
        ],
      });
    });
  }

  // Submit Tab 2: Service Booking
  const serviceCar = document.getElementById('service-car');
  const serviceTime = document.getElementById('service-time');
  const servicePhone = document.getElementById('service-phone');

  if (serviceForm) {
    serviceForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (serviceError) serviceError.hidden = true;

      const carVal = serviceCar ? serviceCar.value.trim() : '';
      if (carVal.length < 2) {
        if (serviceError) {
          serviceError.textContent = 'Укажите марку и модель автомобиля.';
          serviceError.hidden = false;
        }
        if (serviceCar) serviceCar.focus();
        return;
      }

      const phoneVal = servicePhone ? servicePhone.value.trim() : '';
      if (!isValidPhone(phoneVal)) {
        if (serviceError) {
          serviceError.textContent = 'Введите корректный номер телефона (минимум 10 цифр).';
          serviceError.hidden = false;
        }
        if (servicePhone) servicePhone.focus();
        return;
      }

      const timeVal = serviceTime ? serviceTime.value : 'Ближайшее свободное окно';

      showConfirmation({
        tag: 'ЗАПИСЬ В СЕРВИС · VIP 100',
        title: 'Запись в автосервис принята',
        desc: 'Мастер-приёмщик в Мичуринске свяжется с вами для подтверждения точного времени бокса.',
        rows: [
          { label: 'Вид работ', value: state.selectedService },
          { label: 'Автомобиль', value: carVal },
          { label: 'Желаемое время', value: timeVal },
          { label: 'Телефон', value: phoneVal, mono: true },
        ],
      });
    });
  }

  // Reset Flow
  if (resetFlowBtn) {
    resetFlowBtn.addEventListener('click', () => {
      if (partsForm) partsForm.reset();
      if (serviceForm) serviceForm.reset();
      if (vinInput) evaluateVin('');
      if (installCheckbox) installCheckbox.checked = true;
      switchTab(state.activeTab);
    });
  }

  // Jump buttons from Showcase / Categories to Dual-Flow Hero
  const heroWidget = document.getElementById('hero-widget');
  document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.jumpTab || 'parts';
      const targetNode = btn.dataset.jumpNode;
      const targetWork = btn.dataset.jumpWork;

      switchTab(targetTab);
      if (targetTab === 'parts' && targetNode) {
        selectNode(targetNode);
      }
      if (targetTab === 'service' && targetWork) {
        selectServiceType(targetWork);
      }

      if (heroWidget) {
        heroWidget.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      setTimeout(() => {
        if (targetTab === 'parts' && vinInput) vinInput.focus();
        if (targetTab === 'service' && serviceCar) serviceCar.focus();
      }, 320);
    });
  });

  // FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach((other) => {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.faq-question');
        const otherAns = other.querySelector('.faq-answer');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherAns) otherAns.hidden = true;
      });

      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        answer.hidden = false;
      }
    });
  });
})();
