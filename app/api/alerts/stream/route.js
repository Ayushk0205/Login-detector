import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Alert from "@/models/Alert";
import { getSession } from "@/lib/auth";

// SSE stream endpoint: sends new alerts to connected clients in real-time
export async function GET(req) {
  const session = getSession(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();

  const encoder = new TextEncoder();

  // Track the latest alert timestamp seen to only push truly new ones
  let lastSeenAt = new Date();

  const stream = new ReadableStream({
    async start(controller) {
      // Send an initial heartbeat so the client knows the connection is alive
      const send = (data) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        } catch (_) {
          // client disconnected
        }
      };

      send({ type: "connected", message: "Alert stream connected" });

      // Poll every 3 seconds for new alerts
      const interval = setInterval(async () => {
        try {
          const query = { createdAt: { $gt: lastSeenAt } };

          // Non-admin users only see their own alerts
          if (session.role?.toLowerCase() !== "admin") {
            const mongoose = await import("mongoose");
            query.userId = new mongoose.default.Types.ObjectId(session.id);
          }

          const newAlerts = await Alert.find(query)
            .populate("userId", "name email")
            .populate("logId", "ipAddress browser location riskScore")
            .sort({ createdAt: -1 })
            .limit(10);

          if (newAlerts.length > 0) {
            lastSeenAt = new Date(); // advance cursor
            send({ type: "new_alerts", alerts: newAlerts });
          } else {
            // Heartbeat ping to keep connection alive
            send({ type: "ping" });
          }
        } catch (err) {
          console.error("SSE poll error:", err.message);
        }
      }, 3000);

      // Clean up when client disconnects
      req.signal.addEventListener("abort", () => {
        clearInterval(interval);
        try { controller.close(); } catch (_) {}
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
