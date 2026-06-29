  "use client";
  import { useEffect, useState } from "react";
  import { campanaService } from "@/services/campana.service";
  import CampanaForm from "@/components/campanas/campana-form";
  import CampanaList from "@/components/campanas/campana-list";
  import { Campana } from "@/types/campana";
  import ClientesImpactados from "@/components/campanas/clientes-impactados";
  import { useUser } from "@/hooks/useUser";
  import { useRouter } from "next/navigation";
  import DeudaDetalleModal from "@/components/deudas/deuda-detalle-modal";
  import { puntoVentaService } from "@/services/punto-venta.service";
  import { sucursalService } from "@/services/sucursal.service";

  export default function CampanasPage() {
    const [campanas, setCampanas] = useState<Campana[]>([]);
    const [clientesImpactados, setClientesImpactados] = useState(0);
    const [detalle, setDetalle] = useState<any[]>([]);
    const { user, perfil, loading } = useUser();
    const router = useRouter();
    const loadDetalle = async (
      sucursal = sucursalId,
      punto = puntoVentaId
    ) => {
      const data =
        await campanaService.getClientesConDeudaDetalle({
          sucursalId: sucursal,
          puntoVentaId: punto,
        });

      setDetalle(data);
    };
    const [clientesSeleccionados, setClientesSeleccionados] = useState<string[]>([]);
    const load = async () => {
      const data = await campanaService.getAll();
      setCampanas(data);
    };
    const [ventaSeleccionada, setVentaSeleccionada] = useState<any>(null);  
    const esAdmin = ["admin", "superadmin", "cobrador"].includes(perfil?.rol || "");
    const [puntosVenta, setPuntosVenta] = useState<any[]>([]);   
    const loadPuntosVenta = async () => {
      const data = await puntoVentaService.getAll();
      setPuntosVenta(data);
    };
    const [sucursales, setSucursales] = useState<any[]>([]);
    const [sucursalId, setSucursalId] = useState("todos");
    const [puntoVentaId, setPuntoVentaId] = useState("todos");
    const loadSucursales = async () => {
      const data = await sucursalService.getAll();
      setSucursales(data);
    };

    useEffect(() => {
      if (loading) return;

      if (!user) {
        router.replace("/login");
        return;
      }

      if (!esAdmin) {
        router.replace("/facturas");
      }
    }, [user, perfil, loading, router]);

    useEffect(() => {
      load();
      loadPuntosVenta();
      loadSucursales();
    }, []);

    useEffect(() => {
      loadDetalle();
    }, [sucursalId, puntoVentaId]);

    if (!user) return null;

    const handleCreate = async (data: any) => {
      await campanaService.create(data);
      load();
    };

    const handleEnviar = async (id: string) => {
      await campanaService.enviar(id, clientesSeleccionados);
      load();
      
    };

    return (
      <div className="space-y-6">

        {/* 1. Crear campaña */}
          <ClientesImpactados
            data={detalle}
            puntosVenta={puntosVenta}

            sucursales={sucursales}
            sucursalId={sucursalId}
            setSucursalId={setSucursalId}

            puntoVentaId={puntoVentaId}
            setPuntoVentaId={setPuntoVentaId}

            esSuperAdmin={perfil?.rol === "superadmin"}

            onVerDetalle={(id) => {
              const venta = detalle.find((v) => v.id === id);
              setVentaSeleccionada(venta);
            }}
            onSeleccionarClientes={(ids) => {
              setClientesSeleccionados(ids);
            }}
            onActualizarImpactados={(count) => {
              setClientesImpactados(count);
            }}
          />

          {detalle.length === 0 && (
            <div className="text-center py-6 text-gray-400">
              No hay clientes con deuda para los filtros seleccionados
            </div>
          )}

          

        {/* 2. Vista previa (impacto) */}
        <div className="border border-yellow-500 p-3 rounded">
          <p>
            👥 Esta campaña impactará a{" "}
            <span className="font-bold">{clientesImpactados}</span> clientes con deuda
          </p>
        </div>

        <CampanaForm 
        onCreate={handleCreate}
        clientesSeleccionados={clientesSeleccionados}      
        />      

        {ventaSeleccionada && (
          <DeudaDetalleModal
            venta={ventaSeleccionada}
            onClose={() => setVentaSeleccionada(null)}
            onAbonar={() => {}}
          />
        )}
        {/* 3. Historial */}
        <CampanaList campanas={campanas} onEnviar={handleEnviar} />

      </div>
    );
  }