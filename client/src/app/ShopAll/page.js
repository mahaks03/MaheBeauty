"use client";

import { useEffect, useState } from "react";
import { API_URL } from "../config";
import ProductCard from "../components/ProductCard";

const LIMIT = 12;

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);

  // URL se category lo (/ShopAll?category=Skincare)
  useEffect(() => {
    const urlCategory = new URLSearchParams(window.location.search).get("category");
    if (urlCategory) setCategory(urlCategory);
    setReady(true);
  }, []);

  // Search thoda ruk kar chalao (har key par nahi)
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchText);
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    if (!ready) return;

    setLoading(true);

    const query = new URLSearchParams({
      page,
      limit: LIMIT,
      sort,
      category,
      search,
    });

    fetch(`${API_URL}/api/products/all?${query}`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products || []);
        setPages(data.pages || 1);
        setTotal(data.total || 0);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  }, [ready, page, sort, category, search]);

  return (
    <main className="products-section">
      <p className="small-heading">DISCOVER YOUR BEAUTY</p>
      <h2>Our Collection</h2>

      <div className="shop-filters">
        <input
          type="text"
          placeholder="Search beauty products..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All Categories</option>
          <option value="Makeup">Makeup</option>
          <option value="Skincare">Skincare</option>
          <option value="Haircare">Haircare</option>
          <option value="Fragrance">Fragrance</option>
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
        >
          <option value="newest">Newest</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      <p style={{ marginBottom: "25px" }}>
        {loading ? "Loading..." : `Showing ${products.length} of ${total} products`}
      </p>

      <div className="product-grid">
        {products.map((product) => (
          <ProductCard product={product} key={product._id} />
        ))}
      </div>

      {!loading && products.length === 0 && (
        <p>No products found!</p>
      )}

      {pages > 1 && (
        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            ← Prev
          </button>

          <span>
            Page {page} of {pages}
          </span>

          <button disabled={page === pages} onClick={() => setPage(page + 1)}>
            Next →
          </button>
        </div>
      )}
    </main>
  );
}
