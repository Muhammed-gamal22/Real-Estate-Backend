const Property = require("../models/Property/Property");
const catchAsync = require("../utils/catchAsync");
const Client = require("../models/Client");
const Unit = require("../models/Unit/Unit");
const Project = require("../models/Project/Project");
const mongoose = require("mongoose");
exports.getDashboardCardStatistics = catchAsync(async (req, res) => {
    const propertiesCount = await Property.countDocuments({ company_id: req?.companyUser?.company_id || req?.params?.company_id })
    const clientCount = await Client.countDocuments({ company_id: req?.companyUser?.company_id || req?.params?.company_id })
    const unitsSoldCount = await Unit.countDocuments({ company_id: req?.companyUser?.company_id || req?.params?.company_id, unit_status: "مباع" })
    const projectsInProgress = await Project.countDocuments({ company_id: req?.companyUser?.company_id || req?.params?.company_id, project_status: "قيد التنفيذ" })


    const CARD_STATISTICS = [{
        title: "إجمالي العقارات",
        count: propertiesCount,
    },
    {
        title: "العملاء المحتملين",
        count: clientCount,
    },
    {
        title: "الوحدات المباعة",
        count: unitsSoldCount,
    },
    {
        title: "المشاريع النشطة",
        count: projectsInProgress,
    }
    ]
    res.status(200).json({
        CARD_STATISTICS
    });
})
exports.getMonthlySalesAndCLients = catchAsync(async (req, res) => {
    const clients = await Client.aggregate([
        {
            $match: {
                company_id: new mongoose.Types.ObjectId(req.companyUser.company_id),
                stage: "جديد",

            },
        },
        {
            $group: {
                _id: { $month: "$updatedAt" },
                count: { $sum: 1 },
            },
        },
        {
            $sort: { "_id": 1 },
        },
    ]);
    const sales = await Unit.aggregate([
        {
            $match: {
                company_id: req.companyUser.company_id,
                unit_status: "مباع",
                sold_at: { $ne: null },
            },
        },
        {
            $group: {
                _id: { $month: "$sold_at" },
                count: { $sum: 1 },
            },
        },
        {
            $sort: { "_id": 1 },
        },
    ]);

    const months = [
        "يناير",
        "فبراير",
        "مارس",
        "أبريل",
        "مايو",
        "يونيو",
        "يوليو",
        "أغسطس",
        "سبتمبر",
        "أكتوبر",
        "نوفمبر",
        "ديسمبر",
    ];
    const result = months.map((month, index) => ({
        month,
        sales: sales.find((s) => s._id === index + 1)?.count || 0,
        clients: clients.find((c) => c._id === index + 1)?.count || 0,
    }));
    res.status(200).json({
        status: "success",
        result,
    });
})
exports.getPropertyTypesStatics = catchAsync(async (req, res) => {
    const companyId = new mongoose.Types.ObjectId(
        req.companyUser.company_id
    );

    const totalProperties = await Property.countDocuments({
        company_id: companyId,
    });

    const propertyTypesStatics = await Property.aggregate([
        {
            $match: {
                company_id: companyId,
            },
        },
        {
            $group: {
                _id: "$property_type",
                count: { $sum: 1 },
            },
        },
        {
            $project: {
                _id: 0,
                title: {
                    $ifNull: ["$_id", "غير معروف"],
                },
                count: 1,
                percentage: {
                    $cond: [
                        { $gt: [totalProperties, 0] },
                        {
                            $round: [
                                {
                                    $multiply: [
                                        {
                                            $divide: [
                                                "$count",
                                                totalProperties,
                                            ],
                                        },
                                        100,
                                    ],
                                },
                                2,
                            ],
                        },
                        0,
                    ],
                },
            },
        },
        {
            $sort: {
                title: 1,
            },
        },
    ]);

    return res.status(200).json({
        status: "success",
        totalProperties,
        propertyTypesStatics,
    });
});

exports.getLatestClients = catchAsync(
    async (req, res) => {
        const companyId =
            new mongoose.Types.ObjectId(
                req.companyUser.company_id,
            );

        const latestClients =
            await Client.aggregate([
                {
                    $match: {
                        company_id: companyId,
                    },
                },
                {
                    $sort: {
                        createdAt: -1,
                    },
                },
                {
                    $limit: 5,
                },
            ]);

        return res.status(200).json({
            status: "success",
            latestClients,
        });
    },
);

exports.getLatestProperties = catchAsync(
    async (req, res) => {
        const companyId =
            new mongoose.Types.ObjectId(
                req.companyUser.company_id,
            );

        const latestProperties =
            await Property.aggregate([
                {
                    $match: {
                        company_id: companyId,
                    },
                },
                {
                    $sort: {
                        createdAt: -1,
                    },
                },
                {
                    $limit: 5,
                },
            ]);

        return res.status(200).json({
            status: "success",
            latestProperties,
        });
    },
);

