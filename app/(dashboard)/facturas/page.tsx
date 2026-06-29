"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import FacturasCrear from "@/components/facturas/FacturasCrear";
import FacturasEstado from "@/components/facturas/FacturasEstado";
import { useUser } from "@/hooks/useUser";

function FacturasContent() {
  const searchParams = useSearchParams();
  const { perfil } = useUser();
  const esCobrador = perfil?.rol === "cobrador";

  const [view, setView] = useState<"crear" | "deudas">("crear");
  const [clienteIdFiltro, setClienteIdFiltro] = useState<string | null>(null);
  const [clienteNombreFiltro, setClienteNombreFiltro] = useState<string | null>(null);

  useEffect(() => {
    const clienteId = searchParams.get("clienteId");
    const clienteNombre = searchParams.get("clienteNombre");
    if (clienteId) {
      setClienteIdFiltro(clienteId);
      setClienteNombreFiltro(clienteNombre);
      setView("deudas");
    } else if (esCobrador) {
      setView("deudas");
    }
  }, [searchParams, esCobrador]);

  const handleVerFacturasCliente = (clienteId: string, clienteNombre: string) => {
    setClienteIdFiltro(clienteId);
    setClienteNombreFiltro(clienteNombre);
    setView("deudas");
  };

  return (
    <div className="p-6 text-white">
      <h1 className="text-3xl font-bold mb-4">
        {esCobrador ? "Cobros" : "Facturas"}
      </h1>

      <div className="flex gap-4 mb-6">
        {!esCobrador && (
          <button
            onClick={() => setView("crear")}
            className={`px-4 py-2 rounded ${view === "crear" ? "bg-blue-600" : "bg-gray-800"}`}
          >
            Nueva factura
          </button>
        )}
        <button
          onClick={() => { setClienteIdFiltro(null); setClienteNombreFiltro(null); setView("deudas"); }}
          className={`px-4 py-2 rounded ${view === "deudas" ? "bg-blue-600" : "bg-gray-800"}`}
        >
          Estado / Deudas
        </button>
      </div>

      {clienteNombreFiltro && view === "deudas" && (
        <div className="flex items-center gap-3 mb-4">
          <p className="text-sm text-blue-400">
            Historial de: <span className="font-bold text-white">{clienteNombreFiltro}</span>
          </p>
          <button
            onClick={() => { setClienteIdFiltro(null); setClienteNombreFiltro(null); }}
            className="text-xs text-red-400 hover:text-red-300 underline"
          >
            Ver todos
          </button>
        </div>
      )}

      {view === "crear"
        ? <FacturasCrear onVerFacturasCliente={handleVerFacturasCliente} />
        : <FacturasEstado clienteId={clienteIdFiltro} />
      }
    </div>
  );
}

export default function FacturasPage() {
  return (
    <Suspense fallback={<div className="p-6 text-white">Cargando...</div>}>
      <FacturasContent />
    </Suspense>
  );
}
