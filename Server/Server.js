require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const { connection } = require("./App/Config/Database");

const productRoutes = require("./App/View/ProductRoutes");
const authRoutes = require("./App/View/AuthRoutes");
const orderRoutes = require("./App/View/OrderRoutes");
const wishlistRoutes = require("./App/View/WishlistRoutes");
const adminRoutes = require("./App/View/AdminRoutes");

const app = express();

app.use(express.json());
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000"
}));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "Mahe Beauty Backend is running!"
    });
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

app.use((error, req, res, next) => {
    res.status(400).json({
        success: false,
        message: error.message
    });
});

const PORT = process.env.PORT || 8000;

const startServer = async () => {
    try {
        await connection();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Database connection failed:", error.message);
    }
};

startServer();