const stripe = require("../utils/stripe.js");
const Property = require("../models/Property/Property.js");
const catchAsync = require("../utils/catchAsync.js");
const AppError = require("../utils/appError.js");

exports.getCheckoutSession = catchAsync(async (req, res, next) => {
    const property = await Property.findById(req.params.propertyId)
    console.log(req.customer);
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
    res.status(200).json({
        status: "success",
        session: session
    })
})
exports.createBookingCheckout = catchAsync(async (req, res, next) => {
    const { property, user, price } = req.query;
    if (!property || !user || !price) return next()
    await Reservation.create({ property, user, price })
    res.redirect(req.originalUrl.split("?")[0]);
})