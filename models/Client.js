const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema(
  {
    company_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CompanyUser",
      required: [true, "شركة المستخدم مطلوبة"],
    },
    client_name: {
      type: String,
      required: [true, "اسم العميل مطلوب"],
      trim: true,
    },
    client_phone: {
      type: String,
      required: [true, "رقم هاتف العميل مطلوب"],
      trim: true,
    },
    client_email: {
      type: String,
      required: [true, "البريد الإلكتروني مطلوب"],
      trim: true,
    },
    client_address: {
      type: String,
      required: [true, "عنوان العميل مطلوب"],
      trim: true,
    },
    property_interest: {
      type: String,
      required: [true, "العقار المهتم به مطلوب"],
      trim: true,
    },
    source: {
      type: String,
      required: [true, "المصدر مطلوب"],
      enum: ["موقع إلكتروني", "إعلان", "تحويل", "معرض", "أخرى"],
      default: "موقع إلكتروني",
    },
    stage: {
      type: String,
      required: [true, "المرحلة مطلوبة"],
      enum: ["جديد", "متابعة", "تفاوض", "مغلق", "ملغي"],
      default: "جديد",
    },
    notes: {
      type: String,
      required: [true, "الملاحظات مطلوبة"],
      trim: true,
    },
  },
  { timestamps: true }
);

const Client = mongoose.model("Client", clientSchema);
module.exports = Client;
