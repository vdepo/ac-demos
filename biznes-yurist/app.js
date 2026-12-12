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

  const exampleTopics = {
    'Банкротство': 'В примере разбирают список кредиторов и историю сделок.',
    'Арбитраж': 'В примере сравнивают условия договора с актами выполненных работ.',
    'Семейный спор': 'В примере составляют список имущества и долей в бизнесе.',
    'Взыскание': 'В примере сопоставляют суммы по договору и платёжным документам.'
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
  const stepPanels = document.querySelectorAll('.quiz-step');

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

      const urgencyNote = state.urgency.startsWith('Срочно')
        ? ' Отдельный вопрос в этом сценарии — сроки судебных заседаний.'
        : ' В этом сценарии есть время сверить даты и собрать документы.';
      resultPlanText.textContent = exampleTopics[state.category] + urgencyNote;
      resetQuizBtn.focus();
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
      renderQuiz();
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
