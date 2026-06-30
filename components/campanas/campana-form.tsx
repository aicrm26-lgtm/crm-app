"use client";

import { useState } from "react";

interface Props {
  onCreate: (data: any) => void;
  clientesSeleccionados: string[];
}

export default function CampanaForm({ onCreate, clientesSeleccionados }: Props) {
  const [nombre, setNombre] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [tipo, setTipo] = useState("cobro");
  const [canal, setCanal] = useState("whatsapp");

  const inputCls =
    "w-full px-4 py-2.5 rounded-xl bg-[#0a1628] border border-blue-900/60 text-white placeholder-blue-400/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all text-sm";
  const selectCls = inputCls + " cursor-pointer";
  const labelCls = "block text-xs font-semibold text-blue-400/70 uppercase tracking-wider mb-1.5";

  const handleCreate = () => {
    if (!nombre.trim() || !mensaje.trim()) return;
    onCreate({ nombre, mensaje, tipo, canal, clientes: clientesSeleccionados });
    setNombre("");
    setMensaje("");
  };

  const canalesIcon: Record<string, string> = {
    whatsapp: "💬",
    sms: "📱",
    llamada: "📞",
  };

  return (
    <div className="rounded-2xl border border-blue-900/40 bg-gradient-to-br from-[#071222] via-[#0a1a35] to-[#060f1e] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-blue-900/40 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-blue-400/60 uppercase tracking-widest">Configuración</p>
          <h2 className="text-lg font-bold text-white mt-0.5">Nueva campaña</h2>
        </div>
        {clientesSeleccionados.length > 0 && (
          <div className="flex items-center gap-2 bg-blue-600/20 border border-blue-500/30 rounded-xl px-4 py-2">
            <span className="text-2xl font-extrabold text-blue-300">{clientesSeleccionados.length}</span>
            <span className="text-blue-400/60 text-xs leading-tight">clientes<br />seleccionados</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* Nombre */}
        <div className="md:col-span-2">
          <label className={labelCls}>Nombre de la campaña</label>
          <input
            placeholder="Ej: Cobro cartera junio 2026"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className={inputCls}
          />
        </div>

        {/* Canal */}
        <div>
          <label className={labelCls}>Canal de envío</label>
          <select value={canal} onChange={(e) => setCanal(e.target.value)} className={selectCls}>
            <option value="whatsapp">💬 WhatsApp</option>
            <option value="sms">📱 SMS</option>
            <option value="llamada">📞 Llamada</option>
          </select>
        </div>

        {/* Tipo */}
        <div>
          <label className={labelCls}>Tipo de campaña</label>
          <select value={tipo} onChange={(e) => setTipo(e.target.value)} className={selectCls}>
            <option value="cobro">Cobro de cartera</option>
            <option value="promo">Promoción</option>
          </select>
        </div>

        {/* Mensaje */}
        <div className="md:col-span-2">
          <label className={labelCls}>Mensaje para el cliente</label>
          <textarea
            rows={4}
            placeholder="Ej: Hola, le recordamos que tiene un saldo pendiente con Lion Heart Capital. Por favor comuníquese con nosotros..."
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            className={inputCls + " resize-none"}
          />
          <p className="text-blue-400/40 text-xs mt-1.5">{mensaje.length} caracteres</p>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-blue-900/40 flex items-center justify-between gap-4">
        <p className="text-blue-400/50 text-sm">
          {clientesSeleccionados.length === 0
            ? "Selecciona clientes en la tabla para enviar la campaña"
            : `Se enviará a ${clientesSeleccionados.length} cliente${clientesSeleccionados.length !== 1 ? "s" : ""} via ${canalesIcon[canal]} ${canal}`}
        </p>
        <button
          onClick={handleCreate}
          disabled={!nombre.trim() || !mensaje.trim() || clientesSeleccionados.length === 0}
          className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-all shadow-lg shadow-blue-900/40 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Crear campaña
        </button>
      </div>
    </div>
  );
}
