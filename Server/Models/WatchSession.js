import mongoose from "mongoose";

const watchSessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    videoId: { type: String, required: true },
    accumulatedMs: { type: Number, default: 0 },
    lastStartedAt: Date,
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

watchSessionSchema.index({ user: 1, videoId: 1 }, { unique: true });

export default mongoose.model("WatchSession", watchSessionSchema);
