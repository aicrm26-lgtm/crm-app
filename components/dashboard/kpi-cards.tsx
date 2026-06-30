"use client";

function fmt(n: number) {
  return Math.round(n).toLocaleString("es-CO");
}

type Props = {
  data: {
    ventasHoy: number;
    totalClientes: number;
    deudaTotal: number;
    totalVentas: number;
  };
  rol?: string;
};

export default function KpiCards({ data, rol }: Props) {
  const cards = [
    {
      label: "Ventas hoy",
      value: `$${fmt(data.ventasHoy)}`,
      sub: "en créditos otorgados hoy",
      color: "text-emerald-400",
      border: "border-emerald-900/30",
      bg: "from-[#071a0f]",
    },
    {
      label: "Créditos activos",
      value: data.totalClientes,
      sub: "clientes con deuda abierta",
      color: "text-blue-300",
      border: "border-blue-900/40",
      bg: "from-[#071222]",
    },
    {
      label: "Deuda total",
      value: `$${fmt(data.deudaTotal)}`,
      sub: "saldo pendiente por cobrar",
      color: "text-red-400",
      border: "border-red-900/30",
      bg: "from-[#1a0707]",
    },
    {
      label: "Total ventas",
      value: data.totalVentas,
      sub: "facturas emitidas",
      color: "text-amber-400",
      border: "border-amber-900/30",
      bg: "from-[#1a1007]",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((c, i) => (
        <div
          key={i}
          className={`rounded-2xl border ${c.border} bg-gradient-to-br ${c.bg} to-[#060f1e] px-5 py-4`}
        >
          <p className="text-blue-300/50 text-xs uppercase tracking-wider mb-1">{c.label}</p>
          <p className={`text-2xl font-extrabold ${c.color}`}>{c.value}</p>
          <p className="text-blue-300/40 text-xs mt-0.5">{c.sub}</p>
        </div>
      ))}
    </div>
  );
}
