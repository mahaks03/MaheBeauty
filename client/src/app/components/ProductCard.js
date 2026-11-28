"use client";

import { useWishlist } from "../WishlistContext";
import { getPrice } from "../config";

export default function ProductCard({ product }) {
    const { isWishlisted, toggleWishlist } = useWishlist();

    const hasDiscount = product.discountPrice > 0;

    return (
        <div className="product-card">
            <a href={`/product/${product._id}`}>
                <div className="product-image">
                    <img
                        src={product.images?.[0] || "/no-image.png"}
                        alt={product.title}
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/no-image.svg";
                        }}
                    />

                    {hasDiscount && (
                        <span className="sale-tag">
                            {Math.round(
                                ((product.price - product.discountPrice) / product.price) * 100
                            )}
                            % OFF
                        </span>
                    )}
                </div>
            </a>

            <span
                className="wishlist"
                onClick={() => toggleWishlist(product._id)}
            >
                {isWishlisted(product._id) ? "♥" : "♡"}
            </span>

            <a href={`/product/${product._id}`}>
                <div className="product-info">
                    <h3>{product.title}</h3>
                    <p>{product.brand}</p>

                    <div className="product-bottom">
                        <strong>
                            ₹{getPrice(product)}
                            {hasDiscount && <s className="old-price">₹{product.price}</s>}
                        </strong>
                        <span>⭐ {product.rating}</span>
                    </div>
                </div>
            </a>
        </div>
    );
};