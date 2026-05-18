import { verifyToken } from "@/lib/jwt";

export function verifyAuthSession(req) {
  const cookieHeader = req.headers.get("cookie") || "";
  const cookies = Object.fromEntries(
    cookieHeader.split(";").map((c) => c.trim().split("="))
  );
  
  const token = cookies["token"];
  if (!token) return null;

  return verifyToken(token);
}
