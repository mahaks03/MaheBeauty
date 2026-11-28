"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../AuthContext";
import { useToast } from "../ToastContext";
import { api } from "../api";

const emptyProduct = {
    title: "",
    brand: "",
    description: "",
    category: "Makeup",
    subCategory: "",
    price: "",
    discountPrice: 0,
    stock: 10,
    image: "",
    isFeatured: false,
};

const statuses = ["Placed", "Processing", "Shipped", "Delivered", "Cancelled"];

export default function Admin() {
    const { user, token, loading } = useAuth();
    const { showToast } = useToast();

    const [tab, setTab] = useState("dashboard");
    const [stats, setStats] = useState(null);
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [users, setUsers] = useState([]);

    const [form, setForm] = useState(emptyProduct);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [uploading, setUploading] = useState(false);

    // Sirf admin andar aa sakta hai
    useEffect(() => {
        if (loading) return;

        if (!user) {
            window.location.href = "/login?next=/admin";
        } else if (user.role !== "admin") {
            window.location.href = "/";
        }
    }, [loading, user]);

    const loadAll = async () => {
        try {
            const [s, p, o, u] = await Promise.all([
                api("/api/admin/stats", { token }),
                api("/api/products/all"),
                api("/api/orders", { token }),
                api("/api/admin/users", { token }),
            ]);

            setStats(s.stats);
            setProducts(p.products);
            setOrders(o.orders);
            setUsers(u.users);
        } catch (error) {
            showToast(error.message);
        }
    };

    useEffect(() => {
        if (user && user.role === "admin") {
            loadAll();
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    };

    const uploadImage = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);

        try {
            const data = new FormData();
            data.append("image", file);

            const result = await api("/api/products/upload", {
                method: "POST",
                token,
                body: data,
            });

            setForm((old) => ({ ...old, image: result.url }));
            showToast("Image uploaded");
        } catch (error) {
            showToast(error.message);
        }

        setUploading(false);
    };

    const openAdd = () => {
        setForm(emptyProduct);
        setEditingId(null);
        setShowForm(true);
    };

    const openEdit = (product) => {
        setForm({
            title: product.title,
            brand: product.brand,
            description: product.description,
            category: product.category,
            subCategory: product.subCategory,
            price: product.price,
            discountPrice: product.discountPrice,
            stock: product.stock,
            image: product.images?.[0] || "",
            isFeatured: product.isFeatured,
        });
        setEditingId(product._id);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const saveProduct = async (e) => {
        e.preventDefault();

        const body = {
            title: form.title,
            brand: form.brand,
            description: form.description,
            category: form.category,
            subCategory: form.subCategory,
            price: Number(form.price),
            discountPrice: Number(form.discountPrice) || 0,
            stock: Number(form.stock),
            images: form.image ? [form.image] : [],
            isFeatured: form.isFeatured,
        };

        try {
            if (editingId) {
                await api(`/api/products/${editingId}`, { method: "PUT", token, body });
                showToast("Product updated");
            } else {
                await api("/api/products", { method: "POST", token, body });
                showToast("Product added");
            }

            setShowForm(false);
            loadAll();
        } catch (error) {
            showToast(error.message);
        }
    };

    const deleteProduct = async (id) => {
        if (!confirm("Delete this product?")) return;

        try {
            await api(`/api/products/${id}`, { method: "DELETE", token });
            showToast("Product deleted");
            loadAll();
        } catch (error) {
            showToast(error.message);
        }
    };

    const changeStatus = async (id, orderStatus) => {
        try {
            await api(`/api/orders/${id}/status`, {
                method: "PUT",
                token,
                body: { orderStatus },
            });
            showToast("Order status updated");
            loadAll();
        } catch (error) {
            showToast(error.message);
        }
    };

    if (loading || !user || user.role !== "admin") {
        return (
            <h2 style={{ textAlign: "center", padding: "100px" }}>Loading...</h2>
        );
    }

    return (
        <main className="admin-page">
            <header className="admin-header">
                <div>
                    <p className="admin-eyebrow">MAHE BEAUTY · STORE MANAGEMENT</p>
                    <h1>Admin panel</h1>
                    <p className="admin-subtitle">
                        Manage your products, orders, and customers from one place.
                    </p>
                </div>
            </header>

            <div className="admin-tabs" role="group" aria-label="Admin sections">
                {["dashboard", "products", "orders", "users"].map((name) => (
                    <button
                        key={name}
                        type="button"
                        aria-pressed={tab === name}
                        className={tab === name ? "active" : ""}
                        onClick={() => setTab(name)}
                    >
                        {name}
                    </button>
                ))}
            </div>

            {/* Dashboard */}
            {tab === "dashboard" && (
                <section className="admin-dashboard">
                    <div className="admin-section-heading">
                        <div>
                            <h2>Store overview</h2>
                            <p>Your store performance at a glance.</p>
                        </div>
                    </div>

                    {stats ? (
                        <>
                            <div className="stat-grid">
                                <div className="stat-card">
                                    <div className="stat-card-top"><p>Paid revenue</p><span>₹</span></div>
                                    <h2>₹{stats.revenue}</h2>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-card-top"><p>Total orders</p><span>↗</span></div>
                                    <h2>{stats.totalOrders}</h2>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-card-top"><p>Products</p><span>◇</span></div>
                                    <h2>{stats.totalProducts}</h2>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-card-top"><p>Customers</p><span>♡</span></div>
                                    <h2>{stats.totalUsers}</h2>
                                </div>
                            </div>
                        </>
                    ) : (
                        <p className="admin-empty">Loading store overview…</p>
                    )}
                </section>
            )}

            {/* Products */}
            {tab === "products" && (
                <>
                    <div className="admin-section-heading admin-list-heading">
                        <div>
                            <h2>Products</h2>
                            <p>Keep your catalog and inventory up to date.</p>
                        </div>
                        <button className="cart-button add-product-btn" onClick={openAdd}>
                            + Add product
                        </button>
                    </div>

                    {showForm && (
                        <form className="admin-form" onSubmit={saveProduct}>
                            <h3>{editingId ? "Edit Product" : "New Product"}</h3>

                            <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
                            <input name="brand" placeholder="Brand" value={form.brand} onChange={handleChange} required />
                            <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} required />

                            <div className="two-inputs">
                                <select name="category" value={form.category} onChange={handleChange}>
                                    <option>Makeup</option>
                                    <option>Skincare</option>
                                    <option>Haircare</option>
                                    <option>Fragrance</option>
                                </select>

                                <input name="subCategory" placeholder="Sub category (e.g. Lipstick)" value={form.subCategory} onChange={handleChange} required />
                            </div>

                            <div className="two-inputs">
                                <input type="number" min="0" name="price" placeholder="Price (₹)" value={form.price} onChange={handleChange} required />
                                <input type="number" min="0" name="discountPrice" placeholder="Discount price (0 = none)" value={form.discountPrice} onChange={handleChange} />
                            </div>

                            <input type="number" min="0" name="stock" placeholder="Stock" value={form.stock} onChange={handleChange} required />

                            <input name="image" placeholder="Image URL (ya neeche se upload karo)" value={form.image} onChange={handleChange} />
                            <input type="file" accept="image/*" onChange={uploadImage} />
                            {uploading && <p>Uploading...</p>}
                            {form.image && <img src={form.image} alt="preview" className="form-preview" />}

                            <label className="radio-row">
                                <input type="checkbox" name="isFeatured" checked={form.isFeatured} onChange={handleChange} />
                                Show in Best Sellers (featured)
                            </label>

                            <div className="order-actions">
                                <button className="cart-button">SAVE</button>
                                <button type="button" className="remove-btn" onClick={() => setShowForm(false)}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="table-wrap">
                        <table className="admin-table">
                            <caption className="sr-only">Product inventory</caption>
                            <thead>
                                <tr>
                                    <th></th><th>Title</th><th>Category</th><th>Price</th><th>Stock</th><th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map((product) => (
                                    <tr key={product._id}>
                                        <td><img src={product.images?.[0]} alt="" /></td>
                                        <td>{product.title}<br /><small>{product.brand}</small></td>
                                        <td>{product.category}</td>
                                        <td>
                                            ₹{product.discountPrice > 0 ? product.discountPrice : product.price}
                                            {product.discountPrice > 0 && <s className="old-price">₹{product.price}</s>}
                                        </td>
                                        <td>{product.stock}</td>
                                        <td>
                                            <button className="link-btn" onClick={() => openEdit(product)}>Edit</button>
                                            <button className="link-btn danger" onClick={() => deleteProduct(product._id)}>Delete</button>
                                        </td>
                                    </tr>
                                ))}
                                {products.length === 0 && (
                                    <tr><td className="table-empty" colSpan="6">No products found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {/* Orders */}
            {tab === "orders" && (
                <>
                    <div className="admin-section-heading admin-list-heading">
                        <div>
                            <h2>Orders</h2>
                            <p>Review purchases and keep order statuses current.</p>
                        </div>
                        <span className="admin-count">{orders.length} orders</span>
                    </div>
                    <div className="table-wrap">
                        <table className="admin-table">
                            <caption className="sr-only">Customer orders</caption>
                            <thead>
                                <tr>
                                    <th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <tr key={order._id}>
                                        <td>
                                            <a href={`/orders/${order._id}`}>#{order._id.slice(-8).toUpperCase()}</a>
                                            <br />
                                            <small>{new Date(order.createdAt).toLocaleDateString("en-IN")}</small>
                                        </td>
                                        <td>{order.user?.name}<br /><small>{order.user?.email}</small></td>
                                        <td>₹{order.totalPrice}</td>
                                        <td>{order.paymentMethod}<br /><small>{order.paymentStatus}</small></td>
                                        <td>
                                            <select
                                                value={order.orderStatus}
                                                onChange={(e) => changeStatus(order._id, e.target.value)}
                                            >
                                                {statuses.map((status) => (
                                                    <option key={status}>{status}</option>
                                                ))}
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                                {orders.length === 0 && (
                                    <tr><td className="table-empty" colSpan="5">No orders yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {/* Users */}
            {tab === "users" && (
                <>
                    <div className="admin-section-heading admin-list-heading">
                        <div>
                            <h2>Customers</h2>
                            <p>View the people who have joined your store.</p>
                        </div>
                        <span className="admin-count">{users.length} customers</span>
                    </div>
                    <div className="table-wrap">
                        <table className="admin-table">
                            <caption className="sr-only">Store customers</caption>
                            <thead>
                                <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr>
                            </thead>
                            <tbody>
                                {users.map((item) => (
                                    <tr key={item._id}>
                                        <td>{item.name}</td>
                                        <td>{item.email}</td>
                                        <td>{item.role}</td>
                                        <td>{new Date(item.createdAt).toLocaleDateString("en-IN")}</td>
                                    </tr>
                                ))}
                                {users.length === 0 && (
                                    <tr><td className="table-empty" colSpan="4">No customers found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </main>
    );
};
