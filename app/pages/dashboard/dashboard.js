/**
 * Dashboard - Rank Your Music
 * Exibe apenas os rankings do usuário autenticado, com criação, edição,
 * exclusão (cascata de tracks), filtros e ordenação persistida em Web Storage.
 */

import { requireAuth } from "../../service/auth-service.js";
import {
  getRankingsByUser,
  getTracksByRanking,
  createRanking,
  updateRanking,
  deleteRanking,
} from "../../service/api.js";
import { createRankingModel } from "../../model/ranking.js";
import {
  saveActiveRankingId,
  savePreference,
  getPreferences,
} from "../../util/storage.js";
import {
  isValidName,
  showFieldError,
  clearFormErrors,
} from "../../util/validations.js";
import {
  DEFAULT_COVER_PATH,
  escapeHtml,
  formatDateShort,
  loadSharedLayout,
  showAppToast,
} from "../../index.js";

const $ = window.jQuery;
const currentUser = requireAuth();

let allRankings = [];
let activeVisibilityFilter = "all";

function getSelectedVisibility() {
  const checked = document.querySelector(
    'input[name="rankingVisibility"]:checked',
  );
  return checked ? checked.value : "public";
}

function setSelectedVisibility(value) {
  const target = document.querySelector(
    `input[name="rankingVisibility"][value="${value === "private" ? "private" : "public"}"]`,
  );
  if (target) target.checked = true;
}

function setStatusBanner(html, isError = false) {
  const $status = $("#dashboardStatus");
  if (!html) {
    $status.addClass("d-none").empty();
    return;
  }
  $status
    .removeClass("d-none")
    .html(
      `<div class="alert ${isError ? "alert-danger" : "alert-light border"} d-flex align-items-center justify-content-between gap-2 mb-0 small">${html}</div>`,
    );
}

/**
 * Carrega os rankings do usuário e as faixas vinculadas para estatísticas reais.
 */
async function loadDashboardData() {
  if (!currentUser) return;

  setStatusBanner(
    '<div class="d-flex align-items-center gap-2"><span class="spinner-border spinner-border-sm text-brand"></span><span>Carregando seus rankings do JSON Server...</span></div>',
    false,
  );
  $("#rankingsGrid").empty();
  $("#emptyRankingsState").addClass("d-none");

  try {
    const userRankings = await getRankingsByUser(currentUser.id);

    const enriched = await Promise.all(
      userRankings.map(async (ranking) => {
        const tracks = await getTracksByRanking(ranking.id);
        const scoredTracks = tracks.filter((t) =>
          Number.isFinite(Number(t.score)),
        );
        const avgScore =
          scoredTracks.length > 0
            ? Number(
                (
                  scoredTracks.reduce((sum, t) => sum + Number(t.score), 0) /
                  scoredTracks.length
                ).toFixed(1),
              )
            : null;

        return {
          ...ranking,
          tracks,
          trackCount: tracks.length,
          avgScore,
        };
      }),
    );

    allRankings = enriched;
    setStatusBanner("");
    updateSummaryMetrics();
    applyFiltersAndRender();
  } catch (error) {
    console.error("Erro ao carregar dashboard:", error);
    setStatusBanner(
      `<span><i class="bi bi-exclamation-triangle-fill me-2"></i>${escapeHtml(error.message)}</span>
       <button type="button" class="btn btn-sm btn-outline-danger" id="retryDashboardBtn">Tentar novamente</button>`,
      true,
    );
    $("#retryDashboardBtn").on("click", loadDashboardData);
  }
}

function updateSummaryMetrics() {
  const totalRankings = allRankings.length;
  const publicCount = allRankings.filter(
    (r) => r.visibility === "public",
  ).length;
  const privateCount = allRankings.filter(
    (r) => r.visibility === "private",
  ).length;

  const allTracks = allRankings.flatMap((r) => r.tracks || []);
  const totalTracks = allTracks.length;
  const scored = allTracks.filter((t) => Number.isFinite(Number(t.score)));
  const globalAvg =
    scored.length > 0
      ? (
          scored.reduce((sum, t) => sum + Number(t.score), 0) / scored.length
        ).toFixed(1)
      : "—";

  $("#metricTotalRankings").text(totalRankings);
  $("#metricTotalTracks").text(totalTracks);
  $("#metricAvgScore").text(globalAvg);

  $("#countAll").text(totalRankings);
  $("#countPublic").text(publicCount);
  $("#countPrivate").text(privateCount);
}

function applyFiltersAndRender() {
  const searchTerm = ($("#filterRankingsInput").val() || "")
    .trim()
    .toLowerCase();
  const sortBy = $("#sortRankingsSelect").val() || "updated";

  let filtered = allRankings.filter((r) => {
    if (
      activeVisibilityFilter !== "all" &&
      r.visibility !== activeVisibilityFilter
    ) {
      return false;
    }
    if (!searchTerm) return true;
    return (
      (r.name || "").toLowerCase().includes(searchTerm) ||
      (r.description || "").toLowerCase().includes(searchTerm) ||
      (r.category || "").toLowerCase().includes(searchTerm)
    );
  });

  filtered = [...filtered].sort((a, b) => {
    if (sortBy === "name") {
      return (a.name || "").localeCompare(b.name || "", "pt-BR");
    }
    if (sortBy === "tracks") {
      return b.trackCount - a.trackCount;
    }
    if (sortBy === "score") {
      return (b.avgScore ?? -1) - (a.avgScore ?? -1);
    }
    return (
      new Date(b.updatedAt || b.createdAt || 0) -
      new Date(a.updatedAt || a.createdAt || 0)
    );
  });

  renderRankings(filtered);
}

