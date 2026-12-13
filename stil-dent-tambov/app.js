document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const burgerBtn = document.getElementById("burgerBtn");
  const mobileNav = document.getElementById("mobileNav");
  const widget = document.getElementById("booking");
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

  // Everything below belongs to this tab only. No submit, persistence or network.
  if (widget) {
    const choices = { direction: "", doctor: "", day: "", time: "" };
    const byId = (id) => document.getElementById(id);
    const all = (selector) => Array.from(widget.querySelectorAll(selector));
    const steps = widget.querySelector(".booking-steps");
    const bookingForm = byId("bookingForm");
    const summary = byId("bookingSuccess");
    const preview = byId("previewBookingBtn");
    const slotHint = widget.querySelector("[data-slot-hint]");
    const panels = all("[data-step-panel]");
    const nav = all("[data-step-nav]");
    const fields = {
      direction: all("[data-direction]"),
      doctor: all("[data-doctor]"),
      day: all("[data-day]"),
      time: all("[data-time]"),
    };
    const labels = Array.from(document.querySelectorAll("[data-active-direction], [data-active-specialty]"),
      node => ({ node, initial: node.textContent }));
    const captions = [
      "Лечение кариеса и каналов под увеличением.",
      "3D-снимок челюстей для планирования имплантации.",
      "Ультразвуковая чистка, AirFlow и полировка.",
      "Цифровое сканирование и подбор коронки.",
    ];

    function focusPanel(panel) {
      const heading = panel.querySelector("h2, h3") || panel;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      widget.scrollIntoView({ block: "start", behavior: "instant" });
    }

    function updateSlots() {
      const { day, time } = choices;
      preview.disabled = !(day && time);
      if (slotHint) {
        slotHint.textContent = !day && !time ? "Выберите день и время."
          : !day ? "Выберите день." : !time ? "Выберите время."
          : "Демо: выбранный интервал не бронируется.";
      }
    }

    function highlight(key) {
      fields[key].forEach((item) => {
        const selected = !!choices[key] && choices[key] === item.dataset[key];
        item.classList.toggle("is-selected", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
    }

    function render(step, focus = true) {
      const { direction, doctor } = choices;
      const available = !direction ? 1 : !doctor ? 2 : 3;
      if (step < 1 || step > available || !Number.isInteger(step)) return;
      summary.hidden = true;
      bookingForm.hidden = false;
      if (steps) steps.hidden = false;
      nav.forEach((item) => {
        const n = Number(item.dataset.stepNav);
        item.disabled = n > available;
        item.classList.toggle("is-active", n === step);
        item.classList.toggle("is-done", n < step);
        if (n === step) item.setAttribute("aria-current", "step");
        else item.removeAttribute("aria-current");
      });
      const current = panels.find(p => Number(p.dataset.stepPanel) === step);
      panels.forEach((panel) => {
        panel.hidden = panel !== current;
        panel.classList.toggle("is-active", panel === current);
      });

      // Keep markup order for matched specialists, then the unassigned option.
      // Services without a named specialist (e.g. hygiene) get only that option.
      fields.doctor.forEach(card => {
        card.hidden = !!card.dataset.service && card.dataset.service !== direction;
      });
      Object.keys(fields).forEach(highlight);
      const index = fields.direction.findIndex(card => card.dataset.direction === direction);
      widget.dataset.currentService = String(index);
      labels.forEach(({node, initial}) => {
        node.textContent = index < 0 ? initial : node.hasAttribute("data-active-direction")
          ? direction : captions[index] || initial;
      });
      byId("summaryDirection").textContent = direction || "Не выбрано";
      byId("summaryDoctor").textContent = doctor || "Не выбран";
      updateSlots();
      if (focus) focusPanel(current);
    }

    fields.direction.forEach((card) => card.addEventListener("click", () => {
      if (choices.direction !== card.dataset.direction) choices.doctor = "";
      choices.direction = card.dataset.direction;
      render(2);
    }));
    fields.doctor.forEach((card) => card.addEventListener("click", () => {
      if (card.hidden || !choices.direction) return;
      choices.doctor = card.dataset.doctor;
      render(3);
    }));
    for (const key of ["day", "time"]) {
      fields[key].forEach((card) => card.addEventListener("click", () => {
        choices[key] = card.dataset[key];
        highlight(key);
        updateSlots();
      }));
    }
    nav.forEach(btn => btn.addEventListener("click", () => render(Number(btn.dataset.stepNav))));
    all("[data-go-step]").forEach(btn =>
      btn.addEventListener("click", () => render(Number(btn.dataset.goStep))));

    preview.addEventListener("click", () => {
      const { direction, doctor, day, time } = choices;
      if (!direction || !doctor || !day || !time) return;
      byId("doneDirection").textContent = direction;
      byId("doneDoctor").textContent = doctor;
      byId("doneSlot").textContent = day + ", " + time;
      if (steps) steps.hidden = true;
      bookingForm.hidden = true;
      summary.hidden = false;
      focusPanel(summary);
    });

    byId("resetBookingBtn").addEventListener("click", () => {
      Object.keys(choices).forEach(key => { choices[key] = ""; });
      ["doneDirection", "doneDoctor", "doneSlot"].forEach(id => { byId(id).textContent = ""; });
      render(1);
    });

    // Match only the three published fragments and known older query values.
    const params = new URLSearchParams(location.search);
    const fromDoctor = fields.doctor.find(card => card.id && location.hash === "#" + card.id)
      || fields.doctor.find(card => card.dataset.service && card.dataset.doctor === params.get("doctor"));
    const fromService = fields.direction.find(card => card.dataset.direction === params.get("direction"));
    choices.direction = fromDoctor?.dataset.service || fromService?.dataset.direction || "";
    choices.doctor = fromDoctor?.dataset.doctor || "";
    const initialStep = choices.doctor ? 3 : choices.direction ? 2 : 1;
    render(initialStep, false);
    if (initialStep > 1 || location.hash === "#booking") {
      const align = () => {
        const current = panels.find(p => !p.hidden);
        if (current && !bookingForm.hidden && (!document.activeElement || document.activeElement === document.body || document.activeElement === widget)) {
          focusPanel(current);
        }
      };
      if (document.readyState === "complete") align();
      else window.addEventListener("load", align, { once: true });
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
