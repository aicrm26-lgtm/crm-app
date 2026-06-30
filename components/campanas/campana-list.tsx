"use client";

interface Props {
  campanas: any[];
  onEnviar: (id: string) => void;
}

const canalIcon: Record<string, string> = {
  whatsapp: "💬",
  sms: "📱",
  llamada: "📞",
};

const tipoLabel: Record<string, string> = {
  cobro: "Cobro de cartera",
  promo: "Promoción",
};

export default function CampanaList({ campanas, onEnviar }: Props) {
  return (
    <div className="rounded-2xl border border-blue-900/40 bg-gradient-to-br from-[#071222] via-[#0a1a35] to-[#060f1e] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-blue-900/40 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-blue-400/60 uppercase tracking-widest">Registro</p>
          <h2 className="text-lg font-bold text-white mt-0.5">Historial de campañas</h2>
        </div>
        <span className="bg-blue-600/20 border border-blue-500/30 text-blue-300 text-sm font-bold px-3 py-1 rounded-lg">
          {campanas.length}
        </span>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm" style={{ minWidth: "700px" }}>
          <thead>
            <tr className="bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/70 uppercase text-xs tracking-wider">
              <th className="px-5 py-3 text-left font-semibold">Campaña</th>
              <th className="px-5 py-3 text-left font-semibold">Canal</th>
              <th className="px-5 py-3 text-left font-semibold">Tipo</th>
              <th className="px-5 py-3 text-center font-semibold">Estado</th>
              <th className="px-5 py-3 text-center font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-blue-900/40">
            {campanas.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-blue-400/40 bg-[#060f1e]">
                  Sin campañas registradas
                </td>
              </tr>
            ) : campanas.map((c, i) => (
              <tr
                key={c.id}
                className={`transition-colors ${i % 2 === 0 ? "bg-[#060f1e]" : "bg-[#071222]"} hover:bg-[#0e2040]`}
              >
                <td className="px-5 py-3">
                  <span className="text-white font-semibold block">{c.nombre}</span>
                  <span className="text-blue-400/50 text-xs line-clamp-1">{c.mensaje}</span>
                </td>
                <td className="px-5 py-3">
                  <span className="text-blue-300">
                    {canalIcon[c.canal] || "📢"} {c.canal || "—"}
                  </span>
                </td>
                <td className="px-5 py-3 text-blue-300/70">
                  {tipoLabel[c.tipo] || c.tipo || "—"}
                </td>
                <td className="px-5 py-3 text-center">
                  {c.estado === "enviada" ? (
                    <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold px-3 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                      Enviada
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold px-3 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block animate-pulse" />
                      Borrador
                    </span>
                  )}
                </td>
                <td className="px-5 py-3 text-center">
                  {c.estado === "borrador" ? (
                    <button
                      onClick={() => onEnviar(c.id)}
                      className="text-xs px-4 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/50 hover:border-emerald-400 hover:text-white transition-all font-semibold"
                    >
                      Enviar
                    </button>
                  ) : (
                    <span className="text-blue-400/30 text-xs">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
