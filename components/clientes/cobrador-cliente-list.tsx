"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useUser } from "@/hooks/useUser";
import DeudaPagoModal from "@/components/deudas/deuda-pago-modal";
import { deudaService } from "@/services/cartera.service";

interface ClienteDeuda {
  id: string;
  nombre: string;
  cedula: string;
  telefono: string;
  saldo_total: number;
  valor_total: number;
  cuotas_pagadas: number;
  cuotas_pendientes: number;
  proxima_cuota: any;
  venta_id: string;
}

function EstadoBadge({ pagadas, pendientes }: { pagadas: number; pendientes: number }) {
  const total = pagadas + pendientes;
  const ratio = total > 0 ? pagadas / total : 1;
  if (total === 0) return <span className="text-blue-400/60 text-xs">Sin deuda</span>;
  if (ratio >= 0.6) return (
    <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-2 py-0.5 rounded-full">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" /> Buena paga
    </span>
  );
  if (ratio >= 0.3) return (
    <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs px-2 py-0.5 rounded-full">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" /> Regular
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 bg-red-500/10 border border-red-500/30 text-red-400 text-xs px-2 py-0.5 rounded-full">
      <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse inline-block" /> En mora
    </span>
  );
}

export default function CobradorClienteList({
  clientes,
  search,
  onEdit,
}: {
  clientes: any[];
  search: string;
  onEdit: (c: any) => void;
}) {
  const { perfil } = useUser();
  const [deudas, setDeudas] = useState<any[]>([]);
  const [cuotaSeleccionada, setCuotaSeleccionada] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!perfil) return;
    cargarDeudas();
  }, [perfil]);

  const cargarDeudas = async () => {
    setLoading(true);
    try {
      const data = await deudaService.getAll();
      setDeudas(data);
    } finally {
      setLoading(false);
    }
  };

  // Armar mapa cliente_id → resumen de deuda
  const deudaMap: Record<string, { saldo: number; valor: number; pagadas: number; pendientes: number; proxima: any; venta_id: string }> = {};
  deudas.forEach((d) => {
    if (!deudaMap[d.cliente_id]) {
      deudaMap[d.cliente_id] = { saldo: 0, valor: 0, pagadas: 0, pendientes: 0, proxima: null, venta_id: d.id };
    }
    const entry = deudaMap[d.cliente_id];
    entry.saldo += d.saldo;
    entry.valor += d.total;
    entry.pagadas += d.cuotas_pagadas;
    entry.pendientes += d.cuotas_pendientes;
    // Próxima cuota pendiente más antigua
    const pendiente = (d.cuotas || []).find((c: any) => c.estado === "pendiente");
    if (pendiente && !entry.proxima) {
      entry.proxima = { ...pendiente, venta_id: d.id, items: d.items, cuotas: d.cuotas };
    }
  });

  const filtrados = clientes.filter((c) =>
    c.nombre.toLowerCase().includes(search.toLowerCase()) ||
    (c.cedula || "").includes(search) ||
    (c.telefono || "").includes(search)
  );

  // Ordenar: primero los que tienen deuda, luego por saldo desc
  const ordenados = [...filtrados].sort((a, b) => {
    const sa = deudaMap[a.id]?.saldo ?? 0;
    const sb = deudaMap[b.id]?.saldo ?? 0;
    return sb - sa;
  });

  return (
    <>
      <div className="rounded-2xl overflow-x-auto border border-blue-900/60 shadow-xl shadow-blue-950/40">
        <table className="min-w-full text-sm whitespace-nowrap">
          <thead>
            <tr className="bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/70 uppercase text-xs tracking-wider">
              <th className="px-4 py-3 text-left font-semibold">Cliente</th>
              <th className="px-4 py-3 text-left font-semibold">Teléfono</th>
              <th className="px-4 py-3 text-center font-semibold">Saldo</th>
              <th className="px-4 py-3 text-center font-semibold">Cuotas</th>
              <th className="px-4 py-3 text-center font-semibold">Estado</th>
              <th className="px-4 py-3 text-center font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-blue-900/40">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-blue-400/40 text-sm bg-[#060f1e]">
                  Cargando...
                </td>
              </tr>
            ) : ordenados.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-blue-400/40 text-sm bg-[#060f1e]">
                  Sin clientes
                </td>
              </tr>
            ) : (
              ordenados.map((c, i) => {
                const d = deudaMap[c.id];
                const tieneDeuda = d && d.saldo > 0;
                return (
                  <tr key={c.id} className={`group transition-colors duration-150 ${i % 2 === 0 ? "bg-[#060f1e]" : "bg-[#071222]"} hover:bg-[#0e2040]`}>
                    {/* Cliente */}
                    <td className="px-4 py-3">
                      <p className="text-white font-medium">{c.nombre}</p>
                      <p className="text-blue-300/50 font-mono text-xs">CC {c.cedula || "—"}</p>
                    </td>

                    {/* Teléfono */}
                    <td className="px-4 py-3">
                      <a href={`tel:${c.telefono}`} className="text-blue-400 hover:text-blue-300 text-sm">
                        📞 {c.telefono}
                      </a>
                    </td>

                    {/* Saldo */}
                    <td className="px-4 py-3 text-center">
                      {tieneDeuda ? (
                        <>
                          <p className="text-red-400 font-bold">${d.saldo.toLocaleString()}</p>
                          <p className="text-blue-300/40 text-xs">de ${d.valor.toLocaleString()}</p>
                        </>
                      ) : (
                        <span className="text-emerald-400/60 text-xs">Al día</span>
                      )}
                    </td>

                    {/* Cuotas */}
                    <td className="px-4 py-3 text-center">
                      {d ? (
                        <>
                          <span className="text-emerald-400 font-semibold">{d.pagadas}</span>
                          <span className="text-blue-500 mx-1">/</span>
                          <span className="text-red-400 font-semibold">{d.pendientes}</span>
                        </>
                      ) : (
                        <span className="text-blue-400/30 text-xs">—</span>
                      )}
                    </td>

                    {/* Estado */}
                    <td className="px-4 py-3 text-center">
                      <EstadoBadge pagadas={d?.pagadas ?? 0} pendientes={d?.pendientes ?? 0} />
                    </td>

                    {/* Acciones */}
                    <td className="px-4 py-3">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => onEdit(c)}
                          className="text-xs px-3 py-1.5 rounded-lg bg-blue-600/20 border border-blue-500/40 text-blue-300 hover:bg-blue-600/50 hover:text-white transition-all"
                        >
                          Editar
                        </button>
                        {tieneDeuda && d.proxima && (
                          <button
                            onClick={() => setCuotaSeleccionada(d.proxima)}
                            className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/50 hover:text-white transition-all"
                          >
                            Abonar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {cuotaSeleccionada && (
        <DeudaPagoModal
          cuota={cuotaSeleccionada}
          onClose={() => setCuotaSeleccionada(null)}
          onConfirm={async (monto, metodo) => {
            try {
              await deudaService.pagarCuota(
                cuotaSeleccionada.id,
                cuotaSeleccionada.venta_id,
                monto,
                metodo
              );
              await cargarDeudas();
              setCuotaSeleccionada(null);
            } catch (err) {
              console.error(err);
              alert("Error al registrar abono ❌");
            }
          }}
        />
      )}
    </>
  );
}
