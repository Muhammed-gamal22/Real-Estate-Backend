const express = require("express");
const { getCheckoutSession } = require("../controller/checkoutController");
const { protectCustomerLogin } = require("../controller/customerController");
const router = express.Router();
router.route("/checkout-session/:propertyId").get(protectCustomerLogin, getCheckoutSession);
module.exports = router;
