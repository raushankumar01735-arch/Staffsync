
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    CalendarDays,
    Plus,
    Clock,
    CheckCircle,
    XCircle,
    FileText
} from "lucide-react";

import API from "../services/api";
import "./LeaveManagement.css";

function LeaveManagement() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const isHR = ["HR", "Manager"].includes(user.role);

    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        leaveType: "Casual Leave",
        startDate: "",
        endDate: "",
        reason: ""
    });

    const fetchLeaves = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get(
                isHR ? "/leaves/all" : "/leaves/my-leaves"
            );

            if (response.data.success) {
                setLeaves(response.data.leaves || []);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load leave applications"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaves();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleApplyLeave = async (e) => {
        e.preventDefault();

        try {
            setSubmitting(true);
            setError("");

            await API.post("/leaves", formData);

            setFormData({
                leaveType: "Casual Leave",
                startDate: "",
                endDate: "",
                reason: ""
            });

            setShowForm(false);
            await fetchLeaves();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to apply for leave"
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            setError("");

            await API.patch(`/leaves/${id}/status`, { status });

            await fetchLeaves();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update leave status"
            );
        }
    };

    const getStatusClass = (status) => {
        return status.toLowerCase();
    };

    return (
        <div className="leave-page">

            <header className="leave-header">

                <button
                    className="back-button"
                    onClick={() => navigate("/dashboard")}
                >
                    <ArrowLeft size={18} />
                    Dashboard
                </button>

                <div>
                    <h1>Leave Management</h1>
                    <p>
                        {isHR
                            ? "Manage employee leave requests"
                            : "Apply for leave and track your applications"}
                    </p>
                </div>

                {!isHR && (
                    <button
                        className="apply-button"
                        onClick={() => setShowForm(!showForm)}
                    >
                        <Plus size={18} />
                        Apply for Leave
                    </button>
                )}

            </header>

            {error && (
                <div className="leave-error">{error}</div>
            )}

            {showForm && !isHR && (
                <form
                    className="leave-form"
                    onSubmit={handleApplyLeave}
                >
                    <h2>New Leave Application</h2>

                    <label>Leave Type</label>

                    <select
                        name="leaveType"
                        value={formData.leaveType}
                        onChange={handleChange}
                        required
                    >
                        <option>Casual Leave</option>
                        <option>Sick Leave</option>
                        <option>Earned Leave</option>
                        <option>Unpaid Leave</option>
                    </select>

                    <div className="date-fields">

                        <div>
                            <label>Start Date</label>
                            <input
                                type="date"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label>End Date</label>
                            <input
                                type="date"
                                name="endDate"
                                value={formData.endDate}
                                min={formData.startDate || undefined}
                                onChange={handleChange}
                                required
                            />
                        </div>

                    </div>

                    <label>Reason</label>

                    <textarea
                        name="reason"
                        placeholder="Enter your leave reason..."
                        value={formData.reason}
                        onChange={handleChange}
                        rows="4"
                        required
                    />

                    <button
                        type="submit"
                        className="submit-button"
                        disabled={submitting}
                    >
                        {submitting ? "Submitting..." : "Submit Application"}
                    </button>

                </form>
            )}

            <section className="leave-content">

                <div className="leave-section-title">
                    <FileText size={21} />
                    <h2>
                        {isHR ? "All Leave Requests" : "My Leave History"}
                    </h2>
                </div>

                {loading ? (
                    <p>Loading leave applications...</p>
                ) : leaves.length === 0 ? (
                    <div className="empty-leaves">
                        <CalendarDays size={42} />
                        <h3>No Leave Applications Found</h3>
                        <p>Leave applications will appear here.</p>
                    </div>
                ) : (
                    <div className="leave-table-wrapper">

                        <table className="leave-table">

                            <thead>
                                <tr>
                                    {isHR && <th>Employee</th>}
                                    <th>Leave Type</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Reason</th>
                                    <th>Status</th>
                                    {isHR && <th>Action</th>}
                                </tr>
                            </thead>

                            <tbody>
                                {leaves.map((leave) => (

                                    <tr key={leave._id}>

                                        {isHR && (
                                            <td>
                                                {leave.employee?.name || "Unknown"}
                                            </td>
                                        )}

                                        <td>{leave.leaveType}</td>

                                        <td>
                                            {new Date(leave.startDate).toLocaleDateString("en-IN")}
                                        </td>

                                        <td>
                                            {new Date(leave.endDate).toLocaleDateString("en-IN")}
                                        </td>

                                        <td>{leave.reason}</td>

                                        <td>
                                            <span className={`leave-status ${getStatusClass(leave.status)}`}>
                                                {leave.status}
                                            </span>
                                        </td>

                                        {isHR && (
                                            <td>
                                                {leave.status === "Pending" ? (
                                                    <div className="leave-actions">

                                                        <button
                                                            className="approve-button"
                                                            onClick={() => handleStatusUpdate(leave._id, "Approved")}
                                                        >
                                                            <CheckCircle size={15} />
                                                            Approve
                                                        </button>

                                                        <button
                                                            className="reject-button"
                                                            onClick={() => handleStatusUpdate(leave._id, "Rejected")}
                                                        >
                                                            <XCircle size={15} />
                                                            Reject
                                                        </button>

                                                    </div>
                                                ) : (
                                                    "Reviewed"
                                                )}
                                            </td>
                                        )}

                                    </tr>

                                ))}
                            </tbody>

                        </table>

                    </div>
                )}

            </section>

        </div>
    );
}

export default LeaveManagement;
