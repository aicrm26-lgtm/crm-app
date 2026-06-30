"use client";

import { useEffect, useState, useRef } from "react";
import { dashboardService } from "@/services/dashboard.service";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
import KpiCards from "@/components/dashboard/kpi-cards";
import VentasChart from "@/components/dashboard/ventas-chart";
import DeudaAlerts from "@/components/dashboard/deuda-alerts";
import { puntoVentaService } from "@/services/punto-venta.service";
import { usuarioService } from "@/services/usuario.service";

const selectCls =
  "px-3 py-2 rounded-xl bg-[#0a1628] border border-blue-900/60 text-white text-sm focus:outline-none focus:border-blue-500 cursor-pointer";

export default function DashboardPage() {
  const [kpis, setKpis] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [alertas, setAlertas] = useState<any[]>([]);
  const { user, perfil, loading } = useUser();
  const router = useRouter();
  const hasLoaded = useRef(false);
  const [puntosVenta, setPuntosVenta] = useState<any[]>([]);
  const [puntoVentaId, setPuntoVentaId] = useState("todos");
  const [miembros, setMiembros] = useState<any[]>([]);
  const [miembroId, setMiembroId] = useState("todos");
  const [cartera, setCartera] = useState("todas");

  useEffect(() => {
    if (loading) return;
    if (!perfil?.id) return;
    if (hasLoaded.current) return;
    hasLoaded.current = true;
    load();
    loadPuntosVenta();
    if (perfil?.rol !== "vendedor") loadMiembros();
  }, [perfil?.id, loading]);

  useEffect(() => {
    if (!perfil?.id) return;
    load();
  }, [puntoVentaId, miembroId, cartera]);

  const load = async () => {
    const [kpiData, chart, deudas] = await Promise.all([
      dashboardService.getKPIs(perfil, puntoVentaId, miembroId),
      dashboardService.getVentasPorDia(perfil, puntoVentaId, miembroId, cartera),
      dashboardService.getDeudasVencidas(perfil, puntoVentaId, miembroId),
    ]);
    setKpis(kpiData);
    setChartData(chart);
    setAlertas(deudas);
  };

  const loadPuntosVenta = async () => {
    const data = await puntoVentaService.getAll();
    setPuntosVenta(data);
  };

  const loadMiembros = async () => {
    const data = await usuarioService.getAll();
    setMiembros(data.filter((u: any) => u.rol === "vendedor"));
  };

  const miembrosFiltrados =
    puntoVentaId === "todos"
      ? miembros
      : miembros.filter((m) => m.punto_venta_id === puntoVentaId);

  if (!user) return null;

  const esSuperAdmin = perfil?.rol === "superadmin";
  const esAdmin = perfil?.rol === "admin";
  const esCobrador = perfil?.rol === "cobrador";
  const esVendedor = perfil?.rol === "vendedor";

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Buenos días";
    if (h < 18) return "Buenas tardes";
    return "Buenas noches";
  };

  return (
    <div className="p-6 space-y-6">

      {/* Header */}
      <div className="relative rounded-2xl overflow-hidden border border-blue-900/40 bg-gradient-to-br from-[#071222] via-[#0a1a35] to-[#060f1e] p-8">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-64 h-32 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative text-center">
          <p className="text-blue-400/60 text-xs font-semibold uppercase tracking-widest mb-1">
            {greeting()}
          </p>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">
            {perfil?.nombre || "Dashboard"}
          </h1>
          <p className="text-blue-300/50 text-sm mt-2 capitalize">
            {perfil?.rol} · Lion Heart Capital
          </p>
        </div>
      </div>

      {/* Filtros — superadmin y admin */}
      {(esSuperAdmin || esAdmin) && (
        <div className="rounded-2xl border border-blue-900/40 bg-[#071222] p-5">
          <p className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-3">Filtros</p>
          <div className="flex flex-wrap gap-3">
            <select
              value={puntoVentaId}
              onChange={(e) => { setPuntoVentaId(e.target.value); setMiembroId("todos"); }}
              className={selectCls}
            >
              <option value="todos">Todos los puntos</option>
              {puntosVenta
                .filter((p) => esSuperAdmin || p.sucursal_id === perfil.sucursal_id)
                .map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>

            <select
              value={miembroId}
              onChange={(e) => setMiembroId(e.target.value)}
              className={selectCls}
            >
              <option value="todos">Todos los vendedores</option>
              {miembrosFiltrados.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
            </select>

            {esSuperAdmin && (
              <select
                value={cartera}
                onChange={(e) => setCartera(e.target.value)}
                className={selectCls}
              >
                <option value="todas">Toda la cartera</option>
                <option value="alDia">Al día</option>
                <option value="conDeuda">Con deuda</option>
                <option value="vencida">Vencida</option>
              </select>
            )}
          </div>
        </div>
      )}

      {!kpis && (
        <div className="text-blue-400/50 text-sm text-center py-8">Cargando datos...</div>
      )}

      {kpis && (
        <>
          <KpiCards data={kpis} rol={perfil?.rol} />

          {/* Gráfica + alertas */}
          <div className="grid md:grid-cols-2 gap-4">
            {chartData.length > 0 && <VentasChart data={chartData} />}
            <DeudaAlerts deudas={alertas} />
          </div>
        </>
      )}
    </div>
  );
}
