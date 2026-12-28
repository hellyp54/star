const router = require("express").Router();
const controller = require("../controllers/order/order.controller");
const auth = require("../middleware/auth");
const upload = require("../service/uploads.service");

const createOrderWithImage = (req, res, next) => {
    // Keep support for existing JSON requests
    if (!req.is("multipart/form-data")) {
        return next();
    }

    upload.single("image")(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        const {
            sku,
            name,
            totalQty,
            unitPrice,
            setupFee,
            colour,
            decoration,
            ...orderFields
        } = req.body;

        req.body = {
            ...orderFields,
            items: [{
                sku,
                name,
                totalQty,
                unitPrice,
                setupFee,
                colour,
                decoration,
                image: req.file
                    ? `/temp/${req.file.filename}`
                    : ""
            }]
        };

        next();
    });
};

const updateOrderWithImage = (req, res, next) => {
    if (!req.is("multipart/form-data")) {
        return next();
    }

    upload.single("image")(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        const { itemIndex = "0", ...fields } = req.body;

        req.body = fields;

        if (req.file) {
            req.orderImageUpdate = {
                index: itemIndex,
                path: `/temp/${req.file.filename}`
            };
        }

        next();
    });
};

router.get("/",controller.adminList);
router.post("/", createOrderWithImage, controller.adminCreate);
router.get("/:id", controller.adminGet);
router.patch(
    "/:id",
    updateOrderWithImage,
    controller.adminUpdate
);
router.delete("/:id", controller.adminRemove);

module.exports = router;