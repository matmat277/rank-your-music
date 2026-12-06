/**
 * Ranking Detail - Rank Your Music
 * Exibe informações do ranking selecionado (via ?id=), suas músicas reais,
 * edição do ranking (PATCH), edição/remoção de faixas (PATCH/DELETE) e exclusão do ranking.
 */

import { requireAuth } from "../../service/auth-service.js";
import {
  getRankingById,
  getTracksByRanking,
  updateRanking,
  deleteRanking,
  updateTrack,
  removeTrack
} from "../../service/api.js";
import { getCoverArtSrcset } from "../../service/music-service.js";
import { getActiveRankingId, saveActiveRankingId } from "../../util/storage.js";
import {
  isValidName,
  isValidScore,
  showFieldError,
  clearFormErrors
} from "../../util/validations.js";
import {
  DEFAULT_COVER_PATH,
  escapeHtml,
  formatDateShort,
  loadSharedLayout,
  showAppToast
} from "../../index.js";

const $ = window.jQuery;
const currentUser = requireAuth();

let rankingId = null;
let currentRanking = null;
let tracks = [];

function resolveRankingId() {
  const urlParams = new URLSearchParams(window.location.search);
  const fromUrl = urlParams.get("id");
  if (fromUrl) {
    return fromUrl;
  }
  return getActiveRankingId();
}

function showDetailError(message) {
  $("#detailStatus")
    .removeClass("d-none")
    .html(
      `<div class="alert alert-danger d-flex align-items-center justify-content-between gap-2 mb-0 small">
        <span><i class="bi bi-exclamation-triangle-fill me-2"></i>${escapeHtml(message)}</span>
        <a href="../dashboard/index.html" class="btn btn-sm btn-outline-danger">Voltar ao Dashboard</a>
      </div>`
    );
}

async function loadRankingDetails() {
  if (!currentUser) {
    return;
  }

  rankingId = resolveRankingId();
  if (!rankingId) {
    window.location.replace("../dashboard/index.html");
    return;
  }

  try {
    const [ranking, rankingTracks] = await Promise.all([
      getRankingById(rankingId),
      getTracksByRanking(rankingId)
    ]);

    if (!ranking) {
      showDetailError("Ranking não encontrado no JSON Server.");
      return;
    }

    if (String(ranking.userId) !== String(currentUser.id)) {
      showDetailError("Você não tem permissão para gerenciar este ranking.");
      return;
    }

    currentRanking = ranking;
    tracks = rankingTracks;
    saveActiveRankingId(ranking.id);

    renderRankingHero();
    renderTracksAndStats();
  } catch (error) {
    console.error("Erro ao carregar detalhes do ranking:", error);
    showDetailError(error.message || "Erro ao carregar dados do ranking.");
  }
}

function renderRankingHero() {
  if (!currentRanking) {
    return;
  }

  const isPublic = currentRanking.visibility === "public";
  const $visBadge = $("#rankingVisibilityBadge");
  if (isPublic) {
    $visBadge
      .attr(
        "class",
        "badge bg-success-subtle text-success border border-success-subtle rounded-pill py-1 px-2 d-inline-flex align-items-center gap-1 small"
      )
      .html('<span class="p-1 bg-success rounded-circle"></span> Ranking Público');
  } else {
    $visBadge
      .attr(
        "class",
        "badge bg-secondary-subtle text-secondary border border-secondary-subtle rounded-pill py-1 px-2 d-inline-flex align-items-center gap-1 small"
      )
      .html('<i class="bi bi-lock-fill"></i> Ranking Privado');
  }

  $("#breadcrumbTitle").text(currentRanking.name);
  $("#rankingTitle").text(currentRanking.name);
  $("#rankingCategoryBadge").text(currentRanking.category || "Geral");
  $("#rankingUpdatedText").text(
    `Atualizado em ${formatDateShort(currentRanking.updatedAt || currentRanking.createdAt)}`
  );
  $("#rankingOwnerName").text(currentUser.name);
  $("#rankingDescriptionText").text(
    currentRanking.description || "Nenhuma descrição informada para este ranking."
  );
  $("#addTrackHeroBtn").attr(
    "href",
    `../search/index.html?rankingId=${encodeURIComponent(currentRanking.id)}`
  );
}

function getSortedTracks() {
  const sortMode = $("#trackSortSelect").val() || "position";
  return [...tracks].sort((a, b) => {
    if (sortMode === "score") {
      return Number(b.score || 0) - Number(a.score || 0);
    }
    if (sortMode === "title") {
      return (a.title || "").localeCompare(b.title || "", "pt-BR");
    }
    return (a.position || 999) - (b.position || 999);
  });
}

