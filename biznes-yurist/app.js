(() => {
  'use strict';

  // 1. Mobile burger menu
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function setDrawerOpen(isOpen) {
    if (!burgerBtn || !mobileDrawer) return;
    burgerBtn.setAttribute('aria-expanded', String(isOpen));
    burgerBtn.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    mobileDrawer.hidden = !isOpen;
  }

  if (burgerBtn && mobileDrawer) {
    burgerBtn.addEventListener('click', () => {
      const expanded = burgerBtn.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!expanded);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  // 2. Interactive 3-step Dossier quiz
  const state = {
    step: 1,
    category: '',
    amount: '',
    urgency: ''
  };

  const planRecommendations = {
    'Банкротство': 'Рекомендуем аудит реестра кредиторов и сделок за 3 года по 127-ФЗ, подготовку заявления о банкротстве и защиту единственного жилья и доходов.',
    'Арбитраж': 'Рекомендуем направить досудебную претензию, проверить основания для обеспечительных мер по ст. 90 АПК РФ и подготовить правовую позицию в АС Тамбовской области.',
    'Семейный спор': 'Рекомендуем провести опись совместного имущества и долей в бизнесе по СК РФ, зафиксировать оценочную стоимость активов и оценить шанс мирового соглашения.',
    'Взыскание': 'Рекомендуем проверить платёжеспособность должника, подать иск с ходатайством об аресте счетов и сопроводить исполнительный лист в ФССП.'
  };

  const stepCounter = document.getElementById('stepCounter');
  const progressBar = document.getElementById('dossierProgress');
  const progressFill = document.getElementById('progressFill');
  const prevStepBtn = document.getElementById('prevStepBtn');
  const dossierNav = document.getElementById('dossierNav');
  const quizResult = document.getElementById('quizResult');
  const resultSpecs = document.getElementById('resultSpecs');
  const resultPlanText = document.getElementById('resultPlanText');
  const resetQuizBtn = document.getElementById('resetQuizBtn');
  const sendTgLink = document.getElementById('sendTgLink');
  const sendWaLink = document.getElementById('sendWaLink');
  const stepPanels = document.querySelectorAll('.quiz-step');

  function updateMessengerLinks() {
    const summaryText =
      'Здравствуйте! Досье ситуации с сайта Бизнес-Юрист:\n' +
      '• Категория: ' + state.category + '\n' +
      '• Сумма вопроса: ' + state.amount + '\n' +
      '• Срочность: ' + state.urgency;

    const encoded = encodeURIComponent(summaryText);
    if (sendWaLink) {
      sendWaLink.href = 'https://wa.me/79049539052?text=' + encoded;
    }
    if (sendTgLink) {
      sendTgLink.href = 'https://t.me/+79049539052';
      sendTgLink.dataset.dossierText = summaryText;
    }
  }

  function renderQuiz() {
    const isFinished = state.step > 3;

    stepPanels.forEach((panel) => {
      const panelStep = Number(panel.dataset.step);
      panel.hidden = isFinished || panelStep !== state.step;
    });

    if (quizResult) {
      quizResult.hidden = !isFinished;
    }

    if (dossierNav) {
      dossierNav.hidden = isFinished;
    }

    if (stepCounter) {
      stepCounter.textContent = isFinished ? 'Готово' : 'Шаг ' + state.step + ' / 3';
    }

    if (progressBar && progressFill) {
      const progressStep = isFinished ? 3 : state.step;
      progressBar.setAttribute('aria-valuenow', String(progressStep));
      progressFill.style.width = ((progressStep / 3) * 100).toFixed(2) + '%';
    }

    if (prevStepBtn) {
      prevStepBtn.disabled = state.step <= 1;
    }

    if (isFinished && resultSpecs && resultPlanText) {
      resultSpecs.innerHTML = '';
      const rows = [
        ['Категория', state.category],
        ['Сумма вопроса', state.amount],
        ['Срочность', state.urgency]
      ];
      rows.forEach(([label, value]) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'result-spec-row';
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        dd.textContent = value;
        wrapper.append(dt, dd);
        resultSpecs.appendChild(wrapper);
      });

      const basePlan = planRecommendations[state.category] || '';
      const urgencyNote = state.urgency.indexOf('Срочно') === 0
        ? ' Приоритет — подача срочных процессуальных заявлений в ближайшие 48 часов.'
        : ' Подготовим расчёт стоимости и сроков до заключения договора.';
      resultPlanText.textContent = basePlan + urgencyNote;
      updateMessengerLinks();
    }
  }

  document.querySelectorAll('.option-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const field = btn.dataset.field;
      const value = btn.dataset.value || '';
      if (!field) return;

      const parentStep = btn.closest('.quiz-step');
      if (parentStep) {
        parentStep.querySelectorAll('.option-btn').forEach((item) => {
          item.classList.remove('is-selected');
        });
      }
      btn.classList.add('is-selected');

      state[field] = value;
      state.step = Math.min(4, state.step + 1);
      renderQuiz();
    });
  });

  if (prevStepBtn) {
    prevStepBtn.addEventListener('click', () => {
      if (state.step > 1) {
        state.step -= 1;
        renderQuiz();
      }
    });
  }

  if (resetQuizBtn) {
    resetQuizBtn.addEventListener('click', () => {
      state.step = 1;
      state.category = '';
      state.amount = '';
      state.urgency = '';
      document.querySelectorAll('.option-btn').forEach((item) => {
        item.classList.remove('is-selected');
      });
      const feedback = document.getElementById('formFeedback');
      if (feedback) {
        feedback.textContent = '';
        feedback.className = 'form-feedback';
      }
      renderQuiz();
    });
  }

  // Consultation form inside dossier result
  const consultForm = document.getElementById('consultForm');
  const clientNameInput = document.getElementById('clientName');
  const clientPhoneInput = document.getElementById('clientPhone');
  const formFeedback = document.getElementById('formFeedback');

  if (consultForm && clientNameInput && clientPhoneInput && formFeedback) {
    consultForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const nameVal = clientNameInput.value.trim();
      const phoneVal = clientPhoneInput.value.trim();
      const digits = phoneVal.replace(/\D/g, '');

      if (nameVal.length < 2) {
        formFeedback.textContent = 'Укажите ваше имя (минимум 2 символа).';
        formFeedback.className = 'form-feedback is-error';
        clientNameInput.focus();
        return;
      }

      if (digits.length < 10) {
        formFeedback.textContent = 'Введите корректный номер телефона (от 10 цифр).';
        formFeedback.className = 'form-feedback is-error';
        clientPhoneInput.focus();
        return;
      }

      formFeedback.textContent =
        'Заявка сформирована для ' + nameVal + '. Дежурный юрист свяжется по номеру ' + phoneVal + ' в рабочее время.';
      formFeedback.className = 'form-feedback is-success';
      consultForm.reset();
    });
  }

  // 3. Archive category filter
  const filterButtons = document.querySelectorAll('.filter-btn');
  const caseCards = document.querySelectorAll('.case-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';

      filterButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      });

      caseCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.hidden = !matches;
      });
    });
  });

  renderQuiz();
})();
