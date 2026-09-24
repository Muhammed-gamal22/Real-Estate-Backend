const express = require("express");
const router = express.Router();
const { protectCompanyUserLogin } = require("../controller/authController.js");
const {
  createClient,
  getAllClients,
  getClientById,
  updateClient,
  deleteClient,
  getClientOptions,
} = require("../controller/clientController.js");

router
  .route("/")
  .post(protectCompanyUserLogin, createClient)
  .get(protectCompanyUserLogin, getAllClients);

router.route("/public/:company_id").post(createClient).get(getAllClients);

router.route("/options").get(protectCompanyUserLogin, getClientOptions);

router
  .route("/:id")
  .get(protectCompanyUserLogin, getClientById)
  .patch(protectCompanyUserLogin, updateClient)
  .delete(protectCompanyUserLogin, deleteClient);

module.exports = router;
