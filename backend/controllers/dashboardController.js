
const Employee = require("../models/Employee");
const Leave = require("../models/Leave");
const Attendance = require("../models/Attendance");
const Activity = require("../models/Activity");

// Get Dashboard Statistics
const getDashboardStats = async (req, res) => {
    try {
        const totalEmployees = await Employee.countDocuments();

        const activeEmployees = await Employee.countDocuments({
            status: "Active"
        });

        const inactiveEmployees = await Employee.countDocuments({
            status: "Inactive"
        });

        const departments = await Employee.distinct("department");

        const pendingLeaves = await Leave.countDocuments({
            status: "Pending"
        });

        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const presentToday = await Attendance.countDocuments({
            date: { $gte: startOfDay, $lte: endOfDay },
            status: "Present"
        });

        const absentToday = await Attendance.countDocuments({
            date: { $gte: startOfDay, $lte: endOfDay },
            status: "Absent"
        });

        return res.status(200).json({
            success: true,
            stats: {
                totalEmployees,
                activeEmployees,
                inactiveEmployees,
                totalDepartments: departments.length,
                pendingLeaves,
                presentToday,
                absentToday
            }
        });

    } catch (error) {
        console.error("Dashboard Stats Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics"
        });
    }
};


// Get Recent Activities
const getRecentActivities = async (req, res) => {
    try {
        const activities = await Activity.find()
            .populate("employee", "name employeeId department")
            .populate("performedBy", "name role")
            .sort({ createdAt: -1 })
            .limit(10);

        return res.status(200).json({
            success: true,
            count: activities.length,
            activities
        });

    } catch (error) {
        console.error("Recent Activities Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch recent activities"
        });
    }
};


module.exports = {
    getDashboardStats,
    getRecentActivities
};
