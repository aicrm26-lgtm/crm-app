"use client";

import { useEffect, useState } from "react";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
import { cajaService } from "@/services/caja.service";

function formatCOP(n: number) {
  return `$${n.toLocaleString("es-CO")}`;
}

export default function CajaPage() {
  const { user, perfil, loading } = useUser();
  const router = useRouter();
  const [ventas, setVentas] = useState<any[]>([]);
  const [seleccionadas, setSeleccionadas] = useState<string[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [marcando, setMarcando] = useState(false);
  const [filtroFecha, setFiltroFecha] = useState("");

  const esVendedor = perfil?.rol === "vendedor";
  const esAdmin = ["admin", "superadmin"].includes(perfil?.rol || "");

  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/login"); return; }
    if (perfil?.rol === "cobrador") { router.replace("/clientes"); return; }
    load();
  }, [user, perfil, loading]);

  const load = async () => {
    setLoadingData(true);
    try {
      if (esVendedor) {
        const data = await cajaService.getMisPendientes();
        setVentas(data);
      } else {
        const data = await cajaService.getResumenContado(
          filtroFecha ? { fecha: filtroFecha } : undefined
        );
        setVentas(data);
      }
    } catch {
      setLoadingData(false);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (perfil) load();
  }, [filtroFecha, perfil]);

  const toggleSeleccion = (id: string) => {
    setSeleccionadas((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleTodos = () => {
    const pendientes = ventas.filter((v) => v.estado_caja !== "entregado").map((v) => v.id);
    setSeleccionadas(seleccionadas.length === pendientes.length ? [] : pendientes);
  };

  const handleMarcarEntregado = async () => {
    if (seleccionadas.length === 0) return;
    setMarcando(true);
    try {
      await cajaService.marcarEntregado(seleccionadas);
      setSeleccionadas([]);
      load();
    } catch (err: any) {
      alert(err?.message || "Error");
    } finally {
      setMarcando(false);
    }
  };

  if (loading || !user) return null;

  const totalPendiente = ventas
    .filter((v) => v.estado_caja !== "entregado")
    .reduce((sum, v) => sum + (v.total || 0), 0);

  const totalSeleccionado = ventas
    .filter((v) => seleccionadas.includes(v.id))
    .reduce((sum, v) => sum + (v.total || 0), 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Caja</h1>
          <p className="text-blue-300/50 text-sm mt-1">
            {esVendedor
              ? "Ventas de contado que debes entregar"
              : "Control de entregas de efectivo por vendedor"}
          </p>
        </div>

        {/* KPI */}
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl px-6 py-3 text-center">
          <p className="text-amber-300/60 text-xs uppercase tracking-wider">
            {esVendedor ? "Debes entregar" : "Total pendiente"}
          </p>
          <p className="text-amber-300 font-bold text-2xl font-mono">{formatCOP(totalPendiente)}</p>
        </div>
      </div>

      {/* Filtros — solo admin */}
      {esAdmin && (
        <div className="flex gap-3 flex-wrap">
          <input
            type="date"
            value={filtroFecha}
            onChange={(e) => setFiltroFecha(e.target.value)}
            className="bg-[#060f1e] border border-blue-900/50 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
          />
          {filtroFecha && (
            <button
              onClick={() => setFiltroFecha("")}
              className="text-xs text-blue-400 hover:text-blue-300 border border-blue-800 px-3 py-2 rounded-xl"
            >
              Limpiar
            </button>
          )}

          {seleccionadas.length > 0 && (
            <button
              onClick={handleMarcarEntregado}
              disabled={marcando}
              className="px-4 py-2 bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/50 rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
            >
              {marcando ? "Marcando..." : `Marcar como entregado (${formatCOP(totalSeleccionado)})`}
            </button>
          )}
        </div>
      )}

      {/* Tabla */}
      <div className="rounded-2xl border border-blue-900/40 overflow-x-auto">
        <table className="min-w-full text-sm whitespace-nowrap">
          <thead>
            <tr className="bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/70 uppercase text-xs tracking-wider">
              {esAdmin && (
                <th className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={seleccionadas.length > 0 && seleccionadas.length === ventas.filter((v) => v.estado_caja !== "entregado").length}
                    onChange={toggleTodos}
                    className="rounded"
                  />
                </th>
              )}
              <th className="px-4 py-3 text-left">Fecha</th>
              {esAdmin && <th className="px-4 py-3 text-left">Vendedor</th>}
              <th className="px-4 py-3 text-left">Cliente</th>
              <th className="px-4 py-3 text-right">Monto</th>
              <th className="px-4 py-3 text-center">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-blue-900/40">
            {loadingData ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-blue-400/40 bg-[#060f1e]">
                  Cargando...
                </td>
              </tr>
            ) : ventas.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-blue-400/40 bg-[#060f1e]">
                  {esVendedor ? "Sin ventas de contado pendientes — ¡al día!" : "Sin ventas de contado"}
                </td>
              </tr>
            ) : (
              ventas.map((v, i) => {
                const entregado = v.estado_caja === "entregado";
                return (
                  <tr
                    key={v.id}
                    className={`${i % 2 === 0 ? "bg-[#060f1e]" : "bg-[#071222]"} hover:bg-[#0e2040] transition-colors ${entregado ? "opacity-50" : ""}`}
                  >
                    {esAdmin && (
                      <td className="px-4 py-3 text-center">
                        {!entregado && (
                          <input
                            type="checkbox"
                            checked={seleccionadas.includes(v.id)}
                            onChange={() => toggleSeleccion(v.id)}
                          />
                        )}
                      </td>
                    )}
                    <td className="px-4 py-3 text-blue-300/60 text-xs">
                      {new Date(v.created_at).toLocaleDateString("es-CO", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    {esAdmin && (
                      <td className="px-4 py-3 text-blue-300/70 text-xs font-mono">
                        {v.vendedor_id?.slice(0, 8)}…
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <p className="text-white font-medium">{v.clientes?.nombre || "—"}</p>
                      <p className="text-blue-300/40 text-xs font-mono">CC {v.clientes?.cedula || "—"}</p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-amber-400 font-bold font-mono">{formatCOP(v.total)}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {entregado ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" /> Entregado
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse inline-block" /> Pendiente
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
