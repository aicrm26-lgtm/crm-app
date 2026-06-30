"use client";

interface Props {
  total: number;
  onClose: () => void;
  onConfirm: (data: any) => void;
}

import { useState } from "react";

export default function VentaCuotas({ total, onClose, onConfirm }: Props) {
  const [cuotas, setCuotas] = useState(1);
  const [frecuencia, setFrecuencia] = useState("mensual");

  const valorCuota = cuotas > 0 ? total / cuotas : 0;

  const generarFechas = () => {
  const hoy = new Date();
  const fechas = [];

  for (let i = 1; i <= cuotas; i++) {
    let fecha = new Date(hoy);

    if (frecuencia === "quincenal") {
      fecha.setDate(fecha.getDate() + i * 15);
    } else {
      fecha.setMonth(fecha.getMonth() + i);
    }

    fechas.push(fecha.toLocaleDateString());
  }

  return fechas;
};

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#020617] border border-blue-900 rounded-xl w-full max-w-md flex flex-col max-h-[90vh]">

        {/* Header fijo */}
        <div className="p-6 pb-4 shrink-0">
          <h2 className="text-xl font-bold mb-4">Configurar crédito</h2>

          <p className="mb-2">Total: ${total}</p>

          <select
            value={frecuencia}
            onChange={(e) => setFrecuencia(e.target.value)}
            className="input-neon p-2 rounded w-full mb-3"
          >
            <option value="quincenal">Quincenal</option>
            <option value="mensual">Mensual</option>
          </select>

          <input
            type="number"
            min="1"
            value={cuotas}
            onChange={(e) => setCuotas(Number(e.target.value))}
            className="input-neon p-2 rounded w-full mb-3"
            placeholder="Número de cuotas"
          />

          <p>
            Cada cuota: <strong>${Math.round(valorCuota).toLocaleString("es-CO")}</strong>
          </p>
        </div>

        {/* Tabla scrollable */}
        <div className="overflow-y-auto px-6 flex-1 min-h-0">
          <table className="w-full text-sm border border-blue-900 rounded">
            <thead className="sticky top-0 bg-[#020617]">
              <tr className="text-left">
                <th className="p-2 border-b border-blue-900">#</th>
                <th className="p-2 border-b border-blue-900">Fecha</th>
                <th className="p-2 border-b border-blue-900">Valor</th>
              </tr>
            </thead>
            <tbody>
              {generarFechas().map((fecha, i) => (
                <tr key={i} className="border-b border-blue-900">
                  <td className="p-2">{i + 1}</td>
                  <td className="p-2">{fecha}</td>
                  <td className="p-2">${Math.round(valorCuota).toLocaleString("es-CO")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer fijo */}
        <div className="p-6 pt-4 flex justify-between shrink-0 border-t border-blue-900/40">
          <button onClick={onClose} className="text-red-400">
            Cancelar
          </button>

          <button
            onClick={() => onConfirm({ cuotas, frecuencia, valorCuota })}
            className="bg-green-600 px-4 py-2 rounded"
          >
            Confirmar crédito
          </button>
        </div>
      </div>
    </div>
  );
}