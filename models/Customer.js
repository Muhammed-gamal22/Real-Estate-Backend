const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const customerSchema = new mongoose.Schema(
    {
        company_id: {
            type: String,
            required: [true, "company_id is required"]
        },

        name: {
            type: String,
            required: [true, "name is required"],
            trim: true,
            minlength: 2,
            maxlength: 100,
        },

        email: {
            type: String,
            required: [true, "email is required"],
            trim: true,
            lowercase: true,
            maxlength: 255,
        },

        phone: {
            type: String,
            required: [true, "phone is required"],
            trim: true,
            maxlength: 20,
        },

        password: {
            type: String,
            required: [true, "password is required"],
            minlength: 8,
            maxlength: 100,
        },
        confirm_password: {
            type: String,
            required: [true, "confirm_password is required"],
            minlength: 8,
            maxlength: 100,
        },

    },
    {
        timestamps: true,
    }
);
customerSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 12)
})
customerSchema.methods.correctPassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password)
}
const Customer = mongoose.model("Customer", customerSchema);
module.exports = Customer;