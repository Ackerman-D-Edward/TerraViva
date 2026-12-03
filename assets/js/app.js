const navToggle = document.querySelector("[data-nav-toggle]");
const nav = document.querySelector("[data-site-nav]");

if (navToggle && nav) {
  const closeNav = () => {
    nav.dataset.open = "false";
    navToggle.setAttribute("aria-expanded", "false");
  };
  navToggle.addEventListener("click", () => {
    const open = nav.dataset.open === "true";
    nav.dataset.open = String(!open);
    navToggle.setAttribute("aria-expanded", String(!open));
  });
  nav.addEventListener("click", (e) => {
    if (e.target instanceof Element && e.target.closest("a")) closeNav();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeNav();
  });
  document.addEventListener("click", (e) => {
    if (nav.dataset.open !== "true") return;
    const t = e.target;
    if (!(t instanceof Node)) return;
    if (!nav.contains(t) && !navToggle.contains(t)) closeNav();
  });
}

const revealOnScroll = (el) => {
  if (!el) return;
  const reveal = () => {
    const r = el.getBoundingClientRect();
    const inView = r.top < window.innerHeight * 0.9 && r.bottom > 0;
    if (inView) {
      el.classList.add("is-visible");
      window.removeEventListener("scroll", reveal);
      window.removeEventListener("resize", reveal);
    }
  };
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          obs.unobserve(el);
        }
      }
    }, { threshold: 0.15 });
    obs.observe(el);
  } else {
    window.addEventListener("scroll", reveal, { passive: true });
    window.addEventListener("resize", reveal);
    reveal();
  }
};

const revealItemsOnScroll = (items) => {
  const list = [...items];
  if (!list.length) return;
  const show = (el) => el.classList.add("is-visible");
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          show(entry.target);
          obs.unobserve(entry.target);
        }
      }
    }, { threshold: 0.15 });
    list.forEach((el) => obs.observe(el));
  } else {
    const reveal = () => {
      list.forEach((el) => {
        if (el.classList.contains("is-visible")) return;
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.9 && r.bottom > 0) show(el);
      });
    };
    window.addEventListener("scroll", reveal, { passive: true });
    window.addEventListener("resize", reveal);
    reveal();
  }
};

revealOnScroll(document.querySelector("#quem-somos"));
revealOnScroll(document.querySelector(".metrics-grid"));
revealOnScroll(document.querySelector("#servicos .section-head"));
revealItemsOnScroll(document.querySelectorAll("#servicos .service-card"));
revealOnScroll(document.querySelector("#processo .eyebrow"));
revealOnScroll(document.querySelector("#processo .section-title"));
revealItemsOnScroll(document.querySelectorAll("#processo .process-step"));
revealOnScroll(document.querySelector(".services-hero"));
revealOnScroll(document.querySelector(".services-filters"));
revealItemsOnScroll(document.querySelectorAll(".services-catalog .service-detail-card"));

