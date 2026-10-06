const stripe = require("../utils/stripe.js");
const Reservation = require("../models/Reservation.js");
const Property = require("../models/Property/Property.js");
const catchAsync = require("../utils/catchAsync.js");

exports.getCheckoutSession = catchAsync(async (req, res) => {
    const property = await Property.findById(req.params.tourId)
    const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [{
            name: property.property_name,
            description: property.property_description,
            images: [property.property_photos],
            price: property.property_price,
            currency: "egp",
            quantity: 1,

        }],
        customer_email: req.customer.email,
        client_reference_id: req.customer.id,
        mode: "payment"


    });
    res.status(200).json({
        status: "success",
        session: session
    })
})