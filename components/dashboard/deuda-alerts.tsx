"use client";

type Props = {
  deudas: any[];
};

export default function DeudaAlerts({ deudas }: Props) {
  return (
    <div className="rounded-2xl border border-red-900/30 bg-gradient-to-br from-[#1a0707] to-[#060f1e] p-5">
      <p className="text-xs font-bold text-red-400/60 uppercase tracking-widest mb-0.5">Alertas</p>
      <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
        Cuotas vencidas
        {deudas.length > 0 && (
          <span className="bg-red-600/30 border border-red-500/30 text-red-300 text-xs font-bold px-2 py-0.5 rounded-full">
            {deudas.length}
          </span>
        )}
      </h2>

      {deudas.length === 0 ? (
        <div className="flex items-center gap-2 text-emerald-400/70 text-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
          Todo al día
        </div>
      ) : (
        <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
          {deudas.map((d, i) => (
            <div
              key={i}
              className="flex items-center justify-between py-2 border-b border-red-900/20 last:border-0"
            >
              <span className="text-white text-sm font-medium truncate max-w-[60%]">{d.cliente}</span>
              <span className="text-red-400 font-bold text-sm">
                ${Math.round(d.monto).toLocaleString("es-CO")}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
