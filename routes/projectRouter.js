const express = require("express");
const router = express.Router();
const { protectCompanyUserLogin } = require("../controller/authController.js")
const {
    createProject,
    getAllProjects,
    deleteProject, getProject,
    getProjectStatus,
    getProjectStatics, updateProject,
    getProjectTypes
} = require("../controller/projectController.js");
router.route("/").post(protectCompanyUserLogin, createProject).get(protectCompanyUserLogin, getAllProjects);
router.route("/company/:companyId").get(getAllProjects);
router.route("/status").get(protectCompanyUserLogin, getProjectStatus);
router.route("/get-project-statics").get(protectCompanyUserLogin, getProjectStatics);
router.route("/project-types").get(protectCompanyUserLogin, getProjectTypes);
router.route("/company/:companyId/project/:id").get(getProject);
router.route("/:id").delete(protectCompanyUserLogin, deleteProject).get(protectCompanyUserLogin, getProject).patch(protectCompanyUserLogin, updateProject);
module.exports = router;
