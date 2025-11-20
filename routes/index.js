const router = require("express").Router();

const storeRoutes = require("./v1/store.route");

router.use("/store", storeRoutes);

module.exports = router;
