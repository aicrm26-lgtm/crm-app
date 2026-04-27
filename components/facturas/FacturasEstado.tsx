"use client";

import { useEffect, useState } from "react";
import { deudaService } from "@/services/cartera.service";
import DeudaTable from "@/components/deudas/deuda-table";
import DeudaPagoModal from "@/components/deudas/deuda-pago-modal";
import DeudaDetalleModal from "@/components/deudas/deuda-detalle-modal";
import { useUser } from "@/hooks/useUser";

export default function FacturasEstado() {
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

  const deudasFiltradas = deudas.filter((d) =>
    `${d.cliente_nombre} ${d.cliente_documento || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  useEffect(() => {
    if (user?.perfil?.rol === "admin") {
      load();
    }
  }, [user]);

  if (!user) return null;

  return (
    <div className="space-y-4">
      <input
        placeholder="Buscar cliente o cédula..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="input-neon w-full p-2 rounded"
      />

      <DeudaTable
        deudas={deudasFiltradas}
        onVerDetalle={(id) => {
          const venta = deudas.find((d) => d.id === id);
          setVentaSeleccionada(venta);
        }}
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