"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../AuthContext";
import { useCart } from "../CartContext";
import { useToast } from "../ToastContext";
import { api } from "../api";
import { FREE_SHIPPING_ABOVE, SHIPPING_CHARGE, getPrice } from "../config";

// Razorpay ki script ek baar load karte hai
const loadRazorpay = () =>
    new Promise((resolve) => {
        if (window.Razorpay) return resolve(true);

        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });

export default function Checkout() {
    const { user, token, loading } = useAuth();
    const { cart, clearCart } = useCart();
    const { showToast } = useToast();

    const [form, setForm] = useState({
        fullName: "",
        phone: "",
        street: "",
        city: "",
        state: "",
        pincode: "",
    });
    const [paymentMethod, setPaymentMethod] = useState("COD");
    const [placing, setPlacing] = useState(false);
    const [error, setError] = useState("");

    // Login nahi hai to login page bhejo
    useEffect(() => {
        if (!loading && !user) {
            window.location.href = "/login?next=/checkout";
        }
    }, [loading, user]);

    // Saved address bhar do
    useEffect(() => {
        if (user) {
            setForm({
                fullName: user.name || "",
                phone: user.phone || "",
                street: user.address?.street || "",
                city: user.address?.city || "",
                state: user.address?.state || "",
                pincode: user.address?.pincode || "",
            });
        }
    }, [user]);

    const itemsPrice = cart.reduce(
        (total, product) => total + getPrice(product) * product.quantity,
        0
    );
    const shipping = itemsPrice >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_CHARGE;
    const totalPrice = itemsPrice + shipping;

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setPlacing(true);

        try {
            const data = await api("/api/orders", {
                method: "POST",
                token,
                body: {
                    items: cart.map((item) => ({
                        _id: item._id,
                        quantity: item.quantity,
                    })),
                    shippingAddress: form,
                    paymentMethod,
                },
            });

            // Cash on Delivery: order ho gaya
            if (paymentMethod === "COD") {
                clearCart();
                window.location.href = `/orders/${data.order._id}?success=1`;
                return;
            }

            // Demo payment (Razorpay keys ke bina)
            if (data.demoPayment) {
                const ok = confirm(
                    "DEMO MODE: Razorpay keys are not set.\n\nClick OK to simulate a successful payment of ₹" +
                    data.order.totalPrice
                );

                if (!ok) {
                    showToast("Payment not completed");
                    window.location.href = `/orders/${data.order._id}`;
                    return;
                }

                await api("/api/orders/demo-pay", {
                    method: "POST",
                    token,
                    body: { orderId: data.order._id },
                });

                clearCart();
                window.location.href = `/orders/${data.order._id}?success=1`;
                return;
            }

            // Online payment
            const loaded = await loadRazorpay();

            if (!loaded) {
                throw new Error("Could not load payment window. Check your internet.");
            }

            const options = {
                key: data.razorpayKey,
                amount: data.razorpayOrder.amount,
                currency: "INR",
                name: "Mahe Beauty",
                description: "Order payment",
                order_id: data.razorpayOrder.id,
                prefill: {
                    name: form.fullName,
                    email: user.email,
                    contact: form.phone,
                },
                theme: { color: "#705442" },
                handler: async (response) => {
                    try {
                        await api("/api/orders/verify", {
                            method: "POST",
                            token,
                            body: { orderId: data.order._id, ...response },
                        });
                        clearCart();
                        window.location.href = `/orders/${data.order._id}?success=1`;
                    } catch (err) {
                        setError(err.message);
                        setPlacing(false);
                    }
                },
                modal: {
                    ondismiss: () => {
                        showToast("Payment not completed");
                        window.location.href = `/orders/${data.order._id}`;
                    },
                },
            };

            new window.Razorpay(options).open();
        } catch (err) {
            setError(err.message);
            setPlacing(false);
        }
    };

    if (loading || !user) {
        return (
            <h2 style={{ textAlign: "center", padding: "100px" }}>Loading...</h2>
        );
    }

    if (cart.length === 0) {
        return (
            <main className="cart-page">
                <h1>Checkout</h1>
                <div className="empty-box">
                    <p>Your cart is empty!</p>
                    <a href="/ShopAll" className="shop-btn">Continue Shopping →</a>
                </div>
            </main>
        );
    }

    return (
        <main className="checkout-page">
            <h1>Checkout</h1>

            <form className="checkout-grid" onSubmit={handleSubmit}>
                <div className="checkout-form">
                    <h3>Shipping Address</h3>

                    <input name="fullName" placeholder="Full name" value={form.fullName} onChange={handleChange} required />
                    <input name="phone" placeholder="Phone number" value={form.phone} onChange={handleChange} required />
                    <input name="street" placeholder="House no, street, area" value={form.street} onChange={handleChange} required />

                    <div className="two-inputs">
                        <input name="city" placeholder="City" value={form.city} onChange={handleChange} required />
                        <input name="state" placeholder="State" value={form.state} onChange={handleChange} required />
                    </div>

                    <input name="pincode" placeholder="Pincode" value={form.pincode} onChange={handleChange} required />

                    <h3>Payment Method</h3>

                    <label className="radio-row">
                        <input
                            type="radio"
                            checked={paymentMethod === "COD"}
                            onChange={() => setPaymentMethod("COD")}
                        />
                        Cash on Delivery
                    </label>

                    <label className="radio-row">
                        <input
                            type="radio"
                            checked={paymentMethod === "Razorpay"}
                            onChange={() => setPaymentMethod("Razorpay")}
                        />
                        Pay Online (UPI / Card / Netbanking)
                    </label>
                </div>

                <div className="order-summary">
                    <h3>Order Summary</h3>

                    {cart.map((item) => (
                        <div className="summary-row" key={item._id}>
                            <span>{item.title} × {item.quantity}</span>
                            <span>₹{getPrice(item) * item.quantity}</span>
                        </div>
                    ))}

                    <div className="summary-row">
                        <span>Items</span>
                        <span>₹{itemsPrice}</span>
                    </div>

                    <div className="summary-row">
                        <span>Shipping</span>
                        <span>{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
                    </div>

                    <div className="summary-row total">
                        <span>Total</span>
                        <span>₹{totalPrice}</span>
                    </div>

                    {error && <p className="form-error">{error}</p>}

                    <button className="cart-button" disabled={placing}>
                        {placing
                            ? "Please wait..."
                            : paymentMethod === "COD"
                                ? "PLACE ORDER"
                                : "PAY NOW"}
                    </button>
                </div>
            </form>
        </main>
    );
};
