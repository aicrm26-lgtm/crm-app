"use client";

interface Props {
  deudas: any[];
  onVerDetalle: (ventaId: string) => void;
  onAbonar?: (cuota: any) => void;
}

function EstadoBadge({ pagadas, pendientes }: { pagadas: number; pendientes: number }) {
  const total = pagadas + pendientes;
  const ratio = total > 0 ? pagadas / total : 0;
  if (ratio >= 0.6)
    return (
      <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium px-2.5 py-1 rounded-full">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
        Buena paga
      </span>
    );
  if (ratio >= 0.3)
    return (
      <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-medium px-2.5 py-1 rounded-full">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
        Regular
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium px-2.5 py-1 rounded-full">
      <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block animate-pulse" />
      En mora
    </span>
  );
}

export default function DeudaTable({ deudas, onVerDetalle, onAbonar }: Props) {
  return (
    <div className="rounded-2xl border border-blue-900/60 shadow-xl shadow-blue-950/40 overflow-x-auto w-full">
      <table className="w-full text-sm" style={{minWidth: "900px"}}>

        <thead>
          <tr className="bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/70 uppercase text-xs tracking-wider">
            <th className="px-4 py-3 text-left font-semibold">Factura</th>
            <th className="px-4 py-3 text-left font-semibold">Cliente</th>
            <th className="px-4 py-3 text-left font-semibold">Sucursal</th>
            <th className="px-4 py-3 text-center font-semibold">Saldo / Valor</th>
            <th className="px-4 py-3 text-center font-semibold">Pagado</th>
            <th className="px-4 py-3 text-center font-semibold">Cuotas</th>
            <th className="px-4 py-3 text-center font-semibold">Estado</th>
            <th className="px-4 py-3 text-center font-semibold">Acciones</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-blue-900/40">
          {deudas.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-4 py-10 text-center text-blue-400/50 text-sm bg-[#060f1e]">
                Sin registros
              </td>
            </tr>
          ) : (
            deudas.map((d, i) => (
              <tr
                key={d.id}
                className={`group transition-colors duration-150 ${
                  i % 2 === 0 ? "bg-[#060f1e]" : "bg-[#071222]"
                } hover:bg-[#0e2040]`}
              >
                {/* Factura + Fecha */}
                <td className="px-4 py-3">
                  <span className="text-blue-400 font-bold tracking-tight block">{d.numero_factura}</span>
                  <span className="text-blue-300/40 text-xs">
                    {d.fecha ? new Date(d.fecha).toLocaleDateString("es-CO") : "—"}
                  </span>
                </td>

                {/* Cliente + Cédula */}
                <td className="px-4 py-3">
                  <span className="text-white font-medium block">{d.cliente_nombre}</span>
                  <span className="text-blue-300/50 font-mono text-xs">{d.cliente_cedula || "—"}</span>
                </td>

                {/* Sucursal */}
                <td className="px-4 py-3">
                  <span className="bg-blue-900/30 border border-blue-800/40 text-blue-300 text-xs px-2 py-0.5 rounded-md">
                    {d.sucursal_nombre || "—"}
                  </span>
                </td>

                {/* Saldo / Valor */}
                <td className="px-4 py-3 text-center">
                  {d.tipo === "contado" ? (
                    <span className="text-emerald-400 font-bold block">${Math.round(d.total).toLocaleString("es-CO")}</span>
                  ) : (
                    <>
                      <span className="text-red-400 font-bold block">${Math.round(d.saldo).toLocaleString("es-CO")}</span>
                      <span className="text-blue-300/40 text-xs">de ${Math.round(d.total).toLocaleString("es-CO")}</span>
                    </>
                  )}
                </td>

                {/* Pagado */}
                <td className="px-4 py-3 text-center">
                  <span className="text-emerald-400 font-semibold">${Math.round(d.total_pagado).toLocaleString("es-CO")}</span>
                </td>

                {/* Cuotas */}
                <td className="px-4 py-3 text-center">
                  {d.tipo === "contado" ? (
                    <span className="text-blue-400/30 text-xs">—</span>
                  ) : (() => {
                    const primeraPendiente = (d.cuotas || []).find((c: any) => c.estado === "pendiente");
                    const valorCuota = primeraPendiente?.monto ?? 0;
                    return (
                      <>
                        <div>
                          <span className="text-emerald-400 font-semibold">{d.cuotas_pagadas}</span>
                          <span className="text-blue-500 mx-1">/</span>
                          <span className="text-red-400 font-semibold">{d.cuotas_pendientes + d.cuotas_pagadas}</span>
                        </div>
                        {valorCuota > 0 && (
                          <span className="text-blue-300/40 text-xs block">
                            ${Math.round(valorCuota).toLocaleString("es-CO")} c/u
                          </span>
                        )}
                        {d.total_pagado > 0 && (
                          <span className="text-emerald-400/60 text-xs block">
                            ${Math.round(d.total_pagado).toLocaleString("es-CO")} pagado
                          </span>
                        )}
                      </>
                    );
                  })()}
                </td>

                {/* Estado */}
                <td className="px-4 py-3 text-center">
                  {d.tipo === "contado" ? (
                    <span className="inline-flex items-center gap-1 bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-medium px-2.5 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block" />
                      Contado
                    </span>
                  ) : d.saldo === 0 ? (
                    <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium px-2.5 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                      Pagado
                    </span>
                  ) : (
                    <EstadoBadge pagadas={d.cuotas_pagadas || 0} pendientes={d.cuotas_pendientes || 0} />
                  )}
                </td>

                {/* Acciones */}
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={() => onVerDetalle(d.id)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-blue-600/20 border border-blue-500/40 text-blue-300 hover:bg-blue-600/50 hover:border-blue-400 hover:text-white transition-all"
                    >
                      Detalle
                    </button>
                    {onAbonar && d.tipo !== "contado" && (d.cuotas || []).some((c: any) => c.estado === "pendiente") && (
                      <button
                        onClick={() => {
                          const primeraPendiente = (d.cuotas || []).find((c: any) => c.estado === "pendiente");
                          if (primeraPendiente) onAbonar({ ...primeraPendiente, venta_id: d.id, venta_saldo: d.saldo, items: d.items, cuotas: d.cuotas });
                        }}
                        className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/50 hover:border-emerald-400 hover:text-white transition-all"
                      >
                        Abonar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
