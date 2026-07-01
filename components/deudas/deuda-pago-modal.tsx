"use client";

import { useState, useRef } from "react";
import { supabase } from "@/lib/supabase";

interface Props {
  cuota: any;
  onClose: () => void;
  onConfirm: (monto: number, metodo: string, comprobanteUrl?: string) => void;
}

function fmt(n: number) {
  return Math.round(n).toLocaleString("es-CO");
}

export default function DeudaPagoModal({ cuota, onClose, onConfirm }: Props) {
  const [monto, setMonto] = useState(Math.round(cuota.monto));
  const [metodo, setMetodo] = useState("efectivo");
  const [tab, setTab] = useState<"pago" | "productos" | "cuotas">("pago");
  const [loading, setLoading] = useState(false);
  const [comprobante, setComprobante] = useState<File | null>(null);
  const [comprobantePreview, setComprobantePreview] = useState<string | null>(null);
  const comprobanteRef = useRef<HTMLInputElement>(null);

  const items: any[] = cuota.items || [];
  const cuotas: any[] = cuota.cuotas || [];
  const pagadas = cuotas.filter((c) => c.estado === "pagado");
  const pendientes = cuotas.filter((c) => c.estado === "pendiente");

  const totalPagado = cuotas.reduce((acc: number, c: any) => {
    return acc + (c.pagos || []).reduce((s: number, p: any) => s + p.monto, 0);
  }, 0);
  const totalPendiente = pendientes.reduce((acc: number, c: any) => acc + c.monto, 0);

  const saldoVenta = Math.round(cuota.venta_saldo ?? cuota.monto);
  const esExcedente = monto > Math.round(cuota.monto);
  const excedente = Math.max(0, monto - Math.round(cuota.monto));
  const superaSaldo = monto > saldoVenta;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#060f1e] rounded-2xl w-full max-w-lg border border-blue-900/60 shadow-2xl flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="px-6 pt-6 pb-4 shrink-0 border-b border-blue-900/40">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-blue-300/50 text-xs uppercase tracking-wider mb-0.5">Registrar pago</p>
              <h2 className="text-white text-xl font-bold">
                {cuota.cliente_nombre || "Cliente"}
              </h2>
              <p className="text-blue-300/40 text-xs mt-0.5">Cuota #{cuota.numero} · {cuota.fecha_vencimiento ? new Date(cuota.fecha_vencimiento).toLocaleDateString("es-CO") : ""}</p>
            </div>
            <button onClick={onClose} className="text-blue-400/40 hover:text-blue-300 text-xl leading-none mt-1">✕</button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1.5 mt-4">
            {(["pago", "cuotas", "productos"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  tab === t
                    ? "bg-blue-600 text-white"
                    : "bg-blue-600/10 border border-blue-800/60 text-blue-300/60 hover:text-blue-200"
                }`}
              >
                {t === "pago" && "Pago"}
                {t === "cuotas" && `Cuotas ${pagadas.length}/${cuotas.length}`}
                {t === "productos" && `Productos (${items.length})`}
              </button>
            ))}
          </div>
        </div>

        {/* Body scrollable */}
        <div className="flex-1 overflow-y-auto min-h-0 px-6 py-5">

          {/* Tab: Pago */}
          {tab === "pago" && (
            <div className="space-y-4">
              {/* Resumen cuota */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#071222] border border-blue-900/40 rounded-xl px-4 py-3">
                  <p className="text-blue-300/40 text-xs uppercase tracking-wider mb-1">Valor cuota</p>
                  <p className="text-white font-bold text-lg">${fmt(cuota.monto)}</p>
                </div>
                <div className="bg-[#071222] border border-blue-900/40 rounded-xl px-4 py-3">
                  <p className="text-blue-300/40 text-xs uppercase tracking-wider mb-1">Cuotas pendientes</p>
                  <p className="text-red-400 font-bold text-lg">{pendientes.length}</p>
                  <p className="text-blue-300/40 text-xs">${fmt(totalPendiente)} restante</p>
                </div>
              </div>

              {/* Monto */}
              <div>
                <label className="text-blue-300/60 text-xs uppercase tracking-wider block mb-1.5">Monto a pagar</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300/40 font-bold">$</span>
                  <input
                    type="number"
                    value={monto}
                    onChange={(e) => setMonto(Number(e.target.value))}
                    className="w-full pl-8 pr-4 py-3 bg-[#071222] border border-blue-900/60 rounded-xl text-white text-lg font-bold focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                  />
                </div>
                {superaSaldo && (
                  <p className="text-red-400 text-xs mt-1.5">
                    ✕ El monto supera el saldo total de la deuda (${fmt(saldoVenta)})
                  </p>
                )}
                {!superaSaldo && esExcedente && (
                  <p className="text-amber-400/80 text-xs mt-1.5">
                    ✦ Excedente de ${fmt(excedente)} se aplicará como abono a la siguiente cuota
                  </p>
                )}
              </div>

              {/* Método */}
              <div>
                <label className="text-blue-300/60 text-xs uppercase tracking-wider block mb-1.5">Método de pago</label>
                <div className="grid grid-cols-2 gap-2">
                  {["efectivo", "transferencia"].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => { setMetodo(m); if (m === "efectivo") { setComprobante(null); setComprobantePreview(null); } }}
                      className={`py-2.5 rounded-xl text-sm font-medium border transition-colors capitalize ${
                        metodo === m
                          ? "bg-blue-600 border-blue-500 text-white"
                          : "bg-blue-600/10 border-blue-800/60 text-blue-300/60 hover:text-blue-200"
                      }`}
                    >
                      {m === "efectivo" ? "💵 Efectivo" : "🏦 Transferencia"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Comprobante transferencia */}
              {metodo === "transferencia" && (
                <div>
                  <label className="text-blue-300/60 text-xs uppercase tracking-wider block mb-1.5">
                    Comprobante de pago
                  </label>
                  <input
                    ref={comprobanteRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setComprobante(file);
                      setComprobantePreview(URL.createObjectURL(file));
                    }}
                  />
                  {comprobantePreview ? (
                    <div className="relative">
                      <img
                        src={comprobantePreview}
                        alt="Comprobante"
                        className="w-full max-h-48 object-contain rounded-xl border border-blue-900/40 bg-[#071222]"
                      />
                      <button
                        type="button"
                        onClick={() => { setComprobante(null); setComprobantePreview(null); if (comprobanteRef.current) comprobanteRef.current.value = ""; }}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 text-white text-xs flex items-center justify-center hover:bg-red-600/80 transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => comprobanteRef.current?.click()}
                      className="w-full py-8 rounded-xl border-2 border-dashed border-blue-900/60 text-blue-300/40 hover:border-blue-600/60 hover:text-blue-300/70 transition-colors flex flex-col items-center gap-2"
                    >
                      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                      </svg>
                      <span className="text-sm">Subir comprobante</span>
                      <span className="text-xs opacity-60">foto o imagen del recibo</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab: Cuotas */}
          {tab === "cuotas" && (
            <div className="space-y-2">
              {cuotas.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="bg-emerald-900/20 border border-emerald-800/30 rounded-xl px-4 py-3 text-center">
                    <p className="text-emerald-400 font-bold">${fmt(totalPagado)}</p>
                    <p className="text-blue-300/40 text-xs mt-0.5">{pagadas.length} cuotas pagadas</p>
                  </div>
                  <div className="bg-red-900/10 border border-red-900/20 rounded-xl px-4 py-3 text-center">
                    <p className="text-red-400 font-bold">${fmt(totalPendiente)}</p>
                    <p className="text-blue-300/40 text-xs mt-0.5">{pendientes.length} cuotas pendientes</p>
                  </div>
                </div>
              )}
              {cuotas.map((c: any) => {
                const pagadoEnCuota = (c.pagos || []).reduce((s: number, p: any) => s + p.monto, 0);
                const faltante = Math.max(0, c.monto - pagadoEnCuota);
                const esPagado = c.estado === "pagado" || faltante === 0;
                const esParcial = !esPagado && pagadoEnCuota > 0;
                return (
                  <div
                    key={c.id}
                    className={`flex justify-between items-center rounded-xl px-4 py-3 ${
                      esPagado ? "bg-emerald-900/20 border border-emerald-800/30" :
                      esParcial ? "bg-amber-900/20 border border-amber-800/30" :
                      "bg-[#071222] border border-blue-900/30"
                    }`}
                  >
                    <div>
                      <p className="text-white text-sm font-medium">Cuota #{c.numero}</p>
                      <p className="text-blue-300/40 text-xs">
                        {c.fecha_vencimiento ? new Date(c.fecha_vencimiento).toLocaleDateString("es-CO") : "—"}
                      </p>
                    </div>
                    <div className="text-right">
                      {esPagado ? (
                        <>
                          <p className="text-emerald-400 text-sm font-semibold">${fmt(pagadoEnCuota)}</p>
                          <p className="text-emerald-400/50 text-xs">Pagada</p>
                        </>
                      ) : esParcial ? (
                        <>
                          <p className="text-amber-400 text-sm font-semibold">${fmt(pagadoEnCuota)} abonado</p>
                          <p className="text-red-400 text-xs">falta ${fmt(faltante)}</p>
                        </>
                      ) : (
                        <>
                          <p className="text-white text-sm font-semibold">${fmt(c.monto)}</p>
                          <p className="text-red-400/60 text-xs">Pendiente</p>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Tab: Productos */}
          {tab === "productos" && (
            <div className="space-y-2">
              {items.length === 0 ? (
                <p className="text-blue-400/30 text-sm text-center py-6">Sin productos registrados</p>
              ) : (
                items.map((item: any, i: number) => (
                  <div key={i} className="flex justify-between items-center bg-[#071222] border border-blue-900/30 rounded-xl px-4 py-3">
                    <span className="text-white text-sm">{item.productos?.nombre || "Producto"}</span>
                    <div className="text-right">
                      <p className="text-blue-300/70 text-sm">×{item.cantidad}</p>
                      <p className="text-blue-300/40 text-xs">${fmt(Number(item.precio))}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 shrink-0 border-t border-blue-900/40 flex justify-between items-center">
          <button onClick={onClose} className="text-blue-400/50 hover:text-blue-300 text-sm transition-colors">
            Cancelar
          </button>
          {tab === "pago" && (
            <button
              disabled={loading || monto <= 0 || superaSaldo || (metodo === "transferencia" && !comprobante)}
              onClick={async () => {
                setLoading(true);
                try {
                  let comprobanteUrl: string | undefined;
                  if (metodo === "transferencia" && comprobante) {
                    const ext = comprobante.name.split(".").pop() || "jpg";
                    const path = `comprobantes/${Date.now()}.${ext}`;
                    const { data: uploaded, error: upErr } = await supabase.storage
                      .from("documentos")
                      .upload(path, comprobante, { upsert: true });
                    if (upErr) throw upErr;
                    comprobanteUrl = supabase.storage.from("documentos").getPublicUrl(uploaded.path).data.publicUrl;
                  }
                  await onConfirm(monto, metodo, comprobanteUrl);
                } finally { setLoading(false); }
              }}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors text-sm"
            >
              {loading ? "Subiendo..." : `Confirmar $${fmt(monto)}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
