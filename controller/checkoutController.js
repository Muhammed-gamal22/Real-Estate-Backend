const stripe = require("../utils/stripe.js");
const Property = require("../models/Property/Property.js");
const catchAsync = require("../utils/catchAsync.js");
const AppError = require("../utils/appError.js");
const Reservation = require("../models/Reservation.js");

exports.createCheckoutSession = catchAsync(async (req, res, next) => {
    const property = await Property.findById(req.params.propertyId);

    if (!property) {
        return next(new AppError("Property not found", 404));
    }
    const existingReservation = await Reservation.findOne({
        property: property._id,
        customer: req.customer._id,
        reservationStatus: "confirmed",
    });

    if (existingReservation) {
        return next(
            new AppError("تم حجز هذه الوحدة من قبلك بالفعل", 400)
        );
    }

    const pendingReservation = await Reservation.findOne({
        property: property._id,
        customer: req.customer._id,
        reservationStatus: "pending",
    });

    if (pendingReservation) {
        if (!pendingReservation.stripeSessionId) {
            return next(
                new AppError(
                    "عملية الدفع السابقة قيد المعالجة، حاول مرة أخرى لاحقًا",
                    409
                )
            );
        }

        const oldSession = await stripe.checkout.sessions.retrieve(
            pendingReservation.stripeSessionId
        );
        if (oldSession.status === "open") {
            return res.status(200).json({
                status: "success",
                session: oldSession,
            });
        }

        if (oldSession.status === "expired") {
            pendingReservation.reservationStatus = "cancelled";
            pendingReservation.paymentStatus = "failed";

            await pendingReservation.save();
        } else {
            return res.status(409).json({
                status: "pending",
                message: "عملية الدفع قيد التحقق، برجاء الانتظار",
            });
        }
    }

    const depositAmount = Math.min(
        Math.max(property.property_price * 0.01, 5000),
        50000
    );

    const reservation = await Reservation.create({
        customer: req.customer,
        property: property,
        depositAmount,
        company_id: req.customer.company_id,
        reservationStatus: "pending",
        paymentStatus: "pending",
    });

    try {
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
            metadata: {
                reservationId: reservation._id.toString(),
                propertyId: property._id.toString(),
                companyId: req.customer.company_id.toString(),
            },
            mode: "payment",

            success_url: `${process.env.REDIRECT_PAYMENT_URL}/${req.customer.company_id}/app/bookings`,
            cancel_url: `${process.env.REDIRECT_PAYMENT_URL}/${req.customer.company_id}/app/properties/${property._id}`,
        });

        reservation.stripeSessionId = session.id;
        await reservation.save();

        return res.status(200).json({
            status: "success",
            session,
        });
    } catch (error) {
        reservation.reservationStatus = "cancelled";
        reservation.paymentStatus = "failed";
        await reservation.save();

        throw error;
    }
});

exports.getReservations = catchAsync(async (req, res, next) => {
    const reservations = await Reservation.find({ customer: req.customer._id }).
        populate("property").populate("customer")
    res.status(200).json({
        status: "success",
        reservations: reservations
    })
})
exports.getReservation = catchAsync(async (req, res, next) => {
    const reservation = await Reservation.findById(req.params.id)
    if (!reservation) {
        return next(new AppError("Reservation not found", 404));
    }
    res.status(200).json({
        status: "success",
        reservation: reservation
    })
})
exports.cancelReservation = catchAsync(async (req, res, next) => {
    const reservation = await Reservation.findOneAndUpdate(
        { _id: req.params.id },
        { reservationStatus: "cancelled" },
        { new: true })

    if (!reservation) {
        return next(new AppError("Reservation not found", 404));
    }
    const property = await Property.findOneAndUpdate(
        { _id: reservation.property._id },
        { $set: { property_status: "متاح" } },
        { new: true })

    if (!property) {
        return next(new AppError("Property not found", 404));
    }
    res.status(200).json({
        status: "success",
        reservation: reservation,
    })
})
exports.deleteReservation = catchAsync(async (req, res, next) => {
    const reservation = await Reservation.findByIdAndDelete(req.params.id);
    if (!reservation) {
        return next(new AppError("Reservation not found", 404));
    }
    res.status(200).json({
        status: "success",
        reservation: reservation,
    })
})