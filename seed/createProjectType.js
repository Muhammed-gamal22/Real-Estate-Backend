const dotenv = require("dotenv");
// const dns = require("dns");
// dns.setDefaultResultOrder("ipv4first");
// dns.setServers(["8.8.8.8", "1.1.1.1"]);
dotenv.config({ path: "./config.env" });
const connectDB = require("../utils/db");
const ProjectType = require("../models/Project/ProjectType");
async function createProjectType() {
    await connectDB();
    await ProjectType.create([
        { label: "سكني", value: "سكني" },
        { label: "تجاري", value: "تجاري" },
        { label: "إداري", value: "إداري" },
        { label: "طبي", value: "طبي" },
        { label: "فندقي / سياحي", value: "فندقي / سياحي" },
        { label: "صناعي", value: "صناعي" },
        { label: "أراضي", value: "أراضي" },
        { label: "متعدد الاستخدامات", value: "متعدد الاستخدامات" },
        { label: "مشاريع متخصصة", value: "مشاريع متخصصة" }
    ]);
    process.exit();
}

createProjectType();