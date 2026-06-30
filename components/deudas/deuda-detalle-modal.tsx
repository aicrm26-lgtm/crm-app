"use client";

interface Props {
  venta: any;
  onClose: () => void;
  onAbonar: (cuota: any) => void;
}


function fmt(n: number) {
  return Math.round(n).toLocaleString("es-CO");
}

export default function DeudaDetalleModal({ venta, onClose, onAbonar }: Props) {
  return (
    <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50 p-4">
      <div className="bg-[#020617] border border-blue-900 rounded-xl w-full max-w-lg flex flex-col max-h-[90vh]">

        <div className="p-6 pb-3 shrink-0">
          <h2 className="text-xl font-bold">{venta.numero_factura} — {venta.cliente_nombre}</h2>
          <p className="text-blue-300/50 text-sm mt-0.5">Total: ${fmt(venta.total)}</p>
        </div>

        <div className="overflow-y-auto flex-1 min-h-0 px-6 space-y-2 pb-2">
          {/* Cuotas */}
          {(venta.cuotas || []).map((c: any) => {
            const pagado = (c.pagos || []).reduce((acc: number, p: any) => acc + p.monto, 0);
            const faltante = Math.max(0, c.monto - pagado);
            const esPagado  = c.estado === "pagado" || faltante === 0;
            const esParcial = !esPagado && pagado > 0;

            return (
              <div
                key={c.id}
                className={`flex justify-between items-center rounded-xl px-4 py-3 ${
                  esPagado ? "bg-emerald-900/20 border border-emerald-800/30" :
                  esParcial ? "bg-amber-900/20 border border-amber-800/30" :
                  "bg-red-900/10 border border-red-900/20"
                }`}
              >
                <div>
                  <p className="text-white text-sm font-medium">
                    Cuota #{c.numero}
                  </p>
                  <p className="text-blue-300/40 text-xs">
                    {new Date(c.fecha_vencimiento).toLocaleDateString("es-CO")}
                  </p>
                  {esPagado ? (
                    <p className="text-xs mt-0.5 text-emerald-400/70">Pagado: ${fmt(pagado)}</p>
                  ) : esParcial ? (
                    <p className="text-xs mt-0.5">
                      <span className="text-amber-400">${fmt(pagado)} abonado</span>
                      <span className="text-blue-300/40 mx-1">·</span>
                      <span className="text-red-400">falta ${fmt(faltante)}</span>
                    </p>
                  ) : (
                    <p className="text-xs mt-0.5 text-blue-300/40">Valor: ${fmt(c.monto)}</p>
                  )}
                </div>

                {esPagado ? (
                  <span className="text-emerald-400 text-xs font-semibold">Pagada</span>
                ) : (
                  <button
                    onClick={() => onAbonar(c)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/50 transition-all"
                  >
                    Abonar
                  </button>
                )}
              </div>
            );
          })}

          {/* Productos */}
          {(venta.items || []).length > 0 && (
            <>
              <p className="text-blue-300/50 text-xs uppercase tracking-wider pt-2">Productos</p>
              {(venta.items || []).map((item: any, i: number) => (
                <div key={i} className="flex justify-between text-sm border-b border-blue-900/30 py-1.5">
                  <span className="text-white">{item.productos?.nombre}</span>
                  <span className="text-blue-300/50">{item.cantidad} × ${fmt(item.precio)}</span>
                </div>
              ))}
            </>
          )}

          {/* Foto de entrega */}
          {venta.foto_entrega_url && (
            <>
              <p className="text-blue-300/50 text-xs uppercase tracking-wider pt-2">Foto de entrega</p>
              <a href={venta.foto_entrega_url} target="_blank" rel="noopener noreferrer" className="block">
                <img
                  src={venta.foto_entrega_url}
                  alt="Foto de entrega"
                  className="w-full rounded-xl border border-blue-900/40 object-cover max-h-64 hover:opacity-90 transition-opacity cursor-zoom-in"
                />
              </a>
            </>
          )}
        </div>

        <div className="p-6 pt-4 shrink-0 border-t border-blue-900/40">
          <button onClick={onClose} className="text-red-400 text-sm">Cerrar</button>
        </div>
      </div>
    </div>
  );
}