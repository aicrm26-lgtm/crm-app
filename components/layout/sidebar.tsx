"use client";

import { useRouter, usePathname } from "next/navigation";

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const linkClass = (path: string) =>
    `block px-4 py-2 rounded-lg cursor-pointer ${
      pathname === path
        ? "bg-blue-600 text-white"
        : "text-gray-300 hover:bg-gray-800"
    }`;

  return (
    <aside className="w-64 bg-black text-white p-4 flex flex-col justify-between">
      <div>
        <h2 className="text-xl font-bold mb-6">
          Lion Heart
        </h2>

        <nav className="space-y-2">
          <div
            onClick={() => router.push("/clientes")}
            className={linkClass("/clientes")}
          >
            Clientes
          </div>

          <div
            onClick={() => router.push("/deudas")}
            className={linkClass("/deudas")}
          >
            Deudas
          </div>
        </nav>
      </div>

      <button
        onClick={() => {
          localStorage.removeItem("user");
          router.push("/login");
        }}
        className="mt-6 bg-red-600 py-2 rounded-lg hover:bg-red-700"
      >
        Cerrar sesión
      </button>
    </aside>
  );
}