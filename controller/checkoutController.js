const stripe = require("../utils/stripe.js");
const Property = require("../models/Property/Property.js");
const catchAsync = require("../utils/catchAsync.js");
const AppError = require("../utils/appError.js");
const Reservation = require("../models/Reservation.js");
exports.createCheckoutSession = catchAsync(async (req, res, next) => {
    const property = await Property.findById(req.params.propertyId)
    if (!property) {
        return next(new AppError("Property not found", 404));
    }

    const existingReservation = await Reservation.findOne({
        property: req.params.propertyId,
        customer: req.customer._id,
        reservationStatus: { $in: ["confirmed"] },
    });

    const pindingReservation = await Reservation.findOne({
        property: req.params.propertyId,
        customer: req.customer._id,
        reservationStatus: { $in: ["pending"] },
    });
    if (pindingReservation) {
        return res.status(200).json({
            message: "تم حجز هذه الوحدة من قبلك بالفعل",
        });
    }

    if (existingReservation) {
        return next(new AppError("تم حجز هذه الوحدة من قبلك بالفعل", 400));
    }

    const reservation = await Reservation.create({
        customer: req.customer,
        property: property,
        depositAmount: Math.min(
            Math.max(property.property_price * 0.01, 5000),
            50000
        ),
        company_id: req.customer.company_id,
        reservationStatus: "pending",
        paymentStatus: "pending",
    });
    const depositAmount = Math.min(
        Math.max(property.property_price * 0.01, 5000),
        50000
    );
    const session = await stripe.checkout.sessions.create({
        line_items: [
            {
                price_data: {
                    currency: "egp",
                    product_data: {
                        name: property.property_name,
                        description: `
                                Property price: ${property.property_price} EGP.
                                Deposit required: ${depositAmount} EGP.
                                `,
                        images:
                            property.property_photos
                                ?.slice(0, 1)
                                .map((photo) => photo.url) || [],
                    },
                    unit_amount: Math.round(depositAmount * 100),
                },
                quantity: 1,
            },
        ],

        customer_email: req.customer.email,
        client_reference_id: req.customer._id.toString(),
        mode: "payment",
        success_url: `${process.env.REDIRECT_PAYMENT_URL}/${req.customer.company_id}/app/bookings`,
        cancel_url: `${process.env.REDIRECT_PAYMENT_URL}/${req.customer.company_id}/app/properties/${req.params.propertyId}`,
    });
    reservation.stripeSessionId = session.id;
    await reservation.save();
    res.status(200).json({
        status: "success",
        session: session
    })
})
exports.getReservations = catchAsync(async (req, res, next) => {
    const reservations = await Reservation.find({ customer: req.customer._id }).
        populate("property").populate("customer")
    res.status(200).json({
        status: "success",
        reservations: reservations
    })
})
