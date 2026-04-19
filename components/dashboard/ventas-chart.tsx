"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Props = {
  data: { fecha: string; total: number }[];
};

export default function VentasChart({ data }: Props) {
  return (
    <div className="bg-[#020617] border border-blue-900 p-4 rounded-xl">
      <h2 className="mb-4 text-lg font-bold">Ventas últimos días</h2>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <XAxis dataKey="fecha" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="total" stroke="#3b82f6" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}