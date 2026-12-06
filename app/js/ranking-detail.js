/**
 * Ranking Detail - Rank Your Music
 * Exibe detalhes de um ranking e permite remover músicas (US10).
 * Utiliza Web Storage para manter o estado das faixas do ranking.
 */

import { isAuthenticated, handleLogout } from './auth.js';
import { getTracksByRanking, removeTrack } from './api.js';

if (!isAuthenticated()) {
  window.location.href = 'index.html';
}

// Logout links
document.querySelectorAll('a[href="index.html"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    handleLogout();
  });
});

const trackList = document.querySelector('.col-lg-8 section');

let tracks = [];

/**
 * Carrega as faixas de um ranking via GET.
 */
async function loadTracks() {
  const urlParams = new URLSearchParams(window.location.search);
  const rankingId = urlParams.get('id') || 'r1';

  try {
    tracks = await getTracksByRanking(rankingId);
  } catch (error) {
    console.error('Erro ao carregar faixas:', error);
    tracks = getDefaultTracks();
  }

  renderTracks(tracks);
}

/**
 * Retorna faixas padrão para demonstração quando a API não está disponível.
 */
function getDefaultTracks() {
  return [
    {
      id: 't1',
      title: 'Selected Ambient Works 85-92',
      artist: 'Aphex Twin',
      year: 1992,
      label: 'Apollo Records',
      genre: 'IDM',
      score: 9.8,
      position: 1,
      albumArt: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=140&q=80',
    },
    {
      id: 't2',
      title: 'Music Has the Right to Children',
      artist: 'Boards of Canada',
      year: 1998,
      label: 'Warp Records',
      genre: 'Downtempo',
      score: 9.5,
      position: 2,
      albumArt: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=140&q=80',
    },
    {
      id: 't3',
      title: 'Untrue',
      artist: 'Burial',
      year: 2007,
      label: 'Hyperdub',
      genre: 'Dubstep',
      score: 9.4,
      position: 3,
      albumArt: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=140&q=80',
    },
    {
      id: 't4',
      title: 'Dummy',
      artist: 'Portishead',
      year: 1994,
      label: 'Go! Beat',
      genre: 'Trip Hop',
      score: 9.1,
      position: 4,
      albumArt: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=140&q=80',
    },
    {
      id: 't5',
      title: 'Geogaddi',
      artist: 'Boards of Canada',
      year: 2002,
      label: 'Warp Records',
      genre: 'IDM',
      score: 8.9,
      position: 5,
      albumArt: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=140&q=80',
    },
  ];
}
/**
 * Renderiza as faixas na lista do ranking.
 */
function renderTracks(trackListData) {
  if (!trackList) return;
  const container = trackList;
  const existingTracks = container.querySelectorAll('.track-item');
  existingTracks.forEach((el) => el.remove());
  const header = container.querySelector('.d-flex.justify-content-between');
  const badge = header ? header.querySelector('.badge') : null;
  if (badge) badge.textContent = `${trackListData.length} entradas`;
  trackListData.forEach((track, index) => {
    const position = String(index + 1).padStart(2, '0');
    const article = document.createElement('article');
    article.className = 'track-item d-flex align-items-center justify-content-between gap-3 mb-3';
    article.dataset.trackId = track.id;
    article.innerHTML = `
      <div class="d-flex align-items-center gap-3 min-w-0">
        <span class="track-rank-number">${position}</span>
        <img src="${track.albumArt || 'https://via.placeholder.com/140'}" alt="${track.title}" class="album-art-md flex-shrink-0" onerror="this.src='https://via.placeholder.com/140'"/>
        <div class="min-w-0">
          <div class="d-flex align-items-center gap-2 mb-0.5">
            <h3 class="h6 fw-bold text-dark text-truncate mb-0">${escapeHtml(track.title)}</h3>
            <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle py-0 px-1.5" style="font-size: 10px">${escapeHtml(track.genre)}</span>
          </div>
          <p class="text-muted small text-truncate mb-0">${escapeHtml(track.artist)} • ${track.year || ''} • ${escapeHtml(track.label)}</p>
        </div>
      </div>
      <div class="d-flex align-items-center gap-2 flex-shrink-0">
        <div class="text-end">
          <div class="score-badge">${track.score}</div>
          <div class="text-muted small d-none d-sm-block" style="font-size: 10px">Score</div>
        </div>
        <div class="dropdown">
          <button class="btn btn-sm btn-light border-0 text-muted p-1 rounded-circle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
            <i class="bi bi-three-dots-vertical"></i>
          </button>
          <ul class="dropdown-menu dropdown-menu-end small shadow-sm border-light-subtle">
            <li><a class="dropdown-item" href="search.html"><i class="bi bi-pencil me-2"></i>Editar Posição / Nota</a></li>
            <li><a class="dropdown-item text-danger remove-track" href="#" data-track-id="${track.id}" data-track-title="${escapeHtml(track.title)}"><i class="bi bi-trash me-2"></i>Remover</a></li>
          </ul>
        </div>
      </div>
    `;
    const removeLink = article.querySelector('.remove-track');
    removeLink.addEventListener('click', (e) => {
      e.preventDefault();
      handleRemoveTrack(track.id, track.title);
    });
    container.appendChild(article);
  });
}

/**
 * Remove uma faixa do ranking com confirmação (US10 - CA10.1, CA10.3).
 */
async function handleRemoveTrack(trackId, trackTitle) {
  const confirmed = confirm(`Deseja realmente remover a música "${trackTitle}" deste ranking?`);
  if (!confirmed) {
    return;
  }
  try {
    await removeTrack(trackId);
    tracks = tracks.filter((t) => t.id !== trackId);
    renderTracks(tracks);
    alert(`A música "${trackTitle}" foi removida do ranking.`);
  } catch (error) {
    console.error('Erro ao remover faixa:', error);
    alert('Não foi possível remover a música. A faixa permanece na lista. (CA10.6)');
  }
}

/**
 * Escapa HTML.
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Inicialização
document.addEventListener('DOMContentLoaded', loadTracks);