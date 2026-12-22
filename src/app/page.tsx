"use client";

import { useEffect, useState } from "react";






const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";


type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string | null;
};

type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/products`
        );

        if (!response.ok) {
          throw new Error("Failed to load products");
        }

        const data = await response.json();
        setProducts(data.products);
      } catch {
        setError("Could not load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  function addToCart(product: Product) {
    const savedCart = localStorage.getItem("cart");
    let cart: CartItem[] = [];

    try {
      cart = savedCart ? JSON.parse(savedCart) : [];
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
      if (product.stock < 1) {
        setMessage("This product is out of stock.");
        return;
      }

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
      <nav className="flex items-center justify-between bg-white px-6 py-5 shadow-sm">
        <h1 className="text-2xl font-bold text-blue-600">
          ShopSphere
        </h1>

        <div className="flex gap-5 text-gray-700">
          <a href="/">Home</a>
          <a href="/cart">Cart</a>
          <a href="/login">Login</a>
          <a href="/register">Register</a>
        </div>
      </nav>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-gray-900">
            Explore Our Products
          </h2>
          <p className="mt-2 text-gray-600">
            Find the products you need at great prices.
          </p>
        </div>

        {message && (
          <p className="mb-5 text-center text-green-700">
            {message}
          </p>
        )}

        {loading && (
          <p className="text-center text-gray-600">
            Loading products...
          </p>
        )}

        {error && (
          <p className="text-center text-red-600">{error}</p>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="text-center text-gray-600">
            No products available.
          </p>
        )}

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="rounded-xl bg-white p-5 shadow-sm"
            >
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

              <h3 className="text-lg font-semibold text-gray-900">
                {product.name}
              </h3>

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

              <button
                onClick={() => addToCart(product)}
                disabled={product.stock < 1}
                className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {product.stock < 1 ? "Out of Stock" : "Add to Cart"}
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
