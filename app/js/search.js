/**
 * Search - Rank Your Music
 * Busca músicas via API pública MusicBrainz e exibe resultados na interface.
 * Utiliza jQuery para manipulação do DOM e eventos.
 */

import { searchMusic, getCoverArtUrl } from './music-api.js';
import { showFieldError, clearFormErrors } from './validations.js';
import { addTrack } from './api.js';

const $ = window.jQuery;

const searchInput = document.getElementById('searchInput');
const searchBtn = document.querySelector('button[type="button"]');
const resultsSection = document.querySelector('.col-lg-7 section');
const sidebarTitle = document.getElementById('sidebarAlbumTitle');
const sidebarArtist = document.getElementById('sidebarAlbumArtist');
const sidebarThumb = document.getElementById('sidebarAlbumThumb');
const ratingRange = document.getElementById('ratingRange');
const ratingDisplay = document.getElementById('ratingDisplay');
const confirmBtn = document.querySelector('button[onclick="confirmAddTrack()"]');

let currentTrack = null;

/**
 * Renderiza os resultados da busca na página.
 */
function renderResults(tracks) {
  if (!resultsSection) return;
  const existingCards = resultsSection.querySelectorAll('.custom-card.p-3.mb-3');
  existingCards.forEach((card) => card.remove());
  const header = resultsSection.querySelector('.d-flex.justify-content-between');
  const countSpan = header ? header.querySelector('span') : null;
  if (countSpan) countSpan.textContent = `(${tracks.length} Itens)`;
  const resultsHeader = resultsSection.querySelector('.border-bottom');
  if (!resultsHeader) return;

  tracks.forEach((track) => {
    const card = document.createElement('article');
    card.className = 'custom-card p-3 mb-3 d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3';
    card.innerHTML = `
      <div class="d-flex align-items-center gap-3 min-w-0">
        <img src="${track.coverArt || 'https://via.placeholder.com/140'}" alt="${track.title}" class="album-art-md flex-shrink-0" onerror="this.src='https://via.placeholder.com/140'"/>
        <div class="min-w-0">
          <div class="d-flex align-items-center gap-2 mb-0.5">
            <h2 class="h6 fw-bold text-dark text-truncate mb-0">${escapeHtml(track.title)}</h2>
            <span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle py-0 px-1.5" style="font-size: 10px">LP</span>
          </div>
          <p class="text-muted small text-truncate mb-1">${escapeHtml(track.artist)} • ${track.year || 'Ano não disponível'} • ${escapeHtml(track.label)}</p>
          <div class="d-flex align-items-center gap-2 small text-muted" style="font-size: 11px">
            <span>13 Faixas</span>
            <span>•</span>
            <span>${escapeHtml(track.genre || 'Gênero não disponível')}</span>
            <span>•</span>
            <span class="text-brand fw-bold">Avg: ${track.score}</span>
          </div>
        </div>
      </div>
      <button class="btn btn-brand btn-sm text-nowrap d-inline-flex align-items-center gap-1 px-3 py-1.5 flex-shrink-0" type="button">
        <i class="bi bi-plus-lg"></i>
        <span>Adicionar</span>
      </button>
    `;
    const btn = card.querySelector('button');
    btn.addEventListener('click', () => selectTrack(track));
    resultsHeader.insertAdjacentElement('afterend', card);
  });
  const pagination = resultsSection.querySelector('.pagination');
  if (pagination) {
    const countText = resultsSection.querySelector('.d-flex.justify-content-between span');
    if (countText) countText.textContent = `Mostrando 1 a ${tracks.length} de ${tracks.length} resultados`;
  }
}
/**
 * Preenche a barra lateral com a faixa selecionada.
 */
function selectTrack(track) {
  currentTrack = track;
  if (sidebarTitle) sidebarTitle.textContent = track.title;
  if (sidebarArtist) sidebarArtist.textContent = `${track.artist} (${track.year || '???'})`;
  if (sidebarThumb) {
    sidebarThumb.src = track.coverArt || 'https://via.placeholder.com/120';
    sidebarThumb.onerror = function () { this.src = 'https://via.placeholder.com/120'; };
  }
  if (ratingRange) ratingRange.value = track.score;
  if (ratingDisplay) ratingDisplay.textContent = `${track.score} / 10.0`;
  if (confirmBtn) {
    confirmBtn.onclick = () => confirmAddTrack();
  }
  window.scrollTo({ top: 120, behavior: 'smooth' });
}

/**
 * Confirma e adiciona a faixa ao ranking via POST.
 */
async function confirmAddTrack() {
  if (!currentTrack) return;
  const positionInput = document.getElementById('rankPosition');
  const trackData = {
    rankingId: 'r1',
    title: currentTrack.title,
    artist: currentTrack.artist,
    year: currentTrack.year,
    label: currentTrack.label,
    genre: currentTrack.genre || 'Não definido',
    score: parseFloat(currentTrack.score),
    position: positionInput ? parseInt(positionInput.value) : 1,
    tier: 'S - Lendário',
    notes: '',
    albumArt: currentTrack.coverArt,
    addedAt: new Date().toISOString(),
  };
  try {
    await addTrack(trackData);
    const toastEl = document.getElementById('addTrackToast');
    const toastName = document.getElementById('toastTrackName');
    if (toastName) toastName.textContent = `"${currentTrack.title}"`;
    if (toastEl) {
      const toast = new bootstrap.Toast(toastEl, { delay: 4000 });
      toast.show();
    }
  } catch (error) {
    console.error('Erro ao adicionar faixa:', error);
    alert('Não foi possível adicionar a faixa ao ranking. Verifique se o JSON Server está rodando.');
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

// Inicialização com jQuery
document.addEventListener('DOMContentLoaded', () => {
  // Expõe funções globais para os onclicks existentes no HTML
  window.selectTrack = selectTrack;
  window.confirmAddTrack = confirmAddTrack;

  // Atualiza display do rating
  if (ratingRange && ratingDisplay) {
    ratingRange.addEventListener('input', function () {
      ratingDisplay.textContent = parseFloat(this.value).toFixed(1) + ' / 10.0';
    });
  }

  // Busca ao clicar no botão (usando jQuery para o evento)
  if (searchBtn) {
    $(searchBtn).on('click', async () => {
      const query = searchInput ? searchInput.value : '';
      if (!query || query.trim().length < 2) {
        showFieldError('searchInput', 'Digite pelo menos 2 caracteres para buscar.');
        return;
      }
      clearFormErrors('searchForm');
      try {
        const tracks = await searchMusic(query);
        renderResults(tracks);
      } catch (error) {
        console.error('Erro na busca:', error);
        alert('Erro ao buscar músicas. Verifique sua conexão com a internet.');
      }
    });
  }

  // Busca ao pressionar Enter no input
  if (searchInput) {
    searchInput.addEventListener('keypress', async (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const query = searchInput.value;
        if (!query || query.trim().length < 2) return;
        try {
          const tracks = await searchMusic(query);
          renderResults(tracks);
        } catch (error) {
          console.error('Erro na busca:', error);
          alert('Erro ao buscar músicas.');
        }
      }
    });
  }
});