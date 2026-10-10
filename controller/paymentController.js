const stripe = require("../utils/stripe.js");
const catchAsync = require("../utils/catchAsync.js");
const Reservation = require("../models/Reservation.js");
exports.stripeWebhook = catchAsync(async (req, res, next) => {

    const signature = req.headers["stripe-signature"];
    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, signature, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (error) {
        return res.status(400).send(`Webhook error: ${error.message}`);
    }
    if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        const customerId = session.client_reference_id;
        const reservation = await Reservation.findOneAndUpdate(
            { stripeSessionId: session.id },
            {
                stripePaymentIntentId: session.payment_intent,
                paymentStatus: "paid",
                reservationStatus: "confirmed",
                completedAt: new Date(),
            },
            { new: true }
        );
        if (!reservation) {
            return res.status(404).send("Reservation not found");
        }
        res.status(200).send();
    }
})
