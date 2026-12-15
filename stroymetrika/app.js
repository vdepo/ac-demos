(() => {
  const RATES = [
    { id: 0, name: "Косметический", rate: 7000, workNote: "Проверьте основание под напольным покрытием и состояние стен: при ровной базе можно обойтись без выравнивания." },
    { id: 1, name: "Капитальный", rate: 10000, workNote: "Согласуйте план розеток до черновой отделки и проверьте разводку труб до закрытия плиткой." },
    { id: 2, name: "Дизайнерский", rate: 15000, workNote: "Уточните размеры ниш, раскладку плитки, встроенный свет и привязку мебели к выводам электрики." }
  ];

  const HOUSING = {
    new: {
      label: "Новостройка",
      note: "Новостройка: уточните, какую отделку передаёт застройщик (черновая, white box), проверьте стяжку, геометрию стен и ввод коммуникаций."
    },
    secondary: {
      label: "Вторичка",
      note: "Вторичка: заложите отдельной строкой демонтаж старых покрытий, вывоз мусора и проверку состояния проводки, стояков и основания пола."
    }
  };

  const PROJECTS = [
    {
      label: "Пока нет проекта",
      note: (typeIdx) =>
        typeIdx === 2
          ? "Для дизайнерского ремонта нужны рабочие чертежи: обсудите подготовку проекта и сроки до старта отделки."
          : "Уточните на замере, какие базовые схемы (розетки, свет, сантехника) понадобятся до начала работ."
    },
    {
      label: "Есть чертежи",
      note: () => "Возьмите на встречу обмерный план и рабочие чертежи с размерами — проверьте, кто вносит правки при расхождении факта со стенами."
    },
    {
      label: "Хочу 3D-проект",
      note: () => "Запросите отдельную оценку стоимости и сроков 3D-проекта: уточните, входят ли в него рабочие чертежи (электрика, сантехника, раскладка плитки)."
    }
  ];

  const root = document.querySelector("[data-estimator]");
  if (!root) return;

  const state = {
    housing: "new",
    area: 54,
    type: 1,
    project: 0
  };

  function clampArea(val) {
    const num = Math.round(Number(val));
    if (!Number.isFinite(num)) return 54;
    return Math.min(220, Math.max(15, num));
  }

  function loadInitialState() {
    // 1. Session storage (lowest priority)
    try {
      const saved = JSON.parse(sessionStorage.getItem("stroymetrika_est") || "null");
      if (saved && typeof saved === "object") {
        if (saved.housing === "new" || saved.housing === "secondary") state.housing = saved.housing;
        if (saved.area != null) state.area = clampArea(saved.area);
        if ([0, 1, 2].includes(Number(saved.type))) state.type = Number(saved.type);
        if ([0, 1, 2].includes(Number(saved.project))) state.project = Number(saved.project);
      }
    } catch (_) {}

    // 2. Hash compatibility (#new, #secondary, #type0..2)
    const hash = location.hash;
    if (hash === "#secondary") state.housing = "secondary";
    if (hash === "#new") state.housing = "new";
    if (/^#type[0-2]$/.test(hash)) state.type = Number(hash.slice(-1));

    // 3. URL query params (highest priority)
    const params = new URLSearchParams(location.search);
    const h = params.get("housing");
    if (h === "new" || h === "secondary") state.housing = h;
    if (params.has("area")) state.area = clampArea(params.get("area"));
    const t = params.get("type");
    if (t !== null && [0, 1, 2].includes(Number(t))) state.type = Number(t);
    const p = params.get("project");
    if (p !== null && [0, 1, 2].includes(Number(p))) state.project = Number(p);
  }

  function saveState(syncUrl) {
    try {
      sessionStorage.setItem("stroymetrika_est", JSON.stringify(state));
    } catch (_) {}

    if (syncUrl && root.getAttribute("data-sync-url") === "true" && history.replaceState) {
      const params = new URLSearchParams();
      params.set("housing", state.housing);
      params.set("area", String(state.area));
      params.set("type", String(state.type));
      params.set("project", String(state.project));
      const nextUrl = `${location.pathname}?${params.toString()}`;
      history.replaceState(null, "", nextUrl);
    }
  }

  function fmtRub(n) {
    return "от " + n.toLocaleString("ru-RU") + " ₽";
  }

  const areaRange = root.querySelector("#area-range");
  const areaNumber = root.querySelector("#area-number");
  const areaDisplay = root.querySelector("#area-display");
  const housingBtns = root.querySelectorAll("[data-housing]");
  const typeBtns = root.querySelectorAll("[data-type]");
  const projectBtns = root.querySelectorAll("[data-project]");
  const presetBtns = root.querySelectorAll("[data-area-preset]");
  const resetBtn = root.querySelector("[data-reset]");
  const copyBtn = root.querySelector("[data-copy-link]");
  const handoffLink = root.querySelector("[data-tool-link]");

  const unitEl = root.querySelector("#unit");
  const budgetEl = root.querySelector("#calc-budget");
  const housingBadgeEl = root.querySelector("#housing-badge");
  const housingNoteEl = root.querySelector("#calc-note");
  const workNoteEl = root.querySelector("#work");
  const projectNoteEl = root.querySelector("#project");
  const rateRows = root.querySelectorAll("[data-rate-row]");

  function render(syncUrl = false) {
    const tier = RATES[state.type];
    const hInfo = HOUSING[state.housing];
    const pInfo = PROJECTS[state.project];
    const total = state.area * tier.rate;

    if (areaRange) {
      areaRange.value = String(state.area);
      areaRange.setAttribute("aria-valuetext", `${state.area} м²`);
    }
    if (areaNumber && document.activeElement !== areaNumber) {
      areaNumber.value = String(state.area);
    }
    if (areaDisplay) areaDisplay.textContent = String(state.area);

    housingBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-housing") === state.housing));
    });
    typeBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(Number(btn.getAttribute("data-type")) === state.type));
    });
    projectBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(Number(btn.getAttribute("data-project")) === state.project));
    });
    presetBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(Number(btn.getAttribute("data-area-preset")) === state.area));
    });

    if (housingBadgeEl) housingBadgeEl.textContent = hInfo.label;
    if (unitEl) {
      unitEl.textContent = `${tier.name} · ${state.area} м² × ${tier.rate.toLocaleString("ru-RU")} ₽/м²`;
    }
    if (budgetEl) budgetEl.textContent = fmtRub(total);

    rateRows.forEach((row) => {
      const idx = Number(row.getAttribute("data-rate-row"));
      const dd = row.querySelector("dd");
      if (dd && RATES[idx]) {
        dd.textContent = fmtRub(state.area * RATES[idx].rate);
      }
      row.toggleAttribute("data-current", idx === state.type);
    });

    if (housingNoteEl) housingNoteEl.textContent = hInfo.note;
    if (workNoteEl) workNoteEl.textContent = tier.workNote;
    if (projectNoteEl) projectNoteEl.textContent = pInfo.note(state.type);

    if (handoffLink) {
      const params = new URLSearchParams({
        housing: state.housing,
        area: String(state.area),
        type: String(state.type),
        project: String(state.project)
      });
      handoffLink.setAttribute("href", `tool.html?${params.toString()}`);
    }

    saveState(syncUrl);
  }

  housingBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.housing = btn.getAttribute("data-housing") === "secondary" ? "secondary" : "new";
      render(true);
    });
  });

  typeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.type = Number(btn.getAttribute("data-type")) || 0;
      render(true);
    });
  });

  projectBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.project = Number(btn.getAttribute("data-project")) || 0;
      render(true);
    });
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.area = clampArea(btn.getAttribute("data-area-preset"));
      render(true);
    });
  });

  if (areaRange) {
    areaRange.addEventListener("input", () => {
      state.area = clampArea(areaRange.value);
      render(true);
    });
  }

  if (areaNumber) {
    areaNumber.addEventListener("input", () => {
      const raw = areaNumber.value.trim();
      if (!raw) return;
      state.area = clampArea(raw);
      render(true);
    });
    areaNumber.addEventListener("blur", () => {
      state.area = clampArea(areaNumber.value);
      areaNumber.value = String(state.area);
      render(true);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state.housing = "new";
      state.area = 54;
      state.type = 1;
      state.project = 0;
      render(true);
      if (window.acToast) window.acToast("Параметры сброшены к примеру 54 м². Ничего не отправлено.");
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      saveState(true);
      const url = location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(
          () => {
            if (window.acToast) window.acToast("Ссылка на расчёт скопирована. Ничего не отправлено.");
          },
          () => {
            if (window.acToast) window.acToast("Параметры сохранены в адресе страницы. Ничего не отправлено.");
          }
        );
      } else if (window.acToast) {
        window.acToast("Параметры сохранены в адресе страницы. Ничего не отправлено.");
      }
    });
  }

  loadInitialState();
  render(false);
})();
