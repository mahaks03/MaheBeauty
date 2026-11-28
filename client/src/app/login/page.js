"use client";

import { useState } from "react";
import { useAuth } from "../AuthContext";
import { useToast } from "../ToastContext";

export default function Login() {
    const { login, verifyOtp } = useAuth();
    const { showToast } = useToast();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Step 1: email + password -> OTP email par jayega
    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await login(email, password);
            setOtpSent(true);
            showToast("OTP sent to your email");
        } catch (err) {
            setError(err.message);
        }

        setLoading(false);
    };

    // Step 2: OTP daalo
    const handleVerify = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await verifyOtp(email, otp);
            showToast("Welcome back!");

            const next = new URLSearchParams(window.location.search).get("next");
            window.location.href = next && next.startsWith("/") ? next : "/";
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    const resendOtp = async () => {
        setError("");

        try {
            await login(email, password);
            showToast("New OTP sent");
        } catch (err) {
            setError(err.message);
        }
    };

    if (otpSent) {
        return (
            <main className="auth-page">
                <form className="auth-box" onSubmit={handleVerify}>
                    <p className="small-heading">VERIFY IT'S YOU</p>
                    <h2>Enter OTP</h2>

                    <p className="auth-switch" style={{ marginTop: 0, marginBottom: "18px" }}>
                        We sent a 6 digit OTP to {email}
                    </p>

                    {error && <p className="form-error">{error}</p>}

                    <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="6 digit OTP"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                        required
                    />

                    <button className="cart-button" disabled={loading || otp.length !== 6}>
                        {loading ? "Please wait..." : "VERIFY & LOGIN"}
                    </button>

                    <p className="auth-switch">
                        Did not get it?{" "}
                        <a href="#" onClick={(e) => { e.preventDefault(); resendOtp(); }}>
                            Resend OTP
                        </a>
                    </p>
                </form>
            </main>
        );
    }

    return (
        <main className="auth-page">
            <form className="auth-box" onSubmit={handleLogin}>
                <p className="small-heading">WELCOME BACK</p>
                <h2>Login</h2>

                {error && <p className="form-error">{error}</p>}

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button className="cart-button" disabled={loading}>
                    {loading ? "Please wait..." : "LOGIN"}
                </button>

                <p className="auth-switch">
                    New here? <a href="/register">Create an account</a>
                </p>
            </form>
        </main>
    );
};
