const path = require("path");
const multer = require("multer");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const productFolder = path.join("public","images", "document", "temp")
        if (!fs.existsSync(productFolder)) {
            fs.mkdirSync(productFolder, { recursive: true });
        }
        cb(null, productFolder);
    },
    filename: (req, file, cb) => {
        const timestamp = Date.now();
        const uuid = uuidv4().replace(/-/g, '');
        const ext = path.extname(file.originalname).toLowerCase();
        const filename = `${uuid}_${timestamp}${ext}`;
        cb(null, filename);
    }
});
const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.pdf') {
        cb(null, true);
    } else {
        cb(new Error("Only PDF files are allowed"), false);
    }
};
const documentUpload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
});

module.exports = documentUpload;