"use client";

import { Cliente } from "@/types/cliente";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useState } from "react";

interface Props {
  clientes: Cliente[];
  onEdit: (cliente: Cliente) => void;
  onDelete: (id: string) => void;
}

const AVATAR_COLORS = [
  "bg-blue-600",  "bg-violet-600", "bg-emerald-600",
  "bg-amber-600", "bg-rose-600",   "bg-cyan-600",
  "bg-pink-600",  "bg-indigo-600",
];

function avatarColor(nombre: string) {
  const i = nombre.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[i];
}

function iniciales(nombre: string) {
  return nombre.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase();
}

function ConfirmDelete({ nombre, onConfirm, onCancel }: { nombre: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#060f1e] border border-red-900/50 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
        <p className="text-white font-semibold text-lg mb-1">¿Eliminar cliente?</p>
        <p className="text-blue-300/50 text-sm mb-6">
          Se eliminará <span className="text-white font-medium">{nombre}</span> y no se podrá recuperar.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl border border-blue-800 text-blue-300 text-sm hover:bg-blue-900/20 transition-colors">
            Cancelar
          </button>
          <button onClick={onConfirm} className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-colors">
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ClienteList({ clientes, onEdit, onDelete }: Props) {
  const router = useRouter();
  const { perfil } = useUser();
  const esCobrador = perfil?.rol === "cobrador";
  const esVendedor = perfil?.rol === "vendedor";
  const puedeEliminar = !esCobrador && !esVendedor;

  const [confirmId, setConfirmId] = useState<string | null>(null);
  const clienteAEliminar = clientes.find(c => c.id === confirmId);

  const irHistorial = (c: Cliente) =>
    router.push(`/facturas?clienteId=${c.id}&clienteNombre=${encodeURIComponent(c.nombre)}`);

  if (clientes.length === 0) {
    return (
      <div className="rounded-2xl border border-blue-900/40 bg-[#060f1e] py-16 text-center">
        <p className="text-4xl mb-3">👤</p>
        <p className="text-white font-semibold">Sin clientes registrados</p>
        <p className="text-blue-300/40 text-sm mt-1">Agrega el primero con el botón de arriba</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-blue-900/40 overflow-hidden">
        {/* Header tabla */}
        <div className="grid grid-cols-[2fr_1.5fr_1fr_auto] gap-4 px-5 py-3 bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/50 text-xs uppercase tracking-wider">
          <span>Cliente</span>
          <span>Contacto</span>
          <span>Dirección</span>
          <span className="text-right pr-1">Acciones</span>
        </div>

        {/* Filas */}
        <div className="divide-y divide-blue-900/30">
          {clientes.map((c) => (
            <div
              key={c.id}
              className="grid grid-cols-[2fr_1.5fr_1fr_auto] gap-4 items-center px-5 py-4 bg-[#060f1e] hover:bg-[#0b1829] transition-colors group"
            >
              {/* Avatar + nombre + cédula */}
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-full ${avatarColor(c.nombre)} flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-lg`}>
                  {iniciales(c.nombre)}
                </div>
                <div className="min-w-0">
                  <p className="text-white font-semibold text-sm truncate">{c.nombre}</p>
                  {c.cedula && (
                    <p className="text-blue-300/40 text-xs font-mono mt-0.5">CC {c.cedula}</p>
                  )}
                </div>
              </div>

              {/* Teléfono + email */}
              <div className="space-y-1 min-w-0">
                {c.telefono && (
                  <a
                    href={`tel:${c.telefono}`}
                    className="flex items-center gap-1.5 text-blue-300/70 hover:text-blue-200 text-xs transition-colors w-fit"
                    onClick={e => e.stopPropagation()}
                  >
                    <span className="text-blue-400/50">📞</span>
                    <span className="font-mono">{c.telefono}</span>
                  </a>
                )}
                {c.email && (
                  <a
                    href={`mailto:${c.email}`}
                    className="flex items-center gap-1.5 text-blue-300/40 hover:text-blue-200 text-xs transition-colors truncate max-w-[200px] w-fit"
                    onClick={e => e.stopPropagation()}
                  >
                    <span className="text-blue-400/30">✉</span>
                    <span className="truncate">{c.email}</span>
                  </a>
                )}
                {!c.telefono && !c.email && (
                  <span className="text-blue-300/20 text-xs">Sin contacto</span>
                )}
              </div>

              {/* Dirección */}
              <div className="min-w-0">
                {c.direccion ? (
                  <p className="text-blue-300/50 text-xs truncate">{c.direccion}</p>
                ) : (
                  <span className="text-blue-300/20 text-xs">—</span>
                )}
              </div>

              {/* Acciones */}
              <div className="flex items-center gap-1.5 justify-end">
                {/* Historial — acción primaria */}
                <button
                  onClick={() => irHistorial(c)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-300 hover:bg-blue-600/50 hover:border-blue-400 hover:text-white transition-all text-xs font-medium"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Historial
                </button>

                {/* Editar — icono */}
                <button
                  onClick={() => onEdit(c)}
                  title="Editar cliente"
                  className="w-8 h-8 rounded-lg bg-blue-900/30 border border-blue-800/40 text-blue-400 hover:bg-blue-600/30 hover:border-blue-500 hover:text-white transition-all flex items-center justify-center"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>

                {/* Eliminar — solo si tiene permiso */}
                {puedeEliminar && (
                  <button
                    onClick={() => setConfirmId(c.id)}
                    title="Eliminar cliente"
                    className="w-8 h-8 rounded-lg bg-red-900/10 border border-red-900/20 text-red-500/50 hover:bg-red-600/20 hover:border-red-500/50 hover:text-red-400 transition-all flex items-center justify-center"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Confirm delete */}
      {confirmId && clienteAEliminar && (
        <ConfirmDelete
          nombre={clienteAEliminar.nombre}
          onCancel={() => setConfirmId(null)}
          onConfirm={() => { onDelete(confirmId); setConfirmId(null); }}
        />
      )}
    </>
  );
}
