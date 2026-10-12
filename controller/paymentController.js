const stripe = require("../utils/stripe.js");
const catchAsync = require("../utils/catchAsync.js");
const Reservation = require("../models/Reservation.js");
const Property = require("../models/Property/Property.js");
const stripe = require("../utils/stripe.js");
const Reservation = require("../models/Reservation.js");
const Property = require("../models/Property/Property.js");

exports.stripeWebhook = async (req, res) => {
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            req.headers["stripe-signature"],
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (error) {
        console.error("Stripe webhook signature error:", error.message);

        return res.status(400).send(`Webhook error: ${error.message}`);
    }

    try {
        if (event.type !== "checkout.session.completed") {
            return res.status(200).json({ received: true });
        }

        const session = event.data.object;

        if (session.payment_status !== "paid") {
            return res.status(200).json({ received: true });
        }
        const reservation = await Reservation.findOne({
            stripeSessionId: session.id,
        }).setOptions({ autopopulate: false });

        if (!reservation) {
            console.error("Reservation not found:", session.id);

            return res.status(500).json({
                message: "Reservation not found",
            });
        }

        if (
            reservation.paymentStatus === "paid" &&
            reservation.reservationStatus === "confirmed"
        ) {
            return res.status(200).json({ received: true });
        }

        if (reservation.reservationStatus === "cancelled") {
            console.error("Cancelled reservation was paid:", session.id);

            return res.status(500).json({
                message: "Cancelled reservation requires payment reconciliation",
            });
        }

        const propertyId = reservation.property;

        const property = await Property.findOneAndUpdate(
            {
                _id: propertyId,
                property_status: "متاح",
            },
            {
                $set: {
                    property_status: "محجوز",
                },
            },
            { new: true }
        );

        if (!property) {
            console.error(
                "Property unavailable after successful payment:",
                propertyId
            );

            return res.status(500).json({
                message: "Property unavailable; payment needs reconciliation",
            });
        }

        const updatedReservation = await Reservation.findOneAndUpdate(
            {
                _id: reservation._id,
                paymentStatus: "pending",
                reservationStatus: "pending",
            },
            {
                $set: {
                    stripePaymentIntentId:
                        typeof session.payment_intent === "string"
                            ? session.payment_intent
                            : session.payment_intent?.id || null,
                    paymentStatus: "paid",
                    reservationStatus: "confirmed",
                    completedAt: new Date(),
                },
            },
            { new: true }
        );

        if (!updatedReservation) {
            console.error(
                "Failed to confirm reservation:",
                reservation._id
            );

            return res.status(500).json({
                message: "Reservation confirmation failed",
            });
        }

        return res.status(200).json({ received: true });
    } catch (error) {
        console.error("Stripe webhook processing error:", error);

        return res.status(500).json({
            message: "Webhook processing failed",
        });
    }
};

