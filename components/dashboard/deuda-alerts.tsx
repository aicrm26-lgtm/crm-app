"use client";

type Props = {
  deudas: any[];
};

export default function DeudaAlerts({ deudas }: Props) {
  return (
    <div className="bg-[#020617] border border-red-900 p-4 rounded-xl">
      <h2 className="text-lg font-bold mb-3 text-red-400">
        ⚠️ Cuotas vencidas
      </h2>

      {deudas.length === 0 && (
        <p className="text-gray-400">Todo al día ✅</p>
      )}

      {deudas.map((d, i) => (
        <div key={i} className="text-sm border-b border-red-800 py-2">
          {d.cliente} - ${d.monto}
        </div>
      ))}
    </div>
  );
}