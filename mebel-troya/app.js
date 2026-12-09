(() => {
  const CATEGORIES = {
    kitchens: {
      label: 'Кухни',
      heading: 'Кухни на заказ',
      timeline: 'от 14 дней',
      desc: 'Эргономичная планировка под любую геометрию помещения, встроенная техника и износостойкие фасады.',
      materials: ['Массив', 'МДФ', 'Пластик', 'Шпон', 'Скинали'],
      options: [
        'Консультация дизайнера',
        'Лазерный замер помещения',
        'Детальный расчёт сметы',
        '3D-визуализация кухни',
        'Доставка по Тамбову',
        'Подъём на этаж',
      ],
    },
    wardrobes: {
      label: 'Шкафы-купе',
      heading: 'Шкафы-купе и гардеробные',
      timeline: 'от 10 дней',
      desc: 'Раздвижные системы с витражами, зеркалами и индивидуальным наполнением под каждый сантиметр ниши.',
      materials: ['Витражи', 'Зеркало', 'ЛДСП Egger', 'МДФ', 'Алюминиевый профиль'],
      options: [
        'Консультация по наполнению',
        'Точный замер ниши и стен',
        'Расчёт фурнитуры и систем',
        '3D-макет с витражами',
        'Доставка по Тамбову',
        'Подъём на этаж',
      ],
    },
    living: {
      label: 'Спальни и гостиные',
      heading: 'Спальни и гостиные',
      timeline: 'от 12 дней',
      desc: 'Единый стиль для зоны отдыха: ТВ-тумбы, стеллажи, комоды, туалетные столики и изголовья.',
      materials: ['Шпон', 'МДФ эмаль', 'Массив', 'Стекло', 'Мягкие панели'],
      options: [
        'Подбор фактур и оттенков',
        'Замер комнаты',
        'Прозрачная смета',
        '3D-визуализация комнаты',
        'Доставка по Тамбову',
        'Подъём на этаж',
      ],
    },
    kids: {
      label: 'Детские',
      heading: 'Детские комнаты',
      timeline: 'от 10 дней',
      desc: 'Безопасная экологичная мебель с продуманной рабочей зоной, хранением и запасом на рост ребёнка.',
      materials: ['Эко-МДФ', 'Массив', 'Скруглённые углы', 'Доводчики', 'ЛДСП Е1'],
      options: [
        'Консультация по эргономике',
        'Замер детской комнаты',
        'Расчёт комплекта',
        '3D-проект с расстановкой',
        'Доставка по Тамбову',
        'Подъём на этаж',
      ],
    },
  };

  const state = {
    activeCategoryKey: 'kitchens',
  };

  const tabButtons = document.querySelectorAll('.tab-btn');
  const categoryHeading = document.getElementById('category-heading');
  const categoryDesc = document.getElementById('category-desc');
  const categoryTimeline = document.getElementById('category-timeline');
  const categoryMaterials = document.getElementById('category-materials');
  const freeOptionsList = document.getElementById('free-options-list');
  const widgetCtaBtn = document.getElementById('widget-cta-btn');
  const heroCtaBtn = document.getElementById('hero-cta-btn');

  const modalBackdrop = document.getElementById('request-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const successCloseBtn = document.getElementById('success-close-btn');
  const modalFormView = document.getElementById('modal-form-view');
  const modalSuccessView = document.getElementById('modal-success-view');
  const leadForm = document.getElementById('lead-form');
  const leadCategorySelect = document.getElementById('lead-category');
  const leadNameInput = document.getElementById('lead-name');
  const leadPhoneInput = document.getElementById('lead-phone');
  const formError = document.getElementById('form-error');
  const successSummary = document.getElementById('success-summary');

  function isValidPhone(phone) {
    return phone.replace(/\D/g, '').length >= 10;
  }

  function renderCategory(key) {
    const data = CATEGORIES[key];
    if (!data) return;
    state.activeCategoryKey = key;

    tabButtons.forEach((btn) => {
      const isMatch = btn.dataset.category === key;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    categoryHeading.textContent = data.heading;
    categoryDesc.textContent = data.desc;
    categoryTimeline.textContent = data.timeline;
    widgetCtaBtn.textContent = `Заказать 3D-проект: ${data.label}`;

    categoryMaterials.innerHTML = data.materials
      .map((mat) => `<span class="material-chip">${mat}</span>`)
      .join('');

    freeOptionsList.innerHTML = data.options
      .map(
        (opt) => `
          <li class="free-option-item">
            <span class="free-option-check" aria-hidden="true">
              <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2.5 6.2L5 8.7L9.5 3.5" />
              </svg>
            </span>
            <span>${opt}</span>
          </li>
        `
      )
      .join('');
  }

  function openModal(presetCategory) {
    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    formError.hidden = true;
    formError.textContent = '';

    const activeData = CATEGORIES[state.activeCategoryKey];
    const targetCategory = presetCategory || (activeData ? activeData.label : 'Кухни на заказ');
    const fallbackHeading = activeData ? activeData.heading : '';

    const hasExact = Array.from(leadCategorySelect.options).some(
      (opt) => opt.value === targetCategory
    );
    const hasFallback = Array.from(leadCategorySelect.options).some(
      (opt) => opt.value === fallbackHeading
    );

    if (hasExact) {
      leadCategorySelect.value = targetCategory;
    } else if (!presetCategory && hasFallback) {
      leadCategorySelect.value = fallbackHeading;
    } else if (!presetCategory && state.activeCategoryKey === 'wardrobes') {
      leadCategorySelect.value = 'Шкафы-купе';
    } else if (!presetCategory && state.activeCategoryKey === 'living') {
      leadCategorySelect.value = 'Спальни и гостиные';
    } else if (!presetCategory && state.activeCategoryKey === 'kids') {
      leadCategorySelect.value = 'Детские';
    } else if (!presetCategory && state.activeCategoryKey === 'kitchens') {
      leadCategorySelect.value = 'Кухни на заказ';
    }

    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => leadNameInput.focus(), 50);
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      renderCategory(btn.dataset.category);
    });
  });

  heroCtaBtn.addEventListener('click', () => openModal());
  widgetCtaBtn.addEventListener('click', () => openModal());

  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openModal(trigger.dataset.openModal);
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

  leadForm.addEventListener('submit', (event) => {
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
    const chosenCat = leadCategorySelect.value;
    successSummary.textContent = `${nameVal}, заявка на «${chosenCat}» передана дизайнеру фабрики «Троя». Мы перезвоним на ${phoneVal} в ближайшее время.`;

    modalFormView.hidden = true;
    modalSuccessView.hidden = false;
    leadForm.reset();
  });

  renderCategory(state.activeCategoryKey);
})();
