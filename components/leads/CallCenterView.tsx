"use client";

import { useState, useEffect } from "react";
import { LEAD_ESTADOS } from "@/types/lead";

export default function CallCenterView({ leads, onUpdate }: any) {
  const [index, setIndex] = useState(0);
  const [nota, setNota] = useState("");
  const [estado, setEstado] = useState("pendiente");

  const lead = leads[index];

  useEffect(() => {
    if (!lead) return;
    setNota(lead.nota || "");
    setEstado(lead.estado);
  }, [lead]);

  if (!lead) {
    return (
      <div className="text-center text-gray-400">
        🎉 No hay más leads
      </div>
    );
  }

  const handleNext = async () => {
    await onUpdate(lead.id, { estado, nota });
    setIndex((prev) => prev + 1);
  };

  return (
    <div className="bg-zinc-900 p-6 rounded-xl space-y-4 border border-zinc-700 max-w-xl mx-auto">
      
      {/* Cliente */}
      <div>
        <h2 className="text-2xl font-bold">{lead.nombre}</h2>
        <p className="text-gray-400">{lead.telefono}</p>
      </div>

      {/* Acciones */}
      <div className="flex gap-3">
        <a
          href={`https://wa.me/${lead.telefono}`}
          target="_blank"
          className="bg-green-600 px-4 py-2 rounded-lg"
        >
          WhatsApp
        </a>

        <a
          href={`tel:${lead.telefono}`}
          className="bg-blue-600 px-4 py-2 rounded-lg"
        >
          Llamar
        </a>
      </div>

      {/* Estado */}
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
        placeholder="Ej: paga mañana, no contesta, etc..."
        className="w-full bg-black border border-zinc-600 p-2 rounded"
      />

      {/* Botón clave 🔥 */}
      <button
        onClick={handleNext}
        className="bg-blue-600 w-full py-3 rounded-xl text-lg font-bold"
      >
        Guardar y siguiente ▶
      </button>

      {/* Progreso */}
      <p className="text-center text-gray-400 text-sm">
        {index + 1} / {leads.length}
      </p>
    </div>
  );
}