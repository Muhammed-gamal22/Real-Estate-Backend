const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    company_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CompanyUser",
      required: [true, "معرف الشركة مطلوب"],
    },
    project_type: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProjectType",
      required: [true, "نوع المشروع مطلوب"],
    },
    project_name: {
      type: String,
      required: [true, "اسم المشروع مطلوب"],
      trim: true,
    },
    project_status: {
      type: String,
      enum: ["قيد التنفيذ", "مكتمل", "تخطيط"],
      default: "قيد التنفيذ",
    },
    project_location: {
      type: String,
      required: [true, "موقع المشروع مطلوب"],
      trim: true,
    },
    location_lat: {
      type: Number,
      default: 0,
    },
    location_lng: {
      type: Number,
      default: 0,
    },
    project_start_date: {
      type: Date,
      required: [true, "تاريخ بدء المشروع مطلوب"],
    },
    project_delivery_date: {
      type: Date,
      required: [true, "تاريخ التسليم مطلوب"],
    },
    project_manager: {
      type: String,
      required: [true, "اسم مدير المشروع مطلوب"],
      trim: true,
    },
  },
  { timestamps: true }
);

const Project = mongoose.model("Project", projectSchema);
module.exports = Project;