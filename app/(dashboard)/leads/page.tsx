"use client";
{/*oeoeoeoeoe */}
import { useEffect, useState } from "react";
import { leadService } from "@/services/lead.service";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import CallCenterView from "@/components/leads/CallCenterView";

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const { user, loading } = useUser();
  const [filtro, setFiltro] = useState("pendiente");
  const router = useRouter();

  const load = async () => {
    const data = await leadService.getAll();
    setLeads(data);
  };

  const hasLoaded = useRef(false);

  useEffect(() => {
    if (loading) return;
    if (!user?.id) return;
    if (hasLoaded.current) return;

    hasLoaded.current = true;
    load();
  }, [user?.id, loading]);

  if (!user) return null;

  const leadsFiltrados =
  filtro === "todos"
    ? leads
    : leads.filter((l) => l.estado === filtro);

  return (
    <div className="p-6 text-white space-y-4">
      <h1 className="text-3xl font-bold">📞 Leads / Llamadas</h1>

      {leads.length === 0 && (
        <p className="text-gray-400">No hay leads aún</p>
      )}

      <select
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        className="bg-black border border-zinc-600 p-2 rounded"
        >
        <option value="pendiente">Pendientes</option>
        <option value="no_responde">No responde</option>
        <option value="contactado">Contactados</option>
        <option value="promesa_pago">Promesas</option>
        <option value="todos">Todos</option>
      </select>

      <CallCenterView
        leads={leadsFiltrados}
        onUpdate={async (id: string, data: any) => {
            await leadService.updateLead(id, data);
        }}
        />
    </div>
  );
}