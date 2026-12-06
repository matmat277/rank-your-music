/**
 * Modelo de Usuário - Rank Your Music
 */

export function createUserModel({
  id = undefined,
  name,
  email,
  phone = "",
  password,
  createdAt = new Date().toISOString(),
}) {
  const user = {
    name: String(name || "").trim(),
    email: String(email || "")
      .trim()
      .toLowerCase(),
    phone: String(phone || "").trim(),
    password: String(password || ""),
    createdAt,
  };
  if (id !== undefined) {
    user.id = String(id);
  }
  return user;
}

/**
 * Converte o usuário para payload seguro de sessão (sem senha).
 */
export function toSessionUser(user) {
  return {
    id: String(user.id),
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    loggedAt: new Date().toISOString(),
  };
}
