"use client";

type Props = {
  data: {
    ventasHoy: number;
    totalClientes: number;
    deudaTotal: number;
    totalVentas: number;
  };
};

export default function KpiCards({ data }: Props) {
  const cards = [
    {
      title: "Ventas hoy",
      value: `$${data.ventasHoy}`,
    },
    {
      title: "Créditos activos",
      value: data.totalClientes,
    },
    {
      title: "Deuda total",
      value: `$${data.deudaTotal}`,
    },
    {
      title: "Ventas",
      value: data.totalVentas,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((c, i) => (
        <div
          key={i}
          className="bg-[#020617] border border-blue-900 rounded-xl p-4 hover:shadow-lg hover:shadow-blue-500/20 transition"
        >
          <p className="text-gray-400 text-sm">{c.title}</p>
          <h2 className="text-2xl font-bold text-blue-400 mt-2">
            {c.value}
          </h2>
        </div>
      ))}
    </div>
  );
}