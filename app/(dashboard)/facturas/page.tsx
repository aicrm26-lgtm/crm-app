"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import FacturasCrear from "@/components/facturas/FacturasCrear";
import FacturasEstado from "@/components/facturas/FacturasEstado";
import { useUser } from "@/hooks/useUser";

function FacturasContent() {
  const searchParams = useSearchParams();
  const { perfil, loading } = useUser();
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

  if (loading) return null;

  const titulo = esCobrador ? "Cobros" : "Facturas";

  return (
    <div className="p-6 space-y-6">

      {/* Header */}
      <div className="relative rounded-2xl overflow-hidden border border-blue-900/40 bg-gradient-to-br from-[#071222] via-[#0a1a35] to-[#060f1e] p-8">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-64 h-32 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative text-center">
          <p className="text-blue-400/60 text-xs font-semibold uppercase tracking-widest mb-1">Lion Heart Capital</p>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">{titulo}</h1>
          <p className="text-blue-300/50 text-sm mt-2">
            {esCobrador ? "Gestiona los cobros y abonos de tus clientes" : "Crea y gestiona las facturas de crédito"}
          </p>
        </div>
      </div>

      {/* Tabs */}
      {!esCobrador && (
        <div className="flex gap-3">
          <button
            onClick={() => setView("crear")}
            className={`px-5 py-2 rounded-xl text-sm font-semibold transition-colors ${
              view === "crear"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40"
                : "bg-blue-600/10 border border-blue-800 text-blue-300 hover:bg-blue-600/20"
            }`}
          >
            Nueva factura
          </button>
          <button
            onClick={() => { setClienteIdFiltro(null); setClienteNombreFiltro(null); setView("deudas"); }}
            className={`px-5 py-2 rounded-xl text-sm font-semibold transition-colors ${
              view === "deudas"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40"
                : "bg-blue-600/10 border border-blue-800 text-blue-300 hover:bg-blue-600/20"
            }`}
          >
            Estado / Deudas
          </button>
        </div>
      )}

      {/* Filtro cliente activo */}
      {clienteNombreFiltro && view === "deudas" && (
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-blue-600/10 border border-blue-500/30 w-fit">
          <p className="text-sm text-blue-300">
            Historial de: <span className="font-bold text-white">{clienteNombreFiltro}</span>
          </p>
          <button
            onClick={() => { setClienteIdFiltro(null); setClienteNombreFiltro(null); }}
            className="text-xs text-red-400 hover:text-red-300 transition-colors"
          >
            ✕ Limpiar
          </button>
        </div>
      )}

      {/* Contenido */}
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
