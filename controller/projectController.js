const mongoose = require("mongoose");
const Project = require("../models/Project/Project");
const AppError = require("../utils/appError");
const Unit = require("../models/Unit/Unit");
const catchAsync = require("../utils/catchAsync");
const ProjectType = require("../models/Project/ProjectType");

exports.createProject = catchAsync(async (req, res, next) => {
  const newProject = await Project.create({
    company_id: req.companyUser.company_id,
    ...req.body,
  });

  res.status(201).json({
    status: "success",
    data: newProject,
  });
});

exports.getAllProjects = catchAsync(async (req, res, next) => {
  const rawCompanyId = req.params.companyId || req.companyUser.company_id;
  const companyObjectId = mongoose.Types.ObjectId.isValid(rawCompanyId)
    ? new mongoose.Types.ObjectId(rawCompanyId)
    : rawCompanyId;
  const queryObj = { ...req.query, company_id: companyObjectId };
  const excludFields = ["page", "limit", "project_status"]
  excludFields.forEach(field => delete queryObj[field])
  const page = Number(req.query.page) * 1 || 1;
  const limit = Number(req.query.limit) * 1 || 6;
  const skip = (page - 1) * limit;
  if (req.query.project_status !== "الكل") {
    queryObj.project_status = req.query.project_status;
  }
  const allProjects = await Project.countDocuments({
    company_id: companyObjectId,
  });
  const totalPages = Math.ceil(allProjects / limit)
  const projects = await Project.aggregate([
    {
      $match: {
        company_id: companyObjectId,
      },
    },

    {
      $lookup: {
        from: "units",
        localField: "project_name",
        foreignField: "project_name",
        as: "units",
      },
    },

    {
      $lookup: {
        from: "projecttypes",
        localField: "project_type",
        foreignField: "_id",
        as: "project_type",
      },
    },
    {
      $unwind: {
        path: "$project_type",
        preserveNullAndEmptyArrays: true,
      },
    },

    {
      $sort: {
        createdAt: -1,
      },
    },

    {
      $project: {
        project_name: 1,
        project_status: 1,
        project_type: 1,
        project_location: 1,
        project_start_date: 1,
        project_delivery_date: 1,
        project_manager: 1,
        createdAt: 1,

        totalUnits: {
          $size: "$units",
        },

        soldUnits: {
          $size: {
            $filter: {
              input: "$units",
              as: "unit",
              cond: {
                $eq: ["$$unit.unit_status", "مباع"],
              },
            },
          },
        },

        totalPrice: {
          $sum: "$units.unit_price",
        },
      },
    },

    {
      $addFields: {
        progress: {
          $cond: [
            { $eq: ["$totalUnits", 0] },
            0,
            {
              $round: [
                {
                  $multiply: [
                    { $divide: ["$soldUnits", "$totalUnits"] },
                    100,
                  ],
                },
                2,
              ],
            },
          ],
        },
      },
    },

    {
      $skip: skip,
    },

    {
      $limit: limit,
    },
  ]);
  if (skip >= allProjects) {
    return res.status(200).json({
      status: "success",
      projects: [],
      allProjects,
      page,
      pages: totalPages,
    });
  }


  res.status(200).json({
    status: "success",
    projects,
    allProjects,
    page,
    pages: totalPages,
  });
});

exports.getProjectStatus = catchAsync(async (req, res, next) => {
  const status = Project.schema.path("project_status").enumValues;
  res.status(200).json({
    status: "success",
    status,
  });
});

exports.getProject = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const project = await Project.findOne({
    _id: id,
    company_id: req?.companyUser?.company_id || req.params.companyId,
  });

  if (!project) {
    return next(new AppError("المشروع غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    project,
  });
});

exports.deleteProject = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const project = await Project.findOneAndDelete({
    _id: id,
    company_id: req.companyUser.company_id,
  });

  if (!project) {
    return next(new AppError("المشروع غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    project,
  });
});

exports.getProjectStatics = catchAsync(async (req, res, next) => {
  const rawCompanyId = req.companyUser.company_id;
  const companyObjectId = mongoose.Types.ObjectId.isValid(rawCompanyId)
    ? new mongoose.Types.ObjectId(rawCompanyId)
    : rawCompanyId;

  const allProjects = await Project.countDocuments({ company_id: companyObjectId });
  const inprogressProjects = await Project.countDocuments({
    company_id: companyObjectId,
    project_status: "قيد التنفيذ",
  });
  const completedProjects = await Project.countDocuments({
    company_id: companyObjectId,
    project_status: "مكتمل",
  });

  const projectStatics = [
    {
      label: "إجمالي المشاريع",
      value: allProjects,
      color: "text-foreground",
    },
    {
      label: "قيد التنفيذ",
      value: inprogressProjects,
      color: "text-info",
    },
    {
      label: "مكتملة",
      value: completedProjects,
      color: "text-success",
    },
  ];

  res.status(200).json({
    status: "success",
    projectStatics,
  });
});

exports.updateProject = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const project = await Project.findOneAndUpdate(
    { _id: id, company_id: req.companyUser.company_id },
    req.body,
    { new: true, runValidators: true }
  );

  if (!project) {
    return next(new AppError("المشروع غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    project,
  });
});
exports.getProjectTypes = catchAsync(async (req, res, next) => {
  const projectTypes = await ProjectType.find();
  res.status(200).json({
    status: "success",
    projectTypes,
  });
});
