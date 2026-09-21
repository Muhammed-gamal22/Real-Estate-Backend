const mongoose = require("mongoose");
const adminSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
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
    password:{
        type:String,
        required:true,
        select:false,
        minlength: [6, "Password must be at least 6 characters"],
    },
    role:{
        type:String,
        default:"super-admin",
        enum:["super-admin", "admin"]
    },
    // passwordResetToken: String,
    // passwordResetExpires: Date
});
const Admin =  mongoose.model("Admin",adminSchema)
module.exports = Admin