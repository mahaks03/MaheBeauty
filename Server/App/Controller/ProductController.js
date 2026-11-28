const Product = require("../Model/Product");

// Create Product
const createProduct = async (req, res) => {
    try {
        const product = await Product.create(req.body);

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            product
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get All Products
const getProducts = async (req, res) => {
    try {
        const { search, category, sort, featured, page, limit } = req.query;

        const filter = {};

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { brand: { $regex: search, $options: "i" } }
            ];
        }

        if (category && category !== "All") {
            filter.category = category;
        }

        if (featured === "true") {
            filter.isFeatured = true;
        }

        let query = Product.find(filter);

        if (sort === "newest") {
            query = query.sort({ createdAt: -1 });
        } else if (sort === "price-low") {
            query = query.sort({ price: 1 });
        } else if (sort === "price-high") {
            query = query.sort({ price: -1 });
        } else if (sort === "rating") {
            query = query.sort({ rating: -1 });
        } else {
            query = query.sort({ createdAt: -1 });
        }

        const total = await Product.countDocuments(filter);

        let currentPage = 1;
        let pages = 1;

        if (page) {
            const pageSize = Math.max(1, Number(limit) || 12);
            currentPage = Math.max(1, Number(page) || 1);
            pages = Math.max(1, Math.ceil(total / pageSize));

            query = query.skip((currentPage - 1) * pageSize).limit(pageSize);
        }

        const products = await query;

        res.status(200).json({
            success: true,
            total,
            page: currentPage,
            pages,
            products
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get Single Product
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        res.status(200).json({ success: true, product });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update Product
const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete Product
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Upload Image
const uploadImage = (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: "Please select an image" });
    }

    const baseUrl = `${req.protocol}://${req.get("host")}`;

    res.status(201).json({
        success: true,
        url: `${baseUrl}/uploads/${req.file.filename}`
    });
};

module.exports = {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    uploadImage
};