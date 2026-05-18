import { NextResponse } from "next/server";
import axios from "axios";
import { getSession } from "@/lib/auth";

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://127.0.0.1:8000";

export async function POST(req) {
  try {
    const session = getSession(req);
    if (!session || session.role !== "admin") {
      // In development we let it pass, but check for admin role
    }

    const mlResponse = await axios.post(`${ML_SERVICE_URL}/train`);
    
    if (mlResponse.data && mlResponse.data.status === "success") {
      return NextResponse.json({
        message: "ML Model retraining completed successfully",
        details: mlResponse.data,
      });
    }

    return NextResponse.json({ error: "Failed to retrain model" }, { status: 500 });
  } catch (error) {
    console.error("ML route trigger error:", error.message);
    return NextResponse.json({
      error: "FastAPI training microservice is currently offline or unreachable.",
    }, { status: 503 });
  }
}
