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
  const [clientesSeleccionados, setClientesSeleccionados] = useState<string[]>([]);
  const [ventaSeleccionada, setVentaSeleccionada] = useState<any>(null);
  const [puntosVenta, setPuntosVenta] = useState<any[]>([]);
  const [sucursales, setSucursales] = useState<any[]>([]);
  const [sucursalId, setSucursalId] = useState("todos");
  const [puntoVentaId, setPuntoVentaId] = useState("todos");
  const [tab, setTab] = useState<"clientes" | "historial">("clientes");
  const [showForm, setShowForm] = useState(false);
  const { user, perfil, loading } = useUser();
  const router = useRouter();

  const esAcceso = ["admin", "superadmin", "cobrador"].includes(perfil?.rol || "");

  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/login"); return; }
    if (!esAcceso) { router.replace("/facturas"); return; }
  }, [user, perfil, loading]);

  useEffect(() => {
    campanaService.getAll().then(setCampanas);
    puntoVentaService.getAll().then(setPuntosVenta);
    sucursalService.getAll().then(setSucursales);
  }, []);

  useEffect(() => {
    campanaService.getClientesConDeudaDetalle({ sucursalId, puntoVentaId }).then(setDetalle);
  }, [sucursalId, puntoVentaId]);

  if (!user || loading) return null;

  const handleCreate = async (data: any) => {
    await campanaService.create(data);
    campanaService.getAll().then(setCampanas);
    setShowForm(false);
    setTab("historial");
  };

  const handleEnviar = async (id: string) => {
    await campanaService.enviar(id, clientesSeleccionados);
    campanaService.getAll().then(setCampanas);
  };

  const tabCls = (active: boolean) =>
    `px-5 py-2 rounded-xl text-sm font-semibold transition-colors ${
      active
        ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40"
        : "bg-blue-600/10 border border-blue-800 text-blue-300 hover:bg-blue-600/20"
    }`;

  return (
    <div className="p-6 space-y-6">

      {/* Header */}
      <div className="relative rounded-2xl overflow-hidden border border-blue-900/40 bg-gradient-to-br from-[#071222] via-[#0a1a35] to-[#060f1e] p-8">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-64 h-32 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative text-center">
          <p className="text-blue-400/60 text-xs font-semibold uppercase tracking-widest mb-1">Lion Heart Capital</p>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">Campañas</h1>
          <p className="text-blue-300/50 text-sm mt-2">Segmenta y contacta clientes con deuda pendiente</p>
        </div>
        {/* Badge impacto */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 text-center bg-blue-600/20 border border-blue-500/30 rounded-xl px-5 py-3">
          <p className="text-3xl font-extrabold text-blue-300">{clientesImpactados}</p>
          <p className="text-blue-400/60 text-xs mt-0.5">clientes a impactar</p>
        </div>
        {/* Botón nueva campaña */}
        <button
          onClick={() => { setShowForm((v) => !v); setTab("clientes"); }}
          className={`absolute left-6 top-1/2 -translate-y-1/2 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            showForm
              ? "bg-blue-700 text-white border border-blue-500"
              : "bg-blue-600/20 border border-blue-700/60 text-blue-300 hover:bg-blue-600/40 hover:border-blue-500"
          }`}
        >
          <span className="text-lg leading-none">{showForm ? "✕" : "+"}</span>
          {showForm ? "Cancelar" : "Nueva campaña"}
        </button>
      </div>

      {/* Form nueva campaña */}
      {showForm && (
        <CampanaForm onCreate={handleCreate} clientesSeleccionados={clientesSeleccionados} />
      )}

      {/* Tabs */}
      <div className="flex gap-3">
        <button onClick={() => setTab("clientes")} className={tabCls(tab === "clientes")}>
          Clientes a impactar
        </button>
        <button onClick={() => setTab("historial")} className={tabCls(tab === "historial")}>
          Historial
          {campanas.length > 0 && (
            <span className="ml-2 bg-blue-500/30 text-blue-200 text-xs px-2 py-0.5 rounded-full">{campanas.length}</span>
          )}
        </button>
      </div>

      {/* Contenido por tab */}
      {tab === "clientes" ? (
        <ClientesImpactados
          data={detalle}
          puntosVenta={puntosVenta}
          sucursales={sucursales}
          sucursalId={sucursalId}
          setSucursalId={setSucursalId}
          puntoVentaId={puntoVentaId}
          setPuntoVentaId={setPuntoVentaId}
          rol={perfil?.rol || ""}
          sucursalPerfil={perfil?.sucursal_id}
          onVerDetalle={(id) => setVentaSeleccionada(detalle.find((v) => v.id === id))}
          onSeleccionarClientes={setClientesSeleccionados}
          onActualizarImpactados={setClientesImpactados}
        />
      ) : (
        <CampanaList campanas={campanas} onEnviar={handleEnviar} />
      )}

      {ventaSeleccionada && (
        <DeudaDetalleModal
          venta={ventaSeleccionada}
          onClose={() => setVentaSeleccionada(null)}
          onAbonar={() => {}}
        />
      )}
    </div>
  );
}
