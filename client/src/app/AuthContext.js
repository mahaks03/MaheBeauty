"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Page refresh par login wapas laao
    useEffect(() => {
        const savedToken = localStorage.getItem("token");

        if (!savedToken) {
            setLoading(false);
            return;
        }

        api("/api/auth/me", { token: savedToken })
            .then((data) => {
                setUser(data.user);
                setToken(savedToken);
            })
            .catch(() => localStorage.removeItem("token"))
            .finally(() => setLoading(false));
    }, []);

    const saveLogin = (data) => {
        localStorage.setItem("token", data.token);
        setToken(data.token);
        setUser(data.user);
    };

    const login = async (email, password) => {
        const data = await api("/api/auth/login", {
            method: "POST",
            body: { email, password },
        });
        // Ab login ke baad OTP aata hai, token OTP verify par milta hai
        return data;
    };

    const verifyOtp = async (email, otp) => {
        const data = await api("/api/auth/verify-otp", {
            method: "POST",
            body: { email, otp },
        });
        saveLogin(data);
        return data.user;
    };

    const register = async (name, email, password) => {
        const data = await api("/api/auth/register", {
            method: "POST",
            body: { name, email, password },
        });
        // Signup ke baad bhi OTP aata hai, verifyOtp se login hoga
        return data;
    };

    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{ user, token, loading, login, verifyOtp, register, logout, setUser }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
};
