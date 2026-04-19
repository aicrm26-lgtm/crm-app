"use client";

interface Props {
  campanas: any[];
  onEnviar: (id: string) => void;
}

export default function CampanaList({ campanas, onEnviar }: Props) {
  return (
    <div className="space-y-3">
      {campanas.map((c) => (
        <div
          key={c.id}
          className="border border-blue-900 p-4 rounded"
        >
          <h2 className="font-bold">{c.nombre}</h2>
          <p className="text-sm text-gray-400">{c.mensaje}</p>

          <p className="text-xs mt-1">
            Tipo: {c.tipo} | Estado: {c.estado}
          </p>

          {c.estado === "borrador" && (
            <button
              onClick={() => onEnviar(c.id)}
              className="bg-green-600 px-3 py-1 mt-2 rounded"
            >
              Enviar campaña
            </button>
          )}
        </div>
      ))}
    </div>
  );
}