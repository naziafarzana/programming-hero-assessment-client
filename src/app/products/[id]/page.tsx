
import { Suspense } from "react";
import ProductDetailsClient from "./ProductDetailsClient";

export default function ProductDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gray-50 px-6 py-16 text-center text-gray-600">
          Loading product details...
        </main>
      }
    >
      <ProductDetailsClient />
    </Suspense>
  );
}
