/**
 * Web Storage - Rank Your Music
 * Gerencia sessão do usuário e preferências locais usando
 * sessionStorage (sessão) e localStorage (preferências).
 */

const STORAGE_KEYS = {
  SESSION_USER: 'rym_session_user',
  REMEMBER_ME: 'rym_remember_me',
  USER_PREFERENCES: 'rym_user_preferences',
};

/**
 * Salva o usuário autenticado na sessão.
 * Se rememberMe for true, também persiste em localStorage.
 */
function saveSessionUser(user, rememberMe = false) {
  const payload = {
    id: user.id,
    name: user.name,
    email: user.email,
    loggedAt: new Date().toISOString(),
  };

  sessionStorage.setItem(STORAGE_KEYS.SESSION_USER, JSON.stringify(payload));

  if (rememberMe) {
    localStorage.setItem(STORAGE_KEYS.REMEMBER_ME, JSON.stringify(payload));
  } else {
    localStorage.removeItem(STORAGE_KEYS.REMEMBER_ME);
  }
}

/**
 * Recupera o usuário da sessão ativa.
 * Retorna null se não houver sessão.
 */
function getSessionUser() {
  const raw = sessionStorage.getItem(STORAGE_KEYS.SESSION_USER);
  if (!raw) return null;
  return JSON.parse(raw);
}

/**
 * Remove os dados de autenticação da sessão (logout).
 */
function clearSessionUser() {
  sessionStorage.removeItem(STORAGE_KEYS.SESSION_USER);
  localStorage.removeItem(STORAGE_KEYS.REMEMBER_ME);
}

/**
 * Verifica se existe uma sessão ativa.
 */
function isAuthenticated() {
  return getSessionUser() !== null;
}

/**
 * Salva uma preferência simples do usuário (ex.: tema, fonte).
 */
function savePreference(key, value) {
  const prefs = getPreferences();
  prefs[key] = value;
  localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(prefs));
}

/**
 * Recupera todas as preferências do usuário.
 */
function getPreferences() {
  const raw = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
  if (!raw) return {};
  return JSON.parse(raw);
}

export {
  saveSessionUser,
  getSessionUser,
  clearSessionUser,
  isAuthenticated,
  savePreference,
  getPreferences,
  STORAGE_KEYS,
};