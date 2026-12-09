(() => {
  const THEME_STORAGE_KEY = "navigator-theme";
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
    service: "Плановое ТО",
    day: "Сегодня",
    time: "13:00",
  };

  const form = document.getElementById("quick-booking-form");
  const bookingWidget = document.getElementById("booking-widget");
  const successBox = document.getElementById("booking-success");
  const errorEl = document.getElementById("widget-error");
  const resetBtn = document.getElementById("reset-widget-btn");

  const summaryService = document.getElementById("summary-service");
  const summaryDatetime = document.getElementById("summary-datetime");
  const summaryCar = document.getElementById("summary-car");
  const summaryPhone = document.getElementById("summary-phone");

  const carInput = document.getElementById("car-input");
  const phoneInput = document.getElementById("phone-input");

  function selectServiceChip(serviceName) {
    const chips = document.querySelectorAll(".chip[data-service]");
    chips.forEach((item) => {
      const match = item.getAttribute("data-service") === serviceName;
      item.classList.toggle("is-active", match);
    });
    state.service = serviceName;
  }

  function bindGroup(selector, key, attr) {
    const buttons = document.querySelectorAll(selector);
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((item) => item.classList.remove("is-active"));
        btn.classList.add("is-active");
        state[key] = btn.getAttribute(attr) || "";
      });
    });
  }

  bindGroup(".chip[data-service]", "service", "data-service");
  bindGroup(".day-btn[data-day]", "day", "data-day");
  bindGroup(".slot-btn[data-time]", "time", "data-time");

  // Quick-book buttons from the Services section
  document.querySelectorAll("[data-book-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetService = btn.getAttribute("data-book-service");
      if (targetService) {
        selectServiceChip(targetService);
      }
      if (successBox && form) {
        successBox.hidden = true;
        form.hidden = false;
      }
      if (errorEl) {
        errorEl.hidden = true;
      }
      bookingWidget?.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => carInput?.focus(), 350);
    });
  });

  function isValidPhone(value) {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 10;
  }

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      errorEl.hidden = true;

      const car = carInput.value.trim();
      const phone = phoneInput.value.trim();

      if (car.length < 2) {
        errorEl.textContent = "Укажите марку и модель автомобиля.";
        errorEl.hidden = false;
        carInput.focus();
        return;
      }

      if (!isValidPhone(phone)) {
        errorEl.textContent = "Введите корректный номер телефона (минимум 10 цифр).";
        errorEl.hidden = false;
        phoneInput.focus();
        return;
      }

      summaryService.textContent = state.service;
      summaryDatetime.textContent = `${state.day}, ${state.time}`;
      summaryCar.textContent = car;
      summaryPhone.textContent = phone;

      form.hidden = true;
      successBox.hidden = false;
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      successBox.hidden = true;
      form.hidden = false;
      form.reset();
      errorEl.hidden = true;
    });
  }

  // Modal logic
  const modal = document.getElementById("callback-modal");
  const modalFormView = document.getElementById("modal-form-view");
  const modalSuccessView = document.getElementById("modal-success-view");
  const modalForm = document.getElementById("modal-callback-form");
  const modalError = document.getElementById("modal-error");
  const modalCar = document.getElementById("modal-car");
  const modalPhone = document.getElementById("modal-phone");

  function openModal() {
    if (!modal) return;
    modal.hidden = false;
    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    modalError.hidden = true;
    document.body.style.overflow = "hidden";
    setTimeout(() => modalCar?.focus(), 40);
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

      if (modalCar.value.trim().length < 2) {
        modalError.textContent = "Укажите марку авто или кратко опишите вопрос.";
        modalError.hidden = false;
        modalCar.focus();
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
