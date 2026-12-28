const router = require("express").Router();

const controller = require(
  "../controllers/offer/offer.controller"
);

router.get("/", controller.list);

router.get("/:id", controller.get);

router.post("/", controller.create);

router.patch("/:id", controller.update);

router.delete("/:id", controller.remove);

module.exports = router;