function renderTracksAndStats() {
  const sorted = getSortedTracks();
  const $container = $("#tracksContainer");
  $container.empty();

  const countText = `${sorted.length} faixa(s)`;
  $("#rankingTrackCountHero").text(countText);
  $("#trackListCountBadge").text(`${sorted.length} entrada(s)`);

  if (sorted.length === 0) {
    const searchUrl = `../search/index.html?rankingId=${encodeURIComponent(currentRanking.id)}`;
    $container.html(`
      <div class="custom-card p-5 text-center">
        <div class="rounded-3 bg-brand-soft text-brand p-3 d-inline-flex mb-3">
          <i class="bi bi-music-note-beamed fs-3"></i>
        </div>
        <h3 class="h6 fw-bold text-dark mb-1">Este ranking ainda não possui músicas</h3>
        <p class="text-muted small mb-3">
          Pesquise músicas reais na MusicBrainz API e adicione suas favoritas a esta lista.
        </p>
        <a href="${searchUrl}" class="btn btn-brand btn-sm px-3">
          <i class="bi bi-search me-1"></i>Pesquisar e Adicionar Músicas
        </a>
      </div>
    `);
  } else {
    sorted.forEach((track, idx) => {
      const displayPos = String(track.position || idx + 1).padStart(2, "0");
      const meta = [track.artist];
      if (track.album) {
        meta.push(track.album);
      }
      if (track.year) {
        meta.push(String(track.year));
      }
      if (track.label) {
        meta.push(track.label);
      }

      const badgeText = track.tier || track.genre || "Classificada";
      const featuredClass = track.featured ? "featured" : "";
      const coverSrc = track.albumArt || DEFAULT_COVER_PATH;

      const $item = $(`
        <article class="track-item ${featuredClass} d-flex align-items-center justify-content-between gap-3 mb-3">
          <div class="d-flex align-items-center gap-3 min-w-0">
            <span class="track-rank-number ${track.featured ? "text-brand" : ""}">${displayPos}</span>
            <img
              src="${escapeHtml(coverSrc)}"
              srcset="${getCoverArtSrcset(track.albumArt)}"
              alt="${escapeHtml(track.title)}"
              class="album-art-md flex-shrink-0"
              loading="lazy"
              decoding="async"
              onerror="this.onerror=null;this.src='${DEFAULT_COVER_PATH}'"
            />
            <div class="min-w-0">
              <div class="d-flex align-items-center gap-2 mb-1 flex-wrap">
                <h3 class="h6 fw-bold text-dark text-truncate mb-0">${escapeHtml(track.title)}</h3>
                <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle py-0 px-2" style="font-size: 10px">
                  ${escapeHtml(badgeText)}
                </span>
                ${
                  track.featured
                    ? '<span class="badge bg-brand-soft text-brand border border-brand-subtle py-0 px-2" style="font-size: 10px"><i class="bi bi-star-fill me-1"></i>Destaque</span>'
                    : ""
                }
              </div>
              <p class="text-muted small text-truncate mb-0">${escapeHtml(meta.join(" • "))}</p>
              ${
                track.notes
                  ? `<p class="text-secondary small fst-italic mb-0 mt-1" style="font-size: 12px">"${escapeHtml(track.notes)}"</p>`
                  : ""
              }
            </div>
          </div>

          <div class="d-flex align-items-center gap-2 flex-shrink-0">
            <div class="text-end">
              <div class="score-badge">${Number(track.score || 0).toFixed(1)}</div>
              <div class="text-muted small d-none d-sm-block" style="font-size: 10px">Nota</div>
            </div>
            <div class="dropdown">
              <button
                class="btn btn-sm btn-light border-0 text-muted p-1 rounded-circle"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                aria-label="Ações da música"
              >
                <i class="bi bi-three-dots-vertical"></i>
              </button>
              <ul class="dropdown-menu dropdown-menu-end small shadow-sm border-light-subtle">
                <li>
                  <button type="button" class="dropdown-item edit-track-btn">
                    <i class="bi bi-pencil me-2"></i>Editar Posição / Nota
                  </button>
                </li>
                <li>
                  <button type="button" class="dropdown-item text-danger remove-track-btn">
                    <i class="bi bi-trash me-2"></i>Remover do Ranking
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </article>
      `);

      $item.find(".edit-track-btn").on("click", () => openEditTrackModal(track));
      $item.find(".remove-track-btn").on("click", () => handleRemoveTrack(track));

      $container.append($item);
    });
  }

  updateAnalytics();
}

