"use client";

import { useEffect, useState } from "react";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
import { cajaService } from "@/services/caja.service";

function fmt(n: number) {
  return `$${Math.round(n).toLocaleString("es-CO")}`;
}

function fecha(s: string) {
  return new Date(s).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" });
}

// ─── Modal liquidación ───────────────────────────────────────────────────────
function ModalLiquidacion({ cobrador, pendiente, onClose, onConfirm }: {
  cobrador: any; pendiente: number;
  onClose: () => void;
  onConfirm: (monto: number, notas: string) => Promise<void>;
}) {
  const [monto, setMonto] = useState(Math.round(pendiente));
  const [notas, setNotas] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#060f1e] border border-blue-900/60 rounded-2xl w-full max-w-md shadow-2xl">
        <div className="px-6 pt-6 pb-4 border-b border-blue-900/40">
          <p className="text-blue-300/50 text-xs uppercase tracking-wider mb-1">Registrar recepción</p>
          <h2 className="text-white text-xl font-bold">{cobrador.cobrador_nombre || cobrador.cobrador_email}</h2>
          <p className="text-blue-300/40 text-xs mt-0.5">Pendiente: <span className="text-amber-400 font-semibold">{fmt(pendiente)}</span></p>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="text-blue-300/60 text-xs uppercase tracking-wider block mb-1.5">Monto recibido</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300/40 font-bold">$</span>
              <input
                type="number"
                value={monto}
                onChange={(e) => setMonto(Number(e.target.value))}
                className="w-full pl-8 pr-4 py-3 bg-[#071222] border border-blue-900/60 rounded-xl text-white text-lg font-bold focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="text-blue-300/60 text-xs uppercase tracking-wider block mb-1.5">Notas (opcional)</label>
            <input
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Ej: Entrega semana 26"
              className="w-full px-4 py-2.5 bg-[#071222] border border-blue-900/60 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 placeholder-blue-400/30"
            />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-blue-900/40 flex justify-between">
          <button onClick={onClose} className="text-blue-400/50 hover:text-blue-300 text-sm">Cancelar</button>
          <button
            disabled={loading || monto <= 0}
            onClick={async () => { setLoading(true); try { await onConfirm(monto, notas); } finally { setLoading(false); } }}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold rounded-xl text-sm transition-colors"
          >
            {loading ? "Registrando..." : `Confirmar ${fmt(monto)}`}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Vista cobrador ──────────────────────────────────────────────────────────
function VistaCobrador({ preloadedData, hideKpis }: { preloadedData?: any; hideKpis?: boolean } = {}) {
  const [data, setData] = useState<any>(preloadedData || null);
  const [tab, setTab] = useState<"cobros" | "liquidaciones">("cobros");

  useEffect(() => {
    if (!preloadedData) cajaService.getMiCajaCobrador().then(setData).catch(console.error);
  }, []);

  if (!data) return <div className="text-blue-400/40 text-sm">Cargando...</div>;

  return (
    <div className="space-y-6">
      {!hideKpis && <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl px-6 py-4">
          <p className="text-amber-300/60 text-xs uppercase tracking-wider mb-1">Por entregar</p>
          <p className="text-amber-300 font-bold text-2xl font-mono">{fmt(data.pendiente)}</p>
          <p className="text-amber-300/40 text-xs mt-0.5">efectivo acumulado</p>
        </div>
        <div className="bg-[#071222] border border-blue-900/40 rounded-2xl px-6 py-4">
          <p className="text-blue-300/50 text-xs uppercase tracking-wider mb-1">Total cobrado</p>
          <p className="text-white font-bold text-2xl font-mono">{fmt(data.totalCobrado)}</p>
          <p className="text-blue-300/40 text-xs mt-0.5">{data.pagos.length} cobros</p>
        </div>
        <div className="bg-emerald-900/20 border border-emerald-800/30 rounded-2xl px-6 py-4">
          <p className="text-emerald-300/50 text-xs uppercase tracking-wider mb-1">Ya entregado</p>
          <p className="text-emerald-400 font-bold text-2xl font-mono">{fmt(data.totalLiquidado)}</p>
          <p className="text-blue-300/40 text-xs mt-0.5">{data.liquidaciones.length} liquidaciones</p>
        </div>
      </div>}

      <div className="flex gap-2">
        {(["cobros", "liquidaciones"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === t ? "bg-blue-600 text-white" : "bg-blue-600/10 border border-blue-800 text-blue-300 hover:bg-blue-600/20"}`}
          >
            {t === "cobros" ? `Cobros (${data.pagos.length})` : `Liquidaciones (${data.liquidaciones.length})`}
          </button>
        ))}
      </div>

      {tab === "cobros" && (
        <div className="rounded-2xl border border-blue-900/40 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/70 uppercase text-xs tracking-wider">
                <th className="px-4 py-3 text-left">Fecha</th>
                <th className="px-4 py-3 text-left">Cliente</th>
                <th className="px-4 py-3 text-right">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-900/40">
              {data.pagos.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-8 text-center text-blue-400/40 bg-[#060f1e]">Sin cobros en efectivo registrados</td></tr>
              ) : data.pagos.map((p: any, i: number) => (
                <tr key={i} className={i % 2 === 0 ? "bg-[#060f1e]" : "bg-[#071222]"}>
                  <td className="px-4 py-3 text-blue-300/50 text-xs">{fecha(p.created_at)}</td>
                  <td className="px-4 py-3 text-white text-sm">{p.ventas?.clientes?.nombre || "—"}</td>
                  <td className="px-4 py-3 text-right text-amber-400 font-bold font-mono">{fmt(p.monto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "liquidaciones" && (
        <div className="rounded-2xl border border-blue-900/40 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/70 uppercase text-xs tracking-wider">
                <th className="px-4 py-3 text-left">Fecha</th>
                <th className="px-4 py-3 text-right">Monto entregado</th>
                <th className="px-4 py-3 text-left">Notas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-900/40">
              {data.liquidaciones.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-8 text-center text-blue-400/40 bg-[#060f1e]">Sin liquidaciones registradas aún</td></tr>
              ) : data.liquidaciones.map((l: any, i: number) => (
                <tr key={i} className={i % 2 === 0 ? "bg-[#060f1e]" : "bg-[#071222]"}>
                  <td className="px-4 py-3 text-blue-300/50 text-xs">{fecha(l.created_at)}</td>
                  <td className="px-4 py-3 text-right text-emerald-400 font-bold font-mono">{fmt(l.monto)}</td>
                  <td className="px-4 py-3 text-blue-300/50 text-xs">{l.notas || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Vista admin — cobradores ────────────────────────────────────────────────
function VistaCobradores({ onLiquidar }: { onLiquidar: (c: any) => void }) {
  const [cobradores, setCobradores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cajaService.getCajasCobradores().then(setCobradores).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-blue-400/40 text-sm">Cargando...</div>;

  const totalPendiente = cobradores.reduce((s, c) => s + Math.max(0, c.pendiente || 0), 0);

  return (
    <div className="space-y-6">
      {/* KPI */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl px-6 py-4 inline-block">
        <p className="text-amber-300/60 text-xs uppercase tracking-wider mb-1">Total pendiente cobradores</p>
        <p className="text-amber-300 font-bold text-2xl font-mono">{fmt(totalPendiente)}</p>
      </div>

      <div className="rounded-2xl border border-blue-900/40 overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/70 uppercase text-xs tracking-wider">
              <th className="px-4 py-3 text-left">Cobrador</th>
              <th className="px-4 py-3 text-right">Total cobrado</th>
              <th className="px-4 py-3 text-right">Ya liquidado</th>
              <th className="px-4 py-3 text-right">Pendiente</th>
              <th className="px-4 py-3 text-center">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-blue-900/40">
            {cobradores.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-blue-400/40 bg-[#060f1e]">Sin cobradores registrados</td></tr>
            ) : cobradores.map((c: any, i: number) => (
              <tr key={c.cobrador_id} className={i % 2 === 0 ? "bg-[#060f1e]" : "bg-[#071222]"}>
                <td className="px-4 py-3">
                  <p className="text-white font-medium">{c.cobrador_nombre || "—"}</p>
                  <p className="text-blue-300/40 text-xs">{c.cobrador_email}</p>
                </td>
                <td className="px-4 py-3 text-right text-blue-300/70 font-mono">{fmt(c.total_cobrado)}</td>
                <td className="px-4 py-3 text-right text-emerald-400 font-mono">{fmt(c.total_liquidado)}</td>
                <td className="px-4 py-3 text-right">
                  <span className={`font-bold font-mono ${c.pendiente > 0 ? "text-amber-400" : "text-blue-300/30"}`}>
                    {fmt(c.pendiente)}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  {c.pendiente > 0 ? (
                    <button
                      onClick={() => onLiquidar(c)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/50 transition-all"
                    >
                      Recibir efectivo
                    </button>
                  ) : (
                    <span className="text-blue-300/20 text-xs">Al día</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Página principal ────────────────────────────────────────────────────────
export default function CajaPage() {
  const { user, perfil, loading } = useUser();
  const router = useRouter();
  const [tab, setTab] = useState<"contado" | "cobradores">("contado");
  const [tabVendedor, setTabVendedor] = useState<"contado" | "efectivo">("efectivo");
  const [liquidandoCobrador, setLiquidandoCobrador] = useState<any>(null);

  const [ventas, setVentas] = useState<any[]>([]);
  const [cajaCobrador, setCajaCobrador] = useState<any>(null);
  const [seleccionadas, setSeleccionadas] = useState<string[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [marcando, setMarcando] = useState(false);
  const [filtroFecha, setFiltroFecha] = useState("");

  const esCobrador = perfil?.rol === "cobrador";
  const esVendedor = perfil?.rol === "vendedor";
  const esAdmin = ["admin", "superadmin"].includes(perfil?.rol || "");

  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/login"); return; }
    if (!esCobrador && !esVendedor && !esAdmin) { router.replace("/clientes"); return; }
    if (!esCobrador) loadContado();
    if (esVendedor) cajaService.getMiCajaCobrador().then(setCajaCobrador).catch(console.error);
  }, [user, perfil, loading]);

  useEffect(() => {
    if (perfil && !esCobrador) loadContado();
  }, [filtroFecha, perfil]);

  const loadContado = async () => {
    setLoadingData(true);
    try {
      if (esVendedor) {
        setVentas(await cajaService.getMisPendientes());
      } else {
        setVentas(await cajaService.getResumenContado(filtroFecha ? { fecha: filtroFecha } : undefined));
      }
    } finally {
      setLoadingData(false);
    }
  };

  const toggleSeleccion = (id: string) => {
    setSeleccionadas((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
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
      loadContado();
    } catch (err: any) {
      alert(err?.message || "Error");
    } finally {
      setMarcando(false);
    }
  };

  if (loading || !user) return null;

  if (esCobrador) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Mi Caja</h1>
          <p className="text-blue-300/50 text-sm mt-1">Efectivo cobrado pendiente de entregar</p>
        </div>
        <VistaCobrador />
      </div>
    );
  }

  if (esVendedor) {
    const totalContado = ventas.filter((v) => v.estado_caja !== "entregado").reduce((s, v) => s + (v.total || 0), 0);
    const totalEfectivo = cajaCobrador?.pendiente || 0;
    const totalEntregar = totalContado + totalEfectivo;

    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Mi Caja</h1>
          <p className="text-blue-300/50 text-sm mt-1">Efectivo pendiente de entregar al superadmin</p>
        </div>

        {/* KPI combinado */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl px-6 py-4">
            <p className="text-amber-300/60 text-xs uppercase tracking-wider mb-1">Total a entregar</p>
            <p className="text-amber-300 font-bold text-2xl font-mono">{fmt(totalEntregar)}</p>
            <p className="text-amber-300/40 text-xs mt-0.5">contado + cobros</p>
          </div>
          <div className="bg-[#071222] border border-blue-900/40 rounded-2xl px-6 py-4">
            <p className="text-blue-300/50 text-xs uppercase tracking-wider mb-1">Ventas contado</p>
            <p className="text-white font-bold text-2xl font-mono">{fmt(totalContado)}</p>
            <p className="text-blue-300/40 text-xs mt-0.5">{ventas.filter(v => v.estado_caja !== "entregado").length} pendientes</p>
          </div>
          <div className="bg-[#071222] border border-blue-900/40 rounded-2xl px-6 py-4">
            <p className="text-blue-300/50 text-xs uppercase tracking-wider mb-1">Cobros efectivo</p>
            <p className="text-white font-bold text-2xl font-mono">{fmt(totalEfectivo)}</p>
            <p className="text-blue-300/40 text-xs mt-0.5">{cajaCobrador?.pagos?.length || 0} abonos</p>
          </div>
        </div>

        {/* Tabs detalle */}
        <div className="flex gap-2">
          {(["efectivo", "contado"] as const).map((t) => (
            <button key={t} onClick={() => setTabVendedor(t)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tabVendedor === t ? "bg-blue-600 text-white" : "bg-blue-600/10 border border-blue-800 text-blue-300 hover:bg-blue-600/20"}`}
            >
              {t === "contado" ? "Ventas contado" : "Cobros en efectivo"}
            </button>
          ))}
        </div>

        {tabVendedor === "efectivo" && (cajaCobrador
          ? <VistaCobrador preloadedData={cajaCobrador} hideKpis />
          : <div className="text-blue-400/40 text-sm">Cargando...</div>
        )}

        {tabVendedor === "contado" && (
          <div className="rounded-2xl border border-blue-900/40 overflow-x-auto">
            <table className="min-w-full text-sm whitespace-nowrap">
              <thead>
                <tr className="bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/70 uppercase text-xs tracking-wider">
                  <th className="px-4 py-3 text-left">Fecha</th>
                  <th className="px-4 py-3 text-left">Cliente</th>
                  <th className="px-4 py-3 text-right">Monto</th>
                  <th className="px-4 py-3 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-900/40">
                {loadingData ? (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-blue-400/40 bg-[#060f1e]">Cargando...</td></tr>
                ) : ventas.length === 0 ? (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-blue-400/40 bg-[#060f1e]">Sin ventas de contado pendientes</td></tr>
                ) : ventas.map((v, i) => {
                  const entregado = v.estado_caja === "entregado";
                  return (
                    <tr key={v.id} className={`${i % 2 === 0 ? "bg-[#060f1e]" : "bg-[#071222]"} ${entregado ? "opacity-50" : ""}`}>
                      <td className="px-4 py-3 text-blue-300/60 text-xs">{fecha(v.created_at)}</td>
                      <td className="px-4 py-3">
                        <p className="text-white font-medium">{v.clientes?.nombre || "—"}</p>
                        <p className="text-blue-300/40 text-xs">CC {v.clientes?.cedula || "—"}</p>
                      </td>
                      <td className="px-4 py-3 text-right"><span className="text-amber-400 font-bold font-mono">{fmt(v.total)}</span></td>
                      <td className="px-4 py-3 text-center">
                        {entregado ? (
                          <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-2 py-0.5 rounded-full"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" /> Entregado</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs px-2 py-0.5 rounded-full"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse inline-block" /> Pendiente</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  const totalPendienteContado = ventas.filter((v) => v.estado_caja !== "entregado").reduce((s, v) => s + (v.total || 0), 0);
  const totalSeleccionado = ventas.filter((v) => seleccionadas.includes(v.id)).reduce((s, v) => s + (v.total || 0), 0);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Caja</h1>
        <p className="text-blue-300/50 text-sm mt-1">Control de efectivo — contado y cobros</p>
      </div>

      {esAdmin && (
        <div className="flex gap-2">
          <button onClick={() => setTab("contado")}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === "contado" ? "bg-blue-600 text-white" : "bg-blue-600/10 border border-blue-800 text-blue-300 hover:bg-blue-600/20"}`}
          >
            Ventas contado
          </button>
          <button onClick={() => setTab("cobradores")}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === "cobradores" ? "bg-blue-600 text-white" : "bg-blue-600/10 border border-blue-800 text-blue-300 hover:bg-blue-600/20"}`}
          >
            Efectivo a recibir
          </button>
        </div>
      )}

      {tab === "contado" && (
        <>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl px-6 py-3 text-center">
              <p className="text-amber-300/60 text-xs uppercase tracking-wider">Total pendiente</p>
              <p className="text-amber-300 font-bold text-2xl font-mono">{fmt(totalPendienteContado)}</p>
            </div>
            {esAdmin && (
              <div className="flex gap-3 flex-wrap">
                <input type="date" value={filtroFecha} onChange={(e) => setFiltroFecha(e.target.value)}
                  className="bg-[#060f1e] border border-blue-900/50 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                />
                {filtroFecha && (
                  <button onClick={() => setFiltroFecha("")} className="text-xs text-blue-400 hover:text-blue-300 border border-blue-800 px-3 py-2 rounded-xl">Limpiar</button>
                )}
                {seleccionadas.length > 0 && (
                  <button onClick={handleMarcarEntregado} disabled={marcando}
                    className="px-4 py-2 bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/50 rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
                  >
                    {marcando ? "Marcando..." : `Marcar entregado (${fmt(totalSeleccionado)})`}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-blue-900/40 overflow-x-auto">
            <table className="min-w-full text-sm whitespace-nowrap">
              <thead>
                <tr className="bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/70 uppercase text-xs tracking-wider">
                  {esAdmin && <th className="px-4 py-3"><input type="checkbox" checked={seleccionadas.length > 0 && seleccionadas.length === ventas.filter(v => v.estado_caja !== "entregado").length} onChange={toggleTodos} /></th>}
                  <th className="px-4 py-3 text-left">Fecha</th>
                  {esAdmin && <th className="px-4 py-3 text-left">Vendedor</th>}
                  <th className="px-4 py-3 text-left">Cliente</th>
                  <th className="px-4 py-3 text-right">Monto</th>
                  <th className="px-4 py-3 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-900/40">
                {loadingData ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-blue-400/40 bg-[#060f1e]">Cargando...</td></tr>
                ) : ventas.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-blue-400/40 bg-[#060f1e]">Sin ventas de contado</td></tr>
                ) : ventas.map((v, i) => {
                  const entregado = v.estado_caja === "entregado";
                  return (
                    <tr key={v.id} className={`${i % 2 === 0 ? "bg-[#060f1e]" : "bg-[#071222]"} hover:bg-[#0e2040] transition-colors ${entregado ? "opacity-50" : ""}`}>
                      {esAdmin && <td className="px-4 py-3 text-center">{!entregado && <input type="checkbox" checked={seleccionadas.includes(v.id)} onChange={() => toggleSeleccion(v.id)} />}</td>}
                      <td className="px-4 py-3 text-blue-300/60 text-xs">{fecha(v.created_at)}</td>
                      {esAdmin && <td className="px-4 py-3 text-blue-300/70 text-xs font-mono">{v.vendedor_id?.slice(0, 8)}…</td>}
                      <td className="px-4 py-3">
                        <p className="text-white font-medium">{v.clientes?.nombre || "—"}</p>
                        <p className="text-blue-300/40 text-xs">CC {v.clientes?.cedula || "—"}</p>
                      </td>
                      <td className="px-4 py-3 text-right"><span className="text-amber-400 font-bold font-mono">{fmt(v.total)}</span></td>
                      <td className="px-4 py-3 text-center">
                        {entregado ? (
                          <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-2 py-0.5 rounded-full"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" /> Entregado</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs px-2 py-0.5 rounded-full"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse inline-block" /> Pendiente</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "cobradores" && esAdmin && (
        <VistaCobradores onLiquidar={(c) => setLiquidandoCobrador(c)} />
      )}

      {liquidandoCobrador && (
        <ModalLiquidacion
          cobrador={liquidandoCobrador}
          pendiente={liquidandoCobrador.pendiente}
          onClose={() => setLiquidandoCobrador(null)}
          onConfirm={async (monto, notas) => {
            await cajaService.registrarLiquidacion(liquidandoCobrador.cobrador_id, monto, notas);
            setLiquidandoCobrador(null);
          }}
        />
      )}
    </div>
  );
}
