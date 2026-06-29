"use client";

import { useState } from "react";
import { inventarioService } from "@/services/inventario.service";

export default function EnviosPendientes({
  envios,
  onConfirmado,
}: {
  envios: any[];
  onConfirmado: () => void;
}) {
  const [confirmando, setConfirmando] = useState<string | null>(null);

  const handleConfirmar = async (envioId: string) => {
    setConfirmando(envioId);
    try {
      await inventarioService.confirmarEnvio(envioId);
      onConfirmado();
    } catch (err: any) {
      alert(err?.message || "Error confirmando");
    } finally {
      setConfirmando(null);
    }
  };

  if (envios.length === 0) return null;

  return (
    <div className="space-y-3">
      {envios.map((envio) => (
        <div
          key={envio.id}
          className="bg-amber-500/5 border border-amber-500/30 rounded-2xl p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse inline-block" />
                <span className="text-amber-300 font-semibold text-sm">Inventario pendiente de confirmar</span>
              </div>

              {envio.notas && (
                <p className="text-blue-300/60 text-xs mb-2">{envio.notas}</p>
              )}

              <div className="space-y-1">
                {(envio.envio_items || []).map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between text-sm">
                    <span className="text-white">{item.productos?.nombre || "Producto"}</span>
                    <span className="text-amber-400 font-mono font-bold">× {item.cantidad}</span>
                  </div>
                ))}
              </div>

              <p className="text-blue-400/40 text-xs mt-2">
                {new Date(envio.created_at).toLocaleDateString("es-CO", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>

            <button
              onClick={() => handleConfirmar(envio.id)}
              disabled={confirmando === envio.id}
              className="shrink-0 px-4 py-2 bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/40 hover:text-white rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
            >
              {confirmando === envio.id ? "..." : "Confirmar recepción"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
