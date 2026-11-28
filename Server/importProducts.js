require("dotenv").config();

const axios = require("axios");
const { connection } = require("./App/Config/Database");
const Product = require("./App/Model/Product");

const USD_TO_INR = 85;

const getPrice = (item) => {
    const price = Number(item.price);

    if (price > 0) {
        return Math.round(price * USD_TO_INR);
    }

    return 199;
};

const getDescription = (item) => {
    if (item.description) {
        return item.description.trim();
    }

    return (item.brand || "Beauty") + " " + item.name + " is a beauty product.";
};

const getImage = (item) => {
    let image = item.image_link || item.api_featured_image || "";

    if (image.startsWith("//")) {
        image = "https:" + image;
    }

    return image;
};

const importProducts = async () => {
    try {
        await connection();

        console.log("Fetching makeup products...");

        const response = await axios.get(
            "https://makeup-api.herokuapp.com/api/v1/products.json"
        );

        const apiProducts = response.data;
        const oldProducts = await Product.find({}, "title");
        const oldTitles = oldProducts.map(item => item.title.toLowerCase());

        const products = apiProducts
            .filter(item => {
                return item.name &&
                    getImage(item) &&
                    !oldTitles.includes(item.name.toLowerCase());
            })
            .map(item => ({
                title: item.name,
                description: getDescription(item),
                brand: item.brand || "Unknown",
                category: "Makeup",
                subCategory: item.product_type || "Makeup",
                price: getPrice(item),
                discountPrice: 0,
                stock: 10,
                images: [getImage(item)],
                rating: Number(item.rating) || 0,
                numReviews: 0,
                isFeatured: Number(item.rating) >= 4.5
            }));

        if (products.length > 0) {
            await Product.insertMany(products);
        }

        console.log(products.length + " new products added!");
        process.exit(0);

    } catch (error) {
        console.log("Error:", error.message);
        process.exit(1);
    }
};

importProducts();