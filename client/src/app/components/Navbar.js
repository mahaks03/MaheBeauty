"use client";

import { useState } from "react";
import { useCart } from "../CartContext";
import { useAuth } from "../AuthContext";
import { useWishlist } from "../WishlistContext";

export default function Navbar() {
    const { cartCount } = useCart();
    const { user, logout } = useAuth();
    const { wishlistIds } = useWishlist();
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <nav className="navbar">
            <a href="/">
                <h2 className="logo">mahe<span>beauty.</span></h2>
            </a>

            <div className="nav-links">
                <a href="/">Home</a>
                <a href="/#categories">Categories</a>
                <a href="/ShopAll">Shop</a>
                <a href="/about">About</a>
            </div>

            <div className="nav-icons">
                <a href="/ShopAll" title="Search" aria-label="Search">⌕</a>

                <a href="/wishlist" className="icon-badge" title="Wishlist" aria-label="Wishlist">
                    ♡
                    {wishlistIds.length > 0 && <b>{wishlistIds.length}</b>}
                </a>

                <a href="/Cart" className="icon-badge" title="Cart" aria-label="Cart">
                    🛍
                    {cartCount > 0 && <b>{cartCount}</b>}
                </a>

                {user ? (
                    <div className="account-menu">
                        <span
                            className="account-name"
                            onClick={() => setMenuOpen(!menuOpen)}
                        >
                            {user.name.split(" ")[0]} ▾
                        </span>

                        {menuOpen && (
                            <div className="account-dropdown" onClick={() => setMenuOpen(false)}>
                                <a href="/profile">My Profile</a>
                                <a href="/orders">My Orders</a>
                                <a href="/wishlist">Wishlist</a>
                                {user.role === "admin" && <a href="/admin">Admin Panel</a>}
                                <button onClick={logout}>Logout</button>
                            </div>
                        )}
                    </div>
                ) : (
                    <a href="/login" className="login-link">Login</a>
                )}
            </div>
        </nav>
    );
};
