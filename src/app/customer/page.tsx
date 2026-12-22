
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

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

function getStatusStyle(status: string) {
  switch (status.toUpperCase()) {
    case "PAID":
    case "DELIVERED":
      return "bg-emerald-100 text-emerald-800";

    case "PROCESSING":
      return "bg-blue-100 text-blue-800";

    case "SHIPPED":
      return "bg-indigo-100 text-indigo-800";

    case "PENDING":
      return "bg-amber-100 text-amber-800";

    case "CANCELLED":
    case "FAILED":
      return "bg-red-100 text-red-800";

    default:
      return "bg-gray-100 text-gray-800";
  }
}

export default function CustomerDashboard() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login?redirect=%2Fcustomer");
        return;
      }

      try {
        const [meResponse, ordersResponse] = await Promise.all([
          fetch(`${API_URL}/api/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/api/orders/my-orders`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const meData = await meResponse.json();
        const ordersData = await ordersResponse.json();

        if (!meResponse.ok) {
          throw new Error(meData.message || "Could not load user information");
        }

        if (!ordersResponse.ok) {
          throw new Error(ordersData.message || "Could not load orders");
        }

        if (meData.user.role !== "CUSTOMER") {
          if (meData.user.role === "ADMIN") {
            router.replace("/admin");
          } else if (meData.user.role === "SELLER") {
            router.replace("/seller");
          } else {
            router.replace("/");
          }
          return;
        }

        setUser(meData.user);
        setOrders(ordersData.orders || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  const totalOrders = orders.length;

  const paidOrders = orders.filter(
    (order) => order.payment?.status === "PAID"
  ).length;

  const pendingOrders = orders.filter(
    (order) =>
      order.payment?.status === "PENDING" ||
      order.payment?.status === undefined
  ).length;

  const recentOrders = orders.slice(0, 5);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-600">Loading your dashboard...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <p className="text-center text-red-600">{error}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 text-gray-900 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-8">
        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Customer Dashboard
            </h1>
            <p className="mt-2 text-gray-600">
              Welcome, {user?.name || "Customer"}!
            </p>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>

          <button
            onClick={() => router.push("/")}
            className="rounded-lg bg-black px-5 py-3 font-medium text-white hover:bg-gray-800"
          >
            Browse Products
          </button>
        </section>

        <section>
          <h2 className="mb-4 text-xl font-bold">Overview</h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-600">Total Orders</p>
              <p className="mt-2 text-3xl font-bold">{totalOrders}</p>
            </div>

            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-600">Paid Orders</p>
              <p className="mt-2 text-3xl font-bold text-emerald-700">
                {paidOrders}
              </p>
            </div>

            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-600">Pending Payments</p>
              <p className="mt-2 text-3xl font-bold text-amber-700">
                {pendingOrders}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Recent Orders</h2>

            <button
              onClick={() => router.push("/orders")}
              className="font-medium text-blue-700 hover:underline"
            >
              View All Orders
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-gray-600">You have not placed any orders yet.</p>
              <button
                onClick={() => router.push("/")}
                className="mt-4 rounded-lg bg-black px-5 py-3 text-white hover:bg-gray-800"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">
                        Order #{order.id.slice(0, 8)}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString("en-GB")}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1">
                    {order.items.map((item) => (
                      <p key={item.id} className="text-sm text-gray-700">
                        {item.product.name} × {item.quantity}
                      </p>
                    ))}
                  </div>

                  <div className="mt-3 flex flex-wrap justify-between gap-2 border-t pt-3">
                    <p className="font-semibold">
                      Total: ৳{Number(order.total).toLocaleString("en-BD")}
                    </p>

                    <p className="text-sm text-gray-600">
                      Payment:{" "}
                      <span
                        className={`rounded-full px-2 py-1 font-semibold ${getStatusStyle(
                          order.payment?.status || "NOT AVAILABLE"
                        )}`}
                      >
                        {order.payment?.status || "Not available"}
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="flex flex-wrap gap-3">
          <button
            onClick={() => router.push("/orders")}
            className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-medium hover:bg-gray-100"
          >
            My Order History
          </button>

          <button
            onClick={() => router.push("/cart")}
            className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-medium hover:bg-gray-100"
          >
            My Cart
          </button>
        </section>
      </div>
    </main>
  );
}
