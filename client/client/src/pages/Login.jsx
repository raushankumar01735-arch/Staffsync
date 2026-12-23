
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Login.css";

function Login() {
    const navigate = useNavigate();

    const [mode, setMode] = useState("login");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        department: "",
        password: "",
        confirmPassword: ""
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setMessage("");
    };

    const switchMode = (selectedMode) => {
        setMode(selectedMode);
        setMessage("");
        setMessageType("");
        setFormData({
            name: "",
            email: "",
            department: "",
            password: "",
            confirmPassword: ""
        });
    };

    const saveSession = (data) => {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/dashboard", { replace: true });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setMessageType("");

        const email = formData.email.trim().toLowerCase();

        if (!email || !formData.password) {
            setMessage("Please enter your email and password.");
            setMessageType("error");
            return;
        }

        if (mode === "register") {
            if (!formData.name.trim()) {
                setMessage("Please enter your full name.");
                setMessageType("error");
                return;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                setMessage("Please enter a valid email address.");
                setMessageType("error");
                return;
            }

            if (formData.password.length < 6) {
                setMessage("Password must contain at least 6 characters.");
                setMessageType("error");
                return;
            }

            if (formData.password !== formData.confirmPassword) {
                setMessage("Passwords do not match.");
                setMessageType("error");
                return;
            }
        }

        try {
            setLoading(true);

            if (mode === "register") {
                // CREATE EMPLOYEE ACCOUNT
                await API.post("/auth/register", {
                    name: formData.name.trim(),
                    email,
                    password: formData.password,
                    department: formData.department.trim() || "General"
                });

                // AUTOMATIC LOGIN AFTER REGISTRATION
                const loginResponse = await API.post("/auth/login", {
                    email,
                    password: formData.password
                });

                if (!loginResponse.data.token || !loginResponse.data.user) {
                    throw new Error("Registration succeeded, but automatic login failed. Please login manually.");
                }

                saveSession(loginResponse.data);
            } else {
                // LOGIN
                const response = await API.post("/auth/login", {
                    email,
                    password: formData.password
                });

                if (!response.data.token || !response.data.user) {
                    throw new Error("Invalid server response. Please try again.");
                }

                saveSession(response.data);
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                error.message ||
                "Something went wrong. Please try again."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            <div className="auth-background-shape shape-one"></div>
            <div className="auth-background-shape shape-two"></div>

            <div className="auth-container">

                {/* LEFT BRAND SECTION */}
                <section className="auth-brand-panel">

                    <div className="auth-brand">
                        <div className="auth-brand-logo">S</div>
                        <span>StaffSync</span>
                    </div>

                    <div className="auth-brand-content">
                        <span className="auth-eyebrow">
                            HUMAN RESOURCE MANAGEMENT
                        </span>

                        <h1>
                            Manage your people.
                            <br />
                            Grow your business.
                        </h1>

                        <p>
                            One smart platform to manage employees,
                            attendance, leaves and your entire HR workflow.
                        </p>

                        <div className="auth-feature-list">
                            <div>
                                <span>✓</span>
                                Smart Employee Management
                            </div>
                            <div>
                                <span>✓</span>
                                Easy Attendance Tracking
                            </div>
                            <div>
                                <span>✓</span>
                                Simplified Leave Management
                            </div>
                        </div>
                    </div>

                    <div className="auth-brand-footer">
                        © {new Date().getFullYear()} StaffSync. All rights reserved.
                    </div>

                </section>

                {/* RIGHT FORM SECTION */}
                <section className="auth-form-panel">

                    <div className="auth-form-wrapper">

                        <div className="auth-mobile-logo">
                            <div className="auth-brand-logo">S</div>
                            <span>StaffSync</span>
                        </div>

                        <div className="auth-heading">
                            <h2>
                                {mode === "login"
                                    ? "Welcome back!"
                                    : "Create your account"}
                            </h2>

                            <p>
                                {mode === "login"
                                    ? "Enter your details to access your account."
                                    : "Register to get started with StaffSync."}
                            </p>
                        </div>

                        {/* LOGIN / SIGNUP TABS */}
                        <div className="auth-tabs">
                            <button
                                type="button"
                                className={mode === "login" ? "active" : ""}
                                onClick={() => switchMode("login")}
                            >
                                Login
                            </button>

                            <button
                                type="button"
                                className={mode === "register" ? "active" : ""}
                                onClick={() => switchMode("register")}
                            >
                                Sign Up
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>

                            {mode === "register" && (
                                <>
                                    <div className="auth-form-group">
                                        <label htmlFor="name">Full Name</label>

                                        <input
                                            id="name"
                                            type="text"
                                            name="name"
                                            placeholder="Enter your full name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            autoComplete="name"
                                            required
                                        />
                                    </div>

                                    <div className="auth-form-group">
                                        <label htmlFor="department">
                                            Department
                                        </label>

                                        <input
                                            id="department"
                                            type="text"
                                            name="department"
                                            placeholder="e.g. IT, HR, Marketing"
                                            value={formData.department}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </>
                            )}

                            <div className="auth-form-group">
                                <label htmlFor="email">Email Address</label>

                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    autoComplete="email"
                                    required
                                />
                            </div>

                            <div className="auth-form-group">
                                <label htmlFor="password">Password</label>

                                <div className="auth-password-wrapper">
                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete={
                                            mode === "login"
                                                ? "current-password"
                                                : "new-password"
                                        }
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            {mode === "register" && (
                                <div className="auth-form-group">
                                    <label htmlFor="confirmPassword">
                                        Confirm Password
                                    </label>

                                    <input
                                        id="confirmPassword"
                                        type={showPassword ? "text" : "password"}
                                        name="confirmPassword"
                                        placeholder="Re-enter your password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                        required
                                    />
                                </div>
                            )}

                            {mode === "login" && (
                                <div className="auth-form-options">
                                    <span>
                                        Secure Employee Login
                                    </span>
                                </div>
                            )}

                            {mode === "register" && (
                                <p className="auth-registration-note">
                                    New registrations receive Employee access.
                                    HR and Manager accounts are assigned by an
                                    authorized administrator.
                                </p>
                            )}

                            {message && (
                                <div className={`auth-message ${messageType}`}>
                                    {message}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="auth-submit-button"
                                disabled={loading}
                            >
                                {loading
                                    ? "Please wait..."
                                    : mode === "login"
                                        ? "Login to Account →"
                                        : "Create Account →"}
                            </button>

                        </form>

                        <div className="auth-switch-text">
                            {mode === "login"
                                ? "Don't have an account?"
                                : "Already have an account?"}

                            <button
                                type="button"
                                onClick={() =>
                                    switchMode(
                                        mode === "login" ? "register" : "login"
                                    )
                                }
                            >
                                {mode === "login" ? "Sign Up" : "Login"}
                            </button>
                        </div>

                        <div className="auth-security-note">
                            Protected access powered by JWT authentication
                        </div>

                    </div>

                </section>

            </div>
        </div>
    );
}

export default Login;
