const router = require("express").Router();
const controller = require("../controllers/starCatalog/adminProduct.controller");

router.get("/", controller.list);
router.get("/:slug", controller.get);
router.post("/", controller.create);
router.patch("/:slug", controller.update);
router.delete("/:slug", controller.remove);

module.exports = router;