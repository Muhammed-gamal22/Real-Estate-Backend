const mongoose = require("mongoose")
const unitTypeSchema = new mongoose.Schema({
    project_type: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ProjectType",
        required: true,
    },
    label: {
        type: String,
        required: [true, "unit type label is required"],
    },
    value: {
        type: String,
        required: [true, "unit type value is required"],
    },
});
const UnitType = mongoose.model("UnitType", unitTypeSchema)
module.exports = UnitType