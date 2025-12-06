import express from "express";
import {
  postcomment,
  getcomment,
  deletecomment,
  editcomment,
  likeComment,
  dislikeComment,
  translateComment,
} from "../Controllers/Comment.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// Comment CRUD
router.post("/post", auth, postcomment);
router.get("/get", getcomment);
router.delete("/delete/:id", auth, deletecomment);
router.patch("/edit/:id", auth, editcomment);

// Like / Dislike
router.patch("/like/:id", auth, likeComment);
router.patch("/dislike/:id", auth, dislikeComment);

// Translate
router.post("/translate", translateComment);

export default router;
