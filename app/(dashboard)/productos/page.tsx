"use client";

import { useEffect, useState } from "react";
import { productoService } from "@/services/producto.service";
import { Producto } from "@/types/producto";
import ProductoForm from "components/productos/producto-form";
import ProductoList from "components/productos/producto-list";

export default function ProductosPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [editingProducto, setEditingProducto] = useState<Producto | null>(null);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [categoriaFilter, setCategoriaFilter] = useState("");

  const load = async () => {
    const data = await productoService.getAll();
    setProductos([...data]);
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (editingProducto) {
      setShowForm(true);
    }
  }, [editingProducto]);

  const handleSubmit = async (data: any) => {
    if (editingProducto) {
      await productoService.update(editingProducto.id, data);
      setEditingProducto(null);
    } else {
      await productoService.create(data);
    }

    await load();
    setShowForm(false);
  };

  const handleDelete = async (id: string) => {
    await productoService.delete(id);
    load();
  };

    const filtered = productos.filter((p) => {
    const matchNombre = p.nombre
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchCategoria = categoriaFilter
        ? p.categoria === categoriaFilter
        : true;

    return matchNombre && matchCategoria;
    });

  return (
    <div className="p-6 text-white">
      
      {/* HEADER */}
      <div className="flex gap-2 mb-4">
        <input
            placeholder="Buscar producto..."
            className="input-neon p-2 rounded w-full"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
        />

        <select
            className="input-neon p-2 rounded"
            value={categoriaFilter}
            onChange={(e) => setCategoriaFilter(e.target.value)}
        >
            <option value="">Todas</option>
            <option value="celulares">Celulares</option>
            <option value="laptops">Laptops</option>
            <option value="accesorios">Accesorios</option>
        </select>

        <button
            onClick={() => setShowForm(!showForm)}
            className="btn-neon px-4 py-2 rounded whitespace-nowrap"
        >
            {showForm ? "Cerrar" : "➕ Producto"}
        </button>
        </div>

      {/* FORM */}
      {showForm && (
        <ProductoForm
          onSubmit={handleSubmit}
          editingProducto={editingProducto}
        />
      )}

      {/* LISTA */}
      <ProductoList
        productos={filtered}
        onEdit={setEditingProducto}
        onDelete={handleDelete}
      />
    </div>
  );
}