
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type AuthUser = {
  role: string;
  name?: string;
  email?: string;
};

export default function Navbar() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    function checkAuth() {
      const token = localStorage.getItem("token");
      const savedUser = localStorage.getItem("user");

      if (token && savedUser) {
        try {
          setAuthUser(JSON.parse(savedUser));
        } catch {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setAuthUser(null);
        }
      } else {
        setAuthUser(null);
      }

      setAuthChecked(true);
    }

    checkAuth();

    window.addEventListener("auth-change", checkAuth);

    return () => {
      window.removeEventListener("auth-change", checkAuth);
    };
  }, []);

  function getDashboardLink() {
    if (authUser?.role === "ADMIN") return "/admin";
    if (authUser?.role === "SELLER") return "/seller";
    return "/customer";
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setAuthUser(null);
    window.dispatchEvent(new Event("auth-change"));
    window.location.href = "/";
  }

  return (
    <nav className="sticky top-0 z-50 flex flex-col gap-4 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <Link href="/" className="text-2xl font-bold text-blue-600">
        ShopSphere
      </Link>

      <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-medium text-gray-700 sm:gap-5">
        <Link href="/" className="hover:text-blue-600">
          Home
        </Link>

        <Link href="/cart" className="hover:text-blue-600">
          Cart
        </Link>

        {authChecked && (
          authUser ? (
            <>
              <Link href={getDashboardLink()} className="hover:text-blue-600">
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
    </nav>
  );
}
