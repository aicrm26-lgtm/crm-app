"use client";

import { useEffect, useState } from "react";
import { deudaService } from "@/services/cartera.service";
import DeudaTable from "@/components/deudas/deuda-table";
import DeudaPagoModal from "@/components/deudas/deuda-pago-modal";
import DeudaDetalleModal from "@/components/deudas/deuda-detalle-modal";
import { useUser } from "@/hooks/useUser";

interface Props {
  clienteId?: string | null;
}

function fmt(n: number) {
  return Math.round(n).toLocaleString("es-CO");
}

export default function FacturasEstado({ clienteId }: Props = {}) {
  const [deudas, setDeudas] = useState<any[]>([]);
  const [cuotaSeleccionada, setCuotaSeleccionada] = useState<any>(null);
  const [ventaSeleccionada, setVentaSeleccionada] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [filtroKpi, setFiltroKpi] = useState<"mora" | "alDia" | null>(null);
  const [filtroTipo, setFiltroTipo] = useState<"credito" | "contado" | "todos">("credito");
  const { user, perfil } = useUser();
  const mostrarKpis = perfil?.rol === "cobrador";

  const load = async () => {
    try {
      const data = await deudaService.getAll({ tipo: filtroTipo });
      setDeudas(data);
      return data;
    } catch (err) {
      console.error("ERROR CARGANDO DEUDAS:", err);
      return [];
    }
  };

  useEffect(() => {
    if (!user) return;
    load();
  }, [user, filtroTipo]);

  const deudasFiltradas = deudas.filter((d) => {
    if (clienteId) return d.cliente_id === clienteId;

    // filtro KPI
    if (filtroKpi) {
      const total = d.cuotas_pagadas + d.cuotas_pendientes;
      const ratio = total > 0 ? d.cuotas_pagadas / total : 1;
      if (filtroKpi === "mora" && ratio >= 0.3) return false;
      if (filtroKpi === "alDia" && ratio < 0.6) return false;
    }

    if (!search) return true;
    const q = search.toLowerCase();
    return (
      `${d.cliente_nombre} ${d.cliente_cedula || ""}`.toLowerCase().includes(q) ||
      (d.numero_factura && String(d.numero_factura).toLowerCase().includes(q)) ||
      (d.cliente_telefono && String(d.cliente_telefono).includes(q))
    );
  });

  // KPIs calculados del total (no del filtro)
  const totalPorCobrar = deudas.reduce((acc, d) => acc + d.saldo, 0);
  const totalCobrado   = deudas.reduce((acc, d) => acc + d.total_pagado, 0);
  const enMora         = deudas.filter((d) => {
    const total = d.cuotas_pagadas + d.cuotas_pendientes;
    return total > 0 && d.cuotas_pagadas / total < 0.3;
  }).length;
  const alDia = deudas.filter((d) => {
    const total = d.cuotas_pagadas + d.cuotas_pendientes;
    return total > 0 && d.cuotas_pagadas / total >= 0.6;
  }).length;

  if (!user) return null;

  return (
    <div className="space-y-5">

      {/* KPIs — solo cuando no hay filtro de cliente específico y no es vendedor */}
      {mostrarKpis && !clienteId && deudas.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {/* Por cobrar — limpia filtro */}
          <button
            onClick={() => setFiltroKpi(null)}
            className={`text-left rounded-2xl border px-5 py-4 transition-all ${
              filtroKpi === null
                ? "border-blue-500 bg-blue-600/20 ring-1 ring-blue-500/40"
                : "border-blue-900/40 bg-gradient-to-br from-[#071222] to-[#060f1e] hover:border-blue-700"
            }`}
          >
            <p className="text-blue-300/50 text-xs uppercase tracking-wider mb-1">Por cobrar</p>
            <p className="text-2xl font-extrabold text-red-400">${fmt(totalPorCobrar)}</p>
            <p className="text-blue-300/40 text-xs mt-0.5">{deudas.length} facturas activas</p>
          </button>

          {/* Cobrado */}
          <div className="rounded-2xl border border-blue-900/40 bg-gradient-to-br from-[#071222] to-[#060f1e] px-5 py-4">
            <p className="text-blue-300/50 text-xs uppercase tracking-wider mb-1">Cobrado</p>
            <p className="text-2xl font-extrabold text-emerald-400">${fmt(totalCobrado)}</p>
            <p className="text-blue-300/40 text-xs mt-0.5">en pagos recibidos</p>
          </div>

          {/* En mora */}
          <button
            onClick={() => setFiltroKpi(filtroKpi === "mora" ? null : "mora")}
            className={`text-left rounded-2xl border px-5 py-4 transition-all ${
              filtroKpi === "mora"
                ? "border-red-500 bg-red-600/20 ring-1 ring-red-500/40"
                : "border-red-900/30 bg-gradient-to-br from-[#1a0707] to-[#060f1e] hover:border-red-700"
            }`}
          >
            <p className="text-red-300/50 text-xs uppercase tracking-wider mb-1">En mora</p>
            <p className="text-2xl font-extrabold text-red-400">{enMora}</p>
            <p className="text-blue-300/40 text-xs mt-0.5">{filtroKpi === "mora" ? "✕ Quitar filtro" : "clic para filtrar"}</p>
          </button>

          {/* Al día */}
          <button
            onClick={() => setFiltroKpi(filtroKpi === "alDia" ? null : "alDia")}
            className={`text-left rounded-2xl border px-5 py-4 transition-all ${
              filtroKpi === "alDia"
                ? "border-emerald-500 bg-emerald-600/20 ring-1 ring-emerald-500/40"
                : "border-emerald-900/30 bg-gradient-to-br from-[#071a0f] to-[#060f1e] hover:border-emerald-700"
            }`}
          >
            <p className="text-emerald-300/50 text-xs uppercase tracking-wider mb-1">Al día</p>
            <p className="text-2xl font-extrabold text-emerald-400">{alDia}</p>
            <p className="text-blue-300/40 text-xs mt-0.5">{filtroKpi === "alDia" ? "✕ Quitar filtro" : "clic para filtrar"}</p>
          </button>
        </div>
      )}

      {/* Filtro tipo */}
      {!clienteId && (
        <div className="flex gap-2">
          {(["credito", "contado", "todos"] as const).map((t) => (
            <button
              key={t}
              onClick={() => { setFiltroTipo(t); setFiltroKpi(null); }}
              className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-colors capitalize ${
                filtroTipo === t
                  ? "bg-blue-600 text-white"
                  : "bg-blue-600/10 border border-blue-800 text-blue-300 hover:bg-blue-600/20"
              }`}
            >
              {t === "credito" ? "Crédito" : t === "contado" ? "Contado" : "Todos"}
            </button>
          ))}
        </div>
      )}

      {/* Buscador */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400/60 text-sm">🔍</span>
        <input
          placeholder="Buscar cliente, cédula, teléfono o # factura..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#071222] border border-blue-900/60 text-white placeholder-blue-400/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all text-sm"
        />
      </div>

      <DeudaTable
        deudas={deudasFiltradas}
        onVerDetalle={(id) => {
          const venta = deudas.find((d) => d.id === id);
          setVentaSeleccionada(venta);
        }}
        onAbonar={(cuota) => setCuotaSeleccionada(cuota)}
      />

      {ventaSeleccionada && (
        <DeudaDetalleModal
          venta={ventaSeleccionada}
          onClose={() => setVentaSeleccionada(null)}
          onAbonar={(cuota) => {
            setVentaSeleccionada(null);
            setCuotaSeleccionada({ ...cuota, venta_id: ventaSeleccionada.id });
          }}
        />
      )}

      {cuotaSeleccionada && (
        <DeudaPagoModal
          cuota={cuotaSeleccionada}
          onClose={() => setCuotaSeleccionada(null)}
          onConfirm={async (monto, metodo, comprobanteUrl) => {
            try {
              await deudaService.pagarCuota(
                cuotaSeleccionada.id,
                cuotaSeleccionada.venta_id,
                monto,
                metodo,
                comprobanteUrl
              );
              const fresh = await load();
              setCuotaSeleccionada(null);
              // refrescar el modal de detalle si está abierto
              if (ventaSeleccionada) {
                const updated = fresh.find((d: any) => d.id === ventaSeleccionada.id);
                if (updated) setVentaSeleccionada(updated);
              }
            } catch (err) {
              console.error("Error pagando:", err);
              alert("Error al pagar ❌");
            }
          }}
        />
      )}
    </div>
  );
}
