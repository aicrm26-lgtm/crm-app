"use client";

import { useState } from "react";

interface Props {
  total: number;
  onClose: () => void;
  onConfirm: (data: any) => void;
}

function fmt(n: number) {
  return Math.round(n).toLocaleString("es-CO");
}

export default function VentaCuotas({ total, onClose, onConfirm }: Props) {
  const [cuotas, setCuotas] = useState(1);
  const [frecuencia, setFrecuencia] = useState<"quincenal" | "mensual">("mensual");
  const today = new Date().toISOString().split("T")[0];
  const [fechaInicio, setFechaInicio] = useState(today);

  const valorCuota = cuotas > 0 ? total / cuotas : 0;

  const generarFechas = (): Date[] => {
    const base = new Date(fechaInicio + "T12:00:00");
    const fechas: Date[] = [];
    for (let i = 1; i <= cuotas; i++) {
      const f = new Date(base);
      if (frecuencia === "quincenal") {
        f.setDate(f.getDate() + i * 15);
      } else {
        f.setMonth(f.getMonth() + i);
      }
      fechas.push(f);
    }
    return fechas;
  };

  const fechas = generarFechas();

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#060f1e] border border-blue-900/60 rounded-2xl w-full max-w-md flex flex-col max-h-[90vh] shadow-2xl">

        {/* Header */}
        <div className="px-6 pt-6 pb-4 shrink-0 border-b border-blue-900/40">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-blue-300/50 text-xs uppercase tracking-wider mb-0.5">Nueva venta</p>
              <h2 className="text-white text-xl font-bold">Configurar crédito</h2>
            </div>
            <button onClick={onClose} className="text-blue-400/40 hover:text-blue-300 text-xl leading-none">✕</button>
          </div>

          {/* Total */}
          <div className="bg-[#071222] border border-blue-900/40 rounded-xl px-4 py-3 mb-4">
            <p className="text-blue-300/40 text-xs uppercase tracking-wider mb-0.5">Total a financiar</p>
            <p className="text-white font-bold text-2xl font-mono">${fmt(total)}</p>
          </div>

          {/* Controles */}
          <div className="space-y-3">
            {/* Frecuencia */}
            <div>
              <label className="text-blue-300/60 text-xs uppercase tracking-wider block mb-1.5">Frecuencia de pago</label>
              <div className="grid grid-cols-2 gap-2">
                {(["mensual", "quincenal"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFrecuencia(f)}
                    className={`py-2.5 rounded-xl text-sm font-medium border transition-colors capitalize ${
                      frecuencia === f
                        ? "bg-blue-600 border-blue-500 text-white"
                        : "bg-blue-600/10 border-blue-800/60 text-blue-300/60 hover:text-blue-200"
                    }`}
                  >
                    {f === "mensual" ? "📅 Mensual" : "📆 Quincenal"}
                  </button>
                ))}
              </div>
            </div>

            {/* Número de cuotas + fecha inicio */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-blue-300/60 text-xs uppercase tracking-wider block mb-1.5">N° de cuotas</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={cuotas}
                  onChange={(e) => setCuotas(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2.5 bg-[#071222] border border-blue-900/60 rounded-xl text-white text-center text-lg font-bold focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-blue-300/60 text-xs uppercase tracking-wider block mb-1.5">Primera cuota</label>
                <input
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#071222] border border-blue-900/60 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Resumen */}
            <div className="flex items-center justify-between bg-blue-600/10 border border-blue-600/30 rounded-xl px-4 py-2.5">
              <span className="text-blue-300/60 text-xs uppercase tracking-wider">Valor por cuota</span>
              <span className="text-white font-bold font-mono">${fmt(valorCuota)}</span>
            </div>
          </div>
        </div>

        {/* Tabla scrollable */}
        <div className="overflow-y-auto flex-1 min-h-0 px-6 py-3">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-[#060f1e]">
              <tr className="text-left">
                <th className="pb-2 pr-4 text-blue-300/40 text-xs uppercase tracking-wider font-medium">#</th>
                <th className="pb-2 pr-4 text-blue-300/40 text-xs uppercase tracking-wider font-medium">Fecha vencimiento</th>
                <th className="pb-2 text-blue-300/40 text-xs uppercase tracking-wider font-medium text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-900/30">
              {fechas.map((f, i) => (
                <tr key={i}>
                  <td className="py-2 pr-4 text-blue-300/50 font-mono text-xs">{i + 1}</td>
                  <td className="py-2 pr-4 text-white text-sm">
                    {f.toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" })}
                  </td>
                  <td className="py-2 text-right text-white font-mono font-semibold">${fmt(valorCuota)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 shrink-0 border-t border-blue-900/40 flex justify-between items-center">
          <button onClick={onClose} className="text-blue-400/50 hover:text-blue-300 text-sm transition-colors">
            Cancelar
          </button>
          <button
            onClick={() => onConfirm({ cuotas, frecuencia, valorCuota, fechaInicio, fechas })}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition-colors"
          >
            Confirmar crédito
          </button>
        </div>
      </div>
    </div>
  );
}
