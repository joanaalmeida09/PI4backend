const multer = require("multer");

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB para ficheiros maiores
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ["pdf", "jpg", "jpeg", "png", "gif", "bmp"];
    const ext = file.originalname.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(ext)) {
      return cb(new Error("Apenas PDFs e imagens (JPG, PNG, GIF, BMP) são permitidos."), false);
    }

    cb(null, true);
  }
});

module.exports = { upload };
