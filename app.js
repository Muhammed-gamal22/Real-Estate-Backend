const express = require('express');
const AppError = require('./utils/appError');
const globalAppError = require("./controller/errorController")
const authRouter = require("./routes/authRouter");
const projectRouter = require("./routes/projectRouter.js")
const unitRouter = require("./routes/unitRouter.js")
const propertyRouter = require("./routes/propertyRouter.js")
const clientRouter = require("./routes/clientRouter.js")
const userRouter = require("./routes/userRouter.js")
const dashboardRouter = require("./routes/dashboardRouter.js")
const profileRouter = require("./routes/profileRouter.js")
const websiteSettingsRouter = require("./routes/websiteSettingsRouter.js")
const customerRouter = require("./routes/customerRouter.js")
const checkoutRouter = require("./routes/checkoutRouter.js")
const paymentRoutes = require("./routes/paymentRoutes.js")
const app = express();
const cors = require("cors")
app.use("/api/payments", paymentRoutes);
app.use(express.json());
app.use(cors({
    origin: [
        "http://localhost:3000",
        "https://real-estate-backend-gilt.vercel.app",
        "https://real-estate-sass-cyan.vercel.app",
        "https://real-estate-landing-ebon.vercel.app"
    ],
    credentials: true,
}));
app.use("/projects", projectRouter);
app.use("/auth", authRouter);
app.use("/units", unitRouter);
app.use("/properties", propertyRouter);
app.use("/clients", clientRouter);
app.use("/users", userRouter);
app.use("/profile", profileRouter);
app.use("/dashboard", dashboardRouter);
app.use("/website-settings", websiteSettingsRouter);
app.use("/customers", customerRouter);
app.use("/bookings", checkoutRouter)
app.use((req, res, next) => {
    next(new AppError(`can't find ${req.originalUrl} on this server`, 404));
})
app.use(globalAppError)
module.exports = app;