"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../AuthContext";
import { useToast } from "../ToastContext";
import { api } from "../api";

export default function Orders() {
    const { user, token, loading } = useAuth();
    const { showToast } = useToast();
    const [orders, setOrders] = useState([]);
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        if (loading) return;

        if (!user) {
            window.location.href = "/login?next=/orders";
            return;
        }

        api("/api/orders/my", { token })
            .then((data) => setOrders(data.orders))
            .catch((error) => showToast(error.message))
            .finally(() => setFetching(false));
    }, [loading, user, token]);

    const cancelOrder = async (id) => {
        if (!confirm("Cancel this order?")) return;

        try {
            const data = await api(`/api/orders/${id}/cancel`, {
                method: "PUT",
                token,
            });
            setOrders(orders.map((o) => (o._id === id ? data.order : o)));
            showToast("Order cancelled");
        } catch (error) {
            showToast(error.message);
        }
    };

    if (loading || fetching) {
        return (
            <h2 style={{ textAlign: "center", padding: "100px" }}>Loading...</h2>
        );
    }

    return (
        <main className="cart-page">
            <h1>My Orders</h1>

            {orders.length === 0 ? (
                <div className="empty-box">
                    <p>You have not placed any orders yet.</p>
                    <a href="/ShopAll" className="shop-btn">Start Shopping →</a>
                </div>
            ) : (
                <div className="cart-products">
                    {orders.map((order) => (
                        <div className="order-card" key={order._id}>
                            <div className="order-head">
                                <div>
                                    <strong>Order #{order._id.slice(-8).toUpperCase()}</strong>
                                    <p>{new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
                                </div>

                                <span className={`status-tag ${order.orderStatus}`}>
                                    {order.orderStatus}
                                </span>
                            </div>

                            <div className="order-images">
                                {order.items.map((item) => (
                                    <img
                                        key={item.product}
                                        src={item.image}
                                        alt={item.title}
                                        title={`${item.title} × ${item.quantity}`}
                                    />
                                ))}
                            </div>

                            <div className="order-head">
                                <p>
                                    {order.items.length} item(s) · {order.paymentMethod} ·{" "}
                                    {order.paymentStatus}
                                </p>
                                <strong>₹{order.totalPrice}</strong>
                            </div>

                            <div className="order-actions">
                                <a href={`/orders/${order._id}`}>View Details</a>

                                {["Placed", "Processing"].includes(order.orderStatus) && (
                                    <button
                                        className="remove-btn"
                                        onClick={() => cancelOrder(order._id)}
                                    >
                                        Cancel Order
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </main>
    );
};
