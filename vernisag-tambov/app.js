/* Вернисаж (Тамбов) — интерактивный дневник поездки и фильтр направлений */
(function () {
  "use strict";

  /* ---------- 1. Фильтр направлений на routes.html ---------- */
  const filterBar = document.querySelector("[data-route-filters]");
  if (filterBar) {
    const buttons = Array.from(filterBar.querySelectorAll("[data-filter]"));
    const cards = Array.from(document.querySelectorAll("[data-route-card]"));
    const countEl = document.getElementById("routes-count");

    function applyFilter(tag) {
      let visible = 0;
      cards.forEach((card) => {
        const tags = (card.getAttribute("data-tags") || "").split(/\s+/);
        const show = tag === "all" || tags.includes(tag);
        card.classList.toggle("is-hidden", !show);
        if (show) visible += 1;
      });
      buttons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("data-filter") === tag));
      });
      if (countEl) {
        countEl.textContent =
          tag === "all"
            ? "Показаны все 4 направления из каталога"
            : "Подобрано направлений: " + visible;
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => applyFilter(btn.getAttribute("data-filter")));
    });
  }

  /* ---------- 2. Конструктор памятки на tool.html ---------- */
  const sheet = document.getElementById("sheet");
  if (!sheet) return;

  sheet.hidden = false;

  const DAYS = {
    day: { label: "Один день", text: "один день" },
    weekend: { label: "Выходные", text: "выходные (2–3 дня)" },
    week: { label: "Неделя", text: "неделя" },
  };

  const AIMS = {
    museums: {
      label: "Музеи и выставки",
      interest: "Интересуют музеи, выставки и насыщенная культурная программа.",
    },
    cities: {
      label: "Старинные города",
      interest: "Хотим увидеть старинные города, архитектуру и исторический центр.",
    },
    lakes: {
      label: "Леса и озёра",
      interest: "Хотим побыть на природе, у озёр и лесов.",
    },
  };

  const GROUPS = {
    pair: {
      label: "Вдвоём",
      phrase: "вдвоём",
      questions: [
        "Можно ли оставить один свободный вечер для самостоятельной прогулки?",
        "Где расположена гостиница относительно центра и остановок?",
        "Какие экскурсии входят в основную программу, а какие — по желанию?",
      ],
    },
    family: {
      label: "С семьёй",
      phrase: "с семьёй",
      questions: [
        "Есть ли семейные варианты размещения и какой темп прогулок предусмотрен?",
        "Как часто запланированы остановки в дороге и удобно ли ехать с детьми?",
        "Включено ли питание или рядом с маршрутом есть проверенные места для обеда?",
      ],
    },
    class: {
      label: "Со школьным классом",
      phrase: "со школьным классом",
      questions: [
        "Сколько взрослых сопровождающих требуется на группу и как оформляется их участие?",
        "Какие документы нужны от школы и родителей (списки, согласия, приказ на сопровождение)?",
        "Как организованы горячее питание, санитарные остановки и контроль группы в дороге?",
        "Какие требования к перевозке детской группы и страхованию действуют на этом маршруте?",
      ],
    },
  };

  const DESTS = {
    auto: { label: "Подобрать по сроку" },
    moscow: {
      label: "Москва",
      phrase: "поездку в Москву",
      tips: [
        "На какое время бронируется вход в выбранные музеи и сколько остаётся на прогулку и обед?",
      ],
    },
    kazan: {
      label: "Казань",
      phrase: "поездку в Казань",
      tips: [
        "Где заканчивается основная экскурсия по городу и останется ли свободный вечер?",
      ],
    },
    ring: {
      label: "Золотое кольцо",
      phrase: "тур по Золотому кольцу",
      tips: [
        "Сколько городов входит в маршрут и сколько времени займут переезды между ними?",
      ],
    },
    karelia: {
      label: "Карелия",
      phrase: "тур в Карелию",
      tips: [
        "Какая часть маршрута к озёрам проходит пешком, что взять из одежды и чем заменяют прогулку в дождь?",
      ],
    },
  };

  const SUGGESTIONS = {
    day: {
      museums: { title: "Экскурсия по Тамбову", phrase: "экскурсию по Тамбову", tips: ["Включены ли входные билеты и предусмотрены ли паузы по маршруту?"] },
      cities: { title: "Поездка по Тамбовской области", phrase: "поездку по Тамбовской области", tips: ["Во сколько выезд из Тамбова и во сколько ориентировочно возвращение?"] },
      lakes: { title: "Загородная экскурсия на природу", phrase: "загородную экскурсию по области", tips: ["Что взять с собой на прогулку и предусмотрена ли замена программы в дождь?"] },
    },
    weekend: {
      museums: { title: "Москва · музеи и выставки", phrase: "поездку в Москву (музеи)", destKey: "moscow" },
      cities: { title: "Золотое кольцо · старинные города", phrase: "поездку по Золотому кольцу", destKey: "ring" },
      lakes: { title: "Короткая поездка на природу", phrase: "короткую поездку на природу", tips: ["Сколько времени займёт дорога в обе стороны и что взять с собой на прогулку?"] },
    },
    week: {
      museums: { title: "Казань · город и музеи", phrase: "поездку в Казань", destKey: "kazan" },
      cities: { title: "Золотое кольцо · полный маршрут", phrase: "маршрут по Золотому кольцу", destKey: "ring" },
      lakes: { title: "Карелия · леса и озёра", phrase: "тур в Карелию", destKey: "karelia" },
    },
  };

  const state = {
    days: "weekend",
    aim: "museums",
    group: "family",
    dest: "auto",
  };

  /* Читаем URL-параметры и старые #якоря */
  function readInitialState() {
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash.replace("#", "").toLowerCase();

    const hashPresets = {
      moscow: { dest: "moscow", days: "weekend", aim: "museums" },
      kazan: { dest: "kazan", days: "week", aim: "cities" },
      ring: { dest: "ring", days: "weekend", aim: "cities" },
      karelia: { dest: "karelia", days: "week", aim: "lakes" },
      class: { group: "class" },
    };

    if (hashPresets[hash]) {
      Object.assign(state, hashPresets[hash]);
    }

    if (params.get("days") && DAYS[params.get("days")]) state.days = params.get("days");
    if (params.get("aim") && AIMS[params.get("aim")]) state.aim = params.get("aim");
    if (params.get("group") && GROUPS[params.get("group")]) state.group = params.get("group");
    if (params.get("dest") && DESTS[params.get("dest")]) state.dest = params.get("dest");
  }

  function syncUrl() {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("days", state.days);
      url.searchParams.set("aim", state.aim);
      url.searchParams.set("group", state.group);
      url.searchParams.set("dest", state.dest);
      url.hash = "";
      window.history.replaceState(null, "", url.toString());
    } catch {
      /* file:// или ограниченный контекст */
    }
  }

  const destSelect = document.getElementById("dest");
  const routeTitleEl = document.getElementById("diary-route-title");
  const summaryTagsEl = document.getElementById("diary-tags");
  const schoolCalloutEl = document.getElementById("school-callout");
  const schoolListEl = document.getElementById("school-questions");
  const routeListEl = document.getElementById("route-questions");
  const briefEl = document.getElementById("brief");
  const noticeEl = document.getElementById("notice");
  const copyBtn = document.getElementById("copy");
  const resetBtn = document.getElementById("reset-tool");

  function render() {
    /* Обновляем состояние кнопок */
    sheet.querySelectorAll("[data-days-val]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-days-val") === state.days));
    });
    sheet.querySelectorAll("[data-aim-val]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-aim-val") === state.aim));
    });
    sheet.querySelectorAll("[data-group-val]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-group-val") === state.group));
    });
    if (destSelect) destSelect.value = state.dest;

    /* Определяем идею маршрута */
    const autoRec = SUGGESTIONS[state.days][state.aim];
    let routeTitle = autoRec.title;
    let routePhrase = autoRec.phrase;
    let routeTips = autoRec.tips ? autoRec.tips.slice() : [];

    if (state.dest !== "auto") {
      routeTitle = DESTS[state.dest].label;
      routePhrase = DESTS[state.dest].phrase;
      routeTips = DESTS[state.dest].tips.slice();
    } else if (autoRec.destKey && DESTS[autoRec.destKey]) {
      routeTips = DESTS[autoRec.destKey].tips.slice();
    }

    const isLocalTambovTour = state.days === "day" && state.dest === "auto" && state.aim === "museums";
    const commonLogistics = isLocalTambovTour
      ? state.group === "class"
        ? "Во сколько сбор в Тамбове, сколько длится программа и предусмотрен ли автобус для класса?"
        : "Во сколько начало экскурсии в Тамбове, где точка сбора и когда завершение?"
      : state.days === "day" && state.group !== "class"
        ? "Во сколько выезд из Тамбова и во сколько возвращаемся обратно?"
        : "Сколько времени займёт дорога из Тамбова и каким транспортом планируется поездка?";

    const allRouteQuestions = [commonLogistics, ...routeTips];
    const groupInfo = GROUPS[state.group];
    const isSchool = state.group === "class";

    /* Заголовок и теги дневника */
    if (routeTitleEl) {
      routeTitleEl.textContent = routeTitle;
    }

    if (summaryTagsEl) {
      summaryTagsEl.innerHTML = "";
      const pills = [
        { text: DAYS[state.days].label, cls: "summary-pill" },
        { text: AIMS[state.aim].label, cls: "summary-pill" },
        {
          text: groupInfo.label,
          cls: isSchool ? "summary-pill summary-pill--school" : "summary-pill",
        },
      ];
      pills.forEach((p) => {
        const span = document.createElement("span");
        span.className = p.cls;
        span.textContent = p.text;
        summaryTagsEl.appendChild(span);
      });
    }

    /* Блок сопровождения для школьного класса */
    if (schoolCalloutEl && schoolListEl) {
      schoolCalloutEl.hidden = !isSchool;
      schoolListEl.innerHTML = "";
      if (isSchool) {
        groupInfo.questions.forEach((q) => {
          const li = document.createElement("li");
          li.textContent = q;
          schoolListEl.appendChild(li);
        });
      }
    }

    /* Вопросы по маршруту и формату */
    if (routeListEl) {
      routeListEl.innerHTML = "";
      const listItems = isSchool
        ? allRouteQuestions
        : [...allRouteQuestions, ...groupInfo.questions];
      listItems.forEach((q) => {
        const li = document.createElement("li");
        li.textContent = q;
        routeListEl.appendChild(li);
      });
    }

    /* Текстовая памятка для копирования */
    const briefLines = [
      "Выезжаем из Тамбова (" + DAYS[state.days].text + ", " + groupInfo.phrase + ").",
      "Хотим обсудить " + routePhrase + ". " + AIMS[state.aim].interest,
      "",
      isSchool ? "Вопросы о сопровождении и документах (школьный класс):" : "Вопросы менеджеру:",
      ...(isSchool
        ? [...groupInfo.questions, ...allRouteQuestions]
        : [...allRouteQuestions, ...groupInfo.questions]
      ).map((q, i) => i + 1 + ". " + q),
    ];

    if (briefEl) {
      briefEl.textContent = briefLines.join("\n");
    }

    if (noticeEl) {
      noticeEl.textContent = "Ничего не отправлено. Это личная памятка для звонка или визита в офис.";
    }
  }

  /* Обработчики */
  sheet.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.hasAttribute("data-days-val")) {
      state.days = btn.getAttribute("data-days-val");
      render();
      syncUrl();
    } else if (btn.hasAttribute("data-aim-val")) {
      state.aim = btn.getAttribute("data-aim-val");
      render();
      syncUrl();
    } else if (btn.hasAttribute("data-group-val")) {
      state.group = btn.getAttribute("data-group-val");
      render();
      syncUrl();
    }
  });

  if (destSelect) {
    destSelect.addEventListener("change", () => {
      state.dest = destSelect.value;
      render();
      syncUrl();
    });
  }

  if (copyBtn && briefEl && noticeEl) {
    copyBtn.addEventListener("click", async () => {
      const txt = briefEl.textContent || "";
      try {
        await navigator.clipboard.writeText(txt);
        noticeEl.textContent = "Вопросы скопированы в буфер. Ничего не отправлено.";
      } catch {
        const rng = document.createRange();
        rng.selectNodeContents(briefEl);
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(rng);
        }
        noticeEl.textContent = "Текст выделен — нажмите «Копировать». Ничего не отправлено.";
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state.days = "weekend";
      state.aim = "museums";
      state.group = "family";
      state.dest = "auto";
      render();
      syncUrl();
    });
  }

  readInitialState();
  render();
})();
