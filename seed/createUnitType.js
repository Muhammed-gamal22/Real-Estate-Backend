const dotenv = require("dotenv");

dotenv.config({ path: "./config.env" });

const connectDB = require("../utils/db");
const UnitType = require("../models/Unit/UnitType");
const ProjectType = require("../models/Project/ProjectType");

async function createUnitType() {
    try {
        await connectDB();

        const projectTypes = await ProjectType.find();

        const projectTypeMap = Object.fromEntries(
            projectTypes.map((type) => [type.value, type._id])
        );

        const requiredProjectTypes = [
            "سكني",
            "تجاري",
            "إداري",
            "طبي",
            "فندقي / سياحي",
            "صناعي",
            "أراضي",
            "متعدد الاستخدامات",
            "مشاريع متخصصة",
        ];

        const missing = requiredProjectTypes.filter(
            (type) => !projectTypeMap[type]
        );

        if (missing.length) {
            throw new Error(
                `Missing ProjectTypes: ${missing.join(", ")}`
            );
        }

        const unitTypeData = {
            "سكني": [
                "شقة",
                "دوبلكس",
                "تريبلكس",
                "بنتهاوس",
                "فيلا",
                "شاليه",
            ],

            "تجاري": [
                "محل تجاري",
                "مول تجاري",
                "مخزن تجاري",
            ],

            "إداري": [
                "مكتب إداري",
                "برج إداري",
            ],

            "طبي": [
                "عيادة طبية",
            ],

            "فندقي / سياحي": [
                "غرفة فندقية",
                "جناح فندقي",
                "فندق كامل",
            ],

            "صناعي": [
                "مصنع",
                "ورشة",
            ],

            "أراضي": [
                "أرض زراعية",
                "أرض صناعية",
                "أرض تجارية",
            ],

            "متعدد الاستخدامات": [
                "برج متعدد الاستخدامات",
            ],

            "مشاريع متخصصة": [
                "مزرعة",
                "مزرعة سمكية",
                "مزرعة دواجن",
            ],
        };

        const unitTypes = Object.entries(unitTypeData).flatMap(
            ([projectTypeName, units]) =>
                units.map((unit) => ({
                    project_type: projectTypeMap[projectTypeName],
                    label: unit,
                    value: unit,
                }))
        );

        await UnitType.deleteMany({});

        await UnitType.create(unitTypes);

        console.log(
            `${unitTypes.length} unit types created successfully`
        );

        process.exit(0);
    } catch (error) {
        console.error("Error creating unit types:", error);
        process.exit(1);
    }
}

createUnitType();