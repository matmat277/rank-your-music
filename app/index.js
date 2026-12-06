/**
 * Funcionalidades globais compartilhadas pelas páginas da aplicação.
 */

import { getCurrentUser, handleLogout } from "./service/auth-service.js";

export const DEFAULT_COVER_PATH = "../../../assets/img/default-cover.svg";

/**
 * Escapa caracteres HTML para evitar injeção de markup.
 */
export function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text === null ? "" : String(text);
  return div.innerHTML;
}

/**
 * Formata uma data ISO para leitura amigável em pt-BR.
 */
export function formatDateShort(isoString) {
  if (!isoString) {
    return "Data não informada";
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "Data não informada";
  }
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

/**
 * Gera iniciais a partir do nome do usuário.
 */
function getInitials(name) {
  const parts = String(name || "U")
    .trim()
    .split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Preenche os dados do usuário no cabeçalho e ativa links de logout.
 */
export function hydrateUserHeader() {
  const user = getCurrentUser();
  if (!user) {
    return;
  }

  const initials = getInitials(user.name);
  document.querySelectorAll("[data-user-initials]").forEach((el) => {
    el.textContent = initials;
  });
  document.querySelectorAll("[data-user-name]").forEach((el) => {
    el.textContent = user.name.split(" ")[0];
  });
  document.querySelectorAll("[data-user-fullname]").forEach((el) => {
    el.textContent = user.name;
  });
  document.querySelectorAll("[data-user-email]").forEach((el) => {
    el.textContent = user.email;
  });

  document.querySelectorAll("[data-logout]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      handleLogout();
    });
  });
}

/**
 * Carrega os componentes compartilhados (menu.html e footer.html) nas páginas internas.
 */
export async function loadSharedLayout(activeNav = "") {
  const headerSlot = document.getElementById("app-header");
  const footerSlot = document.getElementById("app-footer");

  try {
    const requests = [];
    if (headerSlot) {
      requests.push(
        fetch("../../components/menu.html")
          .then((r) => (r.ok ? r.text() : ""))
          .then((html) => {
            headerSlot.innerHTML = html;
          })
      );
    }
    if (footerSlot) {
      requests.push(
        fetch("../../components/footer.html")
          .then((r) => (r.ok ? r.text() : ""))
          .then((html) => {
            footerSlot.innerHTML = html;
          })
      );
    }

    await Promise.all(requests);

    if (activeNav) {
      document.querySelectorAll("[data-nav]").forEach((link) => {
        if (link.dataset.nav === activeNav) {
          link.classList.add("active-custom", "text-brand");
          link.classList.remove("text-secondary");
        }
      });
    }

    hydrateUserHeader();
  } catch (error) {
    console.error("Erro ao carregar componentes de layout:", error);
  }
}

/**
 * Exibe um toast Bootstrap reutilizável na tela.
 */
export function showAppToast(message, variant = "success") {
  const toastEl = document.getElementById("appToast");
  const messageEl = document.getElementById("appToastMessage");
  const iconEl = document.getElementById("appToastIcon");

  if (!toastEl || !messageEl || !window.bootstrap) {
    return;
  }

  messageEl.textContent = message;

  if (iconEl) {
    iconEl.className =
      variant === "danger"
        ? "bi bi-exclamation-triangle-fill text-danger fs-5"
        : variant === "warning"
          ? "bi bi-info-circle-fill text-warning fs-5"
          : "bi bi-check-circle-fill text-success fs-5";
  }

  const toast = window.bootstrap.Toast.getOrCreateInstance(toastEl, {
    delay: 3500
  });
  toast.show();
}
