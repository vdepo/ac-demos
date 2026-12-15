(() => {
  'use strict';

  /* ===== Главная: выбор занятия по участнику + памятка ===== */
  const panel = document.querySelector('#filter');
  if (panel) {
    const slugs = ['self', 'child', 'pair'];
    const choices = [
      {
        tag: 'Карточка №01 · Взрослым',
        course: 'Взрослая живопись',
        rate: '2–3 часа · 1 800 ₽',
        archivePrice: true,
        info: 'На июньском мастер-классе «Лилии» соединяли акрил и рельефную пасту, а в «Бабочке» добавляли блеск потали.',
        prep: 'Свободная одежда с рукавами, которые удобно закатать. Холст, краски и фартук уточните при обращении в студию.',
        focus: 'Если хочется объёмных мазков или потали, заложите время на высыхание: иногда готовую работу удобнее забрать позже.',
        ask: 'Какие сюжеты планируются на ближайшие недели и можно ли повторить «Лилии» или «Бабочку»?',
        question: 'Здравствуйте! Интересует взрослая живопись в АртЛаб в Тамбове. Подскажите, какие сюжеты планируются в ближайшее время и какая сейчас стоимость занятия?'
      },
      {
        tag: 'Карточка №02 · Детям от 7 лет',
        course: 'Детская живопись',
        rate: '1–1,5 часа · 1 300 ₽',
        archivePrice: true,
        info: 'В июньской афише были «Кролик», «Летний пикник», «Разноцветные горы» и «Рисование на спиле» для ребят от 7 лет, а «Тропики» маслом — с 10 лет.',
        prep: 'Удобная одежда, которую не жалко испачкать акрилом, и сменная обувь по желанию. Возрастная пометка в архиве: 7+ или 10+.',
        focus: 'В июньской афише показаны разовые мастер-классы; если нужен курс из нескольких встреч, спросите о нём отдельно.',
        ask: 'Подходит ли сюжет по возрасту ребёнка и нужно ли что-то брать с собой?',
        question: 'Здравствуйте! Подбираем занятие по живописи для ребёнка в Тамбове. Какие разовые мастер-классы или детские курсы планируются в ближайшее время и сколько они стоят?'
      },
      {
        tag: 'Карточка №03 · Вдвоём',
        course: 'Арт-свидание',
        rate: 'Время и стоимость по запросу',
        archivePrice: false,
        info: 'Спросите у студии, можно ли написать одну картину на двоих или выбрать два связанных сюжета в одной цветовой гамме.',
        prep: 'Подумайте заранее, что ближе вам двоим: свободные переливы флюид-арта, рельеф пастой или спокойный сюжет кистью.',
        focus: 'Формат и продолжительность согласуются индивидуально. По желанию можно уточнить и подарочный сертификат.',
        ask: 'Какие техники удобнее для двоих без опыта и за сколько дней лучше договариваться о дате?',
        question: 'Здравствуйте! Хотели бы уточнить условия арт-свидания в АртЛаб в Тамбове: какие форматы доступны, можно ли написать парную картину и какая стоимость?'
      }
    ];

    const buttons = Array.from(panel.querySelectorAll('[data-pick]'));
    const elTag = document.getElementById('card-tag');
    const elCourse = document.getElementById('course');
    const elRate = document.getElementById('rate');
    const elArchivePrice = document.getElementById('archive-price');
    const elInfo = document.getElementById('info');
    const elPrep = document.getElementById('memo-prep');
    const elFocus = document.getElementById('memo-focus');
    const elAsk = document.getElementById('memo-ask');
    const elQuestionToggle = document.getElementById('toggle-question');
    const elQuestionBox = document.getElementById('question-box');
    const elQuestionText = document.getElementById('question-text');
    const elSelectBtn = document.getElementById('select-question');
    const elCopyHint = document.getElementById('copy-hint');

    function applyPick(idx, syncUrl) {
      const safeIdx = idx >= 0 && idx < choices.length ? idx : 0;
      const item = choices[safeIdx];

      buttons.forEach((btn) => {
        const active = Number(btn.dataset.pick) === safeIdx;
        btn.setAttribute('aria-pressed', String(active));
      });

      if (elTag) elTag.textContent = item.tag;
      if (elCourse) elCourse.textContent = item.course;
      if (elRate) elRate.textContent = item.rate;
      if (elArchivePrice) elArchivePrice.hidden = !item.archivePrice;
      if (elInfo) elInfo.textContent = item.info;
      if (elPrep) elPrep.textContent = item.prep;
      if (elFocus) elFocus.textContent = item.focus;
      if (elAsk) elAsk.textContent = item.ask;
      if (elQuestionText) elQuestionText.textContent = item.question;
      if (elCopyHint) elCopyHint.textContent = '';

      try {
        sessionStorage.setItem('artlab_pick', slugs[safeIdx]);
      } catch (_) {}

      if (syncUrl && history.replaceState) {
        const url = new URL(location.href);
        url.searchParams.set('for', slugs[safeIdx]);
        history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => applyPick(Number(btn.dataset.pick), true));
    });

    if (elQuestionToggle && elQuestionBox) {
      elQuestionToggle.addEventListener('click', () => {
        const willOpen = elQuestionBox.hidden;
        elQuestionBox.hidden = !willOpen;
        elQuestionToggle.setAttribute('aria-expanded', String(willOpen));
        elQuestionToggle.textContent = willOpen ? 'Скрыть пример вопроса' : 'Показать пример вопроса';
      });
    }

    if (elSelectBtn && elQuestionText) {
      elSelectBtn.addEventListener('click', () => {
        const range = document.createRange();
        const sel = window.getSelection();
        range.selectNodeContents(elQuestionText);
        sel.removeAllRanges();
        sel.addRange(range);
        if (elCopyHint) {
          elCopyHint.textContent = 'Текст выделен — скопируйте его через Ctrl+C / ⌘C. Демо ничего не отправляет.';
        }
      });
    }

    // Восстановление из URL (?for=child) или sessionStorage
    const param = new URLSearchParams(location.search).get('for');
    let saved = null;
    try {
      saved = sessionStorage.getItem('artlab_pick');
    } catch (_) {}
    const initialSlug = slugs.includes(param) ? param : (slugs.includes(saved) ? saved : 'self');
    applyPick(slugs.indexOf(initialSlug), false);
    panel.hidden = false;
  }

  /* ===== Страница техник (formats.html): фильтр по ощущениям ===== */
  const techFilter = document.querySelector('#tech-filter');
  if (techFilter) {
    const buttons = Array.from(techFilter.querySelectorAll('[data-tech]'));
    const cards = Array.from(document.querySelectorAll('[data-tech-card]'));
    const status = document.getElementById('tech-status');
    const labels = {
      all: 'Показаны все три тактильные техники из архива.',
      liquid: 'Выбрано: Флюид-арт (жидкий акрил) — свободные цветовые переливы.',
      texture: 'Выбрано: Текстурная паста — выразительный объём мастихином.',
      leaf: 'Выбрано: Поталь — тонкий металлический блеск в деталях.'
    };

    function applyTech(key, syncUrl) {
      const validKey = labels[key] ? key : 'all';
      buttons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.tech === validKey));
      });
      cards.forEach((card) => {
        card.hidden = validKey !== 'all' && card.dataset.techCard !== validKey;
      });
      if (status) status.textContent = labels[validKey];

      if (syncUrl && history.replaceState) {
        const url = new URL(location.href);
        if (validKey === 'all') url.searchParams.delete('tech');
        else url.searchParams.set('tech', validKey);
        history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => applyTech(btn.dataset.tech, true));
    });

    const initialTech = new URLSearchParams(location.search).get('tech') || 'all';
    applyTech(initialTech, false);
    techFilter.hidden = false;
  }
})();
