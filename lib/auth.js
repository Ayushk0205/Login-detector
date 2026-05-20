import { verifyToken } from "./jwt";
import Session from "@/models/Session";
import dbConnect from "./mongodb";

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
  return session?.role?.toUpperCase() === "ADMIN";
}

/**
 * Verifies if the session is still active and valid in MongoDB, 
 * and actively protects against session hijacking by detecting sudden IP changes.
 */
export async function verifyActiveSession(req) {
  try {
    await dbConnect();
    const session = getSession(req);
    if (!session) return null;

    const cookieHeader = req.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader.split(";").map((c) => c.trim().split("="))
    );
    const token = cookies["token"];

    const activeSession = await Session.findOne({ token, isValid: true });
    if (!activeSession) return null;

    // Detect dynamic session hijacking: Check if the requesting IP matches the stored session IP
    const currentIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    if (activeSession.ipAddress && activeSession.ipAddress !== currentIp) {
      // Invalidate the compromised session immediately
      activeSession.isValid = false;
      await activeSession.save();
      console.warn(`[SECURITY ALERT] Possible Session Hijacking detected! Stored IP: ${activeSession.ipAddress} vs Incoming IP: ${currentIp}`);
      return null;
    }

    return session;
  } catch (error) {
    console.error("Session verification error:", error);
    return null;
  }
}
