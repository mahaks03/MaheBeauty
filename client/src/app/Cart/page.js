"use client";

import { useCart } from "../CartContext";
import { FREE_SHIPPING_ABOVE, SHIPPING_CHARGE, getPrice } from "../config";

export default function Cart() {
    const { cart, removeFromCart, updateQuantity } = useCart();

    const totalPrice = cart.reduce((total, product) => {
        return total + getPrice(product) * product.quantity;
    }, 0);

    const shipping = totalPrice >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_CHARGE;

    return (
        <main className="cart-page">
            <h1>My Shopping Cart</h1>

            {cart.length === 0 ? (
                <div className="empty-box">
                    <p>Your cart is empty!</p>
                    <a href="/ShopAll" className="shop-btn">Continue Shopping →</a>
                </div>
            ) : (
                <>
                    <div className="cart-products">
                        {cart.map((product) => (
                            <div className="cart-item" key={product._id}>

                                <img
                                    src={product.images?.[0]}
                                    alt={product.title}
                                />

                                <div className="cart-info">
                                    <h3>{product.title}</h3>

                                    <p>₹{getPrice(product)}</p>

                                    <div className="quantity-section">
                                        <span>Quantity:</span>

                                        <button
                                            onClick={() =>
                                                updateQuantity(product._id, product.quantity - 1)
                                            }
                                        >
                                            -
                                        </button>

                                        <span>{product.quantity}</span>

                                        <button
                                            onClick={() =>
                                                updateQuantity(product._id, product.quantity + 1)
                                            }
                                        >
                                            +
                                        </button>
                                    </div>

                                    <p>
                                        Subtotal: ₹
                                        {getPrice(product) * product.quantity}
                                    </p>

                                    <button
                                        className="remove-btn"
                                        onClick={() => removeFromCart(product._id)}
                                    >
                                        Remove
                                    </button>
                                </div>

                            </div>
                        ))}
                    </div>

                    <div className="cart-total">
                        <p>Items: ₹{totalPrice}</p>
                        <p>
                            Shipping: {shipping === 0 ? "FREE" : `₹${shipping}`}
                        </p>
                        {shipping > 0 && (
                            <small>
                                Free shipping on orders above ₹{FREE_SHIPPING_ABOVE}
                            </small>
                        )}
                        <h2>Total Amount: ₹{totalPrice + shipping}</h2>

                        <a href="/checkout" className="shop-btn">
                            Proceed to Checkout →
                        </a>
                    </div>
                </>
            )}
        </main>
    );
};
