
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Dashboard.css";

function Dashboard() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const [stats, setStats] = useState({
        totalEmployees: 0,
        activeEmployees: 0,
        inactiveEmployees: 0,
        presentToday: 0,
        pendingLeaves: 0,
        totalDepartments: 0
    });

    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const isAdmin = ["HR", "Manager"].includes(user.role);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const statsResponse = await API.get("/dashboard/stats");
            const activityResponse = await API.get("/dashboard/activities");

            setStats({
                totalEmployees: statsResponse.data.totalEmployees ?? statsResponse.data.stats?.totalEmployees ?? 0,
                activeEmployees: statsResponse.data.activeEmployees ?? statsResponse.data.stats?.activeEmployees ?? 0,
                inactiveEmployees: statsResponse.data.inactiveEmployees ?? statsResponse.data.stats?.inactiveEmployees ?? 0,
                presentToday: statsResponse.data.presentToday ?? statsResponse.data.stats?.presentToday ?? 0,
                pendingLeaves: statsResponse.data.pendingLeaves ?? statsResponse.data.stats?.pendingLeaves ?? 0,
                totalDepartments: statsResponse.data.totalDepartments ?? statsResponse.data.stats?.totalDepartments ?? 0
            });

            setActivities(
                activityResponse.data.activities ||
                activityResponse.data ||
                []
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard data"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    const cards = [
        {
            title: "Total Employees",
            value: stats.totalEmployees,
            icon: "👥",
            color: "blue",
            path: "/employees"
        },
        {
            title: "Active Employees",
            value: stats.activeEmployees,
            icon: "✓",
            color: "green",
            path: "/employees"
        },
        {
            title: "Inactive Employees",
            value: stats.inactiveEmployees,
            icon: "◷",
            color: "orange",
            path: "/employees"
        },
        {
            title: "Present Today",
            value: stats.presentToday,
            icon: "📅",
            color: "purple",
            path: "/attendance"
        },
        {
            title: "Pending Leaves",
            value: stats.pendingLeaves,
            icon: "📝",
            color: "pink",
            path: "/leaves"
        },
        {
            title: "Departments",
            value: stats.totalDepartments,
            icon: "🏢",
            color: "cyan",
            path: "/employees"
        }
    ];

    const formatDate = (date) => {
        if (!date) return "--";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <div className="dashboard-layout">

            {/* SIDEBAR */}
            <aside className="dashboard-sidebar">

                <div className="dashboard-logo">
                    <div className="logo-icon">S</div>
                    <h2>StaffSync</h2>
                </div>

                <div className="sidebar-section-title">
                    MAIN MENU
                </div>

                <nav className="dashboard-nav">

                    <button
                        className="nav-item active"
                        onClick={() => navigate("/dashboard")}
                    >
                        <span>▦</span> Dashboard
                    </button>

                    {isAdmin && (
                        <button
                            className="nav-item"
                            onClick={() => navigate("/employees")}
                        >
                            <span>👥</span> Employees
                        </button>
                    )}

                    <button
                        className="nav-item"
                        onClick={() => navigate("/attendance")}
                    >
                        <span>📅</span> Attendance
                    </button>

                    <button
                        className="nav-item"
                        onClick={() => navigate("/leaves")}
                    >
                        <span>📝</span> Leave Management
                    </button>

                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-user">
                        <div className="user-avatar">
                            {user.name?.charAt(0).toUpperCase() || "U"}
                        </div>

                        <div>
                            <h4>{user.name || "User"}</h4>
                            <p>{user.role || "Employee"}</p>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        ↪ Logout
                    </button>
                </div>

            </aside>

            {/* MAIN CONTENT */}
            <main className="dashboard-main">

                <header className="dashboard-topbar">
                    <div>
                        <h1>Dashboard</h1>
                        <p>Welcome back, {user.name || "User"}!</p>
                    </div>

                    <div className="topbar-right">
                        <div className="topbar-date">
                            {new Date().toLocaleDateString("en-IN", {
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                                year: "numeric"
                            })}
                        </div>

                        <div className="topbar-avatar">
                            {user.name?.charAt(0).toUpperCase() || "U"}
                        </div>
                    </div>
                </header>

                {error && (
                    <div className="dashboard-error">
                        {error}
                        <button onClick={fetchDashboard}>Retry</button>
                    </div>
                )}

                {/* WELCOME BANNER */}
                <section className="welcome-banner">
                    <div>
                        <h2>Good to see you, {user.name || "User"}!</h2>
                        <p>
                            Here's what's happening in your organization today.
                        </p>
                    </div>

                    <div className="welcome-icon">✦</div>
                </section>

                {/* STATISTICS */}
                <section className="dashboard-section">

                    <div className="section-heading">
                        <div>
                            <h2>Overview</h2>
                            <p>Your organization's key statistics</p>
                        </div>

                        <button
                            className="refresh-button"
                            onClick={fetchDashboard}
                        >
                            ↻ Refresh
                        </button>
                    </div>

                    <div className="stats-grid">

                        {cards
                            .filter(card => isAdmin || [
                                "Present Today",
                                "Pending Leaves"
                            ].includes(card.title))
                            .map((card) => (
                                <div
                                    className="stat-card"
                                    key={card.title}
                                    onClick={() => navigate(card.path)}
                                >
                                    <div className={`stat-icon ${card.color}`}>
                                        {card.icon}
                                    </div>

                                    <div className="stat-info">
                                        <p>{card.title}</p>
                                        <h2>
                                            {loading ? "..." : card.value}
                                        </h2>
                                    </div>

                                    <span className="stat-arrow">→</span>
                                </div>
                            ))}

                    </div>
                </section>

                {/* QUICK ACTIONS */}
                <section className="dashboard-section">
                    <div className="section-heading">
                        <div>
                            <h2>Quick Actions</h2>
                            <p>Access frequently used features</p>
                        </div>
                    </div>

                    <div className="quick-actions">

                        {isAdmin && (
                            <button onClick={() => navigate("/employees")}>
                                <span>＋</span>
                                <div>
                                    <h3>Manage Employees</h3>
                                    <p>View and manage employee records</p>
                                </div>
                            </button>
                        )}

                        <button onClick={() => navigate("/attendance")}>
                            <span>◷</span>
                            <div>
                                <h3>Attendance</h3>
                                <p>View attendance records</p>
                            </div>
                        </button>

                        <button onClick={() => navigate("/leaves")}>
                            <span>▤</span>
                            <div>
                                <h3>Leave Management</h3>
                                <p>Manage leave applications</p>
                            </div>
                        </button>

                    </div>
                </section>

                {/* RECENT ACTIVITIES */}
                <section className="dashboard-section activity-section">

                    <div className="section-heading">
                        <div>
                            <h2>Recent Activities</h2>
                            <p>Latest updates from your organization</p>
                        </div>
                    </div>

                    {loading ? (
                        <p className="empty-activity">Loading activities...</p>
                    ) : activities.length === 0 ? (
                        <p className="empty-activity">
                            No recent activities found.
                        </p>
                    ) : (
                        <div className="activity-list">

                            {activities.map((activity, index) => (
                                <div
                                    className="activity-item"
                                    key={activity._id || index}
                                >
                                    <div className="activity-dot"></div>

                                    <div className="activity-content">
                                        <h3>
                                            {activity.action || "Activity"}
                                        </h3>

                                        <p>
                                            {activity.description ||
                                                "An activity was recorded."}
                                        </p>

                                        <span>
                                            {formatDate(activity.createdAt)}
                                        </span>
                                    </div>
                                </div>
                            ))}

                        </div>
                    )}

                </section>

                <footer className="dashboard-footer">
                    StaffSync HR Management System © {new Date().getFullYear()}
                </footer>

            </main>
        </div>
    );
}

export default Dashboard;
