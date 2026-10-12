const stripe = require("../utils/stripe.js");
const catchAsync = require("../utils/catchAsync.js");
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
        return res.status(400).send(`Webhook error: ${error.message}`);
    }

    try {
        if (event.type === "checkout.session.completed") {
            const session = event.data.object;

            if (session.payment_status !== "paid") {
                return res.status(200).json({ received: true });
            }

            const propertyId = reservation.property?._id || reservation.property;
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

            const reservation = await Reservation.findOneAndUpdate(
                { stripeSessionId: session.id },
                {
                    $set: {
                        stripePaymentIntentId: session.payment_intent,
                        paymentStatus: "paid",
                        reservationStatus: "confirmed",
                        completedAt: new Date(),
                    },
                },
                { new: true }
            );


            if (!reservation) {
                console.error("Reservation not found:", session.id);
                return res.status(500).json({
                    message: "Reservation not found",
                });
            }
        }

        return res.status(200).json({ received: true });
    } catch (error) {
        console.error("Stripe webhook processing error:", error);

        return res.status(500).json({
            message: "Webhook processing failed",
        });
    }
};

