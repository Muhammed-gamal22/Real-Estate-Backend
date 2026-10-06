const catchAsync = require('../utils/catchAsync');
const Customer = require('../models/Customer');
const jwt = require("jsonwebtoken");

exports.registerCustomer = catchAsync(async (req, res, next) => {
    const { company_id } = req.params;
    const {
        name,
        phone,
        email,
        password,
        confirm_password
    } = req.body;

    const customer = await Customer.create({
        company_id,
        name,
        phone,
        email,
        password,
        confirm_password
    });

    res.status(201).json({
        status: "success",
        customer,
    });
});
exports.customerLogin = catchAsync(async (req, res, next) => {
    const { company_id } = req.params;
    const { email, password } = req.body;
    const customer = await Customer.findOne({ company_id, email }).select("+password");
    if (!customer) {
        return next(new Error("البريد الإلكتروني أو كلمة المرور غير صحيحة"));
    }
    const isPasswordCorrect = await customer.correctPassword(password);
    if (!isPasswordCorrect) {
        return next(new Error("البريد الإلكتروني أو كلمة المرور غير صحيحة"));
    }
    const token = jwt.sign({
        id: customer._id,
        company_id: customer.company_id
    }, process.env.JWT_SECRET_CUSTOMER,
        { expiresIn: process.env.JWT_CUSTOMER_EXPIRES_IN });
    res.status(200).json({
        status: "success",
        customer,
        token
    });
})
exports.protectCustomerLogin = catchAsync(async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        token = req.headers.authorization.split(" ")[1];
    }
    if (!token) {
        return next(new Error("يجب عليك تسجيل الدخول أولاً"));
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET_CUSTOMER);
    const customer = await Customer.findById(decoded.id);
    if (!customer) {
        return next(new Error("المستخدم غير موجود"));
    }
    req.customer = customer;
    next();
})
