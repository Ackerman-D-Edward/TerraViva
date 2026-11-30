import { apiGet, apiPost } from "./api.js";

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char]));
}

document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-site-nav]");

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const open = nav.dataset.open === "true";
      nav.dataset.open = String(!open);
      navToggle.setAttribute("aria-expanded", String(!open));
    });
  }

  const navClose = document.querySelector("[data-nav-close]");
  if (navClose && nav) {
    navClose.addEventListener("click", () => {
      nav.dataset.open = "false";
      navToggle.setAttribute("aria-expanded", "false");
    });
  }

  for (const form of document.querySelectorAll("[data-local-form]")) {
    const status = form.querySelector("[data-form-status]");
    const submit = form.querySelector("button[type='submit']");
    const originalText = submit?.textContent || "";

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        if (status) {
          status.dataset.state = "error";
          status.textContent = "Verifique os campos obrigatórios.";
        }
        return;
      }

      if (submit) {
        submit.disabled = true;
        submit.setAttribute("aria-busy", "true");
        submit.textContent = "A enviar…";
      }

      const endpoint = form.dataset.endpoint || form.dataset.apiEndpoint || "";
      const payload = Object.fromEntries(new FormData(form).entries());
      const localSuccess = form.dataset.success || "Validado localmente. Nenhum dado foi enviado.";
      const apiSuccess = form.dataset.apiSuccess || (endpoint ? "Enviado com sucesso." : localSuccess);

      try {
        if (endpoint) {
          await apiPost(endpoint, payload);
          form.reset();
          if (status) {
            status.dataset.state = "ok";
            status.textContent = apiSuccess;
          }
        } else {
          await new Promise((resolve) => window.setTimeout(resolve, 250));
          form.reset();
          if (status) {
            status.dataset.state = "ok";
            status.textContent = localSuccess;
          }
        }
      } catch (error) {
        if (status) {
          status.dataset.state = "error";
          status.textContent = `Não foi enviado: ${error.message}. Nenhum dado foi partilhado.`;
        }
      } finally {
        if (submit) {
          submit.disabled = false;
          submit.removeAttribute("aria-busy");
          submit.textContent = originalText;
        }
      }
    });
  }

  for (const group of document.querySelectorAll("[data-filter-group]")) {
    const inputs = [...group.querySelectorAll("input, select, button[data-filter-value]")];
    const targetSelector = group.dataset.filterTarget;
    const emptySelector = group.dataset.filterEmpty;
    const target = targetSelector ? document.querySelector(targetSelector) : null;
    const empty = emptySelector ? document.querySelector(emptySelector) : null;

    const values = () => inputs.flatMap((input) => {
      if (input instanceof HTMLButtonElement && input.dataset.filterValue !== undefined) {
        return input.getAttribute("aria-pressed") === "true" ? [input.dataset.filterValue.trim().toLowerCase()].filter(Boolean) : [];
      }
      if (input instanceof HTMLInputElement && (input.type === "radio" || input.type === "checkbox")) {
        return input.checked ? [input.value.trim().toLowerCase()].filter(Boolean) : [];
      }
      return [input.value.trim().toLowerCase()].filter(Boolean);
    });

    const applyFilters = () => {
      if (!target) return;
      const active = values();
      let visible = 0;

      for (const item of target.querySelectorAll("[data-filter-item]")) {
        const haystack = `${item.dataset.filterText || ""} ${item.textContent}`.toLowerCase();
        const show = active.every((value) => haystack.includes(value));
        item.hidden = !show;
        if (show) visible += 1;
      }

      if (empty) empty.hidden = visible !== 0;
    };

    for (const input of inputs) {
      input.addEventListener("input", applyFilters);
      input.addEventListener("change", applyFilters);
      if (input instanceof HTMLButtonElement) {
        input.addEventListener("click", () => {
          const selected = input.getAttribute("aria-pressed") === "true";
          const value = input.dataset.filterValue || "";
          if (value === "") {
            for (const other of inputs) if (other instanceof HTMLButtonElement) other.setAttribute("aria-pressed", "false");
            input.setAttribute("aria-pressed", "true");
          } else {
            const allButton = inputs.find((other) => other instanceof HTMLButtonElement && (other.dataset.filterValue || "") === "");
            if (allButton) allButton.setAttribute("aria-pressed", "false");
            input.setAttribute("aria-pressed", String(!selected));
          }
          applyFilters();
        });
      }
    }

    const clears = [...group.querySelectorAll("[data-filter-clear]"), ...(empty ? empty.querySelectorAll("[data-filter-clear]") : [])];
    for (const clear of clears) {
      clear.addEventListener("click", () => {
        for (const input of inputs) {
          if (input instanceof HTMLSelectElement) input.selectedIndex = 0;
          else if (input instanceof HTMLInputElement && (input.type === "radio" || input.type === "checkbox")) input.checked = false;
          else if (input instanceof HTMLButtonElement) input.setAttribute("aria-pressed", String((input.dataset.filterValue || "") === ""));
          else input.value = "";
        }
        const allButton = inputs.find((other) => other instanceof HTMLButtonElement && (other.dataset.filterValue || "") === "");
        if (allButton) allButton.setAttribute("aria-pressed", "true");
        applyFilters();
      });
    }

    async function loadFilterSource() {
      const source = group.dataset.filterSource;
      if (!source || !target) return;
      try {
        const data = await apiGet(source);
        const items = Array.isArray(data) ? data : (data.articles || data.items || []);
        if (group.dataset.filterRender === "panel-articles") renderPanelArticles(target, items);
        applyFilters();
      } catch (error) {
        if (empty) empty.hidden = false;
      }
    }

    loadFilterSource();
  }

  for (const tablist of document.querySelectorAll("[data-tabs]")) {
    const tabs = [...tablist.querySelectorAll("[role='tab']")];
    for (const tab of tabs) {
      tab.addEventListener("click", () => {
        for (const item of tabs) item.setAttribute("aria-selected", String(item === tab));
        const panel = document.getElementById(tab.getAttribute("aria-controls") || "");
        for (const other of document.querySelectorAll("[role='tabpanel']")) other.hidden = true;
        if (panel) panel.hidden = false;
      });
    }
  }
});

function renderPanelArticles(target, articles) {
  target.innerHTML = articles.map((article) => `
    <tr class="border-b border-[var(--line)]" data-filter-item data-filter-text="${escapeHtml([article.title, article.category, article.status, article.author].join(" "))}">
      <td class="p-3"><p class="font-semibold">${escapeHtml(article.title)}</p><p class="font-mono text-[9px] text-[var(--text-secondary)]">${escapeHtml(article.slug)}</p></td>
      <td class="p-3">${escapeHtml(article.category)}</td>
      <td class="p-3">${escapeHtml(article.status)}</td>
      <td class="p-3">${escapeHtml(article.author)}</td>
      <td class="p-3">${escapeHtml(article.date)}</td>
      <td class="p-3">${escapeHtml(article.views ?? "—")}</td>
    </tr>`).join("");
}
