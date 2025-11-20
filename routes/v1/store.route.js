const {
  forwardToShopifyStore2,
} = require("../../controllers/forward.controller");

const router = require("express").Router();

router.post("/forward", forwardToShopifyStore2);

module.exports = router;
