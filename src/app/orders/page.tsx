
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Order = {
  id: string;
  total: string | number;
  status: string;
  createdAt: string;
  items: {
    id: string;
    quantity: number;
    unitPrice: string | number;
    product: {
      name: string;
    };
  }[];
  payment: {
    status: string;
    provider: string;
  } | null;
};

function getStatusStyle(status: string) {
  switch (status.toUpperCase()) {
    case "PAID":
    case "DELIVERED":
      return "bg-emerald-100 text-emerald-800 border border-emerald-300";
    case "PROCESSING":
      return "bg-blue-100 text-blue-800 border border-blue-300";
    case "SHIPPED":
      return "bg-indigo-100 text-indigo-800 border border-indigo-300";
    case "PENDING":
      return "bg-amber-100 text-amber-800 border border-amber-300";
    case "CANCELLED":
    case "FAILED":
      return "bg-red-100 text-red-800 border border-red-300";
    default:
      return "bg-gray-100 text-gray-800 border border-gray-300";
  }
}

function formatPrice(amount: string | number) {
  return Number(amount).toLocaleString("en-BD");
}

export default function OrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login?redirect=%2Forders");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/orders/my-orders`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load orders");
        }

        setOrders(data.orders || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [router]);

  const handleDeleteOrder = async (orderId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this cancelled order?"
    );

    if (!confirmed) return;

    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login?redirect=%2Forders");
      return;
    }

    setDeletingOrderId(orderId);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/orders/my-orders/${orderId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete order");
      }

      setOrders((currentOrders) =>
        currentOrders.filter((order) => order.id !== orderId)
      );

      setMessage("Cancelled order deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete order"
      );
    } finally {
      setDeletingOrderId(null);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-12">
        <p className="text-center text-gray-600">Loading your orders...</p>
      </main>
    );
  }

  if (error && orders.length === 0) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-12">
        <p className="text-center font-medium text-red-700">{error}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          My Orders
        </h1>

        <p className="mb-8 text-gray-600">
          View your order history and payment details.
        </p>

        {message && (
          <p className="mb-4 rounded-lg bg-emerald-100 px-4 py-3 text-sm font-medium text-emerald-800">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </p>
        )}

        {orders.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-800">
              No orders yet
            </h2>
            <p className="mt-2 text-gray-600">
              Your orders will appear here after checkout.
            </p>

            <button
              onClick={() => router.push("/")}
              className="mt-5 rounded-lg bg-black px-6 py-3 font-medium text-white transition hover:bg-gray-800"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex items-start justify-between gap-4 border-b border-gray-200 pb-4">
                  <div className="min-w-0">
                    <h2 className="break-all text-base font-bold text-gray-900 sm:text-lg">
                      Order #{order.id.slice(0, 8)}
                    </h2>

                    <p className="mt-1 text-sm text-gray-600">
                      {new Date(order.createdAt).toLocaleDateString("en-GB")}
                    </p>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold tracking-wide sm:text-sm ${getStatusStyle(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="space-y-3 py-4">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900">
                          {item.product.name}
                          <span className="ml-2 text-gray-600">
                            × {item.quantity}
                          </span>
                        </p>
                      </div>

                      <p className="shrink-0 font-semibold text-gray-900">
                        ৳{formatPrice(
                          Number(item.unitPrice) * item.quantity
                        )}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                  <span className="font-semibold text-gray-800">
                    Total
                  </span>

                  <span className="text-lg font-bold text-gray-900">
                    ৳{formatPrice(order.total)}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-gray-700">
                    Payment
                  </span>

                  <span
                    className={`inline-flex items-center justify-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                      order.payment?.status || "NOT AVAILABLE"
                    )}`}
                  >
                    {order.payment?.status || "Not available"}
                  </span>
                </div>

                {order.status === "CANCELLED" && (
                  <div className="mt-4 flex justify-end border-t border-gray-200 pt-4">
                    <button
                      onClick={() => handleDeleteOrder(order.id)}
                      disabled={deletingOrderId === order.id}
                      className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deletingOrderId === order.id
                        ? "Deleting..."
                        : "Delete Order"}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
