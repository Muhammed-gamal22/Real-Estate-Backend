const Company = require('../models/Company');
const catchAsync = require('../utils/catchAsync');
const uploadToCloudinary = require('../utils/uploadToCloudinary');
const cloudinary = require('../utils/cloudinary');
const sharp = require('sharp');

exports.getWebsiteSettings = catchAsync(async (req, res, next) => {
    const company = await Company.findById(req.companyUser.company_id);
    res.status(200).json({ status: 'success', websiteSettings: company.websiteSettings || {} });
});
exports.getPublicWebsiteSettings = catchAsync(async (req, res, next) => {
    const company = await Company.findById(req.params.id).select('+name');
    if (!company) {
        return res.status(404).json({ status: 'fail', message: 'Company not found' });
    }
    res.status(200).json({
        status: 'success', websiteSettings: company.websiteSettings || {},
        name: company.name, location: company.location
    });
})

exports.updateWebsiteSettings = catchAsync(async (req, res, next) => {
    const allowedFields = ['hero', 'about', 'social_links', 'contact_info', "statistics", "services", "story"];
    const update = {};
    allowedFields.forEach((field) => {
        if (req.body[field] && typeof req.body[field] === 'object') {
            Object.keys(req.body[field]).forEach((key) => {
                update['websiteSettings.' + field + '.' + key] = req.body[field][key];
            });
        }
    });
    const company = await Company.findByIdAndUpdate(req.companyUser.company_id, { $set: update }, { new: true, runValidators: true });
    res.status(200).json({ status: 'success', websiteSettings: company.websiteSettings });
});

exports.uploadLogo = catchAsync(async (req, res, next) => {
    if (!req.file) return res.status(400).json({ status: 'fail', message: 'No file uploaded' });
    const company = await Company.findById(req.companyUser.company_id);
    if (company?.websiteSettings?.logo?.public_id) {
        await cloudinary.uploader.destroy(company.websiteSettings.logo.public_id);
    }
    const buffer = await sharp(req.file.buffer).resize(400, 400, { fit: 'inside' }).png({ quality: 90 }).toBuffer();
    const result = await uploadToCloudinary(buffer, 'Real_state_dashboard/logos');
    const updated = await Company.findByIdAndUpdate(req.companyUser.company_id, { $set: { 'websiteSettings.logo.url': result.secure_url, 'websiteSettings.logo.public_id': result.public_id } }, { new: true });
    res.status(200).json({ status: 'success', logo: updated.websiteSettings.logo });
});

exports.uploadHeroImage = catchAsync(async (req, res, next) => {
    if (!req.file) return res.status(400).json({ status: 'fail', message: 'No file uploaded' });
    const company = await Company.findById(req.companyUser.company_id);
    if (company?.websiteSettings?.hero?.background_image?.public_id) {
        await cloudinary.uploader.destroy(company.websiteSettings.hero.background_image.public_id);
    }
    const buffer = await sharp(req.file.buffer).resize(1920, 1080, { fit: 'cover' }).jpeg({ quality: 85 }).toBuffer();
    const result = await uploadToCloudinary(buffer, 'Real_state_dashboard/hero_images');
    const updated = await Company.findByIdAndUpdate(req.companyUser.company_id, { $set: { 'websiteSettings.hero.background_image.url': result.secure_url, 'websiteSettings.hero.background_image.public_id': result.public_id } }, { new: true });
    res.status(200).json({ status: 'success', background_image: updated.websiteSettings.hero.background_image });
});

exports.uploadAboutImage = catchAsync(async (req, res, next) => {
    if (!req.file) return res.status(400).json({ status: 'fail', message: 'No file uploaded' });
    const company = await Company.findById(req.companyUser.company_id);
    if (company?.websiteSettings?.about?.image?.public_id) {
        await cloudinary.uploader.destroy(company.websiteSettings.about.image.public_id);
    }
    const buffer = await sharp(req.file.buffer).resize(800, 600, { fit: 'cover' }).jpeg({ quality: 85 }).toBuffer();
    const result = await uploadToCloudinary(buffer, 'Real_state_dashboard/about_images');
    const updated = await Company.findByIdAndUpdate(req.companyUser.company_id, { $set: { 'websiteSettings.about.image.url': result.secure_url, 'websiteSettings.about.image.public_id': result.public_id } }, { new: true });
    res.status(200).json({ status: 'success', image: updated.websiteSettings.about.image });
});
