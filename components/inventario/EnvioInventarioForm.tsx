"use client";

import { useEffect, useState } from "react";
import { productoService } from "@/services/producto.service";
import { puntoVentaService } from "@/services/punto-venta.service";
import { sucursalService } from "@/services/sucursal.service";
import { inventarioService } from "@/services/inventario.service";
import { useUser } from "@/hooks/useUser";

export default function EnvioInventarioForm({ onCreado }: { onCreado: () => void }) {
  const { perfil } = useUser();
  const [productos, setProductos] = useState<any[]>([]);
  const [puntos, setPuntos] = useState<any[]>([]);
  const [sucursales, setSucursales] = useState<any[]>([]);
  const [sucursalId, setSucursalId] = useState("");
  const [puntoId, setPuntoId] = useState("");
  const [notas, setNotas] = useState("");
  const [items, setItems] = useState<{ producto_id: string; cantidad: number }[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    productoService.getAll().then(setProductos);
    puntoVentaService.getAll().then(setPuntos);
    if (perfil?.rol === "superadmin") {
      sucursalService.getAll().then(setSucursales);
    }
  }, [perfil]);

  const agregarItem = () => {
    setItems([...items, { producto_id: "", cantidad: 1 }]);
  };

  const actualizarItem = (i: number, campo: "producto_id" | "cantidad", valor: string | number) => {
    const updated = [...items];
    updated[i] = { ...updated[i], [campo]: valor };
    setItems(updated);
  };

  const quitarItem = (i: number) => {
    setItems(items.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!puntoId) return alert("Selecciona un punto de venta");
    if (items.length === 0) return alert("Agrega al menos un producto");
    const validItems = items.filter((it) => it.producto_id && it.cantidad > 0);
    if (validItems.length === 0) return alert("Completa los productos");

    const sucFinal = perfil?.rol === "superadmin" ? sucursalId : perfil?.sucursal_id;
    if (!sucFinal) return alert("Sin sucursal");

    setLoading(true);
    try {
      await inventarioService.crearEnvio({
        punto_venta_id: puntoId,
        sucursal_id: sucFinal,
        notas,
        items: validItems,
      });
      setItems([]);
      setPuntoId("");
      setNotas("");
      onCreado();
    } catch (err: any) {
      alert(err?.message || "Error creando envío");
    } finally {
      setLoading(false);
    }
  };

  const puntosFiltrados = sucursalId
    ? puntos.filter((p) => p.sucursal_id === sucursalId)
    : puntos;

  return (
    <form onSubmit={handleSubmit} className="bg-[#071222] border border-blue-900/40 rounded-2xl p-5 space-y-4">
      <h3 className="text-white font-semibold text-lg">Enviar inventario a punto de venta</h3>

      {perfil?.rol === "superadmin" && (
        <div>
          <label className="text-blue-300/70 text-xs uppercase tracking-wider block mb-1">Sucursal</label>
          <select
            value={sucursalId}
            onChange={(e) => { setSucursalId(e.target.value); setPuntoId(""); }}
            className="w-full bg-[#060f1e] border border-blue-900/50 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
          >
            <option value="">Selecciona sucursal</option>
            {sucursales.map((s) => (
              <option key={s.id} value={s.id}>{s.nombre}</option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="text-blue-300/70 text-xs uppercase tracking-wider block mb-1">Punto de venta</label>
        <select
          value={puntoId}
          onChange={(e) => setPuntoId(e.target.value)}
          className="w-full bg-[#060f1e] border border-blue-900/50 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
        >
          <option value="">Selecciona punto de venta</option>
          {puntosFiltrados.map((p) => (
            <option key={p.id} value={p.id}>{p.nombre}</option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-blue-300/70 text-xs uppercase tracking-wider">Productos</label>
          <button
            type="button"
            onClick={agregarItem}
            className="text-xs text-blue-400 hover:text-blue-300 border border-blue-800 px-2 py-1 rounded-lg"
          >
            + Agregar producto
          </button>
        </div>

        {items.length === 0 && (
          <p className="text-blue-400/30 text-sm text-center py-3">Sin productos. Agrega uno.</p>
        )}

        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex gap-2 items-center">
              <select
                value={item.producto_id}
                onChange={(e) => actualizarItem(i, "producto_id", e.target.value)}
                className="flex-1 bg-[#060f1e] border border-blue-900/50 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
              >
                <option value="">Producto</option>
                {productos.map((p) => (
                  <option key={p.id} value={p.id}>{p.nombre} (stock: {p.stock})</option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={item.cantidad}
                onChange={(e) => actualizarItem(i, "cantidad", Number(e.target.value))}
                className="w-20 bg-[#060f1e] border border-blue-900/50 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 text-center"
              />
              <button
                type="button"
                onClick={() => quitarItem(i)}
                className="text-red-400/60 hover:text-red-400 text-lg leading-none"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="text-blue-300/70 text-xs uppercase tracking-wider block mb-1">Notas (opcional)</label>
        <input
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          placeholder="Ej: Envío semana 26"
          className="w-full bg-[#060f1e] border border-blue-900/50 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500 placeholder-blue-400/30"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors"
      >
        {loading ? "Enviando..." : "Enviar inventario"}
      </button>
    </form>
  );
}
