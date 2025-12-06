"use strict";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(process.cwd(), "uploads"));
  },
  filename: (req, file, cb) => {
    const safeName =
      new Date().toISOString().replace(/:/g, "-") + "-" + file.originalname;
    cb(null, safeName);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === "video/mp4") cb(null, true);
  else cb(new Error("Only MP4 allowed"), false);
};

export default multer({ storage, fileFilter });
