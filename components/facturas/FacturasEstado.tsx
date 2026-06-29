"use client";

import { useEffect, useState } from "react";
import { deudaService } from "@/services/cartera.service";
import DeudaTable from "@/components/deudas/deuda-table";
import DeudaPagoModal from "@/components/deudas/deuda-pago-modal";
import DeudaDetalleModal from "@/components/deudas/deuda-detalle-modal";
import { useUser } from "@/hooks/useUser";

interface Props {
  clienteId?: string | null;
}

export default function FacturasEstado({ clienteId }: Props = {}) {
  const [deudas, setDeudas] = useState<any[]>([]);
  const [cuotaSeleccionada, setCuotaSeleccionada] = useState<any>(null);
  const [ventaSeleccionada, setVentaSeleccionada] = useState<any>(null);
  const [search, setSearch] = useState("");
  const user = useUser();

  const load = async () => {
    try {
      const data = await deudaService.getAll();
      setDeudas(data);
    } catch (err) {
      console.error("ERROR CARGANDO DEUDAS:", err);
    }
  };

  const deudasFiltradas = deudas.filter((d) => {
    if (clienteId) return d.cliente_id === clienteId;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      `${d.cliente_nombre} ${d.cliente_cedula || ""}`.toLowerCase().includes(q) ||
      (d.numero_factura && String(d.numero_factura).toLowerCase().includes(q)) ||
      (d.cliente_telefono && String(d.cliente_telefono).includes(q))
    );
  });

  useEffect(() => {
    if (!user) return;

    load();
  }, [user]);

  if (!user) return null;

  return (
    <div className="space-y-4">
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400/60 text-sm">🔍</span>
        <input
          placeholder="Buscar cliente, cédula, teléfono o # factura..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#071222] border border-blue-900/60 text-white placeholder-blue-400/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all text-sm"
        />
      </div>

      <DeudaTable
        deudas={deudasFiltradas}
        onVerDetalle={(id) => {
          const venta = deudas.find((d) => d.id === id);
          setVentaSeleccionada(venta);
        }}
        onAbonar={(cuota) => setCuotaSeleccionada(cuota)}
      />

      {/* modales igual */}

      {ventaSeleccionada && (
            <DeudaDetalleModal
                venta={ventaSeleccionada}
                onClose={() => setVentaSeleccionada(null)}
                onAbonar={(cuota) => {
                setVentaSeleccionada(null);
                setCuotaSeleccionada({
                    ...cuota,
                    venta_id: ventaSeleccionada.id,
                });
                }}
            />
            )}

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

                    await load();
                    setCuotaSeleccionada(null);
                } catch (err) {
                    console.error("Error pagando:", err);
                    alert("Error al pagar ❌");
                }
                }}
                />
            )}
    </div>
  );
}