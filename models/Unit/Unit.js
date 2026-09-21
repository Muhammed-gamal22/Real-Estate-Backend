const mongoose = require("mongoose");
const unitSchema = new mongoose.Schema({
    company_id: {
        type: String,
        required: [true, "company id is required"]
    },

    sold_at: {
        type: Date,
    },
    unit_number: {
        type: String,
        required: [true, "unit number is required"]
    },
    unit_name: {
        type: String,
        required: [true, "unit name is required"]
    },
    project_name: {
        type: String,
        required: [true, "project name is required"]
    },

    unit_type: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "UnitType",
        required: [true, "unit type is required"]
    },
    unit_space: {
        type: String,
        required: [true, "unit space is required"]
    },
    unit_price: {
        type: Number,
        required: [true, "unit price is required"]
    },
    unit_status: {
        type: String,
        required: [true, "unit status is required"],
        enum: ["مباع", "محجوز", "متاح"]
    }
})
const Unit = mongoose.model("Unit", unitSchema)
module.exports = Unit