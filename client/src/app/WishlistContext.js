"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
    const { token } = useAuth();
    const { showToast } = useToast();
    const [wishlistIds, setWishlistIds] = useState([]);

    // Login hote hi wishlist laao, logout par khali
    useEffect(() => {
        if (!token) {
            setWishlistIds([]);
            return;
        }

        api("/api/wishlist", { token })
            .then((data) => setWishlistIds(data.wishlist.map((p) => p._id)))
            .catch(() => setWishlistIds([]));
    }, [token]);

    const toggleWishlist = async (productId, message) => {
        if (!token) {
            showToast("Please login to use wishlist");
            return;
        }

        try {
            const data = await api(`/api/wishlist/${productId}`, {
                method: "POST",
                token,
            });
            setWishlistIds(data.wishlist);
            showToast(message || (data.added ? "Added to wishlist" : "Removed from wishlist"));
        } catch (error) {
            showToast(error.message);
        }
    };

    const isWishlisted = (productId) => wishlistIds.includes(productId);

    return (
        <WishlistContext.Provider
            value={{ wishlistIds, toggleWishlist, isWishlisted }}
        >
            {children}
        </WishlistContext.Provider>
    );
}

export function useWishlist() {
    return useContext(WishlistContext);
};
