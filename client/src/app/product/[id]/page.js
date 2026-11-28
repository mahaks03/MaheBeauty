"use client";

import { useEffect, useState } from "react";
import { useCart } from "../../CartContext";
import { useToast } from "../../ToastContext";
import { useWishlist } from "../../WishlistContext";
import { API_URL, getPrice } from "../../config";

export default function ProductDetails({ params }) {
    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [notFound, setNotFound] = useState(false);

    const { addToCart } = useCart();
    const { showToast } = useToast();
    const { isWishlisted, toggleWishlist } = useWishlist();

    useEffect(() => {
        const getProduct = async () => {
            const id = await params;

            fetch(`${API_URL}/api/products/${id.id}`)
                .then((res) => res.json())
                .then((data) => {
                    if (data.product) {
                        setProduct(data.product);
                    } else {
                        setNotFound(true);
                    }
                })
                .catch((error) => {
                    console.log(error);
                    setNotFound(true);
                });
        };

        getProduct();
    }, [params]);

    if (notFound) {
        return (
            <div style={{ textAlign: "center", padding: "100px" }}>
                <h2>Product not found</h2>
                <a href="/ShopAll" className="shop-btn" style={{ marginTop: "25px" }}>
                    Back to Shop
                </a>
            </div>
        );
    }

    if (!product) {
        return (
            <h2 style={{ textAlign: "center", padding: "100px" }}>
                Loading Product...
            </h2>
        );
    }

    const hasDiscount = product.discountPrice > 0;

    return (
        <main className="details-page">
            <div className="details-container">

                <div className="details-image">
                    <img
                        src={product.images?.[0] || "/no-image.svg"}
                        alt={product.title}
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/no-image.svg";
                        }}
                    />
                </div>

                <div className="details-info">
                    <p className="details-small">MAHE BEAUTY COLLECTION</p>

                    <p className="details-brand">{product.brand}</p>

                    <h1>{product.title}</h1>

                    <p className="details-rating">
                        ⭐ {product.rating} <span>Customer Rating</span>
                    </p>

                    <div className="details-price">
                        ₹{getPrice(product)}
                        {hasDiscount && <s className="old-price">₹{product.price}</s>}
                    </div>

                    <p className="details-description">
                        {product.description}
                    </p>

                    <p className="details-stock">
                        {product.stock > 0 ? "✓ In Stock" : "Out of Stock"}
                    </p>

                    <div className="quantity-section">
                        <span>Quantity:</span>

                        <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                            -
                        </button>

                        <span>{quantity}</span>

                        <button onClick={() => setQuantity(Math.min(5, quantity + 1))}>
                            +
                        </button>
                    </div>

                    <div className="details-buttons">
                        <button
                            className="cart-button"
                            onClick={() => {
                                addToCart(product, quantity);
                                showToast("Product added to cart!");
                            }}
                            disabled={product.stock <= 0}
                        >
                            ADD TO CART
                        </button>

                        <button
                            className="wishlist-button"
                            onClick={() => toggleWishlist(product._id)}
                        >
                            {isWishlisted(product._id) ? "♥" : "♡"}
                        </button>
                    </div>

                    <div className="details-extra">
                        <p>✓ Genuine Beauty Products</p>
                        <p>✓ Secure Shopping</p>
                        <p>✓ Made for Your Beauty</p>
                    </div>

                </div>
            </div>
        </main>
    );
}
