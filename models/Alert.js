import mongoose from "mongoose";

const AlertSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    logId: { type: mongoose.Schema.Types.ObjectId, ref: "LoginLog", required: true },
    type: {
      type: String,
      enum: [
        "NEW_DEVICE", 
        "HIGH_RISK_LOCATION", 
        "ANOMALOUS_BEHAVIOR", 
        "MULTIPLE_FAILURES",
        "BRUTE_FORCE",
        "CREDENTIAL_STUFFING",
        "IP_BLACKLIST",
        "VPN_USAGE",
        "ACCOUNT_LOCKED",
        "IMPOSSIBLE_TRAVEL"
      ],
      required: true,
    },
    riskScore: { type: Number, default: 0 },
    resolved: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

if (mongoose.models.Alert) {
  delete mongoose.models.Alert;
}
export default mongoose.model("Alert", AlertSchema);
