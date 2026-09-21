const dotenv = require("dotenv");
// const dns = require("dns");
// dns.setDefaultResultOrder("ipv4first");
// dns.setServers(["8.8.8.8", "1.1.1.1"]);
dotenv.config({ path: "./config.env" });
const connectDB = require("../utils/db");
const Admin = require("../models/Admin");

async function createAdmin() {
  await connectDB();

  const exists = await Admin.findOne({
    email: "admin@admin.com",
  });


  if (exists) {
    process.exit();
  }

  await Admin.create({
    name: "Super Admin",
    email: "admin@admin.com",
    password: "123456",
    role: "super-admin",
  });

  process.exit();
}

createAdmin();