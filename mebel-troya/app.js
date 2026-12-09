(() => {
  // === 1. QUIZ DATA & STATE ===
  const QUIZ_CATEGORIES = [
    {
      id: 'kitchen',
      label: 'Кухня',
      sub: 'Прямые, угловые, с островом',
      timeline: 'от 14 дней',
      basePrice: 85000,
      shapes: [
        { id: 'straight', label: 'Прямая (до 3 м)', sub: 'Компактная планировка вдоль одной стены', mult: 1.0 },
        { id: 'corner', label: 'Угловая (3 – 4.5 м)', sub: 'Максимально удобный рабочий треугольник', mult: 1.3 },
        { id: 'u-shape', label: 'П-образная / с островом', sub: 'Просторная кухня с дополнительной зоной', mult: 1.6 },
      ],
    },
    {
      id: 'wardrobe',
      label: 'Шкаф-купе',
      sub: 'Встроенные и корпусные',
      timeline: 'от 10 дней',
      basePrice: 55000,
      shapes: [
        { id: 'compact', label: 'До 2 метров', sub: '2-дверная система для прихожей или спальни', mult: 1.0 },
        { id: 'standard', label: '2 – 3.2 метра', sub: '3-дверная система с ящиками и штангами', mult: 1.25 },
        { id: 'builtin', label: 'Во всю стену (3.5+ м)', sub: 'Индивидуальная встройка в нишу до потолка', mult: 1.5 },
      ],
    },
    {
      id: 'dressing',
      label: 'Гардеробная',
      sub: 'Системы хранения под комнату',
      timeline: 'от 12 дней',
      basePrice: 68000,
      shapes: [
        { id: 'linear', label: 'Линейная (до 2.5 м)', sub: 'Открытые полки, штанги и выдвижные корзины', mult: 1.0 },
        { id: 'l-shape', label: 'Г-образная', sub: 'Рациональное использование угла помещения', mult: 1.3 },
        { id: 'u-room', label: 'П-образная комната', sub: 'Полный гардеробный комплекс с подсветкой', mult: 1.6 },
      ],
    },
    {
      id: 'living',
      label: 'Гостиная',
      sub: 'Стенки, ТВ-зоны, стеллажи',
      timeline: 'от 12 дней',
      basePrice: 62000,
      shapes: [
        { id: 'tv-zone', label: 'ТВ-тумба и подвесные модули', sub: 'Минималистичная зона отдыха без лишних деталей', mult: 1.0 },
        { id: 'wall-set', label: 'Композиция со шкафами', sub: 'Закрытое хранение + витрины и полки', mult: 1.3 },
        { id: 'full-wall', label: 'Во всю стену под потолок', sub: 'Единый ансамбль в цвете вашего интерьера', mult: 1.55 },
      ],
    },
  ];

  const QUIZ_MATERIALS = [
    { id: 'mdf-enamel', label: 'МДФ эмаль', sub: 'Матовые или глянцевые фасады, богатая палитра', color: '#EAE4DC', mult: 1.15 },
    { id: 'plastic', label: 'Пластик HPL', sub: 'Повышенная износостойкость, идеально для кухни', color: '#D3C9BD', mult: 1.0 },
    { id: 'veneer', label: 'Шпон дерева', sub: 'Натуральная текстура дуба или ореха', color: '#B58963', mult: 1.3 },
    { id: 'solid', label: 'Массив дерева', sub: 'Классика и премиальная долговечность на годы', color: '#7D5338', mult: 1.5 },
  ];

  const QUIZ_GIFTS = [
    'Бесплатный лазерный замер + 3D-проект (0 ₽)',
    'Доводчики плавного закрывания на все секции',
    'Доставка и подъём на этаж по Тамбову (0 ₽)',
  ];

  const quizState = {
    step: 1,
    categoryId: 'kitchen',
    shapeId: 'corner',
    materialId: 'mdf-enamel',
    gift: QUIZ_GIFTS[0],
    submitted: false,
  };

  const quizBody = document.getElementById('quiz-body');
  const quizFooter = document.getElementById('quiz-footer');
  const quizStepLabel = document.getElementById('quiz-step-label');
  const quizStepName = document.getElementById('quiz-step-name');
  const quizProgressFill = document.getElementById('quiz-progress-fill');
  const quizPrevBtn = document.getElementById('quiz-prev-btn');
  const quizNextBtn = document.getElementById('quiz-next-btn');
  const quizLivePrice = document.getElementById('quiz-live-price');
  const quizEstimatePill = document.getElementById('quiz-estimate-pill');

  function getSelectedCategory() {
    return QUIZ_CATEGORIES.find((c) => c.id === quizState.categoryId) || QUIZ_CATEGORIES[0];
  }

  function getSelectedShape() {
    const cat = getSelectedCategory();
    return cat.shapes.find((s) => s.id === quizState.shapeId) || cat.shapes[0];
  }

  function getSelectedMaterial() {
    return QUIZ_MATERIALS.find((m) => m.id === quizState.materialId) || QUIZ_MATERIALS[0];
  }

  function calculateEstimate() {
    const cat = getSelectedCategory();
    const shape = getSelectedShape();
    const mat = getSelectedMaterial();
    const min = Math.round((cat.basePrice * shape.mult * mat.mult) / 1000) * 1000;
    const max = Math.round((min * 1.25) / 1000) * 1000;
    return { min, max, timeline: cat.timeline };
  }

  function formatRub(num) {
    return `${num.toLocaleString('ru-RU')} ₽`;
  }

  function renderQuiz() {
    const stepNames = [
      'Категория мебели',
      'Форма и размер',
      'Материал фасадов',
      'Подарок и ориентир цены',
    ];

    quizStepLabel.textContent = `Шаг ${quizState.step} из 4`;
    quizStepName.textContent = stepNames[quizState.step - 1];
    quizProgressFill.style.width = `${quizState.step * 25}%`;

    const est = calculateEstimate();
    quizLivePrice.textContent = `от ${formatRub(est.min)}`;

    quizPrevBtn.hidden = quizState.step === 1 || quizState.submitted;
    quizNextBtn.hidden = quizState.step === 4;
    quizEstimatePill.hidden = quizState.step === 4;
    quizFooter.hidden = quizState.submitted;

    if (quizState.step === 1) {
      quizBody.innerHTML = `
        <div class="quiz-options-grid">
          ${QUIZ_CATEGORIES.map(
            (cat) => `
              <button type="button" class="quiz-option ${cat.id === quizState.categoryId ? 'is-selected' : ''}" data-quiz-cat="${cat.id}">
                <span class="quiz-option-title">${cat.label}</span>
                <span class="quiz-option-sub">${cat.sub}</span>
                <span class="quiz-option-tag">${cat.timeline} · от ${formatRub(cat.basePrice)}</span>
              </button>
            `
          ).join('')}
        </div>
      `;

      quizBody.querySelectorAll('[data-quiz-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          quizState.categoryId = btn.dataset.quizCat;
          const cat = getSelectedCategory();
          quizState.shapeId = cat.shapes[0].id;
          renderQuiz();
        });
      });
    } else if (quizState.step === 2) {
      const cat = getSelectedCategory();
      quizBody.innerHTML = `
        <div class="quiz-options-grid cols-3">
          ${cat.shapes
            .map(
              (shape) => `
                <button type="button" class="quiz-option ${shape.id === quizState.shapeId ? 'is-selected' : ''}" data-quiz-shape="${shape.id}">
                  <span class="quiz-option-title">${shape.label}</span>
                  <span class="quiz-option-sub">${shape.sub}</span>
                </button>
              `
            )
            .join('')}
        </div>
      `;

      quizBody.querySelectorAll('[data-quiz-shape]').forEach((btn) => {
        btn.addEventListener('click', () => {
          quizState.shapeId = btn.dataset.quizShape;
          renderQuiz();
        });
      });
    } else if (quizState.step === 3) {
      quizBody.innerHTML = `
        <div class="quiz-options-grid">
          ${QUIZ_MATERIALS.map(
            (mat) => `
              <button type="button" class="quiz-option ${mat.id === quizState.materialId ? 'is-selected' : ''}" data-quiz-mat="${mat.id}">
                <span class="swatch-dot" style="background-color: ${mat.color}" aria-hidden="true"></span>
                <span class="quiz-option-title">${mat.label}</span>
                <span class="quiz-option-sub">${mat.sub}</span>
              </button>
            `
          ).join('')}
        </div>
      `;

      quizBody.querySelectorAll('[data-quiz-mat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          quizState.materialId = btn.dataset.quizMat;
          renderQuiz();
        });
      });
    } else if (quizState.step === 4) {
      if (quizState.submitted) {
        const cat = getSelectedCategory();
        quizBody.innerHTML = `
          <div class="modal-success" style="padding: 16px 0;">
            <div class="success-icon" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="m5 13 4 4L19 7" />
              </svg>
            </div>
            <h3 class="modal-title">Расчёт отправлен дизайнеру!</h3>
            <p class="modal-subtitle">
              Мы закрепили за вами подарок «${quizState.gift}» для проекта «${cat.label}». Дизайнер фабрики «Троя» свяжется с вами в ближайшее время.
            </p>
            <button type="button" class="btn btn-outline" id="quiz-reset-btn">Рассчитать ещё один проект</button>
          </div>
        `;
        document.getElementById('quiz-reset-btn').addEventListener('click', () => {
          quizState.submitted = false;
          quizState.step = 1;
          renderQuiz();
        });
        return;
      }

      const cat = getSelectedCategory();
      const shape = getSelectedShape();
      const mat = getSelectedMaterial();

      quizBody.innerHTML = `
        <div class="quiz-result-layout">
          <div class="quiz-summary-box">
            <span class="section-kicker" style="margin-bottom: 4px;">Ориентировочная стоимость</span>
            <div class="quiz-price-range">${formatRub(est.min)} – ${formatRub(est.max)}</div>
            <p class="section-subtitle" style="font-size: 14px;">Срок изготовления на фабрике в Тамбове: <strong>${est.timeline}</strong></p>
            <ul class="quiz-summary-list">
              <li><span>Категория</span><strong>${cat.label}</strong></li>
              <li><span>Размер / форма</span><strong>${shape.label}</strong></li>
              <li><span>Фасады</span><strong>${mat.label}</strong></li>
              <li><span>6 опций фабрики</span><strong>0 ₽ (включено)</strong></li>
            </ul>
          </div>

          <div>
            <p style="margin: 0 0 10px; font-size: 14px; font-weight: 600;">Выберите ваш бонус к проекту:</p>
            <div class="quiz-gift-pills">
              ${QUIZ_GIFTS.map(
                (gift) => `
                  <button type="button" class="quiz-gift-btn ${gift === quizState.gift ? 'is-selected' : ''}" data-quiz-gift="${gift}">
                    ${gift}
                  </button>
                `
              ).join('')}
            </div>

            <form class="quiz-form" id="quiz-lead-form" novalidate>
              <div class="form-field">
                <label for="quiz-name">Ваше имя</label>
                <input type="text" id="quiz-name" placeholder="Например, Ольга" required />
              </div>
              <div class="form-field">
                <label for="quiz-phone">Телефон или WhatsApp</label>
                <input type="tel" id="quiz-phone" placeholder="+7 (___) ___-__-__" required />
              </div>
              <p class="form-error" id="quiz-form-error" hidden></p>
              <button type="submit" class="btn btn-primary btn-full">Получить точный расчёт и 3D-проект</button>
            </form>
          </div>
        </div>
      `;

      quizBody.querySelectorAll('[data-quiz-gift]').forEach((btn) => {
        btn.addEventListener('click', () => {
          quizState.gift = btn.dataset.quizGift;
          renderQuiz();
        });
      });

      const quizLeadForm = document.getElementById('quiz-lead-form');
      quizLeadForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('quiz-name');
        const phoneInput = document.getElementById('quiz-phone');
        const errEl = document.getElementById('quiz-form-error');

        if (nameInput.value.trim().length < 2) {
          errEl.textContent = 'Пожалуйста, укажите ваше имя.';
          errEl.hidden = false;
          nameInput.focus();
          return;
        }
        if (phoneInput.value.replace(/\D/g, '').length < 10) {
          errEl.textContent = 'Введите корректный номер телефона (минимум 10 цифр).';
          errEl.hidden = false;
          phoneInput.focus();
          return;
        }

        errEl.hidden = true;
        quizState.submitted = true;
        renderQuiz();
      });
    }
  }

  quizPrevBtn.addEventListener('click', () => {
    if (quizState.step > 1) {
      quizState.step -= 1;
      renderQuiz();
    }
  });

  quizNextBtn.addEventListener('click', () => {
    if (quizState.step < 4) {
      quizState.step += 1;
      renderQuiz();
    }
  });

  renderQuiz();

  // === 2. PORTFOLIO FILTER & MODAL PREVIEW ===
  const PORTFOLIO_PROJECTS = [
    {
      title: 'Кухня с матовыми фасадами',
      categoryLabel: 'Кухни',
      image: 'assets/work-1.jpg',
      desc: 'Точная геометрия под стены помещения, встроенная техника, доводчики плавного закрывания и влагостойкая столешница.',
      specs: [
        { label: 'Срок', value: '16 дней' },
        { label: 'Материал', value: 'МДФ эмаль' },
        { label: 'Ориентир', value: 'от 115 000 ₽' },
      ],
    },
    {
      title: 'Встроенный шкаф-купе в нишу',
      categoryLabel: 'Шкафы-купе',
      image: 'assets/work-2.jpg',
      desc: 'Алюминиевый профиль, ЛДСП Egger, зеркальные вставки и индивидуальное наполнение под гардероб.',
      specs: [
        { label: 'Срок', value: '12 дней' },
        { label: 'Материал', value: 'Egger + зеркало' },
        { label: 'Ориентир', value: 'от 68 000 ₽' },
      ],
    },
    {
      title: 'Система хранения для гостиной',
      categoryLabel: 'Гостиные',
      image: 'assets/work-3.jpg',
      desc: 'Шпон и матовый МДФ, скрытая фурнитура без ручек, встроенные полки и 3D-проект под размеры комнаты.',
      specs: [
        { label: 'Срок', value: '14 дней' },
        { label: 'Материал', value: 'Шпон + МДФ' },
        { label: 'Ориентир', value: 'от 82 000 ₽' },
      ],
    },
  ];

  const filterTabs = document.querySelectorAll('.filter-tab');
  const portfolioCards = document.querySelectorAll('.portfolio-card');

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      portfolioCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.hidden = !match;
      });
    });
  });

  const pmModal = document.getElementById('portfolio-modal');
  const pmCloseBtn = document.getElementById('pm-close-btn');
  const pmImage = document.getElementById('pm-image');
  const pmCategory = document.getElementById('pm-category');
  const pmTitle = document.getElementById('pm-title');
  const pmDesc = document.getElementById('pm-desc');
  const pmSpecs = document.getElementById('pm-specs');
  const pmCtaBtn = document.getElementById('pm-cta-btn');
  let activePreviewTitle = '';

  function openPortfolioModal(index) {
    const item = PORTFOLIO_PROJECTS[index];
    if (!item) return;
    activePreviewTitle = item.title;
    pmImage.src = item.image;
    pmImage.alt = item.title;
    pmCategory.textContent = item.categoryLabel;
    pmTitle.textContent = item.title;
    pmDesc.textContent = item.desc;
    pmSpecs.innerHTML = item.specs
      .map((s) => `<div><dt>${s.label}</dt><dd>${s.value}</dd></div>`)
      .join('');
    pmModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closePortfolioModal() {
    pmModal.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-preview-project]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openPortfolioModal(Number(btn.dataset.previewProject));
    });
  });

  pmCloseBtn.addEventListener('click', closePortfolioModal);
  pmModal.addEventListener('click', (e) => {
    if (e.target === pmModal) closePortfolioModal();
  });
  pmCtaBtn.addEventListener('click', () => {
    closePortfolioModal();
    openLeadModal(activePreviewTitle);
  });

  // === 3. FAQ ACCORDION ===
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const panel = trigger.nextElementSibling;
      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (panel) panel.hidden = isExpanded;
    });
  });

  // === 4. MOBILE MENU ===
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  mobileMenuBtn.addEventListener('click', () => {
    const isOpen = !mobileDrawer.hidden;
    mobileDrawer.hidden = isOpen;
    mobileMenuBtn.setAttribute('aria-expanded', String(!isOpen));
  });

  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.hidden = true;
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  // === 5. LEAD REQUEST MODAL ===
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

  function openLeadModal(presetCategory) {
    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    formError.hidden = true;
    formError.textContent = '';

    if (presetCategory) {
      const hasOption = Array.from(leadCategorySelect.options).some(
        (opt) => opt.value === presetCategory
      );
      if (hasOption) {
        leadCategorySelect.value = presetCategory;
      }
    }

    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => leadNameInput.focus(), 50);
  }

  function closeLeadModal() {
    modalBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openLeadModal(trigger.dataset.openModal);
    });
  });

  modalCloseBtn.addEventListener('click', closeLeadModal);
  successCloseBtn.addEventListener('click', closeLeadModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeLeadModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!modalBackdrop.hidden) closeLeadModal();
      if (!pmModal.hidden) closePortfolioModal();
    }
  });

  leadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameVal = leadNameInput.value.trim();
    const phoneVal = leadPhoneInput.value.trim();

    if (nameVal.length < 2) {
      formError.textContent = 'Пожалуйста, укажите ваше имя.';
      formError.hidden = false;
      leadNameInput.focus();
      return;
    }

    if (phoneVal.replace(/\D/g, '').length < 10) {
      formError.textContent = 'Введите корректный номер телефона (минимум 10 цифр).';
      formError.hidden = false;
      leadPhoneInput.focus();
      return;
    }

    formError.hidden = true;
    successSummary.textContent = `${nameVal}, заявка на «${leadCategorySelect.value}» передана дизайнеру фабрики «Троя». Мы свяжемся по номеру ${phoneVal} в ближайшее время.`;
    modalFormView.hidden = true;
    modalSuccessView.hidden = false;
    leadForm.reset();
  });
})();
