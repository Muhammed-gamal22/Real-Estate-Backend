const mongoose = require("mongoose");
const Client = require("../models/Client");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

exports.createClient = catchAsync(async (req, res, next) => {
  const client = await Client.create({
    company_id: req?.companyUser?.company_id || req?.params?.company_id,
    ...req.body,
  });

  res.status(201).json({
    status: "success",
    data: client,
  });
});

exports.getAllClients = catchAsync(async (req, res, next) => {
  const rawCompanyId = req?.companyUser?.company_id || req?.params?.company_id;
  const companyObjectId = mongoose.Types.ObjectId.isValid(rawCompanyId)
    ? new mongoose.Types.ObjectId(rawCompanyId)
    : rawCompanyId;

  const queryObj = { company_id: companyObjectId };

  if (req.query.search) {
    const searchRegex = new RegExp(req.query.search, "i");
    queryObj.$or = [
      { client_name: searchRegex },
      { client_phone: searchRegex },
      { property_interest: searchRegex },
    ];
  }

  if (req.query.stage && req.query.stage !== "الكل") {
    queryObj.stage = req.query.stage;
  }

  if (req.query.source) {
    queryObj.source = req.query.source;
  }

  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 50;
  const skip = (page - 1) * limit;

  const clients = await Client.find(queryObj)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const totalClients = await Client.countDocuments({ company_id: companyObjectId });
  const filteredCount = await Client.countDocuments(queryObj);
  const stageStats = await Client.aggregate([
    { $match: { company_id: companyObjectId } },
    { $group: { _id: "$stage", count: { $sum: 1 } } },
  ]);

  const stats = {
    جديد: 0,
    متابعة: 0,
    تفاوض: 0,
    مغلق: 0,
    ملغي: 0,
  };

  stageStats.forEach((item) => {
    if (stats[item._id] !== undefined) {
      stats[item._id] = item.count;
    }
  });

  res.status(200).json({
    status: "success",
    results: clients.length,
    totalClients,
    filteredCount,
    page,
    pages: Math.ceil(filteredCount / limit) || 1,
    stats,
    clients,
  });
});

exports.getClientById = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const client = await Client.findOne({
    _id: id,
    company_id: req.companyUser.company_id,
  });

  if (!client) {
    return next(new AppError("العميل غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    client,
  });
});

exports.updateClient = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const client = await Client.findOneAndUpdate(
    { _id: id, company_id: req.companyUser.company_id },
    req.body,
    { new: true, runValidators: true }
  );

  if (!client) {
    return next(new AppError("العميل غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    data: client,
  });
});

exports.deleteClient = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const client = await Client.findOneAndDelete({
    _id: id,
    company_id: req.companyUser.company_id,
  });

  if (!client) {
    return next(new AppError("العميل غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    data: null,
  });
});

exports.getClientOptions = catchAsync(async (req, res, next) => {
  const stages = Client.schema.path("stage").enumValues;
  const sources = Client.schema.path("source").enumValues;

  res.status(200).json({
    status: "success",
    stages,
    sources,
  });
});
