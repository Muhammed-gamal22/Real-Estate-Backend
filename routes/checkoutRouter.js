const express = require("express");
const { createCheckoutSession } = require("../controller/checkoutController");
const { protectCustomerLogin } = require("../controller/customerController");
const router = express.Router();
router.route("/checkout-session/:propertyId").post(protectCustomerLogin, createCheckoutSession);
module.exports = router;
