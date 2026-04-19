"use client";

import { useState } from "react";
import { LEAD_ESTADOS } from "@/types/lead";

export default function LeadCard({ lead, onUpdate }: any) {
  const [nota, setNota] = useState(lead.nota || "");
  const [estado, setEstado] = useState(lead.estado);

  const handleSave = async () => {
    await onUpdate(lead.id, { estado, nota });
  };

  return (
    <div className="bg-zinc-900 p-4 rounded-xl space-y-3 border border-zinc-700">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold">{lead.nombre}</h2>
          <p className="text-sm text-gray-400">{lead.telefono}</p>
        </div>

        <a
          href={`https://wa.me/${lead.telefono}`}
          target="_blank"
          className="bg-green-600 px-3 py-1 rounded-lg text-sm"
        >
          WhatsApp
        </a>
      </div>

      {/* Estado dinámico 🔥 */}
      <select
        value={estado}
        onChange={(e) => setEstado(e.target.value)}
        className="w-full bg-black border border-zinc-600 p-2 rounded"
      >
        {LEAD_ESTADOS.map((e) => (
          <option key={e.value} value={e.value}>
            {e.label}
          </option>
        ))}
      </select>

      {/* Nota */}
      <textarea
        value={nota}
        onChange={(e) => setNota(e.target.value)}
        placeholder="Ej: paga el viernes..."
        className="w-full bg-black border border-zinc-600 p-2 rounded"
      />

      <button
        onClick={handleSave}
        className="bg-blue-600 w-full py-2 rounded-lg"
      >
        Guardar
      </button>
    </div>
  );
}