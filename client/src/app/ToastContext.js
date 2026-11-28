"use client";

import { createContext, useContext, useRef, useState } from "react";

const ToastContext = createContext();

export function ToastProvider({ children }) {
    const [message, setMessage] = useState("");
    const timer = useRef(null);

    const showToast = (text) => {
        setMessage(text);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setMessage(""), 2500);
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {message && <div className="toast">{message}</div>}
        </ToastContext.Provider>
    );
}

export function useToast() {
    return useContext(ToastContext);
};
