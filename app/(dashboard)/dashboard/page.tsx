"use client";

import { useEffect, useState } from "react";
import { dashboardService } from "@/services/dashboard.service";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
import KpiCards from "@/components/dashboard/kpi-cards";
import VentasChart from "@/components/dashboard/ventas-chart";
import DeudaAlerts from "@/components/dashboard/deuda-alerts";
import { useRef } from "react";

export default function DashboardPage() {
  const [kpis, setKpis] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [alertas, setAlertas] = useState<any[]>([]); // ✅ faltaba

  const { user, loading } = useUser();
  const router = useRouter();
  const hasLoaded = useRef(false);

  useEffect(() => {
    if (loading) return;
    if (!user?.id) return;
    if (hasLoaded.current) return;

    hasLoaded.current = true;
    load();
  }, [user?.id, loading]);

  const load = async () => {
    const kpiData = await dashboardService.getKPIs();
    const chart = await dashboardService.getVentasPorDia();
    const deudas = await dashboardService.getDeudasVencidas();

    setKpis(kpiData);
    setChartData(chart);
    setAlertas(deudas);
  };

  if (!user) return null;

  return (
    <div className="p-6 text-white space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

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