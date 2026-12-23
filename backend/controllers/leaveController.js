
const Activity = require("../models/Activity");
const Leave = require("../models/Leave");
const Employee = require("../models/Employee");

// Apply for Leave
const applyLeave = async (req, res) => {
    try {
        const {
            leaveType,
            startDate,
            endDate,
            reason
        } = req.body;

        // Validate required fields
        if (!leaveType || !startDate || !endDate || !reason) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        // Validate dates
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            end < start
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid leave dates"
            });
        }

        // Find logged-in employee
        const employee = await Employee.findOne({
            email: req.user.email
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee record not found"
            });
        }

        // Create leave application
        const leave = await Leave.create({
            employee: employee._id,
            leaveType,
            startDate: start,
            endDate: end,
            reason
        });

        // Record activity
        await Activity.create({
            employee: employee._id,
            performedBy: req.user._id,
            action: "Leave Applied",
            description: `${employee.name} applied for ${leaveType}`
        });

        return res.status(201).json({
            success: true,
            message: "Leave application submitted successfully",
            leave
        });

    } catch (error) {
        console.error("Apply Leave Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// Get My Leave Applications
const getMyLeaves = async (req, res) => {
    try {
        const employee = await Employee.findOne({
            email: req.user.email
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee record not found"
            });
        }

        const leaves = await Leave.find({
            employee: employee._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: leaves.length,
            leaves
        });

    } catch (error) {
        console.error("Get Leaves Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// Get All Leave Requests (HR / Manager)
const getAllLeaves = async (req, res) => {
    try {
        const leaves = await Leave.find()
            .populate("employee", "name email employeeId department")
            .populate("reviewedBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: leaves.length,
            leaves
        });

    } catch (error) {
        console.error("Get All Leaves Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// Update Leave Status (HR / Manager)
const updateLeaveStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Approved or Rejected"
            });
        }

        const leave = await Leave.findById(req.params.id);

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: "Leave request not found"
            });
        }

        if (leave.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "This leave request has already been reviewed"
            });
        }

        leave.status = status;
        leave.reviewedBy = req.user._id;

        await leave.save();

        const employee = await Employee.findById(leave.employee);

        // Record activity
        await Activity.create({
            employee: leave.employee,
            performedBy: req.user._id,
            action: status === "Approved"
                ? "Leave Approved"
                : "Leave Rejected",
            description: `${employee?.name || "Employee"}'s leave was ${status.toLowerCase()}`
        });

        return res.status(200).json({
            success: true,
            message: `Leave ${status} successfully`,
            leave
        });

    } catch (error) {
        console.error("Update Leave Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


module.exports = {
    applyLeave,
    getMyLeaves,
    getAllLeaves,
    updateLeaveStatus
};