function updateAnalytics() {
  const scored = tracks
    .map((t) => Number(t.score))
    .filter((s) => Number.isFinite(s))
    .sort((a, b) => a - b);

  if (scored.length === 0) {
    $("#rankingAvgScoreHero").text("—");
    $("#statAvgScore").text("—");
    $("#statMedianScore").text("—");
    $("#statPeakRange").text("Sem dados");
    $("#scoreDistributionBars .chart-bar").css("height", "5%");
    $("#tierBreakdownContainer").text("Adicione faixas para visualizar a composição.");
    return;
  }

  const avg = (scored.reduce((a, b) => a + b, 0) / scored.length).toFixed(1);
  const mid = Math.floor(scored.length / 2);
  const median =
    scored.length % 2 === 0
      ? ((scored[mid - 1] + scored[mid]) / 2).toFixed(1)
      : scored[mid].toFixed(1);

  $("#rankingAvgScoreHero").text(avg);
  $("#statAvgScore").text(`${avg} / 10`);
  $("#statMedianScore").text(`${median} / 10`);

  const buckets = [
    scored.filter((s) => s < 7.0).length,
    scored.filter((s) => s >= 7.0 && s < 8.0).length,
    scored.filter((s) => s >= 8.0 && s < 9.0).length,
    scored.filter((s) => s >= 9.0).length
  ];
  const labels = ["< 7.0", "7.0–7.9", "8.0–8.9", "9.0–10"];
  const maxBucket = Math.max(...buckets, 1);

  const bars = $("#scoreDistributionBars .chart-bar");
  buckets.forEach((count, i) => {
    const heightPct = Math.max(8, Math.round((count / maxBucket) * 100));
    $(bars[i]).css("height", `${heightPct}%`).attr("title", `${labels[i]}: ${count} faixa(s)`);
  });

  const peakIdx = buckets.indexOf(Math.max(...buckets));
  $("#statPeakRange").text(`Pico: ${labels[peakIdx]}`);

  const tierCounts = {};
  tracks.forEach((t) => {
    const key = t.tier || t.genre || "Sem classificação";
    tierCounts[key] = (tierCounts[key] || 0) + 1;
  });

  const $tierBox = $("#tierBreakdownContainer");
  $tierBox.empty();
  Object.entries(tierCounts).forEach(([tier, count]) => {
    const pct = Math.round((count / tracks.length) * 100);
    $tierBox.append(`
      <div class="mb-2">
        <div class="d-flex justify-content-between small text-muted mb-1" style="font-size: 11px">
          <span>${escapeHtml(tier)}</span>
          <span class="fw-bold text-dark">${pct}% (${count})</span>
        </div>
        <div class="progress" style="height: 6px">
          <div class="progress-bar bg-brand" role="progressbar" style="width: ${pct}%" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"></div>
        </div>
      </div>
    `);
  });
}

function openEditRankingModal() {
  if (!currentRanking) {
    return;
  }
  clearFormErrors("editRankingForm");
  $("#editRankingName").val(currentRanking.name || "");
  $("#editRankingCategory").val(currentRanking.category || "Geral");
  $(
    `input[name="editRankingVisibility"][value="${currentRanking.visibility === "private" ? "private" : "public"}"]`
  ).prop("checked", true);
  $("#editRankingDescription").val(currentRanking.description || "");

  window.bootstrap.Modal.getOrCreateInstance(document.getElementById("editRankingModal")).show();
}

async function handleEditRankingSubmit(event) {
  event.preventDefault();
  clearFormErrors("editRankingForm");

  const name = ($("#editRankingName").val() || "").trim();
  const category = $("#editRankingCategory").val() || "Geral";
  const visibility = $('input[name="editRankingVisibility"]:checked').val() || "public";
  const description = ($("#editRankingDescription").val() || "").trim();

  if (!isValidName(name)) {
    showFieldError("editRankingName", "O título deve ter entre 2 e 100 caracteres.");
    return;
  }

  try {
    currentRanking = await updateRanking(currentRanking.id, {
      name,
      category,
      visibility,
      description
    });
    renderRankingHero();
    window.bootstrap.Modal.getInstance(document.getElementById("editRankingModal"))?.hide();
    showAppToast("Ranking atualizado com sucesso.");
  } catch (error) {
    console.error("Erro ao atualizar ranking:", error);
    showFieldError("editRankingName", error.message || "Erro ao atualizar ranking.");
  }
}

