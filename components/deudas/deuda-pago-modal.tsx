"use client";

import { useState } from "react";

interface Props {
  cuota: any;
  onClose: () => void;
  onConfirm: (monto: number, metodo: string) => void; // 🔥 CAMBIO
}

export default function DeudaPagoModal({ cuota, onClose, onConfirm }: Props) {
  const [monto, setMonto] = useState(cuota.monto);
  const [metodo, setMetodo] = useState("efectivo"); // 🔥 NUEVO

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-[#020617] p-6 rounded-xl w-full max-w-md border border-blue-900">
        
        <h2 className="text-lg font-bold mb-3">
          Abonar cuota #{cuota.numero}
        </h2>

        <p>Valor cuota: ${cuota.monto}</p>

        {/* 💰 MONTO */}
        <input
          type="number"
          value={monto}
          onChange={(e) => setMonto(Number(e.target.value))}
          className="input-neon w-full p-2 mt-3"
        />

        {/* 💳 METODO */}
        <select
          value={metodo}
          onChange={(e) => setMetodo(e.target.value)}
          className="input-neon w-full p-2 mt-3"
        >
          <option value="efectivo">Efectivo</option>
          <option value="transferencia">Transferencia</option>
        </select>

        <div className="flex justify-between mt-4">
          <button onClick={onClose} className="text-red-400">
            Cancelar
          </button>

          <button
            onClick={() => onConfirm(monto, metodo)} // 🔥 CLAVE
            className="bg-green-600 px-4 py-2 rounded"
          >
            Confirmar pago
          </button>
        </div>
      </div>
    </div>
  );
}