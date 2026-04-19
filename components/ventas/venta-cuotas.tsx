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
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-[#020617] border border-blue-900 p-6 rounded-xl w-full max-w-md">
        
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

        <p className="mb-4">
          Cada cuota: <strong>${valorCuota.toFixed(2)}</strong>
        </p>

        <div className="mt-4">
          <table className="w-full text-sm border border-blue-900 rounded">
            <thead>
              <tr className="bg-[#020617] text-left">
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
                  <td className="p-2">
                    ${valorCuota.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between">
          <button onClick={onClose} className="text-red-400">
            Cancelar
          </button>

          <button
            onClick={() =>
              onConfirm({
                cuotas,
                frecuencia,
                valorCuota,
              })
            }
            className="bg-green-600 px-4 py-2 rounded"
          >
            Confirmar crédito
          </button>
        </div>
      </div>
    </div>
  );
}