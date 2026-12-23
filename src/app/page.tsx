
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number | string;
  stock: number;
  imageUrl: string | null;
};

type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type AuthUser = {
  role: string;
  name?: string;
  email?: string;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [appliedFilters, setAppliedFilters] = useState({
    search: "",
    minPrice: "",
    maxPrice: "",
    sort: "newest",
  });

  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Check login status when the homepage loads.
  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (token && savedUser) {
      try {
        const parsedUser: AuthUser = JSON.parse(savedUser);
        setAuthUser(parsedUser);
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setAuthUser(null);
      }
    } else {
      setAuthUser(null);
    }

    setAuthChecked(true);
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setAuthUser(null);
    window.location.href = "/";
  }

  function getDashboardLink() {
    if (authUser?.role === "ADMIN") return "/admin";
    if (authUser?.role === "SELLER") return "/seller";
    return "/customer";
  }

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(pagination.page),
          limit: "10",
          sortBy: appliedFilters.sort === "newest" ? "createdAt" : "price",
          order: appliedFilters.sort === "price-low" ? "asc" : "desc",
        });

        if (appliedFilters.search) {
          params.set("search", appliedFilters.search);
        }

        if (appliedFilters.minPrice) {
          params.set("minPrice", appliedFilters.minPrice);
        }

        if (appliedFilters.maxPrice) {
          params.set("maxPrice", appliedFilters.maxPrice);
        }

        const response = await fetch(
          `${API_URL}/api/products?${params.toString()}`
        );

        if (!response.ok) {
          throw new Error("Failed to load products");
        }

        const data = await response.json();
        setProducts(data.products);
        setPagination(data.pagination);
      } catch {
        setError("Could not load products. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [pagination.page, appliedFilters]);

  function applyFilters(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      (minPrice && Number(minPrice) < 0) ||
      (maxPrice && Number(maxPrice) < 0) ||
      (minPrice && maxPrice && Number(minPrice) > Number(maxPrice))
    ) {
      setError("Please enter a valid price range.");
      return;
    }

    setError("");
    setPagination((current) => ({ ...current, page: 1 }));
    setAppliedFilters({ search, minPrice, maxPrice, sort });
  }

  function addToCart(product: Product) {
    if (product.stock < 1) {
      setMessage("This product is out of stock.");
      return;
    }

    const savedCart = localStorage.getItem("cart");
    let cart: CartItem[] = [];

    try {
      cart = savedCart ? JSON.parse(savedCart) : [];
      if (!Array.isArray(cart)) cart = [];
    } catch {
      cart = [];
    }

    const existingItem = cart.find(
      (item) => item.productId === product.id
    );

    if (existingItem) {
      if (existingItem.quantity >= product.stock) {
        setMessage("Maximum available stock reached.");
        return;
      }

      cart = cart.map((item) =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      cart.push({
        productId: product.id,
        name: product.name,
        price: Number(product.price),
        quantity: 1,
      });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    setMessage(`${product.name} added to cart!`);
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* <nav className="flex items-center justify-between bg-white px-6 py-5 shadow-sm">
        <Link href="/" className="text-2xl font-bold text-blue-600">
          ShopSphere
        </Link>

        <div className="flex items-center gap-5 text-gray-700">
          <Link href="/" className="hover:text-blue-600">
            Home
          </Link>

          <Link href="/cart" className="hover:text-blue-600">
            Cart
          </Link>

          {authChecked && (
            authUser ? (
              <>
                <Link
                  href={getDashboardLink()}
                  className="hover:text-blue-600"
                >
                  Dashboard
                </Link>

                <button
  onClick={handleLogout}
  className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 hover:text-gray-900"
>
  Logout
</button>
              </>
            ) : (
              <>
                <Link href="/login" className="hover:text-blue-600">
                  Login
                </Link>

                <Link href="/register" className="hover:text-blue-600">
                  Register
                </Link>
              </>
            )
          )}
        </div>
      </nav> */}

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900">
            Explore Our Products
          </h2>
          <p className="mt-2 text-gray-600">
            Find the products you need at great prices.
          </p>
        </div>

        <form
          onSubmit={applyFilters}
          className="mb-8 grid grid-cols-1 gap-3 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />

          <input
            type="number"
            min="0"
            placeholder="Minimum price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />

          <input
            type="number"
            min="0"
            placeholder="Maximum price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          >
            <option value="newest">Newest first</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
          >
            Apply Filters
          </button>
        </form>

        {message && (
          <p className="mb-5 text-center text-green-700">{message}</p>
        )}

        {loading && (
          <p className="text-center text-gray-600">Loading products...</p>
        )}

        {error && (
          <p className="mb-5 text-center text-red-600">{error}</p>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="text-center text-gray-600">
            No products found.
          </p>
        )}

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="rounded-xl bg-white p-5 shadow-sm"
            >
              <Link href={`/products/${product.id}`}>
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="mb-4 h-48 w-full rounded-lg object-cover"
                  />
                ) : (
                  <div className="mb-4 flex h-48 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                    No Image
                  </div>
                )}

                <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600">
                  {product.name}
                </h3>
              </Link>

              <p className="mt-2 text-sm text-gray-600">
                {product.description}
              </p>

              <div className="mt-4 flex items-center justify-between">
                <span className="font-bold text-blue-600">
                  ৳{Number(product.price).toLocaleString()}
                </span>

                <span className="text-sm text-gray-500">
                  Stock: {product.stock}
                </span>
              </div>

              <Link
                href={`/products/${product.id}`}
                className="mt-4 block w-full rounded-lg border border-blue-600 px-4 py-2 text-center font-semibold text-blue-600 hover:bg-blue-50"
              >
                View Details
              </Link>

              <button
                onClick={() => addToCart(product)}
                disabled={product.stock < 1}
                className="mt-2 w-full rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {product.stock < 1 ? "Out of Stock" : "Add to Cart"}
              </button>
            </div>
          ))}
        </div>

        {!loading && pagination.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-5">
            <button
              disabled={pagination.page <= 1}
              onClick={() =>
                setPagination((current) => ({
                  ...current,
                  page: current.page - 1,
                }))
              }
              className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-gray-700">
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() =>
                setPagination((current) => ({
                  ...current,
                  page: current.page + 1,
                }))
              }
              className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
