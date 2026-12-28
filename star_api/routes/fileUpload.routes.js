const express = require("express");
const path = require("path");
const fs = require("fs");
const sharp = require("sharp");
const multer = require("multer");

const router = express.Router();
const upload = require("../service/uploads.service");
const { v4: uuidv4 } = require("uuid");

const messages = require("../json/message.json");
const apiResponse = require("../utils/api.response");

// Existing image upload API
router.post("/", upload.array("images", 10), async (req, res) => {
  try {
    const purpose = req.query.purpose;

    const destinations = {
      user: {
        folderPath: process.env.PROFILE_PICTURE_FOLDER_PATH,
        folderName: "profile"
      },
      product: {
        folderPath: process.env.PRODUCT_PHOTOS_FOLDER_PATH,
        folderName: "products"
      },
      banner: {
        folderPath: process.env.BANNER_IMAGES_FOLDER_PATH,
        folderName: "banners"
      },
      pdf: {
        folderPath: process.env.PDF_FOLDER_PATH,
        folderName: "images/pdf"
      },
      design: {
        folderPath: process.env.DESIGN_UPLOAD_FOLDER_PATH,
        folderName: "designs"
      }
    };

    const destination = destinations[purpose];

    if (!destination?.folderPath) {
      return apiResponse.BAD_REQUEST({
        res,
        message: messages.UPLOAD_INVALID_PURPOSE
      });
    }

    if (!req.files?.length) {
      return apiResponse.BAD_REQUEST({
        res,
        message: messages.UPLOAD_FILE_REQUIRED
      });
    }

    const { folderPath, folderName } = destination;

    fs.mkdirSync(folderPath, { recursive: true });

    const urls = [];

    for (const file of req.files) {
      const ext = path.extname(file.originalname).toLowerCase();

      if (ext === ".pdf" || purpose === "pdf") {
        const filename = `${uuidv4()}-${Date.now()}${ext}`;
        const finalPath = path.join(folderPath, filename);

        fs.renameSync(file.path, finalPath);

        urls.push(`/${folderName}/${filename}`);
        continue;
      }

      const filename = `${uuidv4()}-${Date.now()}.webp`;
      const finalPath = path.join(folderPath, filename);

      await sharp(file.path)
        .webp({ quality: 70 })
        .toFile(finalPath);

      fs.unlinkSync(file.path);

      urls.push(`/${folderName}/${filename}`);
    }

    return apiResponse.OK({
      res,
      message: messages.FILES_UPLOADED,
      data: { urls }
    });
  } catch (error) {
    console.error("Upload error:", error);

    return apiResponse.CATCH_ERROR({
      res,
      message: messages.UPLOAD_FAILED
    });
  }
});

// Customer artwork upload API
router.post("/artwork", (req, res) => {
  upload.artwork.single("artwork")(req, res, (error) => {
    if (error) {
      if (
        error instanceof multer.MulterError &&
        error.code === "LIMIT_FILE_SIZE"
      ) {
        return apiResponse.BAD_REQUEST({
          res,
          message: messages.ARTWORK_SIZE_EXCEEDED
        });
      }

      if (error.message === "ARTWORK_FORMAT_NOT_SUPPORTED") {
        return apiResponse.BAD_REQUEST({
          res,
          message: messages.ARTWORK_FORMAT_NOT_SUPPORTED
        });
      }

      return apiResponse.BAD_REQUEST({
        res,
        message: messages.ARTWORK_UPLOAD_FAILED
      });
    }

    if (!req.file) {
      return apiResponse.BAD_REQUEST({
        res,
        message: messages.ARTWORK_REQUIRED
      });
    }

    return apiResponse.OK({
      res,
      message: messages.ARTWORK_UPLOADED,
      data: {
        name: req.file.originalname,
        url: `/artwork/${req.file.filename}`
      }
    });
  });
});

module.exports = router;