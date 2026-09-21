const app = require("./app");
const dotenv = require("dotenv");
const dns = require("dns");
const connectDB = require("./utils/db");
dns.setDefaultResultOrder("ipv4first");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
dotenv.config({ path: "./config.env" });
const port = process.env.PORT || 3002;
connectDB();
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});