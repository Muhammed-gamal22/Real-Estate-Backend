const express = require("express")
const { protectCompanyUserLogin } = require("../controller/authController.js")
const { createProperty, resizeAllImages, getAllProperties, getPropertyTypes,
    deleteProperty, getPropertyStatus, getPropertyById, deletePropertyImage,
    updateProperty, createPropertyType, getPropertiesCount } = require("../controller/propertyController.js")
const { uploadMulter } = require("../utils/multer.js")
const router = express.Router()
router.route("/property_status").get(protectCompanyUserLogin, getPropertyStatus)
router.route("/property_types").get(protectCompanyUserLogin, getPropertyTypes).post(protectCompanyUserLogin, createPropertyType)
router.route("/images").patch(protectCompanyUserLogin, deletePropertyImage)
router.route("/company/:id").get(getAllProperties)
router.route("/").get(protectCompanyUserLogin, getAllProperties).post(protectCompanyUserLogin, uploadMulter, resizeAllImages, createProperty)
router.route("/company-properties/:id").get(getAllProperties)
router.route("/all").get(getPropertiesCount)
router.route("/public/:id").get(getPropertyById)
router.route("/:id").get(protectCompanyUserLogin, getPropertyById).delete(protectCompanyUserLogin, deleteProperty).patch(protectCompanyUserLogin, uploadMulter, resizeAllImages, updateProperty)

module.exports = router