import mongoose from "mongoose";

const DeviceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    fingerprintId: { type: String, required: true },
    deviceType: { type: String, default: "unknown" },
    browser: { type: String, default: "unknown" },
    os: { type: String, default: "unknown" },
    isTrusted: { type: Boolean, default: false },
    lastUsedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Ensure index on unique pair userId + fingerprintId
DeviceSchema.index({ userId: 1, fingerprintId: 1 }, { unique: true });

export default mongoose.models.Device || mongoose.model("Device", DeviceSchema);
