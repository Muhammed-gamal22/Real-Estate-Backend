const express = require("express");
const paymentController = require("../controller/paymentController");

const router = express.Router();

router.post(
    "/webhook",
    express.raw({ type: "application/json" }),
    paymentController.stripeWebhook
);

module.exports = router;