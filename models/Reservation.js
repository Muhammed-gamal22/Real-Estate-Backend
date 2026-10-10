const mongoose = require("mongoose");

const ReservationSchema = new mongoose.Schema(
    {

        property: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Property",
            required: true,
        },

        company_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
            required: true,
        },

        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true,
        },

        depositAmount: {
            type: Number,
            required: true,
        },

        currency: {
            type: String,
            default: "egp",
        },

        stripeSessionId: {
            type: String,
            default: null,
        },

        stripePaymentIntentId: {
            type: String,
            default: null,
        },

        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "failed"],
            default: "pending",
        },

        reservationStatus: {
            type: String,
            enum: ["pending", "confirmed", "cancelled"],
            default: "pending",
        },
        completedAt: {
            type: Date,
            default: null,
        }
    },
    { timestamps: true }
);
ReservationSchema.pre(/^find/, function (next) {
    this.populate("property").populate("customer");
    next();
})

const Reservation = mongoose.model("Reservation", ReservationSchema)
module.exports = Reservation