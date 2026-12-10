/* AC-Demos shared core.js: burger menu, modal, phone mask, smooth scroll, demo form toast */
(function () {
  if (window.__AC_CORE_INIT__) return;
  window.__AC_CORE_INIT__ = true;

  // 1. Toast notification (self-styled, zero CSS boilerplate needed)
  function showToast(message) {
    let el = document.getElementById("ac-demo-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "ac-demo-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      Object.assign(el.style, {
        position: "fixed",
        left: "50%",
        bottom: "24px",
        transform: "translateX(-50%) translateY(16px)",
        background: "#111827",
        color: "#ffffff",
        padding: "12px 18px",
        borderRadius: "12px",
        fontSize: "14px",
        fontFamily: "system-ui, -apple-system, sans-serif",
        boxShadow: "0 12px 32px rgba(0,0,0,0.28)",
        zIndex: "9999",
        opacity: "0",
        transition: "opacity .2s ease, transform .2s ease",
        maxWidth: "calc(100vw - 32px)",
        textAlign: "center",
      });
      document.body.appendChild(el);
    }
    el.textContent = message || "Заявка принята! В рабочей версии сайта она уйдёт в Telegram или CRM.";
    requestAnimationFrame(() => {
      el.style.opacity = "1";
      el.style.transform = "translateX(-50%) translateY(0)";
    });
    clearTimeout(el._t);
    el._t = setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateX(-50%) translateY(16px)";
    }, 3600);
  }
  window.acToast = showToast;

  // 2. Burger menu ([data-menu-toggle] + [data-menu])
  const toggle = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-menu]");
  if (toggle && menu) {
    const closeMenu = () => {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  // 3. Modals ([data-modal-open="<id>"], [data-modal], [data-modal-close])
  function closeAllModals() {
    document.querySelectorAll("[data-modal].is-open").forEach((m) => {
      m.classList.remove("is-open");
      m.setAttribute("aria-hidden", "true");
    });
    document.body.style.overflow = "";
  }
  document.querySelectorAll("[data-modal-open]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute("data-modal-open");
      const modal = (targetId && document.getElementById(targetId)) || document.querySelector("[data-modal]");
      if (!modal) return;
      const subj = btn.getAttribute("data-modal-subject");
      if (subj) {
        const titleEl = modal.querySelector("[data-modal-title]");
        if (titleEl) titleEl.textContent = subj;
        const hidden = modal.querySelector('input[name="subject"]');
        if (hidden) hidden.value = subj;
      }
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    });
  });
  document.querySelectorAll("[data-modal]").forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest("[data-modal-close]")) closeAllModals();
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });

  // 4. Phone mask (+7 (999) 123-45-67)
  function formatPhone(raw) {
    let d = raw.replace(/\D/g, "");
    if (!d) return "";
    if (d[0] === "8") d = "7" + d.slice(1);
    if (d[0] !== "7") d = "7" + d;
    d = d.slice(0, 11);
    let out = "+7";
    if (d.length > 1) out += " (" + d.slice(1, 4);
    if (d.length >= 4) out += ")";
    if (d.length > 4) out += " " + d.slice(4, 7);
    if (d.length > 7) out += "-" + d.slice(7, 9);
    if (d.length > 9) out += "-" + d.slice(9, 11);
    return out;
  }
  document.querySelectorAll('input[type="tel"]').forEach((inp) => {
    inp.addEventListener("input", () => {
      inp.value = formatPhone(inp.value);
    });
  });

  // 5. Smooth anchor scroll
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const el = document.querySelector(id);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // 6. Universal demo forms (form[data-demo-form])
  document.querySelectorAll("form[data-demo-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = form.getAttribute("data-success") || "Заявка принята! В рабочей версии она сразу улетит в Telegram/CRM.";
      form.reset();
      closeAllModals();
      showToast(msg);
    });
  });
})();
