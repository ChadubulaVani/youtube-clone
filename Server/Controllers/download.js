import Videofile from "../Models/videofile.js";
import path from "path";
import fs from "fs";

export const downloadVideoController = async (req, res) => {
  try {
    const { videoId } = req.params;

    const video = await Videofile.findById(videoId);
    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    const filePath = path.join(process.cwd(), video.filepath);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File does not exist" });
    }

    res.setHeader("Content-Type", "video/mp4");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${video.filename}`
    );

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (err) {
    res.status(500).json({ message: "Download error", error: err.message });
  }
};
