/**
 * Autenticação - Rank Your Music
 * Login, logout e verificação de sessão nas páginas restritas.
 * Integra Web Storage e JSON Server.
 */

import {
  saveSessionUser,
  getSessionUser,
  clearSessionUser,
  isAuthenticated,
} from './storage.js';
import { isValidEmail, isValidPassword, showFieldError, clearFormErrors } from './validations.js';

const API_BASE = 'http://localhost:3000';

/**
 * Realiza login do usuário.
 * Busca o usuário no JSON Server e, se as credenciais baterem,
 * cria a sessão e redireciona para o dashboard.
 */
async function handleLogin(event) {
  event.preventDefault();
  clearFormErrors('loginForm');

  const usernameInput = document.getElementById('login-username');
  const passwordInput = document.getElementById('login-password');
  const rememberInput = document.getElementById('rememberMe');

  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const rememberMe = rememberInput && rememberInput.checked;

  // Validações básicas
  let hasError = false;

  if (!isRequired(username)) {
    showFieldError('login-username', 'Informe seu e-mail ou usuário.');
    hasError = true;
  }

  if (!isValidPassword(password)) {
    showFieldError('login-password', 'A senha deve ter no mínimo 8 caracteres.');
    hasError = true;
  }

  if (hasError) return;

  try {
    const response = await fetch(`${API_BASE}/users?email=${encodeURIComponent(username)}`);
    const users = await response.json();

    if (users.length === 0) {
      showFieldError('login-username', 'Usuário não encontrado.');
      return;
    }

    const user = users[0];

    if (user.password !== password) {
      showFieldError('login-password', 'Senha incorreta.');
      return;
    }

    // Sucesso: cria sessão
    saveSessionUser(user, rememberMe);

    // Redireciona para o dashboard
    window.location.href = 'dashboard.html';
  } catch (error) {
    console.error('Erro ao fazer login:', error);
    showFieldError(
      'login-username',
      'Não foi possível conectar ao servidor. Tente novamente.'
    );
  }
}

/**
 * Realiza cadastro de novo usuário via POST no JSON Server.
 */
async function handleRegister(event) {
  event.preventDefault();
  clearFormErrors('registerForm');

  const nameInput = document.getElementById('reg-name');
  const emailInput = document.getElementById('reg-email');
  const passwordInput = document.getElementById('reg-password');
  const termsInput = document.getElementById('acceptTerms');

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const acceptTerms = termsInput && termsInput.checked;

  let hasError = false;

  if (!isValidName(name)) {
    showFieldError('reg-name', 'O nome deve ter entre 2 e 100 caracteres.');
    hasError = true;
  }

  if (!isValidEmail(email)) {
    showFieldError('reg-email', 'Informe um e-mail válido.');
    hasError = true;
  }

  if (!isValidPassword(password)) {
    showFieldError('reg-password', 'A senha deve ter no mínimo 8 caracteres.');
    hasError = true;
  }

  if (!acceptTerms) {
    showFieldError('acceptTerms', 'Você deve aceitar os termos para continuar.');
    hasError = true;
  }

  if (hasError) return;

  try {
    // Verifica se o e-mail já existe
    const checkResponse = await fetch(
      `${API_BASE}/users?email=${encodeURIComponent(email)}`
    );
    const existingUsers = await checkResponse.json();

    if (existingUsers.length > 0) {
      showFieldError('reg-email', 'Este e-mail já está cadastrado.');
      return;
    }

    // Cadastra novo usuário (POST)
    const newUser = {
      name,
      email,
      password,
      createdAt: new Date().toISOString(),
    };

    const createResponse = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser),
    });

    if (!createResponse.ok) throw new Error('Falha ao criar conta');

    const createdUser = await createResponse.json();

    // Faz login automático após cadastro
    saveSessionUser(createdUser, false);
    window.location.href = 'dashboard.html';
  } catch (error) {
    console.error('Erro ao cadastrar:', error);
    showFieldError(
      'reg-email',
      'Não foi possível criar a conta. Tente novamente.'
    );
  }
}

/**
 * Encerra a sessão do usuário, limpa o storage e redireciona para o login.
 */
function handleLogout() {
  clearSessionUser();
  window.location.href = 'index.html';
}

/**
 * Verifica autenticação em páginas restritas.
 * Se não houver sessão, redireciona para o login.
 */
function requireAuth() {
  if (!isAuthenticated()) {
    window.location.href = 'index.html';
    return false;
  }
  return true;
}

/**
 * Retorna o usuário logado ou null.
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
  API_BASE,
};