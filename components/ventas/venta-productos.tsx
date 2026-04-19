"use client";

import { Producto } from "@/types/producto";

interface Props {
  productos: Producto[];
  addProducto: (producto: Producto) => void;
}

export default function VentaProductos({ productos, addProducto }: Props) {
  return (
    <div>
      <h2 className="text-xl font-bold mb-2">Productos</h2>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {productos.map((p) => (
          <button
            key={p.id}
            onClick={() => addProducto(p)}
            className="bg-[#020617] border border-blue-900 p-3 rounded-lg hover:bg-blue-900 transition text-left"
          >
            <p className="font-semibold">{p.nombre}</p>
            <p className="text-sm text-blue-300">${p.precio}</p>
          </button>
        ))}
      </div>
    </div>
  );
}