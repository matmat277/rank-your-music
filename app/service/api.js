/**
 * Serviço de API Fake (JSON Server) - Rank Your Music
 * Centraliza todas as requisições HTTP reais com fetch().
 */

const API_BASE = "http://localhost:3000";

/**
 * Executa requisição HTTP e trata erros de conexão e status HTTP inválidos.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE}/${endpoint}`;
  let response;

  try {
    response = await fetch(url, options);
  } catch (networkError) {
    throw new Error(
      "Não foi possível conectar ao JSON Server em http://localhost:3000. Verifique se o servidor está em execução.",
    );
  }

  if (!response.ok) {
    throw new Error(`Erro HTTP ${response.status} ao acessar ${endpoint}`);
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

/**
 * Monta query _where compatível com json-server v1 mantendo igualdade estrita de string.
 */
function buildStringEqQuery(field, value) {
  const where = JSON.stringify({ [field]: { eq: String(value) } });
  return `_where=${encodeURIComponent(where)}`;
}

// ==================== USUÁRIOS ====================

export async function getUsers() {
  return request("users");
}

export async function getUserByEmail(email) {
  const normalized = String(email || "")
    .trim()
    .toLowerCase();
  const users = await request(`users?email=${encodeURIComponent(normalized)}`);
  if (Array.isArray(users) && users.length > 0) {
    return (
      users.find((u) => String(u.email).toLowerCase() === normalized) || null
    );
  }
  // Fallback para casos com capitalização diferente no db.json
  const allUsers = await getUsers();
  return (
    allUsers.find((u) => String(u.email).toLowerCase() === normalized) || null
  );
}

export async function createUser(userData) {
  return request("users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
}

// ==================== RANKINGS ====================

export async function getRankings() {
  return request("rankings");
}

export async function getRankingsByUser(userId) {
  const query = buildStringEqQuery("userId", userId);
  const rankings = await request(`rankings?${query}`);
  return Array.isArray(rankings)
    ? rankings.filter((r) => String(r.userId) === String(userId))
    : [];
}

export async function getRankingById(rankingId) {
  return request(`rankings/${encodeURIComponent(rankingId)}`);
}

export async function createRanking(rankingData) {
  return request("rankings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(rankingData),
  });
}

export async function updateRanking(rankingId, rankingData) {
  return request(`rankings/${encodeURIComponent(rankingId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...rankingData,
      updatedAt: new Date().toISOString(),
    }),
  });
}

/**
 * Exclui um ranking e todas as músicas vinculadas a ele para evitar registros órfãos.
 */
export async function deleteRanking(rankingId) {
  const linkedTracks = await getTracksByRanking(rankingId);
  await Promise.all(linkedTracks.map((track) => removeTrack(track.id)));
  await request(`rankings/${encodeURIComponent(rankingId)}`, {
    method: "DELETE",
  });
  return true;
}

// ==================== MÚSICAS (TRACKS) ====================

export async function getTracksByRanking(rankingId) {
  const query = buildStringEqQuery("rankingId", rankingId);
  const tracks = await request(`tracks?${query}`);
  return Array.isArray(tracks)
    ? tracks
        .filter((t) => String(t.rankingId) === String(rankingId))
        .sort((a, b) => (a.position || 999) - (b.position || 999))
    : [];
}

export async function addTrack(trackData) {
  return request("tracks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(trackData),
  });
}

export async function updateTrack(trackId, trackData) {
  return request(`tracks/${encodeURIComponent(trackId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(trackData),
  });
}

export async function removeTrack(trackId) {
  await request(`tracks/${encodeURIComponent(trackId)}`, {
    method: "DELETE",
  });
  return true;
}

export { API_BASE };
