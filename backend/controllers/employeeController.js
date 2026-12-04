
const Employee = require("../models/Employee");

// Add New Employee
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

        // Validate required fields
        if (
            !employeeId ||
            !name ||
            !email ||
            !phone ||
            !department ||
            !designation ||
            !joiningDate ||
            salary === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        // Check duplicate employee ID or email
        const existingEmployee = await Employee.findOne({
            $or: [
                { employeeId },
                { email: email.trim().toLowerCase() }
            ]
        });

        if (existingEmployee) {
            return res.status(409).json({
                success: false,
                message: "Employee ID or email already exists"
            });
        }

        // Create employee
        const employee = await Employee.create({
            employeeId,
            name,
            email: email.trim().toLowerCase(),
            phone,
            department,
            designation,
            joiningDate,
            salary
        });

        return res.status(201).json({
            success: true,
            message: "Employee added successfully",
            employee
        });

    } catch (error) {
        console.error("Add Employee Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// Get All Employees
const getEmployees = async (req, res) => {
    try {
        const employees = await Employee.find().sort({
            createdAt: -1
        });

        return res.status(200).json({
            success: true,
            count: employees.length,
            employees
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }   
};

const updateEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,          
                runValidators: true
            }
        );

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Employee updated successfully",
            employee
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// Delete Employee
const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(
            req.params.id
        );

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Employee deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

module.exports = {
    addEmployee,
    getEmployees,
    updateEmployee,
    deleteEmployee
};