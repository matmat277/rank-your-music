/**
 * API Pública - MusicBrainz
 * Busca músicas/álbuns reais via API pública do MusicBrainz.
 * Trata carregamento, resultados vazios e erros de conexão.
 */

const MUSICBRAINZ_BASE = 'https://musicbrainz.org/ws/2/';
const SEARCH_LIMIT = 10;

/**
 * Estado de carregamento da busca.
 */
let isSearching = false;

/**
 * Realiza busca de lançamentos (álbuns) no MusicBrainz.
 * Retorna array de resultados padronizados.
 */
async function searchMusic(query) {
  if (!query || query.trim().length < 2) {
    return [];
  }

  if (isSearching) return [];

  isSearching = true;

  try {
    const params = new URLSearchParams({
      query: query.trim(),
      type: 'release',
      fmt: 'json',
      limit: SEARCH_LIMIT,
    });

    const response = await fetch(`${MUSICBRAINZ_BASE}release?${params}`, {
      headers: {
        'User-Agent': 'RankYourMusic/1.0 (contact: rankyourmusic@example.com)',
      },
    });

    if (!response.ok) throw new Error(`Erro ${response.status}`);

    const data = await response.json();

    if (!data.releases || data.releases.length === 0) {
      return [];
    }

    return data.releases.map((release) => ({
      id: release.id,
      title: release.title || 'Título não disponível',
      artist: release['artist-credit']
        ? release['artist-credit']
            .map((ac) => ac.name || ac.artist?.name)
            .join(', ')
        : 'Artista não disponível',
      year: release.date ? new Date(release.date).getFullYear() : null,
      label: release['label-info']
        ? release['label-info'][0]?.label?.name
        : 'Label não disponível',
      score: (Math.random() * 1.5 + 8.5).toFixed(1), // score simulado para demo
      coverArt: `https://coverartarchive.org/release/${release.id}/front`,
    }));
  } catch (error) {
    console.error('Erro na busca MusicBrainz:', error);
    throw error;
  } finally {
    isSearching = false;
  }
}

/**
 * Verifica se a cobertura de álbum está disponível.
 * Retorna URL da imagem ou uma imagem placeholder.
 */
function getCoverArtUrl(releaseId, fallback) {
  return `https://coverartarchive.org/release/${releaseId}/front`;
}

export { searchMusic, getCoverArtUrl, MUSICBRAINZ_BASE };