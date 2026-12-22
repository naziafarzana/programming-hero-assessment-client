
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";


  
type User = {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "SELLER" | "ADMIN";
  isBlocked: boolean;
  createdAt: string;
};

type DashboardStats = {
  totalUsers: number;
  totalCustomers: number;
  totalSellers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
};

type PaymentOrder = {
  id: string;
  total: number | string;
  status: string;
  createdAt: string;
  customer: { name: string; email: string };
  payment: {
    id: string;
    amount: number | string;
    status: string;
    provider: string;
    transactionId: string | null;
  } | null;
  items: {
    id: string;
    quantity: number;
    product: { name: string };
  }[];
};

export default function AdminDashboard() {
  const router = useRouter();

  const [token, setToken] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<PaymentOrder[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadDashboard(authToken: string) {
    const [meResponse, usersResponse, ordersResponse, statsResponse] =
      await Promise.all([
        fetch(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
        fetch(`${API_URL}/api/admin/users`, {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
        fetch(`${API_URL}/api/orders/seller-orders`, {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
        fetch(`${API_URL}/api/admin/stats`, {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
      ]);

    const meData = await meResponse.json();

    if (!meResponse.ok || meData.user.role !== "ADMIN") {
      router.push("/");
      return;
    }

    const usersData = await usersResponse.json();
    const ordersData = await ordersResponse.json();
    const statsData = await statsResponse.json();

    if (
      !usersResponse.ok ||
      !ordersResponse.ok ||
      !statsResponse.ok
    ) {
      throw new Error("Could not load admin dashboard");
    }

    setUsers(usersData.users);
    setOrders(ordersData.orders);
    setStats(statsData.stats);
  }

  useEffect(() => {
    const authToken = localStorage.getItem("token");

    if (!authToken) {
      router.push("/login");
      return;
    }

    setToken(authToken);

    loadDashboard(authToken)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [router]);

  async function updateRole(userId: string, role: User["role"]) {
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/admin/users/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ role }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update role");
      }

      await loadDashboard(token);
      setMessage("User role updated successfully!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  }

  async function toggleBlock(user: User) {
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/admin/users/${user.id}/block`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isBlocked: !user.isBlocked }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update user");
      }

      await loadDashboard(token);

      setMessage(
        user.isBlocked
          ? "User unblocked successfully!"
          : "User blocked successfully!"
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  }

  if (loading) {
    return <main className="p-8">Loading admin dashboard...</main>;
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl space-y-10 bg-gray-50 p-6 text-gray-900">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      {error && <p className="text-red-700">{error}</p>}
      {message && <p className="text-green-800">{message}</p>}

      {/* Dashboard Statistics */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">
          Dashboard Statistics
        </h2>

        {stats && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Total Users", stats.totalUsers],
              ["Customers", stats.totalCustomers],
              ["Sellers", stats.totalSellers],
              ["Total Products", stats.totalProducts],
              ["Total Orders", stats.totalOrders],
              [
                "Paid Revenue",
                `৳${stats.totalRevenue.toLocaleString()}`,
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border border-gray-300 bg-white p-5 shadow-sm"
              >
                <p className="text-sm font-medium text-gray-700">
                  {label}
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {value}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* User Management */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">
          User Management
        </h2>

        <div className="overflow-x-auto rounded-xl border border-gray-300 bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-gray-100 text-gray-900">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-gray-200">
                  <td className="p-4 font-medium">{user.name}</td>
                  <td className="p-4">{user.email}</td>

                  <td className="p-4">
                    <select
                      value={user.role}
                      onChange={(e) =>
                        updateRole(user.id, e.target.value as User["role"])
                      }
                      className="rounded-lg border-2 border-gray-400 bg-white px-3 py-2 font-semibold text-gray-900"
                    >
                      <option value="CUSTOMER">CUSTOMER</option>
                      <option value="SELLER">SELLER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>

                  <td className="p-4">
                    <span
                      className={
                        user.isBlocked
                          ? "font-semibold text-red-700"
                          : "font-semibold text-green-800"
                      }
                    >
                      {user.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </td>

                  <td className="p-4">
                    <button
                      onClick={() => toggleBlock(user)}
                      className={
                        user.isBlocked
                          ? "rounded bg-green-700 px-3 py-2 text-white hover:bg-green-800"
                          : "rounded bg-red-600 px-3 py-2 text-white hover:bg-red-700"
                      }
                    >
                      {user.isBlocked ? "Unblock" : "Block"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* All Orders and Payments */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">
          All Orders & Payments
        </h2>

        {orders.length === 0 && <p>No orders found.</p>}

        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-xl border border-gray-300 bg-white p-5 text-gray-900 shadow-sm"
            >
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h3 className="font-bold">
                    Order #{order.id.slice(0, 8)}
                  </h3>

                  <p className="mt-1 text-sm text-gray-700">
                    Customer: {order.customer.name} ({order.customer.email})
                  </p>

                  <p className="mt-1 text-sm text-gray-700">
                    Date: {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <span className="h-fit rounded-lg bg-blue-100 px-3 py-2 font-semibold text-blue-900">
                  {order.status}
                </span>
              </div>

              <div className="my-4 space-y-2">
                {order.items.map((item) => (
                  <p key={item.id} className="text-sm text-gray-900">
                    {item.product.name} × {item.quantity}
                  </p>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-4">
                <p className="font-bold">
                  Order Total: ৳{Number(order.total).toLocaleString()}
                </p>

                <p className="mt-2">
                  Payment Status:{" "}
                  <span className="font-semibold text-gray-900">
                    {order.payment?.status || "N/A"}
                  </span>
                </p>

                <p className="mt-1 text-sm text-gray-700">
                  Provider: {order.payment?.provider || "N/A"}
                </p>

                <p className="mt-1 text-sm text-gray-700">
                  Transaction ID: {order.payment?.transactionId || "N/A"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
