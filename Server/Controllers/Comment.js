import Comment from "../Models/comment.js";
import mongoose from "mongoose";
import axios from "axios";
import translate from "@vitalets/google-translate-api";

const isValidComment = (text) => {
  const regex =
    /^[\p{L}\p{N}\s.,!?'"()\u0900-\u097F\u0C00-\u0C7F\u0B80-\u0BFF-]+$/u;
  return regex.test(text);
};

export const postcomment = async (req, res) => {
  try {
    const { commentbody, userid, usercommented, videoid } = req.body;

    if (!commentbody || !userid || !usercommented || !videoid) {
      return res.status(400).json({ error: "Missing fields" });
    }

    // 0) Empty comment check
    if (!commentbody.trim()) {
      return res.status(400).json({ error: "Comment cannot be empty" });
    }

    // 0.5) Minimum length requirement
    if (commentbody.trim().length < 2) {
      return res.status(400).json({ error: "Comment is too short" });
    }

    // 1) Block special characters
    if (!isValidComment(commentbody)) {
      return res
        .status(400)
        .json({ error: "Special characters are not allowed in comment" });
    }

    // 2) Detect city
    let city = "Unknown";
    try {
      const locResp = await axios.get("https://ipapi.co/json");
      city = locResp?.data?.city || "Unknown";
    } catch (err) {
      city = "Unknown";
    }

    // 3) Detect language
    let detectedLanguage = "unknown";
    try {
      const detectRes = await translate(commentbody);
      detectedLanguage = detectRes.from.language.iso || "unknown";
    } catch (err) {
      detectedLanguage = "unknown";
    }

    // 4) Save comment
    const newComment = new Comment({
      videoid,
      userid,
      usercommented,
      commentbody,
      city,
      detectedLanguage,
    });

    await newComment.save();

    return res
      .status(201)
      .json({ message: "Comment posted", comment: newComment });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const getcomment = async (req, res) => {
  try {
    const commentlist = await Comment.find().sort({ createdAt: -1 });
    res.status(200).json({ data: commentlist });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deletecomment = async (req, res) => {
  const { id: _id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(400).send("Comments unavailable..");
  }
  try {
    await Comment.findByIdAndDelete(_id);
    res.status(200).json({ message: "deleted comment" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const editcomment = async (req, res) => {
  const { id: _id } = req.params;
  const { commentbody } = req.body;
  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(400).send("Comments unavailable..");
  }
  if (!isValidComment(commentbody)) {
    return res
      .status(400)
      .json({ error: "Special characters are not allowed in comment" });
  }
  try {
    const updatecomment = await Comment.findByIdAndUpdate(
      _id,
      {
        $set: {
          commentbody,
          detectedLanguage:
            (await translate(commentbody)).from.language.iso || "unknown",
        },
      },
      { new: true }
    );
    res.status(200).json(updatecomment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Like a comment
export const likeComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.body.userId; // pass userId from frontend

    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ error: "Invalid comment id" });

    const comm = await Comment.findById(id);
    if (!comm) return res.status(404).json({ error: "Comment not found" });

    // If user already liked, ignore (toggle behavior)
    if (!comm.likes.includes(userId)) {
      comm.likes.push(userId);
      // remove from dislikes if present
      comm.dislikes = comm.dislikes.filter((u) => u !== userId);
      await comm.save();
    }
    res
      .status(200)
      .json({
        message: "Liked",
        likes: comm.likes.length,
        dislikes: comm.dislikes.length,
      });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Dislike a comment
export const dislikeComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.body.userId;

    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ error: "Invalid comment id" });

    const comm = await Comment.findById(id);
    if (!comm) return res.status(404).json({ error: "Comment not found" });

    // Add to dislikes if not present
    if (!comm.dislikes.includes(userId)) {
      comm.dislikes.push(userId);
      // remove from likes if present
      comm.likes = comm.likes.filter((u) => u !== userId);
      await comm.save();
    }

    // Auto-delete if dislikes reach 2 or more
    if (comm.dislikes.length >= 2) {
      await Comment.findByIdAndDelete(id);
      return res
        .status(200)
        .json({ message: "Comment deleted due to reaching dislike threshold" });
    }

    res
      .status(200)
      .json({
        message: "Disliked",
        likes: comm.likes.length,
        dislikes: comm.dislikes.length,
      });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Translate route (free package)
export const translateComment = async (req, res) => {
  try {
    const { text, to } = req.body;
    if (!text || !to)
      return res
        .status(400)
        .json({ error: "text and to (target lang) required" });

    const result = await translate(text, { to });
    return res
      .status(200)
      .json({ translatedText: result.text, from: result.from.language.iso });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
