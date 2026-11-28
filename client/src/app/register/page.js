"use client";

import { useState } from "react";
import { useAuth } from "../AuthContext";
import { useToast } from "../ToastContext";

export default function Register() {
    const { register, verifyOtp } = useAuth();
    const { showToast } = useToast();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Step 1: account banao -> OTP email par jayega
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await register(name, email, password);
            setOtpSent(true);
            showToast("OTP sent to your email");
        } catch (err) {
            setError(err.message);
        }

        setLoading(false);
    };

    // Step 2: OTP verify
    const handleVerify = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await verifyOtp(email, otp);
            showToast("Account created!");
            window.location.href = "/";
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    if (otpSent) {
        return (
            <main className="auth-page">
                <form className="auth-box" onSubmit={handleVerify}>
                    <p className="small-heading">ONE LAST STEP</p>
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
                        {loading ? "Please wait..." : "VERIFY & CONTINUE"}
                    </button>

                    <p className="auth-switch">
                        Did not get it? <a href="/login">Login to get a new OTP</a>
                    </p>
                </form>
            </main>
        );
    }

    return (
        <main className="auth-page">
            <form className="auth-box" onSubmit={handleSubmit}>
                <p className="small-heading">JOIN MAHE BEAUTY</p>
                <h2>Create Account</h2>

                {error && <p className="form-error">{error}</p>}

                <input
                    type="text"
                    placeholder="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Password (min 6 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                />

                <button className="cart-button" disabled={loading}>
                    {loading ? "Please wait..." : "SIGN UP"}
                </button>

                <p className="auth-switch">
                    Already have an account? <a href="/login">Login</a>
                </p>
            </form>
        </main>
    );
};
