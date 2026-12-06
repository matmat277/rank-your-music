/**
 * Validações - Rank Your Music
 * Validação HTML nativa e expressões regulares (REGEX)
 * para os formulários da aplicação.
 */

/**
 * Padrão REGEX para validação de endereço de e-mail.
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Valida se o e-mail informado tem formato válido.
 * Retorna true se válido, false caso contrário.
 */
function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email).toLowerCase().trim());
}

/**
 * Valida se a senha atende ao requisito mínimo de 8 caracteres.
 */
function isValidPassword(password) {
  return String(password || '').length >= 8;
}

/**
 * Valida se um texto obrigatório não está vazio (após trim).
 */
function isRequired(value) {
  return String(value || '').trim().length > 0;
}

/**
 * Valida se o nome tem pelo menos 2 caracteres e no máximo 100.
 */
function isValidName(name) {
  const trimmed = String(name || '').trim();
  return trimmed.length >= 2 && trimmed.length <= 100;
}

/**
 * Exibe/oculta mensagem de erro abaixo de um campo.
 */
function showFieldError(inputId, message) {
  const input = document.getElementById(inputId);
  if (!input) return;

  // Remove mensagem anterior se existir
  const existing = input.parentElement.querySelector('.field-error');
  if (existing) existing.remove();

  if (message) {
    input.classList.add('is-invalid');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error invalid-feedback d-block';
    errorDiv.textContent = message;
    input.parentElement.appendChild(errorDiv);
  } else {
    input.classList.remove('is-invalid');
  }
}

/**
 * Limpa todas as mensagens de erro de um formulário.
 */
function clearFormErrors(formId) {
  const form = document.getElementById(formId);
  if (!form) return;
  form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  form.querySelectorAll('.field-error').forEach((el) => el.remove());
}

export {
  EMAIL_REGEX,
  isValidEmail,
  isValidPassword,
  isRequired,
  isValidName,
  showFieldError,
  clearFormErrors,
};