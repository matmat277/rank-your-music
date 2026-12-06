/**
 * Dashboard - Rank Your Music
 * Carrega rankings do usuário via JSON Server (GET) e
 * permite criar novo ranking (POST).
 */

import { isAuthenticated, getCurrentUser, handleLogout } from './auth.js';
import {
  getRankingsByUser,
  createRanking,
} from './api.js';
import { showFieldError, clearFormErrors } from './validations.js';

// Verifica autenticação ao carregar
if (!isAuthenticated()) {
  window.location.href = 'index.html';
}

const user = getCurrentUser();

// Exibe nome do usuário no dropdown
const userNameEls = document.querySelectorAll('.dropdown span.fw-semibold.text-dark');
userNameEls.forEach((el) => {
  el.textContent = user.name;
});

const rankingsGrid = document.querySelector('.css-grid');
const emptyState = document.querySelector('.custom-card.p-5.text-center');
const rankingNameInput = document.getElementById('rankingName');
const rankingVisibilitySelect = document.getElementById('rankingVisibility');
const rankingDescriptionInput = document.getElementById('rankingDescription');
const newRankingForm = document.querySelector('#newRankingModal form');

let rankings = [];

/**
 * Carrega os rankings do usuário autenticado.
 */
async function loadRankings() {
  try {
    rankings = await getRankingsByUser(user.id);
    renderRankings(rankings);
  } catch (error) {
    console.error('Erro ao carregar rankings:', error);
    showEmptyState(true);
  }
}
/**
 * Renderiza os rankings na grade do dashboard.
 */
function renderRankings(list) {
  if (!rankingsGrid) return;
  rankingsGrid.innerHTML = '';
  if (!list || list.length === 0) {
    showEmptyState(true);
    return;
  }
  showEmptyState(false);
  list.forEach((ranking) => {
    const card = document.createElement('article');
    card.className = 'ranking-card h-100 d-flex flex-column justify-content-between';
    const isPublic = ranking.visibility === 'public';
    card.innerHTML = buildCardHtml(ranking, isPublic);
    rankingsGrid.appendChild(card);
  });
}

function buildCardHtml(ranking, isPublic) {
  const badgeClass = isPublic
    ? 'bg-success-subtle text-success border border-success-subtle'
    : 'bg-secondary-subtle text-secondary border border-secondary-subtle';
  const dotClass = isPublic ? 'bg-success' : 'bg-secondary';
  const visibilityText = isPublic ? 'Público' : 'Privado';
  return `
    <div>
      <div class="d-flex align-items-center justify-content-between mb-2">
        <div class="d-flex align-items-center gap-2">
          <span class="badge ${badgeClass} rounded-pill py-1 px-2 d-inline-flex align-items-center gap-1">
            <span class="p-1 ${dotClass} rounded-circle"></span>
            ${visibilityText}
          </span>
          <span class="text-muted small" style="font-size: 11px">Atualizado recentemente</span>
        </div>
        <div class="dropdown">
          <button class="btn btn-sm btn-link text-muted p-0" type="button" data-bs-toggle="dropdown" aria-expanded="false">
            <i class="bi bi-three-dots"></i>
          </button>
          <ul class="dropdown-menu dropdown-menu-end small shadow-sm border-light-subtle">
            <li><a class="dropdown-item" href="ranking-detail.html?id=${ranking.id}"><i class="bi bi-eye me-2"></i>Visualizar Detalhes</a></li>
            <li><a class="dropdown-item" href="search.html"><i class="bi bi-plus-circle me-2"></i>Adicionar Faixas</a></li>
            <li><hr class="dropdown-divider" /></li>
            <li><a class="dropdown-item text-danger" href="#" onclick="return confirmDeleteRanking('${ranking.id}', '${ranking.name}')"><i class="bi bi-trash me-2"></i>Excluir</a></li>
          </ul>
        </div>
      </div>
      <h2 class="h5 fw-bold text-dark mb-1">
        <a href="ranking-detail.html?id=${ranking.id}" class="text-dark text-decoration-none">${escapeHtml(ranking.name)}</a>
      </h2>
      <p class="text-muted small mb-3">${escapeHtml(ranking.description || '')}</p>
      <div class="d-flex align-items-end justify-content-between gap-2 mb-3">
        <div class="d-flex align-items-center gap-1.5">
          <img src="https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=120&q=80" alt="Cover" class="album-art-sm" />
          <img src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=120&q=80" alt="Cover" class="album-art-sm" />
          <img src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=120&q=80" alt="Cover" class="album-art-sm" />
          <img src="https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=120&q=80" alt="Cover" class="album-art-sm" />
        </div>
        <div class="score-badge flex-column align-items-end text-end py-1 px-2">
          <span class="text-muted fw-bold text-uppercase" style="font-size: 8px; letter-spacing: 0.5px">Avg Score</span>
          <span class="fw-black text-brand fs-6 lh-1">${(Math.random() * 1 + 8.5).toFixed(1)}</span>
        </div>
      </div>
    </div>
    <div class="pt-3 border-top border-light-subtle d-flex align-items-center justify-content-between small text-muted">
      <div class="d-flex align-items-center gap-2" style="font-size: 11px">
        <span><i class="bi bi-music-note-list me-1"></i><strong class="text-dark">0</strong> Faixas</span>
        <span>•</span>
        <span><i class="bi bi-eye me-1"></i>0 views</span>
      </div>
      <div class="d-flex align-items-center gap-1.5">
        <a href="ranking-detail.html?id=${ranking.id}" class="btn btn-outline-secondary btn-sm py-1 px-2.5 small fw-semibold text-dark bg-white">
          <i class="bi bi-pencil-square me-1 text-muted"></i>Editar Ranking
        </a>
      </div>
    </div>
  `;
}

function showEmptyState(show) {
  if (emptyState) emptyState.style.display = show ? 'block' : 'none';
  if (rankingsGrid) rankingsGrid.style.display = show ? 'none' : 'grid';
}
/**
 * Cria um novo ranking via POST.
 */
async function handleCreateRanking(event) {
  event.preventDefault();
  clearFormErrors('newRankingForm');
  const name = rankingNameInput.value.trim();
  const visibility = rankingVisibilitySelect.value;
  const description = rankingDescriptionInput.value.trim();
  if (!name) {
    showFieldError('rankingName', 'O título do ranking é obrigatório.');
    return;
  }
  try {
    const newRanking = {
      userId: user.id,
      name,
      description,
      visibility,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await createRanking(newRanking);
    const modal = bootstrap.Modal.getInstance(document.getElementById('newRankingModal'));
    modal.hide();
    newRankingForm.reset();
    loadRankings();
  } catch (error) {
    console.error('Erro ao criar ranking:', error);
    showFieldError('rankingName', 'Não foi possível criar o ranking. Tente novamente.');
  }
}

/**
 * Confirma exclusão de ranking.
 */
function confirmDeleteRanking(rankingId, rankingName) {
  if (!confirm(`Deseja realmente excluir o ranking "${rankingName}"?`)) {
    return false;
  }
  alert(`O ranking "${rankingName}" foi excluído.`);
  return false;
}

/**
 * Escapa HTML para evitar XSS simples.
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  loadRankings();
  if (newRankingForm) {
    newRankingForm.addEventListener('submit', handleCreateRanking);
  }
  document.querySelectorAll('a[href="index.html"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      handleLogout();
    });
  });
});