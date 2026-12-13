document.addEventListener("DOMContentLoaded", () => {
  const initialChoices = {
    step: 1,
    direction: "Лечение под микроскопом",
    doctor: "Любой свободный специалист",
    day: "Сегодня",
    time: "09:00–13:00",
  };

  const state = { ...initialChoices };

  // Elements
  const burgerBtn = document.getElementById("burgerBtn");
  const mobileNav = document.getElementById("mobileNav");
  const bookingForm = document.getElementById("bookingForm");
  const bookingSuccess = document.getElementById("bookingSuccess");
  const resetBookingBtn = document.getElementById("resetBookingBtn");
  const widget = document.getElementById("booking");
  const steps = document.querySelector(".booking-steps");
  const previewButton = document.getElementById("previewBookingBtn");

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

  const priceTabs = Array.from(document.querySelectorAll("[data-price-tab]"));
  const pricePanels = Array.from(document.querySelectorAll("[data-price-panel]"));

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
      el.setAttribute("aria-pressed", String(match));
    });
  }

  function goToStep(targetStep) {
    state.step = targetStep;

    stepNavButtons.forEach((btn) => {
      const num = Number(btn.getAttribute("data-step-nav"));
      btn.classList.toggle("is-active", num === targetStep);
      btn.classList.toggle("is-done", num < targetStep);
      if (num === targetStep) btn.setAttribute("aria-current", "step");
      else btn.removeAttribute("aria-current");
    });

    stepPanels.forEach((panel) => {
      const num = Number(panel.getAttribute("data-step-panel"));
      const active = num === targetStep;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });

    syncSummary();
    const heading = document.querySelector(".step-panel.is-active h2");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    widget.scrollIntoView({ block: "start" });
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

  // Local preview only: no form, contact field, storage or outgoing message.
  if (widget) {
    function showChoices(step) {
      bookingSuccess.hidden = true;
      steps.hidden = bookingForm.hidden = false;
      highlightSelection(directionCards, "data-direction", state.direction);
      highlightSelection(doctorCards, "data-doctor", state.doctor);
      highlightSelection(dayChips, "data-day", state.day);
      highlightSelection(timeChips, "data-time", state.time);
      if (step) goToStep(step);
      else syncSummary();
    }

    previewButton.addEventListener("click", () => {
      doneDirection.textContent = state.direction;
      doneDoctor.textContent = state.doctor;
      doneSlot.textContent = `${state.day}, ${state.time}`;
      steps.hidden = bookingForm.hidden = true;
      bookingSuccess.hidden = false;
      bookingSuccess.querySelector("h3").focus({ preventScroll: true });
      widget.scrollIntoView({ block: "start" });
    });

    resetBookingBtn.addEventListener("click", () => {
      Object.assign(state, initialChoices);
      showChoices(1);
    });

    // A fragment, unlike a query string, does not send the choice to the host.
    // Accept only the listed specialists, including links from the older demo.
    const params = new URLSearchParams(location.search);
    const doctor = doctorCards.find((el) => el.id && location.hash === "#" + el.id)
      || doctorCards.find((el) => el.dataset.doctor === params.get("doctor"));
    const direction = directionCards.find((el) => el.dataset.direction === params.get("direction"));
    if (doctor) state.doctor = doctor.dataset.doctor;
    state.direction = doctor?.dataset.service || direction?.dataset.direction || state.direction;
    showChoices(doctor || direction ? 3 : null);
    // Font swaps can move the anchor after the browser jumps to the fragment.
    if (location.hash === "#booking") {
      let interrupted = false;
      const cancel = () => { interrupted = true; };
      const events = ["pointerdown", "keydown", "wheel", "touchstart"];
      events.forEach(type => window.addEventListener(type, cancel, { passive: true }));
      window.addEventListener("load", async () => {
        await document.fonts?.ready;
        requestAnimationFrame(() => {
          events.forEach(type => window.removeEventListener(type, cancel));
          if (!interrupted && location.hash === "#booking") {
            widget.scrollIntoView({ block: "start", behavior: "instant" });
          }
        });
      }, { once: true });
    }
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

  // License and demo information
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
