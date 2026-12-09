(() => {
  const THEME_STORAGE_KEY = "vip100-theme";
  const themeToggle = document.getElementById("themeToggle");

  function applyTheme(theme, persist = false) {
    document.documentElement.dataset.theme = theme;
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch (e) {}
    }
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "light" ? "Включить тёмную тему" : "Включить светлую тему"
      );
    }
  }

  applyTheme(document.documentElement.dataset.theme || "dark", false);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      applyTheme(next, true);
    });
  }

  const state = {
    activeTab: "service",
    work: "Плановое ТО и замена масла",
    quality: "Оригинал + лучший аналог",
  };

  const heroWidget = document.getElementById("hero-widget");
  const tabButtons = document.querySelectorAll(".tab-btn[data-tab]");
  const serviceForm = document.getElementById("service-form");
  const partsForm = document.getElementById("parts-form");
  const successBox = document.getElementById("widget-success");
  const resetBtn = document.getElementById("reset-widget-btn");

  const serviceError = document.getElementById("service-error");
  const partsError = document.getElementById("parts-error");

  const serviceCar = document.getElementById("service-car");
  const servicePhone = document.getElementById("service-phone");
  const partsQuery = document.getElementById("parts-query");
  const partsPhone = document.getElementById("parts-phone");

  const successTitle = document.getElementById("success-title");
  const successDesc = document.getElementById("success-desc");
  const sumLabel1 = document.getElementById("sum-label-1");
  const sumLabel2 = document.getElementById("sum-label-2");
  const sumVal1 = document.getElementById("sum-val-1");
  const sumVal2 = document.getElementById("sum-val-2");
  const sumVal3 = document.getElementById("sum-val-3");

  function isValidPhone(value) {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 10;
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    successBox.hidden = true;
    serviceError.hidden = true;
    partsError.hidden = true;

    tabButtons.forEach((btn) => {
      const active = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    serviceForm.hidden = tabName !== "service";
    partsForm.hidden = tabName !== "parts";
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab") || "service";
      switchTab(target);
    });
  });

  // Quick VIN calculation buttons from the "Why One Window" section
  document.querySelectorAll("[data-vin-calc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const topic = btn.getAttribute("data-vin-calc") || "";
      switchTab("parts");
      if (partsQuery && topic) {
        partsQuery.placeholder = `VIN или авто — ${topic}`;
      }
      heroWidget?.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => partsQuery?.focus(), 350);
    });
  });

  function bindChipGroup(selector, key, attr) {
    const chips = document.querySelectorAll(selector);
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chips.forEach((item) => item.classList.remove("is-active"));
        chip.classList.add("is-active");
        state[key] = chip.getAttribute(attr) || "";
      });
    });
  }

  bindChipGroup(".chip[data-work]", "work", "data-work");
  bindChipGroup(".chip[data-quality]", "quality", "data-quality");

  if (serviceForm) {
    serviceForm.addEventListener("submit", (event) => {
      event.preventDefault();
      serviceError.hidden = true;

      const car = serviceCar.value.trim();
      const phone = servicePhone.value.trim();

      if (car.length < 2) {
        serviceError.textContent = "Укажите марку и модель автомобиля.";
        serviceError.hidden = false;
        serviceCar.focus();
        return;
      }

      if (!isValidPhone(phone)) {
        serviceError.textContent = "Введите корректный номер телефона (минимум 10 цифр).";
        serviceError.hidden = false;
        servicePhone.focus();
        return;
      }

      successTitle.textContent = "Запись на сервис принята";
      successDesc.textContent =
        "Мастер-приёмщик VIP 100 свяжется с вами, подтвердит время и при необходимости подберёт запчасти.";
      sumLabel1.textContent = "Вид работ";
      sumVal1.textContent = state.work;
      sumLabel2.textContent = "Автомобиль";
      sumVal2.textContent = car;
      sumVal3.textContent = phone;

      serviceForm.hidden = true;
      successBox.hidden = false;
    });
  }

  if (partsForm) {
    partsForm.addEventListener("submit", (event) => {
      event.preventDefault();
      partsError.hidden = true;

      const query = partsQuery.value.trim();
      const phone = partsPhone.value.trim();

      if (query.length < 3) {
        partsError.textContent = "Введите VIN-номер, артикул или название детали.";
        partsError.hidden = false;
        partsQuery.focus();
        return;
      }

      if (!isValidPhone(phone)) {
        partsError.textContent = "Введите корректный номер телефона для ответа.";
        partsError.hidden = false;
        partsPhone.focus();
        return;
      }

      successTitle.textContent = "Запрос на подбор отправлен";
      successDesc.textContent =
        "Специалист по запчастям проверит наличие и отправит варианты по цене и срокам.";
      sumLabel1.textContent = "Запрос (VIN / деталь)";
      sumVal1.textContent = query;
      sumLabel2.textContent = "Категория";
      sumVal2.textContent = state.quality;
      sumVal3.textContent = phone;

      partsForm.hidden = true;
      successBox.hidden = false;
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      serviceForm.reset();
      partsForm.reset();
      switchTab(state.activeTab);
    });
  }

  // Modal logic
  const modal = document.getElementById("request-modal");
  const modalFormView = document.getElementById("modal-form-view");
  const modalSuccessView = document.getElementById("modal-success-view");
  const modalForm = document.getElementById("modal-request-form");
  const modalError = document.getElementById("modal-error");
  const modalInfo = document.getElementById("modal-info");
  const modalPhone = document.getElementById("modal-phone");

  function openModal() {
    if (!modal) return;
    modal.hidden = false;
    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    modalError.hidden = true;
    document.body.style.overflow = "hidden";
    setTimeout(() => modalInfo?.focus(), 40);
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-modal]").forEach((trigger) => {
    trigger.addEventListener("click", openModal);
  });

  document.querySelectorAll("[data-close-modal]").forEach((trigger) => {
    trigger.addEventListener("click", closeModal);
  });

  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal && !modal.hidden) {
      closeModal();
    }
  });

  if (modalForm) {
    modalForm.addEventListener("submit", (event) => {
      event.preventDefault();
      modalError.hidden = true;

      if (modalInfo.value.trim().length < 2) {
        modalError.textContent = "Укажите авто / VIN или нужную работу.";
        modalError.hidden = false;
        modalInfo.focus();
        return;
      }

      if (!isValidPhone(modalPhone.value.trim())) {
        modalError.textContent = "Введите корректный номер телефона.";
        modalError.hidden = false;
        modalPhone.focus();
        return;
      }

      modalForm.reset();
      modalFormView.hidden = true;
      modalSuccessView.hidden = false;
    });
  }
})();
