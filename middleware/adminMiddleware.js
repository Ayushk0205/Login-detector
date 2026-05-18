export function verifyAdminSession(session) {
  return session && session.role === "admin";
}
