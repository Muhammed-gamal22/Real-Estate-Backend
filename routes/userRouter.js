const express = require("express");
const router = express.Router();
const { protectCompanyUserLogin } = require("../controller/authController.js");
const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserRoles,
  getUserStatus,
} = require("../controller/userController.js");

router
  .route("/")
  .post(protectCompanyUserLogin, createUser)
  .get(protectCompanyUserLogin, getAllUsers);

router
  .route("/roles")
  .get(protectCompanyUserLogin, getUserRoles);

router
  .route("/status")
  .get(protectCompanyUserLogin, getUserStatus);
router.route("/public/:company_id").get(getAllUsers)
router
  .route("/:id")
  .get(protectCompanyUserLogin, getUserById)
  .patch(protectCompanyUserLogin, updateUser)
  .delete(protectCompanyUserLogin, deleteUser);


module.exports = router;
