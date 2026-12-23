
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");

const resetPassword = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = "staffsync.hr03@example.com";

        const user = await User.findOne({ email });

        if (!user || user.role !== "HR") {
            console.log("HR account not found");
            return;
        }

        const newPassword = process.env.HR_NEW_PASSWORD;
        user.password = await bcrypt.hash(newPassword, 10);

        await user.save();

        console.log("HR password reset successfully!");

    } catch (error) {
        console.error("Password reset error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

resetPassword();
