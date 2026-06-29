"use client";

import { useEffect, useState } from "react";
import { dashboardService } from "@/services/dashboard.service";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
import KpiCards from "@/components/dashboard/kpi-cards";
import VentasChart from "@/components/dashboard/ventas-chart";
import DeudaAlerts from "@/components/dashboard/deuda-alerts";
import { useRef } from "react";
import { puntoVentaService } from "@/services/punto-venta.service";
import { usuarioService } from "@/services/usuario.service";

export default function DashboardPage() {
  const [kpis, setKpis] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [alertas, setAlertas] = useState<any[]>([]); // ✅ faltaba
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
    loadMiembros();
  }, [perfil?.id, loading]);

  useEffect(() => {
    if (!perfil?.id) return;

    load();
  }, [puntoVentaId,miembroId,cartera]);

  const load = async () => {
    const kpiData = await dashboardService.getKPIs(
      perfil,
      puntoVentaId,
      miembroId
    );

    const chart = await dashboardService.getVentasPorDia(
      perfil,
      puntoVentaId,
      miembroId,
      cartera
    );

    const deudas = await dashboardService.getDeudasVencidas(
      perfil,
      puntoVentaId,
      miembroId
    );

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

    setMiembros(
      data.filter(
        (u: any) => u.rol === "vendedor"
      )
    );
  };

  const miembrosFiltrados =
  puntoVentaId === "todos"
    ? miembros.filter(
        (m) => m.rol === "vendedor"
      )
    : miembros.filter(
        (m) =>
          m.rol === "vendedor" &&
          m.punto_venta_id === puntoVentaId
      );   

  if (!user) return null;

  return (
    <div className="p-6 text-white space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      {perfil?.rol === "superadmin" && (
        <div className="flex gap-3">
          <select
            value={puntoVentaId}
            onChange={(e) => { setPuntoVentaId(e.target.value); setMiembroId("todos"); }}
            className="input-neon"
          >
            <option value="todos">Todos los puntos</option>
            {puntosVenta.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre}</option>
            ))}
          </select>

          <select
            value={miembroId}
            onChange={(e) => setMiembroId(e.target.value)}
            className="input-neon"
          >
            <option value="todos">Todos los miembros</option>
            {miembrosFiltrados.map((m) => (
              <option key={m.id} value={m.id}>{m.nombre}</option>
            ))}
          </select>

          <select
            value={cartera}
            onChange={(e) => setCartera(e.target.value)}
            className="input-neon"
          >
            <option value="todas">Todas</option>
            <option value="alDia">Al día</option>
            <option value="conDeuda">Con deuda</option>
            <option value="vencida">Vencida</option>
          </select>
        </div>
      )}

      {perfil?.rol === "admin" && (
        <div className="flex gap-3">
          <select
            value={puntoVentaId}
            onChange={(e) => { setPuntoVentaId(e.target.value); setMiembroId("todos"); }}
            className="input-neon"
          >
            <option value="todos">Todos los puntos</option>
            {puntosVenta
              .filter((p) => p.sucursal_id === perfil.sucursal_id)
              .map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
          </select>

          <select
            value={miembroId}
            onChange={(e) => setMiembroId(e.target.value)}
            className="input-neon"
          >
            <option value="todos">Todos los miembros</option>
            {miembrosFiltrados.map((m) => (
              <option key={m.id} value={m.id}>{m.nombre}</option>
            ))}
          </select>
        </div>
      )}

      {!kpis && <p>Cargando...</p>}

      {kpis && (
        <>
          <KpiCards data={kpis} />

          <div className="grid md:grid-cols-2 gap-4">
            {chartData.length > 0 && <VentasChart data={chartData} />}
            <DeudaAlerts deudas={alertas} />
          </div>
        </>
      )}
    </div>
  );
}