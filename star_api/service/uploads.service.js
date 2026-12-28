const path = require("path");
const multer = require("multer");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

// Existing image upload storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = path.join("public", "images", "temp");

    fs.mkdirSync(folder, { recursive: true });

    cb(null, folder);
  },

  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const uuid = uuidv4().replace(/-/g, "");
    const ext = path.extname(file.originalname).toLowerCase();

    cb(null, `${uuid}_${timestamp}${ext}`);
  }
});

// Existing image formats
const fileFilter = (req, file, cb) => {
  const allowedExt = [
    ".jpg", ".jpeg", ".png", ".webp",
    ".gif", ".pdf", ".avif"
  ];

  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedExt.includes(ext)) {
    return cb(null, true);
  }

  return cb(new Error("UNSUPPORTED_FILE_FORMAT"), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 25 * 1024 * 1024
  }
});

// Customer artwork storage
const artworkFolder = path.join(
  __dirname,
  "../public/images/artwork"
);

const artworkStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(artworkFolder, { recursive: true });

    cb(null, artworkFolder);
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    cb(null, `${uuidv4()}${ext}`);
  }
});

// Supported artwork formats
const artworkExtensions = new Set([
  ".ai",
  ".eps",
  ".pdf",
  ".svg",
  ".png",
  ".jpg",
  ".jpeg"
]);

const artworkUpload = multer({
  storage: artworkStorage,

  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1
  },

  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    if (!artworkExtensions.has(ext)) {
      return cb(new Error("ARTWORK_FORMAT_NOT_SUPPORTED"));
    }

    cb(null, true);
  }
});

// Keep existing upload methods and add artwork upload
upload.artwork = artworkUpload;

module.exports = upload;