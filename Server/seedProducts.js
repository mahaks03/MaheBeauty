require("dotenv").config();

const { connection } = require("./App/Config/Database");
const Product = require("./App/Model/Product");

// Skincare, Haircare aur Fragrance ke sample products
// (images placeholder hai, admin panel se apni image upload kar sakte ho)
const image = (name) =>
  `https://placehold.co/600x600/eee3d8/49372d?text=${encodeURIComponent(name)}`;

const sampleProducts = [
  // Skincare
  { title: "Vitamin C Glow Serum", brand: "Mahe", category: "Skincare", subCategory: "Serum", price: 899, discountPrice: 749, rating: 4.6, isFeatured: true, description: "Brightening serum with 10% Vitamin C for glowing, even-toned skin." },
  { title: "Hydrating Hyaluronic Moisturizer", brand: "Mahe", category: "Skincare", subCategory: "Moisturizer", price: 649, discountPrice: 0, rating: 4.4, isFeatured: false, description: "Lightweight gel moisturizer that keeps skin hydrated for 24 hours." },
  { title: "Gentle Foaming Face Wash", brand: "PureSkin", category: "Skincare", subCategory: "Cleanser", price: 349, discountPrice: 299, rating: 4.2, isFeatured: false, description: "Soap-free daily face wash that removes dirt and oil without drying." },
  { title: "SPF 50 Sunscreen Lotion", brand: "PureSkin", category: "Skincare", subCategory: "Sunscreen", price: 549, discountPrice: 0, rating: 4.5, isFeatured: true, description: "Broad spectrum, non-greasy sunscreen with no white cast." },

  // Haircare
  { title: "Argan Oil Hair Serum", brand: "Mahe", category: "Haircare", subCategory: "Serum", price: 499, discountPrice: 429, rating: 4.3, isFeatured: true, description: "Smoothing serum that tames frizz and adds a natural shine." },
  { title: "Nourishing Coconut Shampoo", brand: "Silky", category: "Haircare", subCategory: "Shampoo", price: 399, discountPrice: 0, rating: 4.1, isFeatured: false, description: "Sulphate-free shampoo enriched with coconut milk for soft hair." },
  { title: "Deep Repair Hair Mask", brand: "Silky", category: "Haircare", subCategory: "Hair Mask", price: 599, discountPrice: 499, rating: 4.5, isFeatured: false, description: "Weekly mask that repairs damaged, colour-treated hair." },
  { title: "Onion Hair Oil", brand: "Mahe", category: "Haircare", subCategory: "Hair Oil", price: 449, discountPrice: 0, rating: 4.0, isFeatured: false, description: "Ayurvedic blend of onion and herbs for stronger, thicker-looking hair." },

  // Fragrance
  { title: "Rose Petal Eau de Parfum", brand: "Mahe", category: "Fragrance", subCategory: "Perfume", price: 1499, discountPrice: 1299, rating: 4.7, isFeatured: true, description: "A soft floral perfume with notes of rose, peony and musk." },
  { title: "Vanilla Musk Body Mist", brand: "Aura", category: "Fragrance", subCategory: "Body Mist", price: 599, discountPrice: 0, rating: 4.2, isFeatured: false, description: "Warm, cozy vanilla body mist for everyday wear." },
  { title: "Ocean Breeze Eau de Toilette", brand: "Aura", category: "Fragrance", subCategory: "Perfume", price: 1199, discountPrice: 999, rating: 4.3, isFeatured: false, description: "Fresh aquatic fragrance with citrus top notes." },
  { title: "Jasmine Night Perfume Oil", brand: "Mahe", category: "Fragrance", subCategory: "Perfume Oil", price: 799, discountPrice: 0, rating: 4.4, isFeatured: false, description: "Long-lasting roll-on perfume oil with jasmine and sandalwood." },
];

const seedProducts = async () => {
  try {
    if (!(await connection())) {
      console.log("Database connect nahi hua, isliye script rok di. Upar ka database disconnected: ... wala message dekho.");
      process.exit(1);
    }

    const oldProducts = await Product.find({}, "title");
    const oldTitles = oldProducts.map((item) => item.title.toLowerCase());

    const products = sampleProducts
      .filter((item) => !oldTitles.includes(item.title.toLowerCase()))
      .map((item) => ({
        ...item,
        stock: 25,
        images: [image(item.title)],
        numReviews: 0,
      }));

    if (products.length > 0) {
      await Product.insertMany(products);
    }

    console.log(products.length + " sample products added!");

    process.exit();
  } catch (error) {
    console.log("Error:", error.message);
    process.exit(1);
  }
};

seedProducts();
