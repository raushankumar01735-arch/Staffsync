
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Attendance.css";

function Attendance() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const isAdmin = ["HR", "Manager"].includes(user.role);

    const [attendance, setAttendance] = useState([]);
    const [summary, setSummary] = useState({
        Present: 0,
        Absent: 0,
        "Half Day": 0,
        Leave: 0
    });

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);

    const [filterDate, setFilterDate] = useState("");

    const fetchAttendance = async () => {
        try {
            setLoading(true);

            const endpoint = isAdmin
                ? "/attendance/all"
                : "/attendance/my-attendance";

            const params = filterDate ? { date: filterDate } : {};

            const response = await API.get(endpoint, { params });

            setAttendance(response.data.attendance || []);

            if (isAdmin) {
                const summaryResponse = await API.get("/attendance/summary");
                setSummary(summaryResponse.data.summary);
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to load attendance"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAttendance();
    }, [filterDate]);

    const handleAttendance = async (action) => {
        try {
            setBusy(true);
            setMessage("");

            const response = await API.post(
                `/attendance/${action}`,
                {}
            );

            setMessage(response.data.message);
            await fetchAttendance();

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Something went wrong"
            );
        } finally {
            setBusy(false);
        }
    };

    const formatTime = (date) => {
        if (!date) return "--";

        return new Date(date).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const formatDate = (date) => {
        if (!date) return "--";

        return new Date(date).toLocaleDateString("en-IN");
    };

    const getStatusClass = (status) => {
        return status?.toLowerCase().replace(" ", "-") || "";
    };

    return (
        <div className="attendance-page">

            <div className="attendance-header">
                <div>
                    <h1>Attendance Management</h1>
                    <p>Track and manage employee attendance</p>
                </div>

                <button
                    className="attendance-back-btn"
                    onClick={() => navigate("/dashboard")}
                >
                    Back to Dashboard
                </button>
            </div>

            {message && (
                <div className="attendance-message">
                    {message}
                </div>
            )}

            {!isAdmin && (
                <div className="attendance-action-card">
                    <h2>Today's Attendance</h2>
                    <p>Record your daily working hours.</p>

                    <div className="attendance-actions">
                        <button
                            onClick={() => handleAttendance("check-in")}
                            disabled={busy}
                            className="checkin-btn"
                        >
                            {busy ? "Please wait..." : "Check In"}
                        </button>

                        <button
                            onClick={() => handleAttendance("check-out")}
                            disabled={busy}
                            className="checkout-btn"
                        >
                            {busy ? "Please wait..." : "Check Out"}
                        </button>
                    </div>
                </div>
            )}

            {isAdmin && (
                <div className="attendance-summary">
                    {Object.entries(summary).map(([key, value]) => (
                        <div className="attendance-summary-card" key={key}>
                            <h3>{key}</h3>
                            <h2>{value}</h2>
                        </div>
                    ))}
                </div>
            )}

            <div className="attendance-records">

                <div className="attendance-record-header">
                    <h2>
                        {isAdmin
                            ? "All Attendance Records"
                            : "My Attendance History"}
                    </h2>

                    <input
                        type="date"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                    />
                </div>

                {loading ? (
                    <p className="attendance-empty">Loading attendance...</p>
                ) : attendance.length === 0 ? (
                    <p className="attendance-empty">
                        No attendance records found.
                    </p>
                ) : (
                    <div className="attendance-table-wrapper">
                        <table className="attendance-table">
                            <thead>
                                <tr>
                                    <th>Date</th>

                                    {isAdmin && <th>Employee</th>}

                                    {isAdmin && <th>Employee ID</th>}

                                    <th>Check In</th>
                                    <th>Check Out</th>
                                    <th>Working Hours</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {attendance.map((item) => (
                                    <tr key={item._id}>
                                        <td>{formatDate(item.date)}</td>

                                        {isAdmin && (
                                            <td>
                                                {item.employee?.name || "--"}
                                            </td>
                                        )}

                                        {isAdmin && (
                                            <td>
                                                {item.employee?.employeeId || "--"}
                                            </td>
                                        )}

                                        <td>{formatTime(item.checkIn)}</td>

                                        <td>{formatTime(item.checkOut)}</td>

                                        <td>
                                            {item.workingHours || 0} hrs
                                        </td>

                                        <td>
                                            <span className={`attendance-status ${getStatusClass(item.status)}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>
    );
}

export default Attendance;
