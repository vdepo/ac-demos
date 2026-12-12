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

  function switchTab(tabName) {
    state.activeTab = tabName;
    if (flowSuccess) flowSuccess.hidden = true;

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

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setDrawerOpen(false);
  });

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

  // Preview only: fixed examples and local choices.
  const successTag = document.getElementById('success-tag');
  const successTitle = document.getElementById('success-title');
  const successDesc = document.getElementById('success-desc');
  const successSummary = document.getElementById('success-summary');

  function showPreview({ tag, desc, rows }) {
    if (!flowSuccess || !successSummary) return;
    if (successTag) successTag.textContent = tag;
    if (successDesc) successDesc.textContent = desc;

    successSummary.innerHTML = '';
    rows.forEach(({ label, value }) => {
      const row = document.createElement('div');
      row.className = 'summary-row';
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      row.append(dt, dd);
      successSummary.appendChild(row);
    });

    if (partsForm) partsForm.hidden = true;
    if (serviceForm) serviceForm.hidden = true;
    flowSuccess.hidden = false;
    successTitle.focus();
  }

  const partsCar = document.getElementById('parts-car');
  const serviceCar = document.getElementById('service-car');
  const serviceTime = document.getElementById('service-time');
  const installCheckbox = document.getElementById('install-checkbox');

  partsForm.querySelector('[data-demo-result]').addEventListener('click', () => {
    showPreview({
      tag: 'Демо · Подбор детали',
      desc: 'Пример заказа без проверки VIN и обращения в сервис.',
      rows: [
        { label: 'Автомобиль', value: partsCar.value },
        { label: 'Узел', value: state.selectedNode },
        { label: 'Установка', value: installCheckbox.checked ? 'В сервисе' : 'Без установки' },
      ],
    });
  });

  serviceForm.querySelector('[data-demo-result]').addEventListener('click', () => {
    showPreview({
      tag: 'Демо · Запись в сервис',
      desc: 'Время не забронировано. Это только пример вашего выбора.',
      rows: [
        { label: 'Вид работ', value: state.selectedService },
        { label: 'Автомобиль', value: serviceCar.value },
        { label: 'Время', value: serviceTime.value },
      ],
    });
  });

  resetFlowBtn.addEventListener('click', () => {
    switchTab(state.activeTab);
    (state.activeTab === 'parts' ? partsCar : serviceCar).focus();
  });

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

      (targetTab === 'parts' ? partsCar : serviceCar).focus({ preventScroll: true });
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
