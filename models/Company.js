const mongoose = require('mongoose')



const serviceFeatureSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
    },
    {
        _id: false,
    }
);

const serviceSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            trim: true,
            default: "",
        },

        icon: {
            type: String,
            default: "Building2",
        },

        features: {
            type: [serviceFeatureSchema],
            default: [],
        },
    },
    {
        _id: false,
    }
);
const WebsiteSettingsSchema = new mongoose.Schema(
    {
        logo: {
            url: { type: String },
            public_id: { type: String },
        },

        services: {
            title: {
                type: String,
                trim: true,
                default: "",
            },

            description: {
                type: String,
                trim: true,
                default: "",
            },

            items: {
                type: [serviceSchema],
                default: [],
            },
        },

        statistics: {
            property_for_sale: {
                type: Number,
                default: 0,
            },

            happy_customer: {
                type: Number,
                default: 0,
            },

            year_of_experience: {
                type: Number,
                default: 0,
            },

            good_property_buy: {
                type: Number,
                default: 0,
            },
            year_of_establishment: {
                type: Number,
                default: 2015,
            }
        },

        hero: {
            title: { type: String },
            subtitle: { type: String },

            background_image: {
                url: { type: String },
                public_id: { type: String },
            },
        },

        about: {
            title: { type: String },
            description: { type: String },
        },
        story: {
            title: { type: String },
            subtitle: { type: String },
            description: { type: String },
        },
        social_links: {
            facebook: { type: String },
            instagram: { type: String },
            twitter: { type: String },
            linkedin: { type: String },
            youtube: { type: String },
            whatsapp: { type: String },
        },

        contact_info: {
            phone: { type: String },
            email: { type: String },
            address: { type: String },
            website: { type: String },
        },
    },
    {
        _id: false,
    }
);

const CompanySchema = new mongoose.Schema({
    name: { type: String, required: true },
    count: { type: Number, select: false },
    email: {
        type: String,
        required: [true, "Email is required"],
        lowercase: true,
        trim: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            "Invalid email address"
        ]
    },
    location: {
        lat: {
            type: Number,
            required:
                [true, "Latitude is required"]
        },
        lng: {
            type: Number,
            required:
                [true, "Longitude is required"]
        },
    },
    phone: {
        type: String,
        required: [true, "Phone is required"],
        match: [
            /^\+?[1-9]\d{7,14}$/,
            "Invalid phone number"
        ]
    },
    address: { type: String, required: true },
    logo: { type: String, select: false },
    package: { type: String, required: true },
    commercial_register: { type: Number, required: [true, "Commercial register is required"] },
    status: { type: String, required: true },
    renewal_date: { type: Date, required: true },
    akar_number: { type: String, required: true },
    client_number: { type: String, required: true },

    created_at: { type: Date, default: Date.now },
    websiteSettings: { type: WebsiteSettingsSchema, default: () => ({}) }
}, {
    toJSON: {
        virtuals: true
    },
    toObject: {
        virtuals: true
    }
});
CompanySchema.virtual("status_name").get(function () {
    if (this.status === "1") return "نشط"
    if (this.status === "2") return "تجريبى"
    if (this.status === "3") return "منتهى"
})
const Company = mongoose.model("Company", CompanySchema);
module.exports = Company;