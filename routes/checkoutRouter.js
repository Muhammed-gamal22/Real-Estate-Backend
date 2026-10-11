const express = require("express");
const { createCheckoutSession, getReservations } = require("../controller/checkoutController");
const { protectCustomerLogin } = require("../controller/customerController");
const router = express.Router();
router.route("/checkout-session/:propertyId").post(protectCustomerLogin, createCheckoutSession);
router.route("/").get(protectCustomerLogin, getReservations);
module.exports = router;
