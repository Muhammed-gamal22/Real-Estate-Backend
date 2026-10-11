const express = require("express");
const { createCheckoutSession, getReservations, getReservation } = require("../controller/checkoutController");
const { protectCustomerLogin } = require("../controller/customerController");
const router = express.Router();
router.route("/").get(protectCustomerLogin, getReservations);
router.route("/:id").get(protectCustomerLogin, getReservation)
router.route("/checkout-session/:propertyId").post(protectCustomerLogin, createCheckoutSession);
module.exports = router;
