"use client";

interface Props {
  deudas: any[];
  onVerDetalle: (ventaId: string) => void;
}

export default function DeudaTable({ deudas, onVerDetalle }: Props) {
  return (
    <div className="border border-blue-900 rounded-xl overflow-hidden">
      <table className="w-full table-fixed text-sm">
        
        {/* HEADER */}
        <thead className="bg-[#020617] text-gray-400">
          <tr>
            <th className="p-3 text-left w-1/6">Factura</th>
            <th className="p-3 text-left w-1/4">Cliente</th>
            <th className="w-1/6 text-center">Debe</th>
            <th className="w-1/6 text-center">Pagado</th>
            <th className="w-1/6 text-center">Total</th>
            <th className="w-1/6 text-center">Cuotas</th>
            <th className="w-1/6 text-center"></th>
          </tr>
        </thead>

        {/* BODY */}
        <tbody>
          {deudas.map((d) => (
            <tr
              key={d.id}
              className="border-t border-blue-900 hover:bg-[#0f172a] transition"
            >
              {/*Numero de factura*/}
              <td className="p-3 text-blue-400 font-semibold">
                {d.numero_factura}
              </td>
              {/* cliente */}
              <td className="p-3 truncate">{d.cliente_nombre}</td>

              {/* debe */}
              <td className="text-center text-red-400 font-semibold">
                ${d.saldo}
              </td>

              {/* pagado */}
              <td className="text-center text-green-400 font-semibold">
                ${d.total_pagado}
              </td>

              {/* total original */}
              <td className="text-center text-gray-300">
                ${d.total}
              </td>

              {/* cuotas */}
              <td className="text-center text-sm">
                <span className="text-green-400">
                  {d.cuotas_pagadas}
                </span>
                {" / "}
                <span className="text-red-400">
                  {d.cuotas_pendientes}
                </span>
              </td>

              {/* botón */}
              <td className="text-center">
                <button
                  onClick={() => onVerDetalle(d.id)}
                  className="bg-blue-600 px-3 py-1 rounded-lg hover:bg-blue-700"
                >
                  Ver
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}