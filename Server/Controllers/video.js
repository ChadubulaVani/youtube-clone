import Videofile from "../Models/videofile.js";

export const uploadvideo = async (req, res) => {
  if (!req.file) {
    return res
      .status(400)
      .json({ message: "Please upload an mp4 video file only" });
  }

  try {
    const savedFilename = req.file.filename;
    const savedPath = "uploads/" + savedFilename;

    const file = new Videofile({
      videotitle: req.body.title,
      filename: savedFilename,
      filetype: req.file.mimetype,
      filepath: savedPath,
      filesize: req.file.size,
      videochanel: req.body.chanel,
      uploader: req.body.uploader,
    });

    await file.save();

    res.status(200).json({ message: "File uploaded successfully", file });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// Get all videos
export const getallvideos = async (req, res) => {
  try {
    const files = await Videofile.find();
    res.status(200).json(files);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
