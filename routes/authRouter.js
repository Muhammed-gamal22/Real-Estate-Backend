const express = require("express");
const { companyUserLogin, updatePassword, protectCompanyUserLogin } = require("../controller/authController");
const router = express.Router();
router.route("/updatePassword").patch(protectCompanyUserLogin, updatePassword);
router.route("/login").post(companyUserLogin);
module.exports = router;