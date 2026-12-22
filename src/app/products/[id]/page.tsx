
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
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
  seller?: {
    id: string;
    name: string;
  };
};

type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const productId = params.id;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/products/${productId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load product");
        }

        setProduct(data.product);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not load product."
        );
      } finally {
        setLoading(false);
      }
    }

    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  function addToCart() {
    if (!product || product.stock < 1) {
      setMessage("This product is out of stock.");
      return;
    }

    let cart: CartItem[] = [];

    try {
      const savedCart = localStorage.getItem("cart");
      cart = savedCart ? JSON.parse(savedCart) : [];

      if (!Array.isArray(cart)) {
        cart = [];
      }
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
      <nav className="flex items-center justify-between bg-white px-6 py-5 shadow-sm">
        <Link href="/" className="text-2xl font-bold text-blue-600">
          ShopSphere
        </Link>

        <div className="flex gap-5 text-gray-700">
          <Link href="/">Home</Link>
          <Link href="/cart">Cart</Link>
          <Link href="/login">Login</Link>
        </div>
      </nav>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <Link
          href="/"
          className="mb-6 inline-block text-sm font-medium text-blue-600 hover:underline"
        >
          ← Back to Products
        </Link>

        {loading && (
          <p className="py-16 text-center text-gray-600">
            Loading product details...
          </p>
        )}

        {error && (
          <div className="rounded-xl bg-white p-8 text-center shadow-sm">
            <p className="text-red-600">{error}</p>
            <Link
              href="/"
              className="mt-4 inline-block text-blue-600 hover:underline"
            >
              Return to Home
            </Link>
          </div>
        )}

        {!loading && !error && product && (
          <div className="grid grid-cols-1 gap-10 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">
            <div>
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-80 w-full rounded-xl object-cover"
                />
              ) : (
                <div className="flex h-80 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                  No Image Available
                </div>
              )}
            </div>

            <div className="flex flex-col">
              <h1 className="text-3xl font-bold text-gray-900">
                {product.name}
              </h1>

              <p className="mt-5 leading-7 text-gray-600">
                {product.description}
              </p>

              <p className="mt-6 text-3xl font-bold text-blue-600">
                ৳{Number(product.price).toLocaleString()}
              </p>

              <p className="mt-4 text-sm text-gray-600">
                Availability:{" "}
                <span
                  className={
                    product.stock > 0
                      ? "font-semibold text-green-700"
                      : "font-semibold text-red-600"
                  }
                >
                  {product.stock > 0
                    ? `${product.stock} available`
                    : "Out of Stock"}
                </span>
              </p>

              {product.seller && (
                <p className="mt-3 text-sm text-gray-600">
                  Sold by: {product.seller.name}
                </p>
              )}

              <button
                onClick={addToCart}
                disabled={product.stock < 1}
                className="mt-8 w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {product.stock < 1 ? "Out of Stock" : "Add to Cart"}
              </button>

              {message && (
                <p className="mt-4 text-sm text-green-700">
                  {message}
                </p>
              )}

              <Link
                href="/cart"
                className="mt-3 text-center font-medium text-blue-600 hover:underline"
              >
                Go to Cart →
              </Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
