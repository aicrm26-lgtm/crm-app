"use client";

import { useRouter } from "next/navigation";
import { auth } from "@/lib/auth";

export default function Sidebar() {
  const router = useRouter();

  const handleLogout = () => {
    auth.logout();
    router.push("/login");
  };

  return (
    <aside className="w-64 bg-black text-white p-4">
      <h2 className="text-lg font-bold mb-6">
        CRM
      </h2>

      <nav className="space-y-2">
        <div>Dashboard</div>
        <div>Clientes</div>
        <div>Cartera</div>
        <div>Pagos</div>
      </nav>

      <button
        onClick={handleLogout}
        className="mt-6 text-sm bg-white text-black px-3 py-1 rounded"
      >
        Cerrar sesión
      </button>
    </aside>
  );
}