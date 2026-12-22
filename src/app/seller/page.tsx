
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number | string;
  stock: number;
  seller: { id: string; name: string };
};

type Order = {
  id: string;
  total: number | string;
  status: string;
  createdAt: string;
  customer: { name: string; email: string };
  items: {
    id: string;
    quantity: number;
    product: { name: string };
  }[];
  payment: { status: string } | null;
};

export default function SellerDashboard() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadDashboard(authToken: string) {
    const [meResponse, productsResponse, ordersResponse] =
      await Promise.all([
        fetch(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
        fetch(`${API_URL}/api/products`),
        fetch(`${API_URL}/api/orders/seller-orders`, {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
      ]);

    const meData = await meResponse.json();
    const productsData = await productsResponse.json();
    const ordersData = await ordersResponse.json();

    if (!meResponse.ok || !productsResponse.ok || !ordersResponse.ok) {
      throw new Error("Could not load dashboard data.");
    }

    if (meData.user.role !== "SELLER" && meData.user.role !== "ADMIN") {
      router.push("/");
      return;
    }

    setProducts(
      productsData.products.filter(
        (product: Product) => product.seller.id === meData.user.id
      )
    );

    setOrders(ordersData.orders);
  }

  useEffect(() => {
    const authToken = localStorage.getItem("token");

    if (!authToken) {
      router.push("/login?redirect=%2Fseller");
      return;
    }

    setToken(authToken);

    loadDashboard(authToken)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [router]);

  function resetForm() {
    setName("");
    setDescription("");
    setPrice("");
    setStock("");
    setEditingId("");
  }

  async function saveProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        editingId
          ? `${API_URL}/api/products/${editingId}`
          : `${API_URL}/api/products`,
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name,
            description,
            price: Number(price),
            stock: Number(stock),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save product");
      }

      await loadDashboard(token);
      setMessage(editingId ? "Product updated!" : "Product created!");
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  function editProduct(product: Product) {
    setEditingId(product.id);
    setName(product.name);
    setDescription(product.description);
    setPrice(String(product.price));
    setStock(String(product.stock));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteProduct(productId: string) {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/products/${productId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete product");
      }

      await loadDashboard(token);
      setMessage("Product deleted successfully!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  async function updateOrderStatus(orderId: string, status: string) {
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update order");
      }

      await loadDashboard(token);
      setMessage("Order status updated!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  }

  const totalProducts = products.length;
  const totalOrders = orders.length;
  const deliveredOrders = orders.filter(
    (order) => order.status === "DELIVERED"
  ).length;

  if (loading) return <main className="p-8">Loading dashboard...</main>;

  return (
    <main className="mx-auto min-h-screen max-w-6xl space-y-10 bg-gray-50 p-6 text-gray-900">
      <h1 className="text-3xl font-bold">Seller Dashboard</h1>

      {error && <p className="text-red-600">{error}</p>}
      {message && <p className="text-green-700">{message}</p>}

      <section>
        <h2 className="mb-4 text-xl font-bold">Overview</h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-600">
              Total Products
            </p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {totalProducts}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-600">
              Total Orders
            </p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {totalOrders}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-600">
              Delivered Orders
            </p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {deliveredOrders}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border bg-white p-6">
        <h2 className="mb-5 text-xl font-bold">
          {editingId ? "Edit Product" : "Add New Product"}
        </h2>

        <form onSubmit={saveProduct} className="grid gap-4">
          <input
            className="rounded border p-3"
            placeholder="Product name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
          />

          <textarea
            className="rounded border p-3"
            placeholder="Product description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            minLength={5}
          />

          <input
            className="rounded border p-3"
            type="number"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            min="0.01"
            step="0.01"
          />

          <input
            className="rounded border p-3"
            type="number"
            placeholder="Stock"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            required
            min="0"
            step="1"
          />

          <div className="flex gap-3">
            <button className="rounded bg-blue-600 px-5 py-3 text-white">
              {editingId ? "Update Product" : "Add Product"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded border px-5 py-3"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">My Products</h2>

        {products.length === 0 && <p>No products found.</p>}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <div key={product.id} className="rounded-xl border bg-white p-5">
              <h3 className="font-bold">{product.name}</h3>
              <p className="my-2 text-sm text-gray-600">
                {product.description}
              </p>
              <p>Price: ৳{Number(product.price).toLocaleString()}</p>
              <p>Stock: {product.stock}</p>

              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => editProduct(product)}
                  className="rounded bg-blue-600 px-4 py-2 text-white"
                >
                  Edit
                </button>

                <button
                  onClick={() => deleteProduct(product.id)}
                  className="rounded bg-red-600 px-4 py-2 text-white"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">My Orders</h2>

        {orders.length === 0 && <p>No orders found.</p>}

        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl border bg-white p-5">
              <p className="font-semibold">
                Order #{order.id.slice(0, 8)}
              </p>

              <p className="mt-2 text-sm text-gray-600">
                Customer: {order.customer.name} ({order.customer.email})
              </p>

              {order.items.map((item) => (
                <p key={item.id} className="mt-2 text-sm">
                  {item.product.name} × {item.quantity}
                </p>
              ))}

              <p className="mt-2 font-semibold">
                Total: ৳{Number(order.total).toLocaleString()}
              </p>

              <p className="mt-1 text-sm">
                Payment: {order.payment?.status || "N/A"}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="text-sm">Status: {order.status}</span>

                <select
                  value={order.status}
                  onChange={(e) =>
                    updateOrderStatus(order.id, e.target.value)
                  }
                  className="rounded border p-2"
                  disabled={["DELIVERED", "CANCELLED"].includes(order.status)}
                >
                  <option value="PENDING" disabled>
                    PENDING
                  </option>
                  <option value="PROCESSING">PROCESSING</option>
                  <option value="SHIPPED">SHIPPED</option>
                  <option value="DELIVERED">DELIVERED</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
