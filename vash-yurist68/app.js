(() => {
  'use strict';

  // 1. Mobile burger menu
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileNav = document.getElementById('mobileNav');

  if (burgerBtn && mobileNav) {
    const closeMenu = () => {
      burgerBtn.setAttribute('aria-expanded', 'false');
      burgerBtn.setAttribute('aria-label', 'Открыть меню');
      mobileNav.hidden = true;
    };

    burgerBtn.addEventListener('click', () => {
      const isExpanded = burgerBtn.getAttribute('aria-expanded') === 'true';
      burgerBtn.setAttribute('aria-expanded', String(!isExpanded));
      burgerBtn.setAttribute('aria-label', isExpanded ? 'Открыть меню' : 'Закрыть меню');
      mobileNav.hidden = isExpanded;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) {
        closeMenu();
      }
    });
  }

  // 2. Interactive situation assessment & messenger message builder
  const TOPICS = {
    bankruptcy: {
      title: 'Банкротство физлиц',
      basePrice: 'от 15 000 ₽ / мес',
      term: '6–9 месяцев под ключ',
      steps: {
        consult: 'Бесплатный разбор кредитов, доходов и сделок за последние 3 года',
        pretrial: 'Сбор справок, остановка давления кредиторов и подготовка заявления',
        court: 'Вступление в текущее дело и защита интересов на заседаниях'
      }
    },
    family: {
      title: 'Семейные и наследственные споры',
      basePrice: 'от 20 000 ₽',
      term: '2–4 месяца в суде',
      steps: {
        consult: 'Оценка состава имущества, сроков и перспектив мирового соглашения',
        pretrial: 'Подготовка досудебного соглашения или проекта иска с расчётами',
        court: 'Представительство в суде Тамбова без вашего личного присутствия'
      }
    },
    arbitration: {
      title: 'Арбитраж для ИП и ООО',
      basePrice: 'от 30 000 ₽',
      term: 'претензия 3 дня · суд от 3 месяцев',
      steps: {
        consult: 'Правовой аудит договора, первичных актов и платёжеспособности контрагента',
        pretrial: 'Направление мотивированной претензии с расчётом неустойки',
        court: 'Защита позиции в Арбитражном суде и сопровождение взыскания через ФССП'
      }
    },
    consumer: {
      title: 'Защита прав потребителей и ДТП',
      basePrice: 'от 12 000 ₽',
      term: 'досудебно 10 дней · суд 2–3 месяца',
      steps: {
        consult: 'Проверка полиса, чеков, актов и расчёт суммы неустойки + штрафа 50%',
        pretrial: 'Подготовка претензии страховой, продавцу или обращения финомбудсмену',
        court: 'Назначение судебной экспертизы и взыскание полной компенсации'
      }
    }
  };

  const STAGES = {
    consult: {
      label: 'Только возник вопрос',
      priceNote: 'первая оценка бесплатно'
    },
    pretrial: {
      label: 'Есть спор или претензия',
      priceNote: 'фиксируем этапы в договоре'
    },
    court: {
      label: 'Дело уже в суде или у приставов',
      priceNote: 'срочное подключение по доверенности'
    }
  };

  const intakeForm = document.getElementById('intakeForm');
  const situationNote = document.getElementById('situationNote');
  const summaryTopic = document.getElementById('summaryTopic');
  const summaryPrice = document.getElementById('summaryPrice');
  const summaryTerm = document.getElementById('summaryTerm');
  const summaryStep = document.getElementById('summaryStep');
  const messagePreview = document.getElementById('messagePreview');
  const waSendBtn = document.getElementById('waSendBtn');
  const tgSendBtn = document.getElementById('tgSendBtn');
  const copyStatus = document.getElementById('copyStatus');

  const getSelectedValue = (name, fallback) => {
    if (!intakeForm) return fallback;
    const checked = intakeForm.querySelector(`input[name="${name}"]:checked`);
    return checked ? checked.value : fallback;
  };

  const buildMessage = () => {
    const topicKey = getSelectedValue('topic', 'bankruptcy');
    const stageKey = getSelectedValue('stage', 'consult');
    const topic = TOPICS[topicKey] || TOPICS.bankruptcy;
    const stage = STAGES[stageKey] || STAGES.consult;
    const rawNote = situationNote ? situationNote.value.trim() : '';

    if (summaryTopic) summaryTopic.textContent = topic.title;
    if (summaryPrice) summaryPrice.textContent = `${topic.basePrice} (${stage.priceNote})`;
    if (summaryTerm) summaryTerm.textContent = topic.term;
    if (summaryStep) summaryStep.textContent = topic.steps[stageKey] || topic.steps.consult;

    const details = rawNote
      ? `Кратко о ситуации: ${rawNote}`
      : 'Прошу сориентировать по документам и записать на первичную консультацию.';

    const fullText =
      `Здравствуйте! Нужна консультация юриста.\n` +
      `Направление: ${topic.title}\n` +
      `Стадия: ${stage.label}\n` +
      `${details}`;

    if (messagePreview) {
      messagePreview.textContent = fullText;
    }

    if (waSendBtn) {
      waSendBtn.href = `https://wa.me/79204812342?text=${encodeURIComponent(fullText)}`;
    }

    return fullText;
  };

  if (intakeForm) {
    intakeForm.addEventListener('change', buildMessage);
    if (situationNote) {
      situationNote.addEventListener('input', buildMessage);
    }
    buildMessage();
  }

  if (tgSendBtn) {
    tgSendBtn.addEventListener('click', () => {
      const text = buildMessage();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          if (copyStatus) {
            copyStatus.textContent =
              'Текст заявки скопирован в буфер обмена — просто вставьте его в открытый чат Telegram.';
          }
        }).catch(() => {});
      }
    });
  }

  // 3. Smooth FAQ accordion
  const faqTriggers = document.querySelectorAll('.faq-trigger');

  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!item || !panel) return;

      const isOpen = trigger.getAttribute('aria-expanded') === 'true';

      faqTriggers.forEach((otherTrigger) => {
        if (otherTrigger === trigger) return;
        const otherItem = otherTrigger.closest('.faq-item');
        const otherId = otherTrigger.getAttribute('aria-controls');
        const otherPanel = otherId ? document.getElementById(otherId) : null;
        otherTrigger.setAttribute('aria-expanded', 'false');
        if (otherItem) otherItem.classList.remove('is-open');
        if (otherPanel) otherPanel.setAttribute('aria-hidden', 'true');
      });

      const nextOpen = !isOpen;
      trigger.setAttribute('aria-expanded', String(nextOpen));
      item.classList.toggle('is-open', nextOpen);
      panel.setAttribute('aria-hidden', String(!nextOpen));
    });
  });
})();
