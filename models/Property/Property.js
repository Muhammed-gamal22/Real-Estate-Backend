const mongoose = require("mongoose");
const propertySchema = new mongoose.Schema({
    company_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "CompanyUser",
        required: [true, "company id is required"]
    },
    property_name: {
        type: String,
        required: [true, "property name is required"]
    },
    property_type: {
        type: String,
        required: [true, "property type is required"],
    },
    property_status: {
        type: String,
        required: [true, "property status is required"],
        enum: ["متاح", "محجوز", "مباع"],
        default: "متاح"
    },
    property_location: {
        type: String,
        required: [true, "property location is required"]
    },
    property_location_lat: {
        type: Number,
        required: [true, "property location lat is required"]
    },
    property_location_lng: {
        type: Number,
        required: [true, "property location lng is required"]
    },
    property_description: {
        type: String,
        required: [true, "property description is required"]
    },
    property_beds: {
        type: Number,
        required: [true, "number of bedrooms is required"]
    },
    property_baths: {
        type: Number,
        required: [true, "number of bathrooms is required"]
    },
    property_space: {
        type: Number,
        required: [true, "property space is required"]
    },
    property_price: {
        type: Number,
        required: [true, "property price is required"]
    },
    property_photos: [
        {
            public_id: {
                type: String,
                required: true,
            },
            url: {
                type: String,
                required: true,
            },
        },
    ]


}, { timestamps: true });
const Property = mongoose.model("Property", propertySchema);
module.exports = Property;