const filterWrap = document.querySelector("[data-services-filters]");
const serviceCards = [...document.querySelectorAll("[data-service-category]")];
const emptyState = document.querySelector("[data-services-empty]");
if (filterWrap && serviceCards.length) {
  filterWrap.addEventListener("click", (e) => {
    const btn = e.target instanceof Element ? e.target.closest("[data-service-filter]") : null;
    if (!(btn instanceof HTMLButtonElement)) return;
    const filter = btn.dataset.serviceFilter || "all";
    filterWrap.querySelectorAll("[data-service-filter]").forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    let visible = 0;
    serviceCards.forEach((card) => {
      const show = filter === "all" || card.dataset.serviceCategory === filter;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (emptyState) emptyState.hidden = visible !== 0;
  });
}
revealOnScroll(document.querySelector(".formats-section .eyebrow"));
revealOnScroll(document.querySelector(".formats-section .section-title"));
revealItemsOnScroll(document.querySelectorAll(".formats-section .format-card"));
revealOnScroll(document.querySelector(".faq-section .eyebrow"));
revealOnScroll(document.querySelector(".faq-section .section-title"));
revealItemsOnScroll(document.querySelectorAll(".faq-section .faq-item"));
revealOnScroll(document.querySelector(".projects-hero"));
revealOnScroll(document.querySelector(".projects-filters"));
revealOnScroll(document.querySelector(".projects-gallery .eyebrow"));
revealOnScroll(document.querySelector(".projects-gallery .section-title"));
revealItemsOnScroll(document.querySelectorAll(".projects-gallery .project-card"));
revealOnScroll(document.querySelector(".projects-registry .eyebrow"));
revealOnScroll(document.querySelector(".projects-registry .section-title"));
revealItemsOnScroll(document.querySelectorAll(".projects-registry .registry-row"));

revealOnScroll(document.querySelector(".contact-hero"));
revealOnScroll(document.querySelector(".contact-form-wrap"));
revealOnScroll(document.querySelector(".contact-aside"));
revealOnScroll(document.querySelector(".contact-location"));

const contactForm = document.querySelector("[data-contact-form]");
if (contactForm) {
  const fields = [...contactForm.querySelectorAll("input, select, textarea")].filter((f) => f.name);
  const getErrorEl = (f) => document.getElementById(`${f.id}-error`);
  const messageFor = (f) => {
    const v = f.value.trim();
    if (f.validity.valueMissing) return f.type === "checkbox" ? "É necessário autorizar o contacto." : "Este campo é obrigatório.";
    if (f.validity.typeMismatch && f.type === "email") return "Introduza um email válido.";
    if (f.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Introduza um email válido.";
    if (f.id === "telefone" && v && !/^[+]?[\d\s().-]{9,}$/.test(v)) return "Introduza um telefone/WhatsApp válido.";
    return "";
  };
  const setFieldError = (f, msg) => {
    const err = getErrorEl(f);
    const invalid = Boolean(msg);
    f.classList.toggle("is-invalid", invalid);
    f.setAttribute("aria-invalid", invalid ? "true" : "false");
    if (err) err.textContent = msg;
  };
  const validateField = (f) => { const msg = messageFor(f); setFieldError(f, msg); return !msg; };
  fields.forEach((f) => {
    const evt = f.type === "checkbox" || f.tagName === "SELECT" ? "change" : "input";
    f.addEventListener(evt, () => { validateField(f); });
    f.addEventListener("blur", () => { validateField(f); });
  });
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const status = contactForm.querySelector("[data-form-status]");
    let firstInvalid = null;
    fields.forEach((f) => { if (!validateField(f) && !firstInvalid) firstInvalid = f; });
    if (firstInvalid) {
      if (status) { status.textContent = "Corrija os campos assinalados antes de enviar."; status.classList.add("is-error"); }
      firstInvalid.focus();
      return;
    }
    if (status) { status.textContent = "Pedido recebido. Entraremos em contacto em 24h úteis."; status.classList.remove("is-error"); }
    contactForm.reset();
    fields.forEach((f) => setFieldError(f, ""));
  });
}

const projectFilterWrap = document.querySelector("[data-projects-filters]");
const projectCards = [...document.querySelectorAll("[data-project-category]")];
const projectsEmpty = document.querySelector("[data-projects-empty]");
if (projectFilterWrap && projectCards.length) {
  projectFilterWrap.addEventListener("click", (e) => {
    const btn = e.target instanceof Element ? e.target.closest("[data-project-filter]") : null;
    if (!(btn instanceof HTMLButtonElement)) return;
    const filter = btn.dataset.projectFilter || "all";
    projectFilterWrap.querySelectorAll("[data-project-filter]").forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    let visible = 0;
    projectCards.forEach((card) => {
      const cats = (card.dataset.projectCategory || "").split(/\s+/);
      const show = filter === "all" || cats.includes(filter);
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (projectsEmpty) projectsEmpty.hidden = visible !== 0;
  });
}
