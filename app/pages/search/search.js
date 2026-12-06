/**
 * Search & Add - Rank Your Music
 * Integração real com MusicBrainz API + Cover Art Archive e persistência no JSON Server.
 */

import { requireAuth } from "../../service/auth-service.js";
import { getRankingsByUser, getTracksByRanking, addTrack } from "../../service/api.js";
import { searchMusic, getCoverArtSrcset } from "../../service/music-service.js";
import { createTrackModel } from "../../model/track.js";
import { getActiveRankingId, saveActiveRankingId } from "../../util/storage.js";
import { isValidScore, showFieldError, clearFormErrors } from "../../util/validations.js";
import { DEFAULT_COVER_PATH, escapeHtml, loadSharedLayout, showAppToast } from "../../index.js";

const $ = window.jQuery;
const currentUser = requireAuth();

let userRankings = [];
let selectedRankingId = null;
let currentQueueTracks = [];
let searchResults = [];
let selectedTrack = null;

function formatDuration(ms) {
  if (!ms || !Number.isFinite(Number(ms))) {
    return null;
  }
  const totalSec = Math.round(Number(ms) / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = String(totalSec % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

async function loadUserRankings() {
  if (!currentUser) {
    return;
  }

  try {
    userRankings = await getRankingsByUser(currentUser.id);
    const $select = $("#targetRankingSelect");
    $select.empty();

    if (userRankings.length === 0) {
      $select.append('<option value="">Você ainda não possui rankings</option>');
      $select.prop("disabled", true);
      $("#contextRankingText").html(
        'Você ainda não possui nenhum ranking. <a href="../dashboard/index.html" class="fw-bold text-brand">Crie um ranking no Dashboard</a> primeiro.'
      );
      $("#contextRankingLink").attr("href", "../dashboard/index.html");
      $("#queueTitle").text("Nenhum ranking disponível");
      $("#queueCountBadge").text("0 faixas");
      $("#queuePreviewList").html(
        '<li class="list-group-item px-0 py-2 text-muted">Crie um ranking no Dashboard para adicionar músicas.</li>'
      );
      return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const urlRankingId = urlParams.get("rankingId");
    const savedId = getActiveRankingId();

    const matched =
      userRankings.find((r) => String(r.id) === String(urlRankingId)) ||
      userRankings.find((r) => String(r.id) === String(savedId)) ||
      userRankings[0];

    userRankings.forEach((ranking) => {
      $select.append(
        `<option value="${escapeHtml(ranking.id)}">${escapeHtml(ranking.name)}</option>`
      );
    });

    $select.prop("disabled", false);
    selectedRankingId = String(matched.id);
    $select.val(selectedRankingId);
    saveActiveRankingId(selectedRankingId);

    await loadQueueForRanking(selectedRankingId);
  } catch (error) {
    console.error("Erro ao carregar rankings do usuário:", error);
    $("#contextRankingText").text(error.message || "Erro ao carregar rankings.");
  }
}

async function loadQueueForRanking(rankingId) {
  const ranking = userRankings.find((r) => String(r.id) === String(rankingId));
  if (!ranking) {
    return;
  }

  const detailUrl = `../ranking-detail/index.html?id=${encodeURIComponent(ranking.id)}`;
  $("#contextRankingLink").attr("href", detailUrl);
  $("#cancelToDetailLink").attr("href", detailUrl);
  $("#queueViewAllLink").attr("href", detailUrl);
  $("#queueTitle").text(`Fila em "${ranking.name}"`);

  try {
    currentQueueTracks = await getTracksByRanking(ranking.id);
    $("#contextRankingText").html(
      `Ranking de destino ativo: <strong class="fw-bold text-dark">${escapeHtml(ranking.name)}</strong> (${currentQueueTracks.length} faixa(s))`
    );
    $("#queueCountBadge").text(`${currentQueueTracks.length} faixa(s)`);
    $("#rankPosition").val(currentQueueTracks.length + 1);

    const $list = $("#queuePreviewList");
    $list.empty();

    if (currentQueueTracks.length === 0) {
      $list.html(
        '<li class="list-group-item px-0 py-2 text-muted">Nenhuma faixa neste ranking ainda.</li>'
      );
      return;
    }

    currentQueueTracks.slice(0, 5).forEach((track, idx) => {
      const pos = String(track.position || idx + 1).padStart(2, "0");
      $list.append(`
        <li class="list-group-item px-0 py-2 d-flex align-items-center justify-content-between border-light-subtle">
          <div class="d-flex align-items-center gap-2 min-w-0">
            <span class="fw-bold text-muted" style="width: 28px">#${pos}</span>
            <div class="min-w-0">
              <p class="fw-semibold text-dark text-truncate mb-0">${escapeHtml(track.title)}</p>
              <span class="text-muted" style="font-size: 11px">${escapeHtml(track.artist)}</span>
            </div>
          </div>
          <span class="score-badge-sm flex-shrink-0">${Number(track.score).toFixed(1)}</span>
        </li>
      `);
    });
  } catch (error) {
    console.error("Erro ao carregar fila do ranking:", error);
    $("#contextRankingText").text(error.message || "Erro ao carregar faixas do ranking.");
  }
}

function renderSearchLoading() {
  $("#resultsCountLabel").text("(buscando...)");
  $("#searchResultsList").html(`
    <div class="custom-card p-4 text-center text-muted small">
      <div class="spinner-border spinner-border-sm text-brand me-2" role="status"></div>
      Consultando API pública da MusicBrainz...
    </div>
  `);
}

function renderSearchError(message) {
  $("#resultsCountLabel").text("(erro)");
  $("#searchResultsList").html(`
    <div class="alert alert-danger small mb-0">
      <i class="bi bi-exclamation-triangle-fill me-2"></i>${escapeHtml(message)}
    </div>
  `);
}

function renderSearchResults(results, query) {
  const $container = $("#searchResultsList");
  $container.empty();
  $("#resultsCountLabel").text(`(${results.length} item(ns))`);

  if (results.length === 0) {
    $container.html(`
      <div class="custom-card p-4 text-center text-muted small">
        <i class="bi bi-search fs-4 d-block mb-2 text-secondary"></i>
        Nenhum resultado encontrado na MusicBrainz para "<strong>${escapeHtml(query)}</strong>".
      </div>
    `);
    return;
  }

  results.forEach((item, index) => {
    const duration = formatDuration(item.durationMs);
    const metaParts = [item.artist];
    if (item.album && item.kind === "recording") {
      metaParts.push(item.album);
    }
    if (item.year) {
      metaParts.push(String(item.year));
    }
    if (item.label) {
      metaParts.push(item.label);
    }

    const subParts = [];
    subParts.push(item.kind === "release" ? "Álbum (Release)" : "Música (Recording)");
    if (duration) {
      subParts.push(`Duração: ${duration}`);
    }
    if (item.trackCount) {
      subParts.push(`${item.trackCount} faixas`);
    }
    if (item.genre) {
      subParts.push(item.genre);
    }

    const coverSrc = item.coverArt || DEFAULT_COVER_PATH;

    const $card = $(`
      <article class="custom-card search-result-card p-3 mb-3 d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3" data-result-index="${index}">
        <div class="d-flex align-items-center gap-3 min-w-0">
          <img
            src="${escapeHtml(coverSrc)}"
            srcset="${getCoverArtSrcset(item.coverArt)}"
            alt="${escapeHtml(item.title)}"
            class="album-art-md flex-shrink-0"
            loading="lazy"
            decoding="async"
            onerror="this.onerror=null;this.src='${DEFAULT_COVER_PATH}'"
          />
          <div class="min-w-0">
            <h3 class="h6 fw-bold text-dark text-truncate mb-1">${escapeHtml(item.title)}</h3>
            <p class="text-muted small text-truncate mb-1">${escapeHtml(metaParts.join(" • "))}</p>
            <div class="d-flex flex-wrap align-items-center gap-2 small text-muted" style="font-size: 11px">
              <span>${escapeHtml(subParts.join(" • "))}</span>
            </div>
          </div>
        </div>
        <button type="button" class="btn btn-brand btn-sm text-nowrap d-inline-flex align-items-center gap-1 px-3 py-1 flex-shrink-0 select-track-btn">
          <i class="bi bi-plus-lg"></i>
          <span>Selecionar</span>
        </button>
      </article>
    `);

    $card.find(".select-track-btn").on("click", () => selectTrack(item, index));
    $container.append($card);
  });
}

function selectTrack(item, index) {
  selectedTrack = item;
  $(".search-result-card").removeClass("selected");
  $(`.search-result-card[data-result-index="${index}"]`).addClass("selected");

  $("#selectionBadge").text("Selecionado");
  $("#sidebarAlbumTitle").text(item.title);

  const infoParts = [item.artist];
  if (item.album && item.kind === "recording") {
    infoParts.push(item.album);
  }
  if (item.year) {
    infoParts.push(String(item.year));
  }
  $("#sidebarAlbumArtist").text(infoParts.join(" • "));

  const $thumb = $("#sidebarAlbumThumb");
  $thumb
    .off("error")
    .on("error", function () {
      this.src = DEFAULT_COVER_PATH;
    })
    .attr("src", item.coverArt || DEFAULT_COVER_PATH);

  $("#confirmAddBtn").prop("disabled", !selectedRankingId);
}

async function handleSearchSubmit(event) {
  event.preventDefault();
  clearFormErrors("musicSearchForm");

  const query = ($("#searchInput").val() || "").trim();
  if (query.length < 2) {
    showFieldError("searchInput", "Digite pelo menos 2 caracteres para pesquisar.");
    return;
  }

  const searchType = $('input[name="searchType"]:checked').val() || "recording";
  const $btn = $("#searchBtn");
  $btn.prop("disabled", true);
  renderSearchLoading();

  try {
    searchResults = await searchMusic(query, searchType);
    renderSearchResults(searchResults, query);
  } catch (error) {
    console.error("Erro na busca MusicBrainz:", error);
    renderSearchError(error.message || "Falha ao consultar a MusicBrainz API.");
  } finally {
    $btn.prop("disabled", false);
  }
}

async function handleAddTrackSubmit(event) {
  event.preventDefault();
  clearFormErrors("addTrackForm");

  if (!selectedRankingId) {
    showFieldError("targetRankingSelect", "Selecione um ranking de destino.");
    return;
  }

  if (!selectedTrack) {
    showAppToast("Selecione uma música nos resultados primeiro.", "warning");
    return;
  }

  const score = Number($("#ratingRange").val());
  const position = Number.parseInt($("#rankPosition").val(), 10);
  const tier = $("#tierSelect").val();
  const featured = $("#featuredTrackCheck").is(":checked");
  const notes = ($("#reviewNotes").val() || "").trim();

  if (!isValidScore(score)) {
    showFieldError("ratingRange", "A nota deve estar entre 1.0 e 10.0.");
    return;
  }

  if (!Number.isFinite(position) || position < 1) {
    showFieldError("rankPosition", "Informe uma posição válida (>= 1).");
    return;
  }

  // Evita duplicata da mesma música no mesmo ranking (US09)
  const isDuplicate = currentQueueTracks.some((existing) => {
    if (selectedTrack.musicbrainzId && existing.musicbrainzId) {
      return existing.musicbrainzId === selectedTrack.musicbrainzId;
    }
    return (
      existing.title.toLowerCase() === selectedTrack.title.toLowerCase() &&
      existing.artist.toLowerCase() === selectedTrack.artist.toLowerCase()
    );
  });

  if (isDuplicate) {
    showAppToast("Esta música já foi adicionada a este ranking.", "warning");
    return;
  }

  const payload = createTrackModel({
    rankingId: selectedRankingId,
    musicbrainzId: selectedTrack.musicbrainzId,
    releaseMbid: selectedTrack.releaseMbid,
    title: selectedTrack.title,
    artist: selectedTrack.artist,
    album: selectedTrack.album,
    year: selectedTrack.year,
    label: selectedTrack.label,
    genre: selectedTrack.genre,
    albumArt: selectedTrack.coverArt,
    durationMs: selectedTrack.durationMs,
    score,
    position,
    tier,
    notes,
    featured
  });

  const $confirmBtn = $("#confirmAddBtn");
  $confirmBtn.prop("disabled", true);

  try {
    await addTrack(payload);
    showAppToast(`"${selectedTrack.title}" adicionada ao ranking!`);

    $("#reviewNotes").val("");
    $("#featuredTrackCheck").prop("checked", false);

    await loadQueueForRanking(selectedRankingId);
  } catch (error) {
    console.error("Erro ao adicionar faixa:", error);
    showAppToast(error.message || "Não foi possível salvar a música no JSON Server.", "danger");
  } finally {
    $confirmBtn.prop("disabled", false);
  }
}

$(async function () {
  if (!currentUser) {
    return;
  }

  await loadSharedLayout("search");
  await loadUserRankings();

  $("#clearSearchBtn").on("click", () => {
    $("#searchInput").val("").trigger("focus");
  });

  $("#ratingRange").on("input", function () {
    $("#ratingDisplay").text(`${Number($(this).val()).toFixed(1)} / 10.0`);
  });

  $("#targetRankingSelect").on("change", async function () {
    selectedRankingId = $(this).val() || null;
    saveActiveRankingId(selectedRankingId);
    $("#confirmAddBtn").prop("disabled", !(selectedRankingId && selectedTrack));
    if (selectedRankingId) {
      await loadQueueForRanking(selectedRankingId);
    }
  });

  $("#musicSearchForm").on("submit", handleSearchSubmit);
  $("#addTrackForm").on("submit", handleAddTrackSubmit);
});
