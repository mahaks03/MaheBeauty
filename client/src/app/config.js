export const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const FREE_SHIPPING_ABOVE = 999;
export const SHIPPING_CHARGE = 49;

// discount hai to wahi price, nahi to normal price
export const getPrice = (product) =>
    product.discountPrice > 0 ? product.discountPrice : product.price;
