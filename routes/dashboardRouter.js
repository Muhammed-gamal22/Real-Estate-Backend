const express = require("express");
const { getDashboardCardStatistics, getMonthlySalesAndCLients, getPropertyTypesStatics, getLatestClients, getLatestProperties } = require("../controller/dashboardController.js")
const { protectCompanyUserLogin } = require("../controller/authController.js")
const router = express.Router();
router.route("/monthly_sales_and_clients").get(protectCompanyUserLogin, getMonthlySalesAndCLients)
router.route("/card_statistics").get(protectCompanyUserLogin, getDashboardCardStatistics);
router.route("/card_statics/:company_id").get(getDashboardCardStatistics);
router.route("/property_types_statics").get(protectCompanyUserLogin, getPropertyTypesStatics);
router.route("/latest_clients").get(protectCompanyUserLogin, getLatestClients);
router.route("/latest_properties").get(protectCompanyUserLogin, getLatestProperties);
module.exports = router;