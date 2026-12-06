/**
 * Serviço de API Pública (MusicBrainz + Cover Art Archive) - Rank Your Music
 * Realiza buscas reais de gravações e lançamentos sem dados fictícios.
 */

const MUSICBRAINZ_BASE = "https://musicbrainz.org/ws/2/";
const COVER_ART_BASE = "https://coverartarchive.org/release/";
const SEARCH_LIMIT = 12;

/**
 * Formata créditos de artista retornados pela MusicBrainz preservando joinphrase.
 */
function formatArtistCredits(credits) {
  if (!Array.isArray(credits) || credits.length === 0) {
    return "Artista não informado";
  }
  return (
    credits
      .map((ac) => `${ac.name || ac.artist?.name || ""}${ac.joinphrase || ""}`)
      .join("")
      .trim() || "Artista não informado"
  );
}

/**
 * Extrai ano de lançamento (4 dígitos) quando disponível.
 */
function extractYear(dateString) {
  if (!dateString) {
    return null;
  }
  const match = String(dateString).match(/^(\d{4})/);
  return match ? Number.parseInt(match[1], 10) : null;
}

/**
 * Constrói URL da capa no Cover Art Archive para um release MBID.
 */
export function getCoverArtUrl(releaseMbid) {
  if (!releaseMbid) {
    return null;
  }
  return `${COVER_ART_BASE}${encodeURIComponent(releaseMbid)}/front-250`;
}

/**
 * Constrói um atributo srcset para capas do Cover Art Archive,
 * oferecendo tamanhos alternativos (1x e 2x) para carregamento adaptativo.
 * Retorna string vazia quando não há URL de capa (usa fallback SVG local).
 */
export function getCoverArtSrcset(coverArtUrl) {
  if (!coverArtUrl) {
    return "";
  }
  const base = coverArtUrl.replace(/\/front-250$/, "");
  return `${base}/front-250 1x, ${base}/front-500 2x`;
}

/**
 * Pesquisa músicas (recording) ou álbuns (release) na MusicBrainz API.
 */
export async function searchMusic(query, searchType = "recording") {
  const cleanQuery = String(query || "").trim();
  if (cleanQuery.length < 2) {
    return [];
  }

  const endpoint = searchType === "release" ? "release" : "recording";
  const params = new URLSearchParams({
    query: cleanQuery,
    fmt: "json",
    limit: String(SEARCH_LIMIT)
  });

  let response;
  try {
    response = await fetch(`${MUSICBRAINZ_BASE}${endpoint}?${params.toString()}`, {
      headers: {
        Accept: "application/json"
      }
    });
  } catch (networkError) {
    throw new Error("Erro de conexão ao consultar a MusicBrainz API. Verifique sua internet.", {
      cause: networkError
    });
  }

  if (!response.ok) {
    if (response.status === 503 || response.status === 429) {
      throw new Error(
        "A API do MusicBrainz está temporariamente ocupada. Aguarde alguns segundos e tente novamente."
      );
    }
    throw new Error(`Erro HTTP ${response.status} ao consultar a MusicBrainz API.`);
  }

  const data = await response.json();

  if (endpoint === "release") {
    const releases = Array.isArray(data.releases) ? data.releases : [];
    return releases.map((release) => {
      const releaseMbid = release.id || null;
      const label = release["label-info"]?.[0]?.label?.name || null;
      return {
        musicbrainzId: releaseMbid,
        releaseMbid,
        kind: "release",
        title: release.title || "Título não informado",
        artist: formatArtistCredits(release["artist-credit"]),
        album: release.title || null,
        year: extractYear(release.date),
        label,
        genre: release.tags?.[0]?.name || null,
        trackCount: release["track-count"] || null,
        durationMs: null,
        coverArt: getCoverArtUrl(releaseMbid)
      };
    });
  }

  const recordings = Array.isArray(data.recordings) ? data.recordings : [];
  return recordings.map((rec) => {
    const primaryRelease =
      Array.isArray(rec.releases) && rec.releases.length > 0 ? rec.releases[0] : null;
    const releaseMbid = primaryRelease?.id || null;
    return {
      musicbrainzId: rec.id || null,
      releaseMbid,
      kind: "recording",
      title: rec.title || "Título não informado",
      artist: formatArtistCredits(rec["artist-credit"]),
      album: primaryRelease?.title || null,
      year: extractYear(rec["first-release-date"] || primaryRelease?.date),
      label: null,
      genre: rec.tags?.[0]?.name || null,
      trackCount: null,
      durationMs: rec.length || null,
      coverArt: getCoverArtUrl(releaseMbid)
    };
  });
}

export { MUSICBRAINZ_BASE };
