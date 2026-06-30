"use client";

import { useEffect, useState } from "react";
import { productoService } from "@/services/producto.service";
import { puntoVentaService } from "@/services/punto-venta.service";
import { sucursalService } from "@/services/sucursal.service";
import { inventarioService } from "@/services/inventario.service";
import { useUser } from "@/hooks/useUser";
import { categoriaService } from "@/services/categoria.service";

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
  const [showNuevoProducto, setShowNuevoProducto] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoPrecio, setNuevoPrecio] = useState("");
  const [nuevoStock, setNuevoStock] = useState("");
  const [nuevoCategoria, setNuevoCategoria] = useState("");
  const [nuevaCategoriaInput, setNuevaCategoriaInput] = useState("");
  const [categoriasBD, setCategoriasBD] = useState<string[]>([]);
  const [creandoProducto, setCreandoProducto] = useState(false);

  useEffect(() => {
    productoService.getAll().then(setProductos);
    categoriaService.getAll().then(setCategoriasBD);
    puntoVentaService.getAll().then(setPuntos);
    if (perfil?.rol === "superadmin") {
      sucursalService.getAll().then(setSucursales);
    }
  }, [perfil]);

  const agregarItem = () => {
    setItems([...items, { producto_id: "", cantidad: 1 }]);
  };

  const crearProductoRapido = async () => {
    if (!nuevoNombre.trim() || !nuevoPrecio || !nuevoStock) return;
    setCreandoProducto(true);
    try {
      const sucFinal = perfil?.rol === "superadmin" ? sucursalId : perfil?.sucursal_id;
      // Si todavía está en el input sin confirmar, auto-confirmar
      const categoriaFinal = nuevoCategoria === "__nueva__"
        ? (nuevaCategoriaInput.trim() || null)
        : (nuevoCategoria || null);
      if (categoriaFinal) {
        await categoriaService.create(categoriaFinal);
        setCategoriasBD((prev) => prev.includes(categoriaFinal) ? prev : [...prev, categoriaFinal]);
      }
      const nuevo = await productoService.create({
        nombre: nuevoNombre.trim(),
        precio: Number(nuevoPrecio),
        stock: Number(nuevoStock),
        categoria: categoriaFinal ?? undefined,
        sucursal_id: sucFinal || undefined,
        imagen_url: "",
      });
      const prods = await productoService.getAll();
      setProductos(prods);
      // auto-seleccionar en última fila vacía o agregar nueva fila
      const idNuevo = (nuevo as any)?.id || prods.find((p: any) => p.nombre === nuevoNombre.trim())?.id;
      if (idNuevo) {
        setItems((prev) => {
          const lastEmpty = prev.findIndex((it) => !it.producto_id);
          if (lastEmpty >= 0) {
            const updated = [...prev];
            updated[lastEmpty] = { ...updated[lastEmpty], producto_id: idNuevo };
            return updated;
          }
          return [...prev, { producto_id: idNuevo, cantidad: 1 }];
        });
      }
      setNuevoNombre(""); setNuevoPrecio(""); setNuevoStock(""); setNuevoCategoria(""); setNuevaCategoriaInput("");
      setShowNuevoProducto(false);
    } catch (err: any) {
      alert(err?.message || "Error creando producto");
    } finally {
      setCreandoProducto(false);
    }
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
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowNuevoProducto((v) => !v)}
              className="text-xs text-amber-400 hover:text-amber-300 border border-amber-800/50 px-2 py-1 rounded-lg transition-colors"
            >
              {showNuevoProducto ? "✕ Cancelar" : "✦ Crear producto"}
            </button>
            <button
              type="button"
              onClick={agregarItem}
              className="text-xs text-blue-400 hover:text-blue-300 border border-blue-800 px-2 py-1 rounded-lg transition-colors"
            >
              + Agregar producto
            </button>
          </div>
        </div>

        {/* Mini formulario crear producto */}
        {showNuevoProducto && (
          <div className="mb-3 p-4 rounded-xl bg-[#0a1628] border border-amber-800/40 space-y-3">
            <p className="text-amber-400/80 text-xs font-bold uppercase tracking-wider">Nuevo producto</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="Nombre *"
                value={nuevoNombre}
                onChange={(e) => setNuevoNombre(e.target.value)}
                className="col-span-2 bg-[#060f1e] border border-blue-900/50 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500 placeholder-blue-400/30"
              />
              <input
                placeholder="Precio *"
                type="number"
                value={nuevoPrecio}
                onChange={(e) => setNuevoPrecio(e.target.value)}
                className="bg-[#060f1e] border border-blue-900/50 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500 placeholder-blue-400/30"
              />
              <input
                placeholder="Stock *"
                type="number"
                value={nuevoStock}
                onChange={(e) => setNuevoStock(e.target.value)}
                className="bg-[#060f1e] border border-blue-900/50 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500 placeholder-blue-400/30"
              />
              {nuevoCategoria === "__nueva__" ? (
                <div className="col-span-2 flex gap-2">
                  <input
                    placeholder="Nombre de la nueva categoría"
                    autoFocus
                    value={nuevaCategoriaInput}
                    onChange={(e) => setNuevaCategoriaInput(e.target.value)}
                    onKeyDown={async (e) => {
                      if (e.key === "Enter" && nuevaCategoriaInput.trim()) {
                        const cat = nuevaCategoriaInput.trim();
                        await categoriaService.create(cat);
                        setNuevoCategoria(cat);
                        setCategoriasBD((prev) => prev.includes(cat) ? prev : [...prev, cat]);
                        setNuevaCategoriaInput("");
                      }
                    }}
                    className="flex-1 bg-[#060f1e] border border-amber-600/60 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-400 placeholder-blue-400/30"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (nuevaCategoriaInput.trim()) {
                        const cat = nuevaCategoriaInput.trim();
                        await categoriaService.create(cat);
                        setNuevoCategoria(cat);
                        setCategoriasBD((prev) => prev.includes(cat) ? prev : [...prev, cat]);
                        setNuevaCategoriaInput("");
                      }
                    }}
                    className="text-xs px-3 py-1.5 rounded-lg bg-amber-600/30 border border-amber-600/50 text-amber-300 hover:bg-amber-600/50 transition-colors"
                  >OK</button>
                  <button type="button" onClick={() => { setNuevoCategoria(""); setNuevaCategoriaInput(""); }} className="text-red-400/60 hover:text-red-400 px-1">✕</button>
                </div>
              ) : !["", "celulares", "laptops", "accesorios"].includes(nuevoCategoria) ? (
                <div className="col-span-2 flex items-center gap-2">
                  <span className="flex-1 px-3 py-2 rounded-xl bg-amber-600/20 border border-amber-600/40 text-amber-300 text-sm">
                    {nuevoCategoria}
                  </span>
                  <button type="button" onClick={() => setNuevoCategoria("")} className="text-blue-400/60 hover:text-blue-300 text-xs px-2">Cambiar</button>
                </div>
              ) : (
                <select
                  value={nuevoCategoria}
                  onChange={(e) => setNuevoCategoria(e.target.value)}
                  className="col-span-2 bg-[#060f1e] border border-blue-900/50 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500"
                >
                  <option value="">Categoría (opcional)</option>
                  <option value="celulares">Celulares</option>
                  <option value="laptops">Laptops</option>
                  <option value="accesorios">Accesorios</option>
                  {[...new Set(categoriasBD)]
                    .filter((c) => !["celulares", "laptops", "accesorios"].includes(c))
                    .map((c) => <option key={c} value={c}>{c}</option>)}
                  <option value="__nueva__">＋ Crear categoría...</option>
                </select>
              )}
            </div>
            <button
              type="button"
              onClick={crearProductoRapido}
              disabled={creandoProducto || !nuevoNombre.trim() || !nuevoPrecio || !nuevoStock}
              className="w-full py-2 rounded-xl bg-amber-600/80 hover:bg-amber-500 disabled:opacity-40 text-white text-sm font-semibold transition-colors"
            >
              {creandoProducto ? "Creando..." : "Crear y agregar al envío"}
            </button>
          </div>
        )}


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
