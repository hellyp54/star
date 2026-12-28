    const express = require("express");
    const path = require("path");
    const fs = require("fs");
    const router = express.Router();
    const documentUpload = require("../service/documentUpload.service");

    /* Post Apis */
    router.post("/", documentUpload.single("document"), async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).send({ message: "PDF file required." });
            }
            const folder = path.join("public", "images", "document");
            fs.mkdirSync(folder, { recursive: true });

            const finalPath = path.join(folder, req.file.filename);

            fs.renameSync(req.file.path, finalPath);
            const url = `/document/${req.file.filename}`;


            return res.send({ message: "PDF uploaded successfully", url });
        } catch (error) {
            console.error("Upload error:", error);
            if (req.file?.path && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
            return res.status(500).send({ message: error.message });
        }
    });

    module.exports = router;