function renderRankings(list) {
  const $grid = $("#rankingsGrid");
  const $empty = $("#emptyRankingsState");
  $grid.empty();

  if (!list || list.length === 0) {
    $grid.hide();
    $empty.removeClass("d-none").hide().fadeIn(150);
    return;
  }

  $empty.addClass("d-none");
  $grid.css("display", "grid");

  list.forEach((ranking) => {
    const isPublic = ranking.visibility === "public";
    const badgeClass = isPublic
      ? "bg-success-subtle text-success border border-success-subtle"
      : "bg-secondary-subtle text-secondary border border-secondary-subtle";
    const dotClass = isPublic ? "bg-success" : "bg-secondary";
    const visibilityText = isPublic ? "Público" : "Privado";
    const avgDisplay =
      ranking.avgScore !== null ? ranking.avgScore.toFixed(1) : "—";
    const detailUrl = `../ranking-detail/index.html?id=${encodeURIComponent(ranking.id)}`;
    const searchUrl = `../search/index.html?rankingId=${encodeURIComponent(ranking.id)}`;

    const covers = (ranking.tracks || [])
      .slice(0, 4)
      .map(
        (t) =>
          `<img src="${escapeHtml(t.albumArt || DEFAULT_COVER_PATH)}" alt="${escapeHtml(t.title)}" class="album-art-sm" onerror="this.onerror=null;this.src='${DEFAULT_COVER_PATH}'" />`,
      )
      .join("");

    const thumbsHtml =
      covers ||
      `<span class="dashboard-empty-thumb" title="Sem faixas ainda"><i class="bi bi-music-note-beamed"></i></span>`;

    const $card = $(`
      <article class="ranking-card h-100 d-flex flex-column justify-content-between">
        <div>
          <div class="d-flex align-items-center justify-content-between mb-2">
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <span class="badge ${badgeClass} rounded-pill py-1 px-2 d-inline-flex align-items-center gap-1">
                <span class="p-1 ${dotClass} rounded-circle"></span>
                ${visibilityText}
              </span>
              <span class="badge bg-light text-secondary border border-light-subtle">${escapeHtml(ranking.category || "Geral")}</span>
            </div>
            <div class="dropdown">
              <button class="btn btn-sm btn-link text-muted p-0" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Opções do ranking">
                <i class="bi bi-three-dots"></i>
              </button>
              <ul class="dropdown-menu dropdown-menu-end small shadow-sm border-light-subtle">
                <li>
                  <a class="dropdown-item open-ranking-link" href="${detailUrl}">
                    <i class="bi bi-eye me-2"></i>Abrir Ranking
                  </a>
                </li>
                <li>
                  <a class="dropdown-item add-track-link" href="${searchUrl}">
                    <i class="bi bi-plus-circle me-2"></i>Adicionar Músicas
                  </a>
                </li>
                <li>
                  <button type="button" class="dropdown-item edit-ranking-btn">
                    <i class="bi bi-pencil me-2"></i>Editar Informações
                  </button>
                </li>
                <li><hr class="dropdown-divider" /></li>
                <li>
                  <button type="button" class="dropdown-item text-danger delete-ranking-btn">
                    <i class="bi bi-trash me-2"></i>Excluir Ranking
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <h2 class="h5 fw-bold text-dark mb-1">
            <a href="${detailUrl}" class="text-dark text-decoration-none open-ranking-link">${escapeHtml(ranking.name)}</a>
          </h2>
          <p class="text-muted small mb-3">${escapeHtml(ranking.description || "Sem descrição cadastrada.")}</p>

          <div class="d-flex align-items-end justify-content-between gap-2 mb-3">
            <div class="d-flex align-items-center gap-1">${thumbsHtml}</div>
            <div class="score-badge flex-column align-items-end text-end py-1 px-2">
              <span class="text-muted fw-bold text-uppercase" style="font-size: 8px; letter-spacing: 0.5px">Média</span>
              <span class="fw-black text-brand fs-6 lh-1">${avgDisplay}</span>
            </div>
          </div>
        </div>

        <div class="pt-3 border-top border-light-subtle d-flex align-items-center justify-content-between small text-muted">
          <div class="d-flex align-items-center gap-2" style="font-size: 11px">
            <span><i class="bi bi-music-note-list me-1"></i><strong class="text-dark">${ranking.trackCount}</strong> faixa(s)</span>
            <span>•</span>
            <span>${formatDateShort(ranking.updatedAt || ranking.createdAt)}</span>
          </div>
          <a href="${detailUrl}" class="btn btn-outline-secondary btn-sm py-1 px-2 small fw-semibold text-dark bg-white open-ranking-link">
            <i class="bi bi-arrow-right-circle me-1 text-brand"></i>Abrir
          </a>
        </div>
      </article>
    `);

    $card.find(".open-ranking-link, .add-track-link").on("click", () => {
      saveActiveRankingId(ranking.id);
    });

    $card.find(".edit-ranking-btn").on("click", () => openEditModal(ranking));
    $card
      .find(".delete-ranking-btn")
      .on("click", () => handleDeleteRanking(ranking));

    $grid.append($card);
  });
}

function resetModalForCreate() {
  clearFormErrors("rankingForm");
  $("#rankingForm")[0].reset();
  $("#rankingForm").removeClass("was-validated");
  $("#rankingIdHidden").val("");
  $("#rankingCategory").val("Geral");
  setSelectedVisibility("public");
  $("#rankingModalLabel").html(
    '<i class="bi bi-plus-circle-dotted text-brand me-1"></i> Criar Novo Ranking',
  );
  $("#rankingSubmitBtn").text("Criar Ranking");
}

function openEditModal(ranking) {
  clearFormErrors("rankingForm");
  $("#rankingForm").removeClass("was-validated");
  $("#rankingIdHidden").val(ranking.id);
  $("#rankingName").val(ranking.name || "");
  $("#rankingCategory").val(ranking.category || "Geral");
  setSelectedVisibility(ranking.visibility || "public");
  $("#rankingDescription").val(ranking.description || "");
  $("#rankingModalLabel").html(
    '<i class="bi bi-pencil-square text-brand me-1"></i> Editar Ranking',
  );
  $("#rankingSubmitBtn").text("Salvar Alterações");

  const modal = window.bootstrap.Modal.getOrCreateInstance(
    document.getElementById("rankingModal"),
  );
  modal.show();
}

async function handleSaveRanking(event) {
  event.preventDefault();
  clearFormErrors("rankingForm");

  const editingId = $("#rankingIdHidden").val().trim();
  const name = ($("#rankingName").val() || "").trim();
  const category = $("#rankingCategory").val() || "Geral";
  const visibility = getSelectedVisibility();
  const description = ($("#rankingDescription").val() || "").trim();

  if (!isValidName(name)) {
    showFieldError(
      "rankingName",
      "O título do ranking deve ter entre 2 e 100 caracteres.",
    );
    return;
  }

  const $submitBtn = $("#rankingSubmitBtn");
  $submitBtn.prop("disabled", true);

  try {
    if (editingId) {
      await updateRanking(editingId, {
        name,
        category,
        visibility,
        description,
      });
      showAppToast("Ranking atualizado com sucesso.");
    } else {
      const payload = createRankingModel({
        userId: currentUser.id,
        name,
        category,
        visibility,
        description,
      });
      const created = await createRanking(payload);
      saveActiveRankingId(created.id);
      showAppToast(`Ranking "${created.name}" criado!`);
    }

    const modalEl = document.getElementById("rankingModal");
    const modal = window.bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();

    await loadDashboardData();
  } catch (error) {
    console.error("Erro ao salvar ranking:", error);
    showFieldError("rankingName", error.message || "Erro ao salvar ranking.");
  } finally {
    $submitBtn.prop("disabled", false);
  }
}

async function handleDeleteRanking(ranking) {
  const confirmed = window.confirm(
    `Deseja realmente excluir o ranking "${ranking.name}"?\nTodas as músicas vinculadas a ele também serão removidas.`,
  );
  if (!confirmed) return;

  try {
    await deleteRanking(ranking.id);
    showAppToast(`Ranking "${ranking.name}" excluído.`);
    await loadDashboardData();
  } catch (error) {
    console.error("Erro ao excluir ranking:", error);
    showAppToast(error.message || "Erro ao excluir ranking.", "danger");
  }
}

$(async function () {
  if (!currentUser) return;

  await loadSharedLayout("dashboard");

  const prefs = getPreferences();
  if (prefs.dashboardSort) {
    $("#sortRankingsSelect").val(prefs.dashboardSort);
  }

  $("#openNewRankingBtn, #emptyCreateBtn").on("click", resetModalForCreate);
  $("#rankingForm").on("submit", handleSaveRanking);

  $("#visibilityFilterTabs .filter-tab-btn").on("click", function () {
    activeVisibilityFilter = $(this).data("filter");
    $("#visibilityFilterTabs .filter-tab-btn")
      .removeClass("active")
      .addClass(
        "btn-outline-secondary bg-white border-light-subtle text-secondary",
      );
    $(this)
      .addClass("active")
      .removeClass(
        "btn-outline-secondary bg-white border-light-subtle text-secondary",
      );
    applyFiltersAndRender();
  });

  $("#filterRankingsInput").on("input", applyFiltersAndRender);
  $("#sortRankingsSelect").on("change", function () {
    savePreference("dashboardSort", $(this).val());
    applyFiltersAndRender();
  });

  await loadDashboardData();
});
