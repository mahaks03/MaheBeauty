"use client";

import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
    const [cart, setCart] = useState([]);
    const [loaded, setLoaded] = useState(false);

    // Page khulte hi saved cart wapas laao
    useEffect(() => {
        try {
            const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
            setCart(savedCart);
        } catch (error) {
            setCart([]);
        }
        setLoaded(true);
    }, []);

    // Cart badalte hi save karo
    useEffect(() => {
        if (loaded) {
            localStorage.setItem("cart", JSON.stringify(cart));
        }
    }, [cart, loaded]);

    // Add Product To Cart
    const addToCart = (product, quantity) => {
        setCart((oldCart) => {
            const existingProduct = oldCart.find(
                (item) => item._id === product._id
            );

            if (existingProduct) {
                return oldCart.map((item) =>
                    item._id === product._id
                        ? {
                            ...item,
                            quantity: Math.min(5, item.quantity + quantity),
                        }
                        : item
                );
            }

            return [...oldCart, { ...product, quantity }];
        });
    };

    // Change Quantity (1 se 5 ke beech)
    const updateQuantity = (id, quantity) => {
        setCart((oldCart) =>
            oldCart.map((item) =>
                item._id === id
                    ? { ...item, quantity: Math.min(5, Math.max(1, quantity)) }
                    : item
            )
        );
    };

    // Remove Product From Cart
    const removeFromCart = (id) => {
        setCart((oldCart) =>
            oldCart.filter((item) => item._id !== id)
        );
    };

    // Order ke baad cart khali
    const clearCart = () => setCart([]);

    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

    return (
        <CartContext.Provider
            value={{
                cart,
                cartCount,
                addToCart,
                updateQuantity,
                removeFromCart,
                clearCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    return useContext(CartContext);
};
