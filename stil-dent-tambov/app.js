document.addEventListener("DOMContentLoaded", () => {
  const state = {
    step: 1,
    direction: "Лечение под микроскопом",
    doctor: "Любой свободный специалист",
    day: "Сегодня",
    time: "09:00–13:00",
  };

  // Elements
  const burgerBtn = document.getElementById("burgerBtn");
  const mobileNav = document.getElementById("mobileNav");
  const bookingForm = document.getElementById("bookingForm");
  const bookingSuccess = document.getElementById("bookingSuccess");
  const resetBookingBtn = document.getElementById("resetBookingBtn");
  const phoneInput = document.getElementById("patientPhone");
  const phoneError = document.getElementById("phoneError");

  const stepNavButtons = Array.from(document.querySelectorAll("[data-step-nav]"));
  const stepPanels = Array.from(document.querySelectorAll("[data-step-panel]"));
  const directionCards = Array.from(document.querySelectorAll("[data-direction]"));
  const doctorCards = Array.from(document.querySelectorAll("[data-doctor]"));
  const dayChips = Array.from(document.querySelectorAll("[data-day]"));
  const timeChips = Array.from(document.querySelectorAll("[data-time]"));
  const goStepButtons = Array.from(document.querySelectorAll("[data-go-step]"));

  const summaryDirection = document.getElementById("summaryDirection");
  const summaryDoctor = document.getElementById("summaryDoctor");
  const doneDirection = document.getElementById("doneDirection");
  const doneDoctor = document.getElementById("doneDoctor");
  const doneSlot = document.getElementById("doneSlot");
  const donePhone = document.getElementById("donePhone");
  const waDuplicateLink = document.getElementById("waDuplicateLink");
  const tgDuplicateLink = document.getElementById("tgDuplicateLink");

  const priceTabs = Array.from(document.querySelectorAll("[data-price-tab]"));
  const pricePanels = Array.from(document.querySelectorAll("[data-price-panel]"));
  const doctorBookButtons = Array.from(document.querySelectorAll(".doctor-book-btn"));

  // Mobile menu
  function setMenuOpen(open) {
    if (!burgerBtn || !mobileNav) return;
    burgerBtn.setAttribute("aria-expanded", String(open));
    mobileNav.hidden = !open;
  }

  if (burgerBtn && mobileNav) {
    burgerBtn.addEventListener("click", () => {
      const isOpen = burgerBtn.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });
  }

  // Booking wizard
  function syncSummary() {
    if (summaryDirection) summaryDirection.textContent = state.direction;
    if (summaryDoctor) summaryDoctor.textContent = state.doctor;
  }

  function highlightSelection(elements, attrName, value) {
    elements.forEach((el) => {
      const match = el.getAttribute(attrName) === value;
      el.classList.toggle("is-selected", match);
    });
  }

  function goToStep(targetStep) {
    state.step = targetStep;

    stepNavButtons.forEach((btn) => {
      const num = Number(btn.getAttribute("data-step-nav"));
      btn.classList.toggle("is-active", num === targetStep);
      btn.classList.toggle("is-done", num < targetStep);
      btn.setAttribute("aria-selected", String(num === targetStep));
    });

    stepPanels.forEach((panel) => {
      const num = Number(panel.getAttribute("data-step-panel"));
      const active = num === targetStep;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });

    syncSummary();
  }

  directionCards.forEach((card) => {
    card.addEventListener("click", () => {
      state.direction = card.getAttribute("data-direction") || state.direction;
      highlightSelection(directionCards, "data-direction", state.direction);
      goToStep(2);
    });
  });

  doctorCards.forEach((card) => {
    card.addEventListener("click", () => {
      state.doctor = card.getAttribute("data-doctor") || state.doctor;
      highlightSelection(doctorCards, "data-doctor", state.doctor);
      goToStep(3);
    });
  });

  stepNavButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const num = Number(btn.getAttribute("data-step-nav"));
      if (bookingSuccess && !bookingSuccess.hidden) return;
      goToStep(num);
    });
  });

  goStepButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const num = Number(btn.getAttribute("data-go-step"));
      goToStep(num);
    });
  });

  dayChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      state.day = chip.getAttribute("data-day") || state.day;
      highlightSelection(dayChips, "data-day", state.day);
    });
  });

  timeChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      state.time = chip.getAttribute("data-time") || state.time;
      highlightSelection(timeChips, "data-time", state.time);
    });
  });

  // Phone input formatting & validation
  function extractDigits(value) {
    return value.replace(/\D/g, "");
  }

  function formatPhoneDisplay(raw) {
    const digits = extractDigits(raw);
    if (!digits) return "";
    let d = digits;
    if (d.startsWith("8") || d.startsWith("7")) {
      d = d.slice(1);
    }
    d = d.slice(0, 10);
    let out = "+7";
    if (d.length > 0) out += " (" + d.slice(0, 3);
    if (d.length >= 3) out += ")";
    if (d.length > 3) out += " " + d.slice(3, 6);
    if (d.length > 6) out += "-" + d.slice(6, 8);
    if (d.length > 8) out += "-" + d.slice(8, 10);
    return out;
  }

  function isPhoneValid(raw) {
    const digits = extractDigits(raw);
    return digits.length === 10 || (digits.length === 11 && (digits.startsWith("7") || digits.startsWith("8")));
  }

  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      phoneInput.value = formatPhoneDisplay(phoneInput.value);
      if (phoneInput.classList.contains("is-invalid") && isPhoneValid(phoneInput.value)) {
        phoneInput.classList.remove("is-invalid");
        if (phoneError) phoneError.hidden = true;
      }
    });
  }

  if (bookingForm) {
    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const rawPhone = phoneInput ? phoneInput.value.trim() : "";
      if (!isPhoneValid(rawPhone)) {
        if (phoneInput) {
          phoneInput.classList.add("is-invalid");
          phoneInput.focus();
        }
        if (phoneError) phoneError.hidden = false;
        return;
      }

      if (phoneInput) phoneInput.classList.remove("is-invalid");
      if (phoneError) phoneError.hidden = true;

      const slotText = `${state.day}, ${state.time}`;
      if (doneDirection) doneDirection.textContent = state.direction;
      if (doneDoctor) doneDoctor.textContent = state.doctor;
      if (doneSlot) doneSlot.textContent = slotText;
      if (donePhone) donePhone.textContent = rawPhone;

      const msg = `Здравствуйте! Запись в Стиль Дент (Тамбов): ${state.direction}, врач — ${state.doctor}, время — ${slotText}, тел. ${rawPhone}`;
      if (waDuplicateLink) {
        waDuplicateLink.href = `https://wa.me/79385420430?text=${encodeURIComponent(msg)}`;
      }
      if (tgDuplicateLink) {
        tgDuplicateLink.href = "https://t.me/+79385420430";
      }

      bookingForm.hidden = true;
      document.querySelector(".booking-steps")?.setAttribute("hidden", "true");
      if (bookingSuccess) bookingSuccess.hidden = false;
    });
  }

  if (resetBookingBtn) {
    resetBookingBtn.addEventListener("click", () => {
      if (bookingSuccess) bookingSuccess.hidden = true;
      document.querySelector(".booking-steps")?.removeAttribute("hidden");
      if (bookingForm) bookingForm.hidden = false;
      if (phoneInput) phoneInput.value = "";
      goToStep(1);
    });
  }

  // Price tabs
  priceTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-price-tab");
      priceTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      pricePanels.forEach((panel) => {
        const active = panel.getAttribute("data-price-panel") === target;
        panel.hidden = !active;
        panel.classList.toggle("is-active", active);
      });
    });
  });

  // Doctor card CTA -> prefill booking widget (or redirect to index.html)
  doctorBookButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const doctor = btn.getAttribute("data-book-doctor");
      const direction = btn.getAttribute("data-book-direction");
      const widget = document.getElementById("bookingWidget");
      if (!widget) {
        const params = new URLSearchParams();
        if (doctor) params.set("doctor", doctor);
        if (direction) params.set("direction", direction);
        window.location.href = `index.html?${params.toString()}#booking`;
        return;
      }
      if (direction) {
        state.direction = direction;
        highlightSelection(directionCards, "data-direction", state.direction);
      }
      if (doctor) {
        state.doctor = doctor;
        highlightSelection(doctorCards, "data-doctor", state.doctor);
      }
      if (bookingSuccess && !bookingSuccess.hidden) {
        bookingSuccess.hidden = true;
        document.querySelector(".booking-steps")?.removeAttribute("hidden");
        if (bookingForm) bookingForm.hidden = false;
      }
      goToStep(3);
      widget.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => phoneInput?.focus({ preventScroll: true }), 350);
    });
  });

  // Read URL params on index.html (?doctor=...&direction=...)
  const urlParams = new URLSearchParams(window.location.search);
  const paramDoctor = urlParams.get("doctor");
  const paramDirection = urlParams.get("direction");
  if ((paramDoctor || paramDirection) && document.getElementById("bookingWidget")) {
    if (paramDirection) state.direction = paramDirection;
    if (paramDoctor) state.doctor = paramDoctor;
    highlightSelection(directionCards, "data-direction", state.direction);
    highlightSelection(doctorCards, "data-doctor", state.doctor);
    goToStep(3);
  } else {
    highlightSelection(directionCards, "data-direction", state.direction);
    highlightSelection(doctorCards, "data-doctor", state.doctor);
    syncSummary();
  }

  // Legal modals (License & 152-FZ)
  const openModalButtons = Array.from(document.querySelectorAll("[data-open-modal]"));
  const legalModals = Array.from(document.querySelectorAll(".legal-modal"));

  function closeAllModals() {
    legalModals.forEach((m) => {
      m.hidden = true;
    });
  }

  openModalButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-open-modal");
      const modal = id ? document.getElementById(id) : null;
      if (modal) {
        closeAllModals();
        modal.hidden = false;
      }
    });
  });

  legalModals.forEach((modal) => {
    modal.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeAllModals);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });

  // Accessibility mode (ГОСТ Р 52872-2019)
  const a11yBar = document.getElementById("a11yBar");
  const a11yToggleBtn = document.getElementById("a11yToggleBtn");
  const a11yFooterBtn = document.getElementById("a11yFooterBtn");
  const a11yExitBtn = document.getElementById("a11yExitBtn");
  const a11ySizeBtns = Array.from(document.querySelectorAll("[data-a11y-size]"));
  const a11yThemeBtns = Array.from(document.querySelectorAll("[data-a11y-theme]"));

  const a11yState = {
    enabled: false,
    size: "large",
    theme: "light",
  };

  function applyA11y() {
    document.body.classList.toggle("a11y-mode", a11yState.enabled);
    document.body.classList.remove("a11y-size-normal", "a11y-size-large", "a11y-size-xlarge", "a11y-theme-light", "a11y-theme-dark");
    if (a11yState.enabled) {
      document.body.classList.add(`a11y-size-${a11yState.size}`, `a11y-theme-${a11yState.theme}`);
    }
    if (a11yBar) a11yBar.hidden = !a11yState.enabled;
    if (a11yToggleBtn) a11yToggleBtn.setAttribute("aria-pressed", String(a11yState.enabled));

    a11ySizeBtns.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-a11y-size") === a11yState.size));
    a11yThemeBtns.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-a11y-theme") === a11yState.theme));

    try {
      localStorage.setItem("stildent_a11y", JSON.stringify(a11yState));
    } catch (_) {}
  }

  function toggleA11y(forceEnable) {
    a11yState.enabled = typeof forceEnable === "boolean" ? forceEnable : !a11yState.enabled;
    applyA11y();
    if (a11yState.enabled) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  a11yToggleBtn?.addEventListener("click", () => toggleA11y());
  a11yFooterBtn?.addEventListener("click", () => toggleA11y(true));
  a11yExitBtn?.addEventListener("click", () => toggleA11y(false));

  a11ySizeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      a11yState.size = btn.getAttribute("data-a11y-size") || "large";
      applyA11y();
    });
  });

  a11yThemeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      a11yState.theme = btn.getAttribute("data-a11y-theme") || "light";
      applyA11y();
    });
  });

  try {
    const saved = JSON.parse(localStorage.getItem("stildent_a11y") || "null");
    if (saved && saved.enabled) {
      Object.assign(a11yState, saved);
      applyA11y();
    }
  } catch (_) {}
});
