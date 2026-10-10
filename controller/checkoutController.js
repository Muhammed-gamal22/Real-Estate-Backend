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

    const reservation = await Reservation.create({
        property: property._id,
        customer: req.customer._id,
        property: property._id,
        depositAmount: property.property_price,
        company: req.customer.company_id,
        status: "pending",
    });
    const session = await stripe.checkout.sessions.create({
        line_items: [
            {
                price_data: {
                    currency: "egp",
                    product_data: {
                        name: property.property_name,
                        description: property.property_description,
                        images: property.property_photos
                            ?.slice(0, 1)
                            .map(photo => photo.url) || [],
                    },

                    unit_amount: Math.round(
                        property.property_price * 100
                    ),
                },

                quantity: 1,
            },
        ],

        customer_email: req.customer.email,
        client_reference_id: req.customer._id.toString(),
        mode: "payment",
        success_url: `${process.env.REDIRECT_PAYMENT_URL}/${req.customer.company_id}/app/reservations?property=${req.params.propertyId}&user=${req.customer._id}&price=${property.property_price}`,
        cancel_url: `${process.env.REDIRECT_PAYMENT_URL}/${req.customer.company_id}/app/properties/${req.params.propertyId}`,
    });
    reservation.stripeSessionId = session.id;
    await reservation.save();
    res.status(200).json({
        status: "success",
        session: session
    })
})
