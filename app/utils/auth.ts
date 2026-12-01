import jwt from "jsonwebtoken";

export const AUTH_COOKIE = "auth_token";

/** true si el token es de un admin válido (no vencido). */
export function isAdminToken(token: string | undefined): boolean {
  if (!token || !process.env.JWT_SECRET) return false;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    return typeof payload === "object" && payload.role === "admin";
  } catch {
    return false;
  }
}
