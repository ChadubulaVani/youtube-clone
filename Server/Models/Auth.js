import mongoose from "mongoose";

const userschema = mongoose.Schema({
  email: { type: String, required: true },
  name: { type: String },
  desc: { type: String },
  joinedon: { type: Date, default: Date.now },

  isPremium: { type: Boolean, default: false },

  plan: {
    type: String,
    enum: ["free", "bronze", "silver", "gold"],
    default: "free",
  },

  planActivatedAt: { type: Date },
  planExpiry: { type: Date },
  downloadsToday: { type: Number, default: 0 },
  lastDownloadDate: { type: Date, default: new Date() },

  totalWatchMsToday: { type: Number, default: 0 },
  lastWatchDate: { type: Date },
});

export default mongoose.model("User", userschema);
