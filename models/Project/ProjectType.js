const mongoose = require("mongoose")
const ProjectTypeSchema = new mongoose.Schema({
    label: {
        type: String,
        required: [true, "label is required"],
    },
    value: {
        type: String,
        enum: ["سكني", "تجاري", "إداري", "طبي", "فندقي / سياحي", "صناعي", "أراضي", "متعدد الاستخدامات", "مشاريع متخصصة"],
        required: [true, "نوع المشروع مطلوب"],
        default: "سكني",
    }
}, { timestamps: true })
const ProjectType = mongoose.model("ProjectType", ProjectTypeSchema)

module.exports = ProjectType