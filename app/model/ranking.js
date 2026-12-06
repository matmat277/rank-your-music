/**
 * Modelo de Ranking - Rank Your Music
 */

export function createRankingModel({
  id = undefined,
  userId,
  name,
  description = "",
  visibility = "public",
  category = "Geral",
  createdAt = new Date().toISOString(),
  updatedAt = new Date().toISOString(),
}) {
  const ranking = {
    userId: String(userId),
    name: String(name || "").trim(),
    description: String(description || "").trim(),
    visibility: visibility === "private" ? "private" : "public",
    category: String(category || "Geral").trim(),
    createdAt,
    updatedAt,
  };
  if (id !== undefined) {
    ranking.id = String(id);
  }
  return ranking;
}
