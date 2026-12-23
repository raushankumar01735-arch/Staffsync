const Employee = require("../models/Employee");
const Activity = require("../models/Activity");

// Helper: Log activity without failing the main operation
const logActivity = async (employee, performedBy, action, description) => {
    try {
        await Activity.create({
            employee: employee?._id || null,
            performedBy: performedBy || null,
            action,
            description
        });
    } catch (error) {
        console.error("Activity logging failed:", error.message);
    }
};

// ADD EMPLOYEE
const addEmployee = async (req, res) => {
    try {
        const {
            employeeId,
            name,
            email,
            phone,
            department,
            designation,
            joiningDate,
            salary
        } = req.body;

        if (
            !employeeId || !name || !email || !phone ||
            !department || !designation || !joiningDate ||
            salary === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "All employee fields are required"
            });
        }

        if (!Number.isFinite(Number(salary)) || Number(salary) < 0) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid salary"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingEmployee = await Employee.findOne({
            $or: [
                { employeeId: employeeId.trim() },
                { email: normalizedEmail }
            ]
        });

        if (existingEmployee) {
            return res.status(409).json({
                success: false,
                message: "Employee ID or email already exists"
            });
        }

        const employee = await Employee.create({
            employeeId: employeeId.trim(),
            name,
            email: normalizedEmail,
            phone,
            department,
            designation,
            joiningDate,
            salary: Number(salary)
        });

        await logActivity(
            employee,
            req.user._id,
            "Employee Added",
            `${employee.name} was added to the employee records`
        );

        res.status(201).json({
            success: true,
            message: "Employee added successfully",
            employee
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET ALL EMPLOYEES + SEARCH
const getEmployees = async (req, res) => {
    try {
        const { search, status, department } = req.query;

        const filter = {};

        if (search && search.trim()) {
            const keyword = search.trim();

            filter.$or = [
                { employeeId: { $regex: keyword, $options: "i" } },
                { name: { $regex: keyword, $options: "i" } },
                { email: { $regex: keyword, $options: "i" } },
                { department: { $regex: keyword, $options: "i" } },
                { designation: { $regex: keyword, $options: "i" } }
            ];
        }

        if (status) filter.status = status;
        if (department) filter.department = department;

        const employees = await Employee.find(filter).sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            count: employees.length,
            employees
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET SINGLE EMPLOYEE
const getEmployeeById = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        res.status(200).json({
            success: true,
            employee
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// UPDATE EMPLOYEE
const updateEmployee = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        const allowedFields = [
            "name",
            "email",
            "phone",
            "department",
            "designation",
            "joiningDate",
            "salary",
            "status"
        ];

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                employee[field] = req.body[field];
            }
        }

        if (employee.email) {
            employee.email = employee.email.trim().toLowerCase();
        }

        if (
            !Number.isFinite(Number(employee.salary)) ||
            Number(employee.salary) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid salary"
            });
        }

        await employee.save();

        await logActivity(
            employee,
            req.user._id,
            "Employee Updated",
            `${employee.name}'s details were updated`
        );

        res.status(200).json({
            success: true,
            message: "Employee updated successfully",
            employee
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE EMPLOYEE
const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        await logActivity(
            employee,
            req.user._id,
            "Employee Deleted",
            `${employee.name} was deleted from employee records`
        );

        await Employee.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Employee deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    addEmployee,
    getEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
};