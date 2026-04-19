"use client";

import { useEffect, useState } from "react";
import { campanaService } from "@/services/campana.service";
import CampanaForm from "@/components/campanas/campana-form";
import CampanaList from "@/components/campanas/campana-list";
import { Campana } from "@/types/campana";
import ClientesImpactados from "@/components/campanas/clientes-impactados";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
import LeadCard from "@/components/leads/LeadCard";


export default function CampanasPage() {
  const [campanas, setCampanas] = useState<Campana[]>([]);
  const [clientesImpactados, setClientesImpactados] = useState(0);
  const [detalle, setDetalle] = useState<any[]>([]);
  const user = useUser();
  const router = useRouter();
  const loadDetalle = async () => {
  const data = await campanaService.getClientesConDeudaDetalle();
  setDetalle(data);
  };

  const loadClientes = async () => {
  const count = await campanaService.getClientesConDeudaCount();
  setClientesImpactados(count);
  };

  const load = async () => {
    const data = await campanaService.getAll();
    setCampanas(data);
  };

  useEffect(() => {
  if (!user) return;

  if (user.perfil?.rol !== "admin") {
    router.replace("/ventas");
  }
  }, [user]);

  useEffect(() => {
    load();
    loadClientes();
    loadDetalle();
  }, []);

  if (!user) return null;

  const handleCreate = async (data: any) => {
    await campanaService.create(data);
    load();
  };

  const handleEnviar = async (id: string) => {
    await campanaService.enviar(id);
    load();
    
  };

  return (
    <div className="space-y-6">

      {/* 1. Crear campaña */}
      <CampanaForm onCreate={handleCreate} />

      {/* 2. Vista previa (impacto) */}
      <div className="border border-yellow-500 p-3 rounded">
        <p>
          👥 Esta campaña impactará a{" "}
          <span className="font-bold">{clientesImpactados}</span> clientes con deuda
        </p>
      </div>

      {detalle.length > 0 && (
        <ClientesImpactados data={detalle} />
      )}
      {/* 3. Historial */}
      <CampanaList campanas={campanas} onEnviar={handleEnviar} />

    </div>
  );
}