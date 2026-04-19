import { Producto } from "@/types/producto";

export default function ProductoList({ productos, onEdit, onDelete }: any) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {productos.map((p: Producto) => (
        <div
          key={p.id}
          className="bg-[#020617] border border-blue-900 rounded-xl p-4"
        >
          {p.imagen_url && (
            <img
              src={p.imagen_url}
              className="w-full h-32 object-cover rounded mb-2"
            />
          )}

          <h2 className="font-bold">{p.nombre}</h2>
          <p>${p.precio}</p>
          <p>Stock: {p.stock}</p>

          <div className="flex gap-2 mt-2">
            <button
              onClick={() => onEdit(p)}
              className="text-blue-400"
            >
              Editar
            </button>

            <button
              onClick={() => onDelete(p.id)}
              className="text-red-400"
            >
              Eliminar
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}