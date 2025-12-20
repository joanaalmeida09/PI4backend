const multer = require("multer");

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allow = ["pdf"];
    const ext = file.originalname.split(".").pop().toLowerCase();

    if (!allow.includes(ext)) {
      return cb(new Error("Apenas PDFs são permitidos."), false);
    }

    cb(null, true);
  }
});

module.exports = { upload };
