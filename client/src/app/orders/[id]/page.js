"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../AuthContext";
import { api } from "../../api";

export default function OrderDetails({ params }) {
    const { user, token, loading } = useAuth();
    const [order, setOrder] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        setSuccess(new URLSearchParams(window.location.search).get("success") === "1");
    }, []);

    useEffect(() => {
        if (loading) return;

        if (!user) {
            window.location.href = "/login";
            return;
        }

        const getOrder = async () => {
            const { id } = await params;

            api(`/api/orders/${id}`, { token })
                .then((data) => setOrder(data.order))
                .catch((err) => setError(err.message));
        };

        getOrder();
    }, [loading, user, token, params]);

    if (error) {
        return (
            <div style={{ textAlign: "center", padding: "100px" }}>
                <h2>{error}</h2>
                <a href="/orders" className="shop-btn" style={{ marginTop: "25px" }}>
                    My Orders
                </a>
            </div>
        );
    }

    if (!order) {
        return (
            <h2 style={{ textAlign: "center", padding: "100px" }}>Loading...</h2>
        );
    }

    const address = order.shippingAddress;

    return (
        <main className="cart-page">
            {success && (
                <div className="success-box">
                    <h2>🎉 Thank you! Your order is placed.</h2>
                    <p>We have received your order and will deliver it soon.</p>
                </div>
            )}

            <h1>Order #{order._id.slice(-8).toUpperCase()}</h1>

            <div className="order-card">
                <div className="order-head">
                    <p>{new Date(order.createdAt).toLocaleString("en-IN")}</p>
                    <span className={`status-tag ${order.orderStatus}`}>
                        {order.orderStatus}
                    </span>
                </div>

                {order.items.map((item) => (
                    <div className="cart-item" key={item.product}>
                        <img src={item.image} alt={item.title} />

                        <div className="cart-info">
                            <h3>{item.title}</h3>
                            <p>₹{item.price} × {item.quantity}</p>
                            <p>Subtotal: ₹{item.price * item.quantity}</p>
                        </div>
                    </div>
                ))}

                <div className="summary-row">
                    <span>Items</span>
                    <span>₹{order.itemsPrice}</span>
                </div>
                <div className="summary-row">
                    <span>Shipping</span>
                    <span>{order.shippingPrice === 0 ? "FREE" : `₹${order.shippingPrice}`}</span>
                </div>
                <div className="summary-row total">
                    <span>Total</span>
                    <span>₹{order.totalPrice}</span>
                </div>

                <p style={{ marginTop: "20px" }}>
                    <b>Payment:</b> {order.paymentMethod} ({order.paymentStatus})
                </p>

                <p style={{ marginTop: "10px" }}>
                    <b>Delivering to:</b> {address.fullName}, {address.phone}
                    <br />
                    {address.street}, {address.city}, {address.state} - {address.pincode}
                </p>
            </div>

            <a href="/orders" className="shop-btn" style={{ marginTop: "25px" }}>
                ← All Orders
            </a>
        </main>
    );
};
