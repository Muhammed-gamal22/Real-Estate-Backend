const Property = require("../models/Property/Property")
const catchAsync = require("../utils/catchAsync")
const sharp = require("sharp");
const uploadToCloudinary = require("../utils/uploadToCloudinary.js");
const cloudinary = require("../utils/cloudinary.js");

exports.createProperty = catchAsync(async (req, res) => {
    const property = await Property.create({
        company_id: req.companyUser?.company_id,
        ...req.body
    })
    res.status(201).json({
        status: "success",
        data: property
    })
})

exports.updateProperty = catchAsync(async (req, res) => {

    const { id } = req.params
    const property = await Property.findOne({
        company_id: req.companyUser.company_id,
        _id: id,
    });
    if (req.body.property_photos) {
        req.body.property_photos = [
            ...property.property_photos,
            ...req.body.property_photos
        ];
    }

    const updatedProperty = await Property.findOneAndUpdate(
        {
            company_id: req.companyUser.company_id,
            _id: id,
        },
        req.body,
        {
            new: true,
            runValidators: true,
        }
    );
    res.status(200).json({
        status: "success",
        data: updatedProperty
    })
})


exports.getPropertyStatus = catchAsync(async (req, res) => {
    const propertyStatus = await Property.schema.path("property_status").enumValues
    res.status(200).json({
        status: "success",
        propertyStatus
    })
})

exports.getAllProperties = catchAsync(async (req, res) => {
    const queryObj = { ...req.query, company_id: req.params.id || req.companyUser?.company_id };
    const excludFields = ["sortBy", "page", "limit", "search", "property_type", "property_status"]
    excludFields.forEach(field => delete queryObj[field])
    const page = Number(req.query.page) * 1 || 1;
    const limit = Number(req.query.limit) * 1 || 6;
    const skip = (page - 1) * limit;
    const search = req.query.search?.trim();
    const property_type = req.query.property_type;
    const property_status = req.query.property_status;
    if (search) {
        queryObj.$or = [
            { property_name: { $regex: search, $options: "i" } },
            { property_type: { $regex: search, $options: "i" } },
            { property_location: { $regex: search, $options: "i" } }
        ];
    }
    if (property_type !== "all" && property_type) {
        queryObj.property_type = property_type;
    }
    if (property_status !== "الكل" && property_status) {
        queryObj.property_status = property_status;
    }

    const sortOptions = {
        price_asc: { property_price: 1 },
        price_desc: { property_price: -1 },
        space_asc: { property_space: 1 },
        space_desc: { property_space: -1 },
        newest: { createdAt: -1 },
    };

    let sort;
    if (req.query.sortBy) {
        const sortBy = req.query.sortBy || "newest";
        sort = sortOptions[sortBy] || sortOptions.newest;
    } else {
        sort = { createdAt: -1 }
    }
    const properties = await Property.find(queryObj).sort(sort).skip(skip).limit(limit)

    const allProperties = await Property.countDocuments(queryObj)
    const allCompanyProperties = await Property.countDocuments({
        company_id: req.params.id || req.companyUser?.company_id,
    })
    const totalPages = Math.ceil(allProperties / limit)
    if (skip >= allProperties) {
        return res.status(200).json({
            status: "success",
            properties: [],
            allProperties,
            allCompanyProperties,
            page,
            pages: totalPages,
        });
    }

    res.status(200).json({
        status: "success",
        properties,
        allCompanyProperties,
        page,
        pages: totalPages,
    })
})
exports.deleteProperty = catchAsync(async (req, res) => {
    const property = await Property.findByIdAndDelete(req.params.id)
    res.status(200).json({
        status: "success",
        data: property
    })
})
exports.getPropertyById = catchAsync(async (req, res) => {
    const { id } = req.params
    const property = await Property.findOne({
        company_id: req.query.company_id || req.companyUser.company_id,
        _id: id
    })
    res.status(200).json({
        status: "success",
        property
    })
})


exports.createPropertyType = catchAsync(async (req, res) => {
    const propertyType = await PropertyType.create({
        name: req.body.name,
        company_id: req.companyUser?.company_id
    })
    res.status(201).json({
        status: "success",
        data: propertyType
    })
})
exports.getPropertyTypes = catchAsync(async (req, res) => {
    const propertyTypes = ["سكنى", "تجاري", "إداري", "صناعي", "أراضي", "فندقي", "أخرى"]
    res.status(200).json({
        status: "success",
        propertyTypes
    })
})

exports.getPropertiesCount = catchAsync(async (req, res) => {
    const propertiesCount = await Property.countDocuments();
    res.status(200).json({
        status: "success",
        propertiesCount: propertiesCount
    })
})



exports.deletePropertyImage = catchAsync(async (req, res, next) => {
    const { property_id, public_id } = req.body;
    await cloudinary.uploader.destroy(public_id);
    const property = await Property.findOneAndUpdate(
        { company_id: req.companyUser.company_id, _id: property_id },
        {
            $pull: {
                property_photos: {
                    public_id: public_id,
                },
            },
        },
        { new: true }
    );
    res.status(200).json({
        status: "success",
        data: property,
    });
});
exports.resizeAllImages = async (req, res, next) => {
    if (!req.files?.property_photos) return next();

    req.body.property_photos = [];

    await Promise.all(
        req.files.property_photos.map(async (file) => {

            const buffer = await sharp(file.buffer)
                .resize(500, 500)
                .jpeg({ quality: 90 })
                .toBuffer();

            const result = await uploadToCloudinary(
                buffer,
                "Real_state_dashboard/property_photo"
            );

            req.body.property_photos.push({
                public_id: result.public_id,
                url: result.secure_url
            });
        })
    );

    next();
};
