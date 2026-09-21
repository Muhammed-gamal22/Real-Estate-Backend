const Company = require("../models/Company");
const CompanyUser = require("../models/CompanyUser");
const catchAsync = require("../utils/catchAsync");
exports.getProfile = catchAsync(async (req, res, next) => {
    const company = await Company.findById(req.companyUser.company_id);
    res.status(200).json({
        status: "success",
        profile: company
    })
});
exports.getAdminProfile = catchAsync(async (req, res, next) => {
    const admin = await CompanyUser.findOne({
        company_id: req.companyUser.company_id,
        _id: req.companyUser._id
    });
    res.status(200).json({
        status: "success",
        profile: admin
    })
});
exports.updateProfile = catchAsync(async (req, res, next) => {
    const company = await Company.findByIdAndUpdate(req.companyUser.company_id, req.body, { new: true });
    res.status(200).json({
        status: "success",
        profile: company
    })
});
