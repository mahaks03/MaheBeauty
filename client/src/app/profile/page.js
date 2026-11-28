"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../AuthContext";
import { useToast } from "../ToastContext";
import { api } from "../api";

export default function Profile() {
    const { user, token, loading, setUser } = useAuth();
    const { showToast } = useToast();

    const [form, setForm] = useState({
        name: "",
        phone: "",
        street: "",
        city: "",
        state: "",
        pincode: "",
        currentPassword: "",
        newPassword: "",
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (loading) return;

        if (!user) {
            window.location.href = "/login?next=/profile";
            return;
        }

        setForm((old) => ({
            ...old,
            name: user.name || "",
            phone: user.phone || "",
            street: user.address?.street || "",
            city: user.address?.city || "",
            state: user.address?.state || "",
            pincode: user.address?.pincode || "",
        }));
    }, [loading, user]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            const data = await api("/api/auth/profile", {
                method: "PUT",
                token,
                body: {
                    name: form.name,
                    phone: form.phone,
                    address: {
                        street: form.street,
                        city: form.city,
                        state: form.state,
                        pincode: form.pincode,
                    },
                    currentPassword: form.currentPassword,
                    newPassword: form.newPassword,
                },
            });

            setUser(data.user);
            setForm((old) => ({ ...old, currentPassword: "", newPassword: "" }));
            showToast("Profile updated");
        } catch (error) {
            showToast(error.message);
        }

        setSaving(false);
    };

    if (loading || !user) {
        return (
            <h2 style={{ textAlign: "center", padding: "100px" }}>Loading...</h2>
        );
    }

    return (
        <main className="auth-page">
            <form className="auth-box wide" onSubmit={handleSubmit}>
                <p className="small-heading">MY ACCOUNT</p>
                <h2>My Profile</h2>

                <p className="auth-switch" style={{ marginTop: 0 }}>{user.email}</p>

                <input name="name" placeholder="Full name" value={form.name} onChange={handleChange} required />
                <input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} />
                <input name="street" placeholder="Street address" value={form.street} onChange={handleChange} />

                <div className="two-inputs">
                    <input name="city" placeholder="City" value={form.city} onChange={handleChange} />
                    <input name="state" placeholder="State" value={form.state} onChange={handleChange} />
                </div>

                <input name="pincode" placeholder="Pincode" value={form.pincode} onChange={handleChange} />

                <h3>Change Password (optional)</h3>

                <input type="password" name="currentPassword" placeholder="Current password" value={form.currentPassword} onChange={handleChange} />
                <input type="password" name="newPassword" placeholder="New password" value={form.newPassword} onChange={handleChange} />

                <button className="cart-button" disabled={saving}>
                    {saving ? "Saving..." : "SAVE CHANGES"}
                </button>
            </form>
        </main>
    );
};
