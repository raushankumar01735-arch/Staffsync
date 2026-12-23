const Attendance = require("../models/Attendance");
const Employee = require("../models/Employee");
const Activity = require("../models/Activity");

const getTodayRange = () => {
    const now = new Date();

    const start = new Date(now);
    start.setHours(0, 0, 0, 0);

    const end = new Date(now);
    end.setHours(23, 59, 59, 999);

    return { start, end };
};

const getEmployeeForUser = async (user) => {
    return Employee.findOne({
        email: user.email.toLowerCase()
    });
};

const logAttendanceActivity = async (employee, user, action, description) => {
    try {
        await Activity.create({
            employee: employee._id,
            performedBy: user._id,
            action,
            description
        });
    } catch (error) {
        console.error("Activity logging failed:", error.message);
    }
};

// CHECK IN
const checkIn = async (req, res) => {
    try {
        const employee = await getEmployeeForUser(req.user);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        if (employee.status !== "Active") {
            return res.status(403).json({
                success: false,
                message: "Inactive employees cannot check in"
            });
        }

        const { start, end } = getTodayRange();

        let attendance = await Attendance.findOne({
            employee: employee._id,
            date: { $gte: start, $lte: end }
        });

        if (attendance && attendance.checkIn) {
            return res.status(400).json({
                success: false,
                message: "You have already checked in today"
            });
        }

        if (!attendance) {
            attendance = new Attendance({
                employee: employee._id,
                date: start,
                checkIn: new Date(),
                status: "Present"
            });
        } else {
            attendance.checkIn = new Date();
            attendance.status = "Present";
        }

        await attendance.save();

        await logAttendanceActivity(
            employee,
            req.user,
            "Checked In",
            `${employee.name} checked in`
        );

        res.status(200).json({
            success: true,
            message: "Check-in successful",
            attendance
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// CHECK OUT
const checkOut = async (req, res) => {
    try {
        const employee = await getEmployeeForUser(req.user);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const { start, end } = getTodayRange();

        const attendance = await Attendance.findOne({
            employee: employee._id,
            date: { $gte: start, $lte: end }
        });

        if (!attendance || !attendance.checkIn) {
            return res.status(400).json({
                success: false,
                message: "Please check in first"
            });
        }

        if (attendance.checkOut) {
            return res.status(400).json({
                success: false,
                message: "You have already checked out today"
            });
        }

        attendance.checkOut = new Date();

        const duration =
            attendance.checkOut.getTime() -
            attendance.checkIn.getTime();

        attendance.workingHours = Number(
            (duration / (1000 * 60 * 60)).toFixed(2)
        );

        if (attendance.workingHours < 4) {
            attendance.status = "Half Day";
        } else {
            attendance.status = "Present";
        }

        await attendance.save();

        await logAttendanceActivity(
            employee,
            req.user,
            "Checked Out",
            `${employee.name} checked out`
        );

        res.status(200).json({
            success: true,
            message: "Check-out successful",
            attendance
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// MY ATTENDANCE
const getMyAttendance = async (req, res) => {
    try {
        const employee = await getEmployeeForUser(req.user);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const attendance = await Attendance.find({
            employee: employee._id
        }).sort({ date: -1 });

        res.status(200).json({
            success: true,
            count: attendance.length,
            attendance
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ALL EMPLOYEE ATTENDANCE (HR / MANAGER)
const getAllAttendance = async (req, res) => {
    try {
        const { date, employeeId } = req.query;

        const filter = {};

        if (date) {
            const selectedDate = new Date(date);

            if (Number.isNaN(selectedDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid date"
                });
            }

            const start = new Date(selectedDate);
            start.setHours(0, 0, 0, 0);

            const end = new Date(selectedDate);
            end.setHours(23, 59, 59, 999);

            filter.date = { $gte: start, $lte: end };
        }

        if (employeeId) {
            const employee = await Employee.findOne({ employeeId });

            if (!employee) {
                return res.status(404).json({
                    success: false,
                    message: "Employee not found"
                });
            }

            filter.employee = employee._id;
        }

        const attendance = await Attendance.find(filter)
            .populate("employee", "employeeId name department designation")
            .sort({ date: -1 });

        res.status(200).json({
            success: true,
            count: attendance.length,
            attendance
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// TODAY'S ATTENDANCE SUMMARY
const getAttendanceSummary = async (req, res) => {
    try {
        const { start, end } = getTodayRange();

        const summary = await Attendance.aggregate([
            {
                $match: {
                    date: { $gte: start, $lte: end }
                }
            },
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 }
                }
            }
        ]);

        const result = {
            Present: 0,
            Absent: 0,
            "Half Day": 0,
            Leave: 0
        };

        summary.forEach(item => {
            result[item._id] = item.count;
        });

        res.status(200).json({
            success: true,
            summary: result
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    checkIn,
    checkOut,
    getMyAttendance,
    getAllAttendance,
    getAttendanceSummary
};