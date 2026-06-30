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
  const [detalleId, setDetalleId] = useState<string | null>(null);
  const clienteAEliminar = clientes.find(c => c.id === confirmId);
  const clienteDetalle = clientes.find(c => c.id === detalleId);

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
                {/* Detalle — ver docs */}
                <button
                  onClick={() => setDetalleId(c.id)}
                  title="Ver detalle"
                  className="w-8 h-8 rounded-lg bg-blue-900/30 border border-blue-800/40 text-blue-400 hover:bg-blue-600/30 hover:border-blue-500 hover:text-white transition-all flex items-center justify-center"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>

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

      {/* Modal detalle cliente */}
      {detalleId && clienteDetalle && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#060f1e] border border-blue-900/60 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 pt-6 pb-4 border-b border-blue-900/40 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full ${avatarColor(clienteDetalle.nombre)} flex items-center justify-center text-white text-sm font-bold`}>
                  {iniciales(clienteDetalle.nombre)}
                </div>
                <div>
                  <p className="text-white font-bold">{clienteDetalle.nombre}</p>
                  <p className="text-blue-300/40 text-xs font-mono">CC {clienteDetalle.cedula || "—"}</p>
                </div>
              </div>
              <button onClick={() => setDetalleId(null)} className="text-blue-400/40 hover:text-white text-xl">✕</button>
            </div>

            <div className="px-6 py-5 space-y-5">
              {/* Info */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                {clienteDetalle.telefono && (
                  <div><p className="text-blue-300/40 text-xs mb-0.5">Teléfono</p><p className="text-white">{clienteDetalle.telefono}</p></div>
                )}
                {clienteDetalle.email && (
                  <div><p className="text-blue-300/40 text-xs mb-0.5">Email</p><p className="text-white truncate">{clienteDetalle.email}</p></div>
                )}
                {(clienteDetalle as any).direccion && (
                  <div className="col-span-2"><p className="text-blue-300/40 text-xs mb-0.5">Dirección</p><p className="text-white">{(clienteDetalle as any).direccion}</p></div>
                )}
              </div>

              {/* Referencias */}
              {((clienteDetalle as any).referencias || []).length > 0 && (
                <div>
                  <p className="text-blue-300/50 text-xs uppercase tracking-wider mb-2">Referencias</p>
                  <div className="space-y-2">
                    {((clienteDetalle as any).referencias || []).map((r: any, i: number) => (
                      <div key={i} className="flex justify-between bg-[#071222] rounded-xl px-4 py-2.5">
                        <p className="text-white text-sm">{r.nombre}</p>
                        <p className="text-blue-300/50 text-sm font-mono">{r.telefono}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Documentos */}
              {((clienteDetalle as any).documento_frontal_url || (clienteDetalle as any).documento_trasero_url) && (
                <div>
                  <p className="text-blue-300/50 text-xs uppercase tracking-wider mb-3">Documentos de identidad</p>
                  <div className="grid grid-cols-2 gap-3">
                    {(clienteDetalle as any).documento_frontal_url && (
                      <div>
                        <p className="text-blue-300/30 text-xs mb-1.5">Frontal</p>
                        <a href={(clienteDetalle as any).documento_frontal_url} target="_blank" rel="noopener noreferrer">
                          <img src={(clienteDetalle as any).documento_frontal_url} className="w-full h-32 object-cover rounded-xl border border-blue-900/40 hover:opacity-80 transition-opacity cursor-zoom-in" alt="Documento frontal" />
                        </a>
                      </div>
                    )}
                    {(clienteDetalle as any).documento_trasero_url && (
                      <div>
                        <p className="text-blue-300/30 text-xs mb-1.5">Trasero</p>
                        <a href={(clienteDetalle as any).documento_trasero_url} target="_blank" rel="noopener noreferrer">
                          <img src={(clienteDetalle as any).documento_trasero_url} className="w-full h-32 object-cover rounded-xl border border-blue-900/40 hover:opacity-80 transition-opacity cursor-zoom-in" alt="Documento trasero" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-blue-900/40 flex gap-2">
              <button onClick={() => { setDetalleId(null); irHistorial(clienteDetalle); }} className="flex-1 py-2 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-300 hover:bg-blue-600/50 text-sm font-medium transition-all">Ver historial</button>
              <button onClick={() => { setDetalleId(null); onEdit(clienteDetalle); }} className="flex-1 py-2 rounded-xl bg-[#071222] border border-blue-900/40 text-blue-300 hover:bg-blue-900/40 text-sm font-medium transition-all">Editar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
