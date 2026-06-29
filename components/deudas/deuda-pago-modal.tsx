"use client";

import { useState } from "react";

interface Props {
  cuota: any;
  onClose: () => void;
  onConfirm: (monto: number, metodo: string) => void;
}

export default function DeudaPagoModal({ cuota, onClose, onConfirm }: Props) {
  const [monto, setMonto] = useState(cuota.monto);
  const [metodo, setMetodo] = useState("efectivo");
  const [tab, setTab] = useState<"pago" | "productos" | "cuotas">("pago");

  const items: any[] = cuota.items || [];
  const cuotas: any[] = cuota.cuotas || [];
  const pagadas = cuotas.filter((c) => c.estado === "pagado");
  const pendientes = cuotas.filter((c) => c.estado === "pendiente");

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-[#020617] p-6 rounded-xl w-full max-w-lg border border-blue-900 max-h-[90vh] overflow-y-auto">

        <h2 className="text-lg font-bold mb-4">Abonar cuota #{cuota.numero}</h2>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setTab("pago")}
            className={`px-3 py-1 rounded text-sm ${tab === "pago" ? "bg-blue-600 text-white" : "bg-[#0f172a] text-gray-400"}`}
          >
            Pago
          </button>
          <button
            onClick={() => setTab("productos")}
            className={`px-3 py-1 rounded text-sm ${tab === "productos" ? "bg-blue-600 text-white" : "bg-[#0f172a] text-gray-400"}`}
          >
            Productos ({items.length})
          </button>
          <button
            onClick={() => setTab("cuotas")}
            className={`px-3 py-1 rounded text-sm ${tab === "cuotas" ? "bg-blue-600 text-white" : "bg-[#0f172a] text-gray-400"}`}
          >
            Cuotas <span className="text-green-400">{pagadas.length}</span>/<span className="text-red-400">{pendientes.length}</span>
          </button>
        </div>

        {/* Tab: Pago */}
        {tab === "pago" && (
          <div className="space-y-3">
            <p className="text-gray-300">Valor cuota: <span className="text-white font-bold">${cuota.monto}</span></p>
            <input
              type="number"
              value={monto}
              onChange={(e) => setMonto(Number(e.target.value))}
              className="input-neon w-full p-2"
            />
            <select
              value={metodo}
              onChange={(e) => setMetodo(e.target.value)}
              className="input-neon w-full p-2"
            >
              <option value="efectivo">Efectivo</option>
              <option value="transferencia">Transferencia</option>
            </select>
          </div>
        )}

        {/* Tab: Productos */}
        {tab === "productos" && (
          <div className="space-y-2">
            {items.length === 0 ? (
              <p className="text-gray-500 text-sm">Sin productos registrados</p>
            ) : (
              items.map((item: any, i: number) => (
                <div key={i} className="flex justify-between text-sm bg-[#0f172a] rounded p-2">
                  <span>{item.productos?.nombre || "Producto"}</span>
                  <span className="text-gray-400">x{item.cantidad} — ${item.precio}</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab: Cuotas */}
        {tab === "cuotas" && (
          <div className="space-y-2">
            {cuotas.length === 0 ? (
              <p className="text-gray-500 text-sm">Sin cuotas registradas</p>
            ) : (
              cuotas.map((c: any) => (
                <div key={c.id} className={`flex justify-between text-sm rounded p-2 ${c.estado === "pagado" ? "bg-green-900/30" : "bg-red-900/20"}`}>
                  <span className="text-gray-300">Cuota #{c.numero}</span>
                  <span>${c.monto}</span>
                  <span className={c.estado === "pagado" ? "text-green-400" : "text-red-400"}>
                    {c.estado === "pagado" ? "Pagada" : "Pendiente"}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        <div className="flex justify-between mt-6">
          <button onClick={onClose} className="text-red-400">
            Cancelar
          </button>
          {tab === "pago" && (
            <button
              onClick={() => onConfirm(monto, metodo)}
              className="bg-green-600 px-4 py-2 rounded hover:bg-green-700"
            >
              Confirmar pago
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
