import mongoose from "mongoose";

const LoginLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    timestamp: { type: Date, default: Date.now },
    ipAddress: { type: String },
    userAgent: { type: String },
    deviceType: { type: String },
    browser: { type: String },
    location: {
      city: { type: String, default: "Unknown City" },
      country: { type: String, default: "Unknown Country" },
      latitude: { type: Number, default: 0 },
      longitude: { type: Number, default: 0 },
    },
    behaviorMetrics: {
      typingSpeed: { type: Number, default: 0 },
      fingerprintId: { type: String, default: "unknown" },
    },
    status: {
      type: String,
      enum: ["SUCCESS", "FAILED", "CHALLENGED", "BLOCKED"],
      required: true,
    },
    riskScore: { type: Number, min: 0, max: 100, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.LoginLog || mongoose.model("LoginLog", LoginLogSchema);