async function handleDeleteCurrentRanking() {
  if (!currentRanking) {
    return;
  }
  const confirmed = window.confirm(
    `Deseja realmente excluir o ranking "${currentRanking.name}" e todas as suas músicas?`
  );
  if (!confirmed) {
    return;
  }

  try {
    await deleteRanking(currentRanking.id);
    saveActiveRankingId(null);
    window.location.href = "../dashboard/index.html";
  } catch (error) {
    console.error("Erro ao excluir ranking:", error);
    showAppToast(error.message || "Não foi possível excluir o ranking.", "danger");
  }
}

function openEditTrackModal(track) {
  clearFormErrors("editTrackForm");
  $("#editTrackId").val(track.id);
  $("#editTrackTitleLabel").text(`${track.title} — ${track.artist}`);
  $("#editTrackPosition").val(track.position || 1);
  $("#editTrackScore").val(track.score || 8.0);
  $("#editTrackTier").val(track.tier || "A - Essencial");
  $("#editTrackFeatured").prop("checked", Boolean(track.featured));
  $("#editTrackNotes").val(track.notes || "");

  window.bootstrap.Modal.getOrCreateInstance(document.getElementById("editTrackModal")).show();
}

async function handleEditTrackSubmit(event) {
  event.preventDefault();
  clearFormErrors("editTrackForm");

  const trackId = $("#editTrackId").val();
  const position = Number.parseInt($("#editTrackPosition").val(), 10);
  const score = Number($("#editTrackScore").val());
  const tier = $("#editTrackTier").val();
  const featured = $("#editTrackFeatured").is(":checked");
  const notes = ($("#editTrackNotes").val() || "").trim();

  if (!Number.isFinite(position) || position < 1) {
    showFieldError("editTrackPosition", "Posição deve ser >= 1.");
    return;
  }

  if (!isValidScore(score)) {
    showFieldError("editTrackScore", "Nota deve estar entre 1.0 e 10.0.");
    return;
  }

  try {
    const updated = await updateTrack(trackId, {
      position,
      score: Number(score.toFixed(1)),
      tier,
      featured,
      notes
    });
    tracks = tracks.map((t) => (String(t.id) === String(trackId) ? updated : t));
    renderTracksAndStats();
    window.bootstrap.Modal.getInstance(document.getElementById("editTrackModal"))?.hide();
    showAppToast("Faixa atualizada com sucesso.");
  } catch (error) {
    console.error("Erro ao atualizar faixa:", error);
    showAppToast(error.message || "Erro ao atualizar faixa.", "danger");
  }
}

async function handleRemoveTrack(track) {
  const confirmed = window.confirm(
    `Deseja realmente remover a música "${track.title}" deste ranking?`
  );
  if (!confirmed) {
    return;
  }

  try {
    await removeTrack(track.id);
    tracks = tracks.filter((t) => String(t.id) !== String(track.id));
    renderTracksAndStats();
    showAppToast(`"${track.title}" removida do ranking.`);
  } catch (error) {
    console.error("Erro ao remover faixa:", error);
    showAppToast(error.message || "Não foi possível remover a música.", "danger");
  }
}

function handleExportCsv() {
  if (!currentRanking || tracks.length === 0) {
    showAppToast("Não há músicas neste ranking para exportar.", "warning");
    return;
  }

  const header = ["Posicao", "Titulo", "Artista", "Album", "Ano", "Nota", "Tier", "Notas"];
  const rows = getSortedTracks().map((t, i) =>
    [
      t.position || i + 1,
      t.title || "",
      t.artist || "",
      t.album || "",
      t.year || "",
      t.score || "",
      t.tier || "",
      t.notes || ""
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(",")
  );

  const csvContent = [header.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const safeName = (currentRanking.name || "ranking").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  link.href = url;
  link.download = `${safeName}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

$(async function () {
  if (!currentUser) {
    return;
  }

  await loadSharedLayout();
  await loadRankingDetails();

  $("#trackSortSelect").on("change", renderTracksAndStats);
  $("#editRankingBtn").on("click", openEditRankingModal);
  $("#editRankingForm").on("submit", handleEditRankingSubmit);
  $("#deleteRankingBtn").on("click", handleDeleteCurrentRanking);
  $("#editTrackForm").on("submit", handleEditTrackSubmit);
  $("#exportCsvBtn").on("click", handleExportCsv);
});
