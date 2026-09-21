const multer = require("multer");
const AppError = require("../utils/appError");
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image")) {
        cb(null, true);
    } else {
        cb(new AppError("Please upload images only", 400), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB
    },
});

const uploadMulter = upload.fields([
    { name: "property_photos", maxCount: 5 },
])

module.exports = {
    uploadMulter,
    upload
};