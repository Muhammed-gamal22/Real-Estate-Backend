const mongoose = require("mongoose");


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
            url: {
                type: String,
                default: "",
            },
            public_id: {
                type: String,
                default: "",
            },
        },

        services: {
            title: {
                type: String,
                trim: true,
                default: "كل ما تحتاجه عقارياً فى مكان واحد",
            },

            description: {
                type: String,
                trim: true,
                default: "من البيع والإيجار وإدارة الأملاك، إلى الاستشارة الاستثمارية والتطوير والتمويل — فريقنا بيتابع معك كل خطوة.",
            },

            items: {
                type: [serviceSchema],
                default: [
                    {
                        title: "بيع العقارات",
                        description:
                            "تسويق وبيع الفلل والشقق والأراضى مع تقييم سعرى دقيق وجولات معاينة منظّمة.",
                        icon: "Home",
                        features: [
                            { title: "تقييم مجانى للعقار" },
                            { title: "تصوير احترافى وعرض مميز" },
                            { title: "إتمام الإفراغ والتوثيق" },
                        ],
                    },
                    {
                        title: "الإيجار",
                        description:
                            "إيجار سكنى وتجارى بعقود موثّقة، مع مطابقة سريعة بين المالك والمستأجر.",
                        icon: "KeyRound",
                        features: [
                            { title: "عقود إيجار موثّقة" },
                            { title: "تحصيل الإيجار ومتابعته" },
                            { title: "معاينات مرنة" },
                        ],
                    },
                    {
                        title: "إدارة الأملاك",
                        description:
                            "ندير عقارك بالكامل: الصيانة، التحصيل، المستأجرين والتقارير الشهرية.",
                        icon: "Building2",
                        features: [
                            { title: "صيانة دورية وطارئة" },
                            { title: "تقرير شهرى للمالك" },
                            { title: "متابعة المستأجرين" },
                        ],
                    },
                ],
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
            },
        },
        hero: {
            title: {
                type: String,
                default: "ابحث عن منزل أحلامك بين أفخم العقارات",
            },

            subtitle: {
                type: String,
                default:
                    "فلل، شقق، بنتهاوس ومشاريع تطويرية  — مع مستشار عقارى يرافقك خطوة بخطوة.",
            },

            background_image: {
                url: {
                    type: String,
                    default: "",
                },
                public_id: {
                    type: String,
                    default: "",
                },
            },
        },

        about: {
            title: {
                type: String,
                default: "شركة عقاري للتطوير والتسويق العقارى",
            },

            description: {
                type: String,
                default:
                    "نبيع ونؤجر وندير عقارات سكنية وتجارية ونطوّر مشاريع متكاملة.",
            },
        },

        story: {
            title: {
                type: String,
                default: "18 سنة فى السوق العقارى",
            },

            subtitle: {
                type: String,
                default:
                    "بدأنا عام 2008 بمكتب صغير فى الرياض وصفقة واحدة. اليوم صار عندنا محفظة تضم أكثر من 1,200 عقار معروض، ومشاريع تطوير قائمة فى ثلاث مدن، وفريق من المستشارين والمهندسين ومسؤولى إدارة الأملاك.",
            },

            description: {
                type: String,
                default:
                    "مبدأنا واحد: العقار الصح للعميل الصح بالسعر الصح — ومتابعة بعد البيع مش بس لحد التوقيع.",
            },
        },
        social_links: {
            facebook: {
                type: String,
                default: "",
            },
            instagram: {
                type: String,
                default: "",
            },
            twitter: {
                type: String,
                default: "",
            },
            linkedin: {
                type: String,
                default: "",
            },
            youtube: {
                type: String,
                default: "",
            },
            whatsapp: {
                type: String,
                default: "",
            },
        },

        contact_info: {
            phone: {
                type: String,
                default: "",
            },
            email: {
                type: String,
                default: "",
            },
            address: {
                type: String,
                default: "",
            },
            website: {
                type: String,
                default: "",
            },
        },
    },
    {
        _id: false,
    }


);


const CompanySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },


        count: {
            type: Number,
            select: false,
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            lowercase: true,
            trim: true,
            match: [
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                "Invalid email address",
            ],
        },

        location: {
            lat: {
                type: Number,
                required: [true, "Latitude is required"],
            },

            lng: {
                type: Number,
                required: [true, "Longitude is required"],
            },
        },

        phone: {
            type: String,
            required: [true, "Phone is required"],
            match: [
                /^\+?[1-9]\d{7,14}$/,
                "Invalid phone number",
            ],
        },

        address: {
            type: String,
            required: true,
        },

        logo: {
            type: String,
            select: false,
        },

        package: {
            type: String,
            required: true,
        },

        commercial_register: {
            type: Number,
            required: [
                true,
                "Commercial register is required",
            ],
        },

        status: {
            type: String,
            required: true,
        },

        renewal_date: {
            type: Date,
            required: true,
        },

        akar_number: {
            type: String,
            required: true,
        },

        client_number: {
            type: String,
            required: true,
        },

        created_at: {
            type: Date,
            default: Date.now,
        },

        websiteSettings: {
            type: WebsiteSettingsSchema,
            default: () => ({}),
        },
    },
    {
        toJSON: {
            virtuals: true,
        },
        toObject: {
            virtuals: true,
        },
    }

);

CompanySchema.virtual("status_name").get(function () {
    if (this.status === "1") return "نشط";
    if (this.status === "2") return "تجريبى";
    if (this.status === "3") return "منتهى";


    return "غير معروف";


});

const Company = mongoose.model("Company", CompanySchema);

module.exports = Company;