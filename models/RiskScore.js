import mongoose from "mongoose";

const RiskScoreSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    logId: { type: mongoose.Schema.Types.ObjectId, ref: "LoginLog", required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    reasons: [{ type: String }],
    mlPrediction: {
      isAnomalous: { type: Boolean, default: false },
      probability: { type: Number, default: 0 },
    },
    evaluatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.RiskScore || mongoose.model("RiskScore", RiskScoreSchema);
