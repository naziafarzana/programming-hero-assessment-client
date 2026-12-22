
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart));
      } catch {
        localStorage.removeItem("cart");
      }
    }
  }, []);

  function updateCart(updatedItems: CartItem[]) {
    setItems(updatedItems);
    localStorage.setItem("cart", JSON.stringify(updatedItems));
  }

  function changeQuantity(productId: string, amount: number) {
    updateCart(
      items
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeItem(productId: string) {
    updateCart(items.filter((item) => item.productId !== productId));
  }

  async function checkout() {
    const token = localStorage.getItem("token");

    if (!token) {
  router.push("/login?redirect=%2Fcart");
  return;
}

    if (items.length === 0) return;

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/orders/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Checkout failed");
      }

     if (!data.gatewayUrl) {
  throw new Error("Payment gateway URL was not received");
}

window.location.href = data.gatewayUrl;
return;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setLoading(false);
    }
  }

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <main className="mx-auto mt-10 max-w-3xl p-6">
      <h1 className="mb-6 text-3xl font-bold">Shopping Cart</h1>

      {items.length === 0 && !message && (
        <p>Your cart is empty.</p>
      )}

      <div className="space-y-4">
        {items.map((item) => (
          <div
            key={item.productId}
            className="flex flex-wrap items-center justify-between gap-4 rounded border p-4"
          >
            <div>
              <h2 className="font-semibold">{item.name}</h2>
              <p>৳{item.price.toLocaleString()}</p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => changeQuantity(item.productId, -1)}
                className="rounded border px-3 py-1"
              >
                -
              </button>

              <span>{item.quantity}</span>

              <button
                onClick={() => changeQuantity(item.productId, 1)}
                className="rounded border px-3 py-1"
              >
                +
              </button>

              <button
                onClick={() => removeItem(item.productId)}
                className="text-red-600"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {items.length > 0 && (
        <div className="mt-6 space-y-4">
          <h2 className="text-xl font-bold">
            Total: ৳{total.toLocaleString()}
          </h2>

          <button
            onClick={checkout}
            disabled={loading}
            className="rounded bg-black px-6 py-3 text-white disabled:opacity-50"
          >
            {loading ? "Processing..." : "Checkout"}
          </button>
        </div>
      )}

      {error && <p className="mt-4 text-red-600">{error}</p>}
      {message && <p className="mt-4 text-green-700">{message}</p>}
    </main>
  );
}
