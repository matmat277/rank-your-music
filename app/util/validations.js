/**
 * Validações - Rank Your Music
 * Validação HTML nativa e expressões regulares (REGEX) para formulários.
 */

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^\(\d{2}\)\s?\d{4,5}-\d{4}$/;

/**
 * Valida se o e-mail informado tem formato válido via REGEX.
 */
function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || "").trim());
}

/**
 * Valida formato opcional de telefone mascarado: (00) 00000-0000 ou (00) 0000-0000.
 */
function isValidPhone(phone) {
  const trimmed = String(phone || "").trim();
  if (!trimmed) {
    return true;
  }
  return PHONE_REGEX.test(trimmed);
}

/**
 * Valida se a senha atende ao requisito mínimo de 8 caracteres.
 */
function isValidPassword(password) {
  return String(password || "").length >= 8;
}

/**
 * Valida se um texto obrigatório não está vazio após trim.
 */
function isRequired(value) {
  return String(value || "").trim().length > 0;
}

/**
 * Valida se o nome tem entre 2 e 100 caracteres.
 */
function isValidName(name) {
  const trimmed = String(name || "").trim();
  return trimmed.length >= 2 && trimmed.length <= 100;
}

/**
 * Valida se a nota está entre 1.0 e 10.0.
 */
function isValidScore(score) {
  const num = Number(score);
  return Number.isFinite(num) && num >= 1.0 && num <= 10.0;
}

/**
 * Exibe ou limpa mensagem de erro de validação abaixo de um campo Bootstrap.
 */
function showFieldError(inputId, message) {
  const input = document.getElementById(inputId);
  if (!input) {
    return;
  }

  const container =
    input.closest(".mb-2, .mb-3, .form-check, .position-relative") || input.parentElement;
  const existing = container.querySelector(`.field-error[data-for="${inputId}"]`);
  if (existing) {
    existing.remove();
  }

  if (message) {
    input.classList.add("is-invalid");
    const errorDiv = document.createElement("div");
    errorDiv.className = "field-error invalid-feedback d-block";
    errorDiv.dataset.for = inputId;
    errorDiv.textContent = message;
    container.appendChild(errorDiv);
  } else {
    input.classList.remove("is-invalid");
  }
}

/**
 * Limpa todas as mensagens de erro de um formulário ou container.
 */
function clearFormErrors(containerId) {
  const container = document.getElementById(containerId);
  if (!container) {
    return;
  }
  container.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
  container.querySelectorAll(".field-error").forEach((el) => el.remove());
}

export {
  EMAIL_REGEX,
  PHONE_REGEX,
  isValidEmail,
  isValidPhone,
  isValidPassword,
  isRequired,
  isValidName,
  isValidScore,
  showFieldError,
  clearFormErrors
};
