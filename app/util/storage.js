/**
 * Web Storage - Rank Your Music
 * Gerencia sessão do usuário (sessionStorage + localStorage) e preferências locais.
 */

const STORAGE_KEYS = {
  SESSION_USER: "rym_session_user",
  REMEMBER_ME: "rym_remember_me",
  USER_PREFERENCES: "rym_user_preferences",
  ACTIVE_RANKING_ID: "rym_active_ranking_id"
};

/**
 * Salva o usuário autenticado na sessão.
 * Se rememberMe for true, também persiste em localStorage.
 */
function saveSessionUser(user, rememberMe = false) {
  const payload = {
    id: String(user.id),
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    loggedAt: new Date().toISOString()
  };

  sessionStorage.setItem(STORAGE_KEYS.SESSION_USER, JSON.stringify(payload));

  if (rememberMe) {
    localStorage.setItem(STORAGE_KEYS.REMEMBER_ME, JSON.stringify(payload));
  } else {
    localStorage.removeItem(STORAGE_KEYS.REMEMBER_ME);
  }
}

/**
 * Recupera o usuário da sessão ativa (sessionStorage ou localStorage com rememberMe).
 */
function getSessionUser() {
  const rawSession = sessionStorage.getItem(STORAGE_KEYS.SESSION_USER);
  if (rawSession) {
    try {
      return JSON.parse(rawSession);
    } catch {
      sessionStorage.removeItem(STORAGE_KEYS.SESSION_USER);
    }
  }

  const rawRemember = localStorage.getItem(STORAGE_KEYS.REMEMBER_ME);
  if (rawRemember) {
    try {
      const parsed = JSON.parse(rawRemember);
      sessionStorage.setItem(STORAGE_KEYS.SESSION_USER, JSON.stringify(parsed));
      return parsed;
    } catch {
      localStorage.removeItem(STORAGE_KEYS.REMEMBER_ME);
    }
  }

  return null;
}

/**
 * Remove os dados de autenticação da sessão (logout).
 */
function clearSessionUser() {
  sessionStorage.removeItem(STORAGE_KEYS.SESSION_USER);
  sessionStorage.removeItem(STORAGE_KEYS.ACTIVE_RANKING_ID);
  localStorage.removeItem(STORAGE_KEYS.REMEMBER_ME);
}

/**
 * Verifica se existe uma sessão ativa.
 */
function isAuthenticated() {
  return getSessionUser() !== null;
}

/**
 * Salva o último ranking selecionado na sessão para navegação fluida.
 */
function saveActiveRankingId(rankingId) {
  if (!rankingId) {
    sessionStorage.removeItem(STORAGE_KEYS.ACTIVE_RANKING_ID);
    return;
  }
  sessionStorage.setItem(STORAGE_KEYS.ACTIVE_RANKING_ID, String(rankingId));
}

/**
 * Recupera o último ranking selecionado na sessão.
 */
function getActiveRankingId() {
  return sessionStorage.getItem(STORAGE_KEYS.ACTIVE_RANKING_ID);
}

/**
 * Salva uma preferência do usuário em localStorage.
 */
function savePreference(key, value) {
  const prefs = getPreferences();
  prefs[key] = value;
  localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(prefs));
}

/**
 * Recupera todas as preferências do usuário em localStorage.
 */
function getPreferences() {
  const raw = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
  if (!raw) {
    return {};
  }
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export {
  STORAGE_KEYS,
  saveSessionUser,
  getSessionUser,
  clearSessionUser,
  isAuthenticated,
  saveActiveRankingId,
  getActiveRankingId,
  savePreference,
  getPreferences
};
