"use client";

import { useEffect, useState } from "react";
import { deudaService } from "@/services/deuda.service";
import DeudaTable from "@/components/deudas/deuda-table";
import DeudaPagoModal from "@/components/deudas/deuda-pago-modal";
import DeudaDetalleModal from "@/components/deudas/deuda-detalle-modal";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";


export default function DeudasPage() {
  const [deudas, setDeudas] = useState<any[]>([]);
  const [cuotaSeleccionada, setCuotaSeleccionada] = useState<any>(null);
  const [ventaSeleccionada, setVentaSeleccionada] = useState<any>(null);
  const [search, setSearch] = useState("");
  const user = useUser();
  const router = useRouter();

  const load = async () => {
  try {
    const data = await deudaService.getAll();
    console.log("DEUDAS:", data);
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
  if (!user) return;

  if (user.perfil?.rol === "admin") {
    load();
  }
  }, [user]);

  useEffect(() => {
  if (!user) return;

  if (user.perfil?.rol !== "admin") {
    router.replace("/ventas");
  }
  }, [user]);

  if (!user) return null;

  return (
    <div className="p-6 text-white">
      <h1 className="text-3xl font-bold mb-4">Deudas</h1>
            <input
        placeholder="Buscar cliente o cédula..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="input-neon w-full p-2 rounded mb-4"
        />

      <DeudaTable
        deudas={deudasFiltradas}
        onVerDetalle={(id) => {
            const venta = deudas.find((d) => d.id === id);
            setVentaSeleccionada(venta);
        }}
        />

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

      {ventaSeleccionada && (
        <DeudaDetalleModal
            venta={ventaSeleccionada}
            onClose={() => setVentaSeleccionada(null)}
            onAbonar={(cuota) => {
            setVentaSeleccionada(null);
            setCuotaSeleccionada({
                ...cuota,
                venta_id: ventaSeleccionada.id, // 🔥 clave
            });
            }}
        />
        )}
    </div>
  );
}