
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee",
            default: null
        },

        performedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        action: {
            type: String,
            enum: [
                "Employee Added",
                "Leave Applied",
                "Leave Approved",
                "Leave Rejected",
                "Checked In",
                "Checked Out",
                "Employee Updated",
                "Employee Deleted"
            ],
            required: true
        },

        description: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Activity", activitySchema);
