/**
 * API Fake - JSON Server
 * Requisições GET e POST para persistir e recuperar dados.
 */

const API_BASE = 'http://localhost:3000';

/**
 * Faz GET em um endpoint do JSON Server.
 */
async function get(endpoint) {
  try {
    const response = await fetch(`${API_BASE}/${endpoint}`);
    if (!response.ok) throw new Error(`Erro ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error(`Erro GET /${endpoint}:`, error);
    throw error;
  }
}

/**
 * Faz POST em um endpoint do JSON Server.
 */
async function post(endpoint, data) {
  try {
    const response = await fetch(`${API_BASE}/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`Erro ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error(`Erro POST /${endpoint}:`, error);
    throw error;
  }
}

/**
 * Faz DELETE em um endpoint do JSON Server.
 */
async function del(endpoint) {
  try {
    const response = await fetch(`${API_BASE}/${endpoint}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error(`Erro ${response.status}`);
    return true;
  } catch (error) {
    console.error(`Erro DELETE /${endpoint}:`, error);
    throw error;
  }
}

/**
 * Busca rankings de um usuário específico.
 */
async function getRankingsByUser(userId) {
  return get(`rankings?userId=${userId}`);
}

/**
 * Busca tracks de um ranking específico.
 */
async function getTracksByRanking(rankingId) {
  return get(`tracks?rankingId=${rankingId}`);
}

/**
 * Cria um novo ranking.
 */
async function createRanking(rankingData) {
  return post('rankings', rankingData);
}

/**
 * Adiciona uma track a um ranking.
 */
async function addTrack(trackData) {
  return post('tracks', trackData);
}

/**
 * Remove uma track de um ranking.
 */
async function removeTrack(trackId) {
  return del(`tracks/${trackId}`);
}

export { get, post, del, getRankingsByUser, getTracksByRanking, createRanking, addTrack, removeTrack, API_BASE };