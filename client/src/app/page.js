"use client";

import { useEffect, useState } from "react";
import { API_URL } from "./config";
import ProductCard from "./components/ProductCard";

export default function Home() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/api/products/all`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products || []);
      })
      .catch((error) => console.log("Error:", error));
  }, []);

  // Featured products pehle, nahi hai to latest 8
  const featured = products.filter((product) => product.isFeatured);
  const bestSellers = (featured.length >= 4 ? featured : products).slice(0, 8);

  return (
    <main>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <p className="small-heading">BEAUTY BEGINS WITH YOU</p>

          <h1>
            Your Beauty,
            <br />
            Your <span>Confidence.</span>
          </h1>

          <p>
            Discover beauty essentials that make you feel
            beautiful, confident and effortlessly you.
          </p>

          <a href="/ShopAll" className="shop-btn">
            Explore Collection →
          </a>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900"
            alt="Beauty collection"
          />
        </div>
      </section>

      {/* Categories */}
      <section className="categories" id="categories">
        <p className="small-heading">EXPLORE OUR COLLECTION</p>
        <h2>Shop By Category</h2>

        <div className="category-grid">
          <a href="/ShopAll?category=Makeup" className="category-card">
            <h3>Makeup</h3>
            <p>Beauty essentials</p>
          </a>

          <a href="/ShopAll?category=Skincare" className="category-card">
            <h3>Skincare</h3>
            <p>Love your skin</p>
          </a>

          <a href="/ShopAll?category=Fragrance" className="category-card">
            <h3>Fragrance</h3>
            <p>Find your signature scent</p>
          </a>

          <a href="/ShopAll?category=Haircare" className="category-card">
            <h3>Haircare</h3>
            <p>Care for your hair</p>
          </a>
        </div>
      </section>

      {/* Products */}
      <section className="products-section" id="products">
        <p className="small-heading">HANDPICKED FOR YOU</p>
        <h2>Our Best Sellers</h2>

        <div className="product-grid">
          {bestSellers.map((product) => (
            <ProductCard product={product} key={product._id} />
          ))}
        </div>

        {products.length === 0 && <p>Loading products...</p>}

        <a href="/ShopAll" className="shop-btn view-all-btn">
          View All Products →
        </a>
      </section>
    </main>
  );
}
