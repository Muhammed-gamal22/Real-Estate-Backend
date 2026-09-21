const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const CompanyUserSchema = new mongoose.Schema(
  {
    company_id: {
      type: String,
      required: [true, "معرف الشركة مطلوب"],
    },
    user_name: {
      type: String,
      required: [true, "اسم المستخدم مطلوب"],
      trim: true,
    },
    user_email: {
      type: String,
      required: [true, "البريد الإلكتروني مطلوب"],
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "البريد الإلكتروني غير صالح"],
    },
    user_password: {
      type: String,
      required: [true, "كلمة المرور مطلوبة"],
      select: false,
      minlength: [6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"],
    },
    phone: {
      type: String,
      required: [true, "رقم الهاتف مطلوب"],
      trim: true,
      default: "0500000000",
    },
    user_role: {
      type: String,
      required: [true, "الدور الوظيفي مطلوب"],
      enum: ["مدير النظام", "مدير مبيعات", "وكيل مبيعات", "محاسب"],
      default: "مدير النظام",
    },
    user_status: {
      type: String,
      required: [true, "حالة المستخدم مطلوبة"],
      enum: ["نشط", "غير نشط"],
      default: "نشط",
    },
    last_login: {
      type: String,
      default: "منذ ساعة",
    },
  },
  { timestamps: true }
);

CompanyUserSchema.pre("save", async function () {
  if (!this.isModified("user_password")) return;
  this.user_password = await bcrypt.hash(this.user_password, 12);
});

CompanyUserSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.user_password);
};

const CompanyUser = mongoose.model("CompanyUser", CompanyUserSchema);
module.exports = CompanyUser;