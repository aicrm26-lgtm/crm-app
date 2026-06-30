"use client";

import { useState, useEffect } from "react";
import { productoService } from "@/services/producto.service";
import { supabase } from "@/lib/supabase";
import { categoriaService } from "@/services/categoria.service";

export default function ProductoForm({ onSubmit, editingProducto }: any) {
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [imagen, setImagen] = useState<File | null>(null);
  const [categoria, setCategoria] = useState("");
  const [sucursales, setSucursales] = useState<any[]>([]);
  const [sucursalId, setSucursalId] = useState("");
  const [categorias, setCategorias] = useState<string[]>([]);

  useEffect(() => {
    if (editingProducto) {
      setNombre(editingProducto.nombre);
      setPrecio(String(editingProducto.precio));
      setStock(String(editingProducto.stock));
      setCategoria(editingProducto.categoria || "");
      setSucursalId(editingProducto.sucursal_id || "");
    }
  }, [editingProducto]);

  useEffect(() => {
    loadSucursales();
    categoriaService.getAll().then(setCategorias);
  }, []);

  const loadSucursales = async () => {
    const { data, error } = await supabase
      .from("sucursales")
      .select("*");

    if (error) {
      console.error(error);
      return;
    }

    setSucursales(data || []);
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    let imageUrl = editingProducto?.imagen_url || "";

    if (imagen) {
      imageUrl = await productoService.uploadImage(imagen);
    }

    onSubmit({
      nombre,
      precio: Number(precio),
      stock: Number(stock),
      categoria,
      sucursal_id: sucursalId,
      imagen_url: imageUrl,
    });

    setNombre("");
    setPrecio("");
    setStock("");
    setImagen(null);
    setCategoria("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#020617] border border-blue-900 p-6 rounded-xl mb-6 space-y-4 text-white"
    >
      <h2 className="text-xl font-bold">📦 Producto</h2>

      {/* NOMBRE */}
      <div>
        <label className="block text-sm mb-1">Nombre del producto</label>
        <input
          className="input-neon w-full p-2 rounded"
          placeholder="Ej: iPhone 13"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Categoría</label>

        <select
            className="input-neon w-full p-2 rounded"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
        >
            <option value="">Seleccionar categoría</option>
            {categorias.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
        </select>
      </div>

      <div>
      <label className="block text-sm mb-1">
        Sucursal
        </label>

        <select
          className="input-neon w-full p-2 rounded"
          value={sucursalId}
          onChange={(e) => setSucursalId(e.target.value)}
        >
          <option value="">Seleccionar sucursal</option>

          {sucursales.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nombre}
            </option>
          ))}
        </select>
      </div>

      {/* PRECIO */}
      <div>
        <label className="block text-sm mb-1">Precio</label>
        <input
          className="input-neon w-full p-2 rounded"
          type="number"
          placeholder="Ej: 1200000"
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
        />
      </div>

      {/* STOCK */}
      <div>
        <label className="block text-sm mb-1">Stock disponible</label>
        <input
          className="input-neon w-full p-2 rounded"
          type="number"
          placeholder="Ej: 10"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
        />
      </div>

      {/* IMAGEN */}
      <div>
        <label className="block text-sm mb-2">Imagen del producto</label>

        <div className="flex items-center gap-3">
          <label className="bg-blue-600 px-4 py-2 rounded cursor-pointer hover:bg-blue-700">
            Subir imagen
            <input
              type="file"
              className="hidden"
              onChange={(e) => setImagen(e.target.files?.[0] || null)}
            />
          </label>

          {imagen && (
            <span className="text-sm text-gray-400">
              {imagen.name}
            </span>
          )}
        </div>

        {/* 👇 PREVIEW NUEVA IMAGEN */}
        {imagen && (
            <img
            src={URL.createObjectURL(imagen)}
            className="w-32 mt-3 rounded border border-blue-900"
            />
        )}

        {/* 👇 IMAGEN ACTUAL (cuando editas) */}
        {editingProducto?.imagen_url && !imagen && (
            <img
            src={editingProducto.imagen_url}
            className="w-32 mt-3 rounded border border-blue-900"
            />
        )}
        </div>

      {/* BOTÓN */}
      <button className="btn-neon px-4 py-2 rounded w-full">
        {editingProducto ? "Actualizar producto" : "Crear producto"}
      </button>
    </form>
  );
}