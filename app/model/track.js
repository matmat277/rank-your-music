/**
 * Modelo de Música (Track) - Rank Your Music
 */

export function createTrackModel({
  id = undefined,
  rankingId,
  musicbrainzId = null,
  releaseMbid = null,
  title,
  artist,
  album = null,
  year = null,
  label = null,
  genre = null,
  albumArt = null,
  durationMs = null,
  score = 8.0,
  position = 1,
  tier = "A - Essencial",
  notes = "",
  featured = false,
  addedAt = new Date().toISOString(),
}) {
  const parsedScore = Number(score);
  const parsedPos = Number.parseInt(position, 10);

  const track = {
    rankingId: String(rankingId),
    musicbrainzId: musicbrainzId || null,
    releaseMbid: releaseMbid || null,
    title: String(title || "").trim(),
    artist: String(artist || "").trim(),
    album: album ? String(album).trim() : null,
    year: year ? Number.parseInt(year, 10) || null : null,
    label: label ? String(label).trim() : null,
    genre: genre ? String(genre).trim() : null,
    albumArt: albumArt || null,
    durationMs: durationMs ? Number(durationMs) || null : null,
    score: Number.isFinite(parsedScore) ? Number(parsedScore.toFixed(1)) : 8.0,
    position: Number.isFinite(parsedPos) && parsedPos > 0 ? parsedPos : 1,
    tier: String(tier || "A - Essencial"),
    notes: String(notes || "").trim(),
    featured: Boolean(featured),
    addedAt,
  };

  if (id !== undefined) {
    track.id = String(id);
  }

  return track;
}
