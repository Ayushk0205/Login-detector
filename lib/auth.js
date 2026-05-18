import { verifyToken } from "./jwt";

export function getSession(req) {
  try {
    const cookieHeader = req.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader.split(";").map((c) => c.trim().split("="))
    );
    const token = cookies["token"];
    if (!token) return null;
    return verifyToken(token);
  } catch (error) {
    return null;
  }
}

export function isAuthenticated(req) {
  const session = getSession(req);
  return !!session;
}

export function isAdmin(req) {
  const session = getSession(req);
  return session?.role === "ADMIN";
}
