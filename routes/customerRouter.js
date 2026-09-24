const express = require("express");
const router = express.Router();
const { registerCustomer, customerLogin } = require("../controller/customerController");
router.post("/:company_id/register", registerCustomer);
router.post("/:company_id/login", customerLogin);

module.exports = router;
