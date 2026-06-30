"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type Props = {
  data: { fecha: string; total: number }[];
};

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0a1628] border border-blue-800/60 rounded-xl px-4 py-2.5 shadow-xl">
      <p className="text-blue-400/60 text-xs mb-1">{label}</p>
      <p className="text-white font-bold text-sm">
        ${Math.round(payload[0].value).toLocaleString("es-CO")}
      </p>
    </div>
  );
}

export default function VentasChart({ data }: Props) {
  return (
    <div className="rounded-2xl border border-blue-900/40 bg-gradient-to-br from-[#071222] to-[#060f1e] p-5">
      <p className="text-xs font-bold text-blue-400/60 uppercase tracking-widest mb-0.5">Tendencia</p>
      <h2 className="text-base font-bold text-white mb-4">Ventas últimos días</h2>

      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f30" />
          <XAxis
            dataKey="fecha"
            tick={{ fill: "#4a7ab5", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#4a7ab5", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
            width={48}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="total"
            stroke="#3b82f6"
            strokeWidth={2.5}
            dot={{ fill: "#3b82f6", r: 3, strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "#60a5fa" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
