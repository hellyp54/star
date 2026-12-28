const router = require("express").Router();
const controller = require("../controllers/quote/quote.controller");

router.get("/", controller.list);
router.get("/:id", controller.get);
router.post("/", controller.create);
router.patch("/:id", controller.update);
router.delete("/:id", controller.remove);

// console.log("Quote router type:", typeof quoteRoutes);

module.exports = router;