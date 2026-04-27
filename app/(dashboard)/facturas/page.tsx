"use client";

import { useState } from "react";
import FacturasCrear from "@/components/facturas/FacturasCrear";
import FacturasEstado from "@/components/facturas/FacturasEstado";

export default function FacturasPage() {
  const [view, setView] = useState<"crear" | "deudas">("crear");

  return (
    <div className="p-6 text-white">
      <h1 className="text-3xl font-bold mb-4">Facturas</h1>

      {/* 🔥 Tabs */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setView("crear")}
          className={`px-4 py-2 rounded ${
            view === "crear" ? "bg-blue-600" : "bg-gray-800"
          }`}
        >
          Nueva factura
        </button>

        <button
          onClick={() => setView("deudas")}
          className={`px-4 py-2 rounded ${
            view === "deudas" ? "bg-blue-600" : "bg-gray-800"
          }`}
        >
          Estado / Deudas
        </button>
      </div>

      {/* 🔥 Contenido */}
      {view === "crear" ? <FacturasCrear /> : <FacturasEstado />}
    </div>
  );
}