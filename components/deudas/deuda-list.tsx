"use client";

import { VentaDeuda } from "@/types/deuda";

interface Props {
  deudas: VentaDeuda[];
  onAbonar: (cuota: any) => void;
}

export default function DeudaList({ deudas, onAbonar }: Props) {
  return (
    <div className="space-y-4">
      {deudas.map((venta) => (
        <div
          key={venta.id}
          className="border border-blue-900 rounded p-4"
        >
          <h2 className="font-bold text-lg">
            {venta.cliente_nombre}
          </h2>

          <p>Total: ${venta.total}</p>
          <p>Saldo: ${venta.saldo}</p>

          <div className="mt-3 space-y-2">
            {(venta.cuotas || []).map((c) => (
              <div
                key={c.id}
                className="flex justify-between items-center border-b border-blue-900 py-1"
              >
                <div>
                  #{c.numero} - {new Date(c.fecha_vencimiento).toLocaleDateString()} - ${c.monto}
                </div>

                {c.estado === "pendiente" && (
                  <button
                    onClick={() => onAbonar(c)}
                    className="bg-green-600 px-2 py-1 rounded"
                  >
                    Abonar
                  </button>
                )}

                {c.estado === "pagado" && (
                  <span className="text-green-400">Pagado</span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}