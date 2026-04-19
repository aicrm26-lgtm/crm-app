"use client";

import { useEffect, useState } from "react";
import { reportService } from "@/services/report.service";

export default function ReportesPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const res = await reportService.getResumenLeads();
    setData(res);
  };

  if (!data) return <p className="text-white p-6">Cargando...</p>;

  return (
    <div className="p-6 text-white space-y-6">
      <h1 className="text-3xl font-bold">📊 Reportes</h1>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">

        <Card title="Total Leads" value={data.total} />
        <Card title="Pendientes" value={data.pendiente} />
        <Card title="No responde" value={data.no_responde} />
        <Card title="Contactados" value={data.contactado} />
        <Card title="Promesa pago" value={data.promesa_pago} />
        <Card title="Pagados" value={data.pagado} />

      </div>
    </div>
  );
}

function Card({ title, value }: any) {
  return (
    <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-700">
      <p className="text-gray-400">{title}</p>
      <h2 className="text-2xl font-bold">{value}</h2>
    </div>
  );
}