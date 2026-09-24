const CompanyUser = require("../models/CompanyUser");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const bcrypt = require("bcryptjs");

exports.createUser = catchAsync(async (req, res, next) => {
  const company_id = req.companyUser.company_id;

  const existingUser = await CompanyUser.findOne({
    company_id,
    user_email: req.body.user_email,
  });

  if (existingUser) {
    return next(new AppError("البريد الإلكتروني مستخدم بالفعل لهذه الشركة", 400));
  }

  const user = await CompanyUser.create({
    company_id,
    ...req.body,
  });

  user.user_password = undefined;

  res.status(201).json({
    status: "success",
    data: user,
  });
});

exports.getAllUsers = catchAsync(async (req, res, next) => {
  const company_id = req?.companyUser?.company_id || req?.params?.company_id;
  const queryObj = { company_id };

  if (req.query.search) {
    const searchRegex = new RegExp(req.query.search, "i");
    queryObj.$or = [
      { user_name: searchRegex },
      { user_email: searchRegex },
      { phone: searchRegex },
      { user_role: searchRegex },
    ];
  }

  if (req.query.status && req.query.status !== "الكل") {
    queryObj.user_status = req.query.status;
  }

  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const users = await CompanyUser.find(queryObj)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const totalUsers = await CompanyUser.countDocuments({ company_id });
  const filteredCount = await CompanyUser.countDocuments(queryObj);

  res.status(200).json({
    status: "success",
    results: users.length,
    totalUsers,
    filteredCount,
    page,
    pages: Math.ceil(filteredCount / limit) || 1,
    users,
  });
});

exports.getUserById = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const user = await CompanyUser.findOne({
    _id: id,
    company_id: req.companyUser.company_id,
  });

  if (!user) {
    return next(new AppError("المستخدم غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    user,
  });
});

exports.updateUser = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (req.body.user_password) {
    req.body.user_password = await bcrypt.hash(req.body.user_password, 12);
  } else {
    delete req.body.user_password;
  }

  const user = await CompanyUser.findOneAndUpdate(
    { _id: id, company_id: req.companyUser.company_id },
    req.body,
    { new: true, runValidators: true }
  );

  if (!user) {
    return next(new AppError("المستخدم غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    data: user,
  });
});

exports.deleteUser = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const user = await CompanyUser.findOneAndDelete({
    _id: id,
    company_id: req.companyUser.company_id,
  });

  if (!user) {
    return next(new AppError("المستخدم غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    data: null,
  });
});

exports.getUserRoles = catchAsync(async (req, res, next) => {
  const userRoles = await CompanyUser.schema.path("user_role").enumValues;
  res.status(200).json({
    status: "success",
    userRoles,
  });
});

exports.getUserStatus = catchAsync(async (req, res, next) => {
  const userStatus = await CompanyUser.schema.path("user_status").enumValues;
  res.status(200).json({
    status: "success",
    userStatus,
  });
});
