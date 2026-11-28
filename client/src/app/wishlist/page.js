"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../AuthContext";
import { useWishlist } from "../WishlistContext";
import { useCart } from "../CartContext";
import { api } from "../api";
import ProductCard from "../components/ProductCard";

export default function Wishlist() {
    const { user, token, loading } = useAuth();
    const { wishlistIds, toggleWishlist } = useWishlist();
    const { addToCart } = useCart();
    const [products, setProducts] = useState([]);
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        if (loading) return;

        if (!user) {
            window.location.href = "/login?next=/wishlist";
            return;
        }

        api("/api/wishlist", { token })
            .then((data) => setProducts(data.wishlist))
            .catch((error) => console.log(error))
            .finally(() => setFetching(false));
    }, [loading, user, token]);

    // Heart dabane par list se turant hata do
    const visibleProducts = products.filter((p) => wishlistIds.includes(p._id));

    if (loading || fetching) {
        return (
            <h2 style={{ textAlign: "center", padding: "100px" }}>Loading...</h2>
        );
    }

    return (
        <main className="products-section">
            <p className="small-heading">YOUR FAVOURITES</p>
            <h2>My Wishlist</h2>

            {visibleProducts.length === 0 ? (
                <div className="empty-box">
                    <p>Your wishlist is empty.</p>
                    <a href="/ShopAll" className="shop-btn">Browse Products →</a>
                </div>
            ) : (
                <div className="product-grid">
                    {visibleProducts.map((product) => (
                        <div className="wishlist-item" key={product._id}>
                            <ProductCard product={product} />

                            <button
                                className="cart-button move-cart-btn"
                                disabled={product.stock <= 0}
                                onClick={() => {
                                    addToCart(product, 1);
                                    toggleWishlist(product._id, "Moved to cart");
                                }}
                            >
                                {product.stock > 0 ? "ADD TO CART" : "OUT OF STOCK"}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </main>
    );
};
