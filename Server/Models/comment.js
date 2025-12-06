import mongoose from "mongoose";

const commentSchema = mongoose.Schema({
  videoid: { type: String, required: true },
  userid: { type: String, required: true },
  usercommented: { type: String, required: true },
  commentbody: { type: String, required: true },
  city: { type: String, default: "Unknown" },
  detectedLanguage: { type: String, default: "unknown" },
  likes: { type: [String], default: [] },
  dislikes: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Comments", commentSchema);
