const CompanyUser = require("../models/CompanyUser");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
exports.companyUserLogin = catchAsync(async (req, res, next) => {
  const { company_id, user_email, user_password } = req.body;
  const companyUser = await CompanyUser.findOne({
    company_id: company_id,
    user_email: user_email
  }).select('+user_password');

  if (!user_email || !user_password) {
    return next(new AppError("Please provide email and password", 400));
  }



  if (!companyUser || !(await companyUser.comparePassword(user_password))) {
    return next(new AppError("Invalid email or password or company id", 401));
  }
  if (!companyUser) {
    return next(new AppError("Unauthorized", 401));
  }
  const { _id, user_role } = companyUser;
  const token = jwt.sign({
    id: _id,
    company_id: company_id,
    role: user_role,
  }, process.env.USER_COMPANY_JWT_SECRET, {
    expiresIn: process.env.USER_COMPANY_JWT_EXPIRES_IN
  });
  res.status(200).json({
    status: "success",
    token: token,
    companyUser
  });
});
exports.protectCompanyUserLogin = catchAsync(async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }
  if (!token) {
    return next(new AppError("Unauthorized access to protect route", 401));
  }
  const decoded = jwt.verify(token, process.env.USER_COMPANY_JWT_SECRET);
  const companyUser = await CompanyUser.findById(decoded.id);
  if (!companyUser) {
    return next(new AppError("The user belonging to this token does no longer exist.", 401));
  }
  req.companyUser = companyUser;
  next();
})
exports.updatePassword = catchAsync(async (req, res, next) => {
  const { current_password, new_password, confirm_new_password } = req.body;
  const companyUser = await CompanyUser.findOne({ company_id: req.companyUser.company_id, _id: req.companyUser._id }).select('+user_password');
  if (!companyUser) {
    return next(new AppError("User not found", 404));
  }
  const correct = await bcrypt.compare(current_password, companyUser.user_password);
  if (!correct) {
    return next(new AppError("Incorrect current password", 401));
  }
  if (new_password !== confirm_new_password) {
    return next(new AppError("new passwords do not match", 400));
  }
  companyUser.user_password = new_password;
  await companyUser.save();
  res.status(200).json({
    status: "success",
    message: "Password updated successfully",
  });
})