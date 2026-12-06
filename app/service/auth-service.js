/**
 * Serviço de Autenticação - Rank Your Music
 * Login, cadastro, logout e proteção de rotas via JSON Server e Web Storage.
 * Nota: autenticação demonstrativa acadêmica sem criptografia/JWT para produção.
 */

import {
  saveSessionUser,
  getSessionUser,
  clearSessionUser,
  isAuthenticated,
} from "../util/storage.js";
import { getUserByEmail, createUser } from "./api.js";
import { createUserModel } from "../model/user.js";
import {
  isValidEmail,
  isValidPhone,
  isValidPassword,
  isRequired,
  isValidName,
  showFieldError,
  clearFormErrors,
} from "../util/validations.js";

/**
 * Realiza login validando credenciais contra o JSON Server.
 */
async function handleLogin(event) {
  event.preventDefault();
  clearFormErrors("loginForm");

  const emailInput = document.getElementById("login-username");
  const passwordInput = document.getElementById("login-password");
  const rememberInput = document.getElementById("rememberMe");

  const email = emailInput ? emailInput.value.trim() : "";
  const password = passwordInput ? passwordInput.value : "";
  const rememberMe = Boolean(rememberInput && rememberInput.checked);

  let hasError = false;

  if (!isRequired(email) || !isValidEmail(email)) {
    showFieldError("login-username", "Informe um e-mail válido.");
    hasError = true;
  }

  if (!isValidPassword(password)) {
    showFieldError(
      "login-password",
      "A senha deve ter no mínimo 8 caracteres.",
    );
    hasError = true;
  }

  if (hasError) return;

  try {
    const user = await getUserByEmail(email);

    if (!user) {
      showFieldError("login-username", "Usuário não encontrado.");
      return;
    }

    if (user.password !== password) {
      showFieldError("login-password", "Senha incorreta.");
      return;
    }

    saveSessionUser(user, rememberMe);
    window.location.href = "../dashboard/index.html";
  } catch (error) {
    console.error("Erro ao fazer login:", error);
    showFieldError(
      "login-username",
      error.message || "Não foi possível conectar ao servidor.",
    );
  }
}

/**
 * Realiza cadastro de novo usuário via POST no JSON Server.
 */
async function handleRegister(event) {
  event.preventDefault();
  clearFormErrors("registerForm");

  const nameInput = document.getElementById("reg-name");
  const emailInput = document.getElementById("reg-email");
  const phoneInput = document.getElementById("reg-phone");
  const passwordInput = document.getElementById("reg-password");
  const termsInput = document.getElementById("acceptTerms");

  const name = nameInput ? nameInput.value.trim() : "";
  const email = emailInput ? emailInput.value.trim() : "";
  const phone = phoneInput ? phoneInput.value.trim() : "";
  const password = passwordInput ? passwordInput.value : "";
  const acceptTerms = Boolean(termsInput && termsInput.checked);

  let hasError = false;

  if (!isValidName(name)) {
    showFieldError("reg-name", "O nome deve ter entre 2 e 100 caracteres.");
    hasError = true;
  }

  if (!isValidEmail(email)) {
    showFieldError("reg-email", "Informe um e-mail válido.");
    hasError = true;
  }

  if (!isValidPhone(phone)) {
    showFieldError(
      "reg-phone",
      "Informe um telefone válido no formato (00) 00000-0000.",
    );
    hasError = true;
  }

  if (!isValidPassword(password)) {
    showFieldError("reg-password", "A senha deve ter no mínimo 8 caracteres.");
    hasError = true;
  }

  if (!acceptTerms) {
    showFieldError(
      "acceptTerms",
      "Você deve aceitar os termos para continuar.",
    );
    hasError = true;
  }

  if (hasError) return;

  try {
    const existing = await getUserByEmail(email);
    if (existing) {
      showFieldError("reg-email", "Este e-mail já está cadastrado.");
      return;
    }

    const userPayload = createUserModel({ name, email, phone, password });
    const createdUser = await createUser(userPayload);

    saveSessionUser(createdUser, false);
    window.location.href = "../dashboard/index.html";
  } catch (error) {
    console.error("Erro ao cadastrar:", error);
    showFieldError(
      "reg-email",
      error.message || "Não foi possível criar a conta.",
    );
  }
}

/**
 * Encerra a sessão do usuário e redireciona para a tela de login.
 */
function handleLogout() {
  clearSessionUser();
  window.location.href = "../login/index.html";
}

/**
 * Garante que a página restrita só seja acessada por usuário autenticado.
 */
function requireAuth() {
  const user = getSessionUser();
  if (!user) {
    window.location.replace("../login/index.html");
    return null;
  }
  return user;
}

/**
 * Retorna o usuário autenticado atual ou null.
 */
function getCurrentUser() {
  return getSessionUser();
}

export {
  handleLogin,
  handleRegister,
  handleLogout,
  requireAuth,
  getCurrentUser,
  isAuthenticated,
};
