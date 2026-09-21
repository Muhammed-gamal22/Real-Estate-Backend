const express = require("express");
const { getProfile, getAdminProfile, updateProfile } = require("../controller/profileController");
const { protectCompanyUserLogin } = require("../controller/authController");
const router = express.Router();
router.route("/").get(protectCompanyUserLogin, getProfile).patch(protectCompanyUserLogin, updateProfile);
router.route("/admin").get(protectCompanyUserLogin, getAdminProfile);
module.exports = router;