
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function PaymentResultPage() {
  const router = useRouter();
  const [success, setSuccess] = useState<boolean | null>(null);
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isSuccess = params.get("status") === "success";

    setSuccess(isSuccess);
    setOrderId(params.get("orderId") || "");

    if (isSuccess) {
      localStorage.removeItem("cart");
    }
  }, []);


  if (success === null) {
  return <p className="mt-20 text-center">Checking payment status...</p>;
}


  return (
    <main className="mx-auto mt-20 max-w-xl p-8 text-center">
      <h1 className={`mb-4 text-3xl font-bold ${success ? "text-green-700" : "text-red-600"}`}>
        {success ? "Payment Successful!" : "Payment Failed"}
      </h1>

      <p className="mb-6">
        {success
          ? "Your payment has been verified and your order is confirmed."
          : "Your payment could not be completed. You can try again."}
      </p>

      {success && orderId && (
        <p className="mb-6 break-all text-sm">Order ID: {orderId}</p>
      )}

      <button
        onClick={() => router.push(success ? "/orders" : "/cart")}
        className="rounded bg-black px-6 py-3 text-white"
      >
        {success ? "View My Orders" : "Back to Cart"}
      </button>
    </main>
  );
}
