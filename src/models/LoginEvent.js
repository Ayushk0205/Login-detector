import mongoose from "mongoose";

const LoginEventSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    timestamp: { type: Date, default: Date.now },
    ipAddress: { type: String },
    userAgent: { type: String },
    deviceType: { type: String },
    browser: { type: String },
    location: {
      city: String,
      country: String,
      lat: Number,
      lon: Number,
    },
    behaviorMetrics: {
      typingSpeed: Number,
      mouseMovementPatterns: mongoose.Schema.Types.Mixed,
      fingerprintId: String,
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

export default mongoose.models.LoginEvent || mongoose.model("LoginEvent", LoginEventSchema);
