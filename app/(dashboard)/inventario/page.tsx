"use client";

import { useEffect, useState } from "react";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
import { inventarioService } from "@/services/inventario.service";
import { productoService } from "@/services/producto.service";
import EnvioInventarioForm from "@/components/inventario/EnvioInventarioForm";
import EnviosPendientes from "@/components/inventario/EnviosPendientes";
import ProductoForm from "@/components/productos/producto-form";
import ProductoList from "@/components/productos/producto-list";

export default function InventarioPage() {
  const { user, perfil, loading } = useUser();
  const router = useRouter();
  const [envios, setEnvios] = useState<any[]>([]);
  const [pendientes, setPendientes] = useState<any[]>([]);
  const [productos, setProductos] = useState<any[]>([]);
  const [tab, setTab] = useState<"enviar" | "historial" | "productos">("enviar");
  const [tabVendedor, setTabVendedor] = useState<"recibir" | "productos">("recibir");
  const [editingProducto, setEditingProducto] = useState<any>(null);
  const [showProductoForm, setShowProductoForm] = useState(false);
  const [searchProducto, setSearchProducto] = useState("");

  const esVendedor = perfil?.rol === "vendedor";
  const esAdmin = ["admin", "superadmin"].includes(perfil?.rol || "");

  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/login"); return; }
    // cobrador no puede acceder
    if (perfil?.rol === "cobrador") { router.replace("/clientes"); return; }
    load();
  }, [user, perfil, loading]);

  const load = async () => {
    if (esVendedor) {
      const [enviosPend, prods] = await Promise.all([
        inventarioService.getEnviosPendientes(),
        productoService.getAll(),
      ]);
      setPendientes(enviosPend);
      setProductos(prods);
    } else if (esAdmin) {
      const [enviosData, prodsData] = await Promise.all([
        inventarioService.getEnvios(),
        productoService.getAll(),
      ]);
      setEnvios(enviosData);
      setProductos(prodsData);
    }
  };

  if (loading || !user) return null;

  // Vista vendedor
  if (esVendedor) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Inventario</h1>
          <p className="text-blue-300/50 text-sm mt-1">Gestiona tu inventario y recibe envíos</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-3">
          <button
            onClick={() => setTabVendedor("recibir")}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors relative ${
              tabVendedor === "recibir"
                ? "bg-blue-600 text-white"
                : "bg-blue-600/10 border border-blue-800 text-blue-300 hover:bg-blue-600/20"
            }`}
          >
            Recibir inventario
            {pendientes.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-amber-400 text-black text-xs font-bold rounded-full flex items-center justify-center">
                {pendientes.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTabVendedor("productos")}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              tabVendedor === "productos"
                ? "bg-blue-600 text-white"
                : "bg-blue-600/10 border border-blue-800 text-blue-300 hover:bg-blue-600/20"
            }`}
          >
            Mis productos
          </button>
        </div>

        {tabVendedor === "recibir" && (
          pendientes.length === 0 ? (
            <div className="rounded-2xl border border-blue-900/40 bg-[#071222] p-10 text-center">
              <p className="text-blue-400/40 text-sm">Sin inventario pendiente por confirmar</p>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <span className="text-amber-400 text-lg mt-0.5">⚠️</span>
                <div>
                  <p className="text-amber-300 font-semibold text-sm">Tienes inventario pendiente por confirmar</p>
                  <p className="text-amber-400/60 text-xs mt-0.5">Debes confirmar la recepción antes de continuar usando el sistema.</p>
                </div>
              </div>
              <EnviosPendientes envios={pendientes} onConfirmado={load} />
            </>
          )
        )}

        {tabVendedor === "productos" && (
          <div className="text-white">
            <ProductoList productos={productos} readOnly />
          </div>
        )}
      </div>
    );
  }

  // Vista admin/superadmin
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Inventario</h1>
        <p className="text-blue-300/50 text-sm mt-1">Gestiona envíos de inventario a puntos de venta</p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => setTab("enviar")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            tab === "enviar"
              ? "bg-blue-600 text-white"
              : "bg-blue-600/10 border border-blue-800 text-blue-300 hover:bg-blue-600/20"
          }`}
        >
          Enviar inventario
        </button>
        <button
          onClick={() => setTab("historial")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            tab === "historial"
              ? "bg-blue-600 text-white"
              : "bg-blue-600/10 border border-blue-800 text-blue-300 hover:bg-blue-600/20"
          }`}
        >
          Historial de envíos
        </button>
        <button
          onClick={() => setTab("productos")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            tab === "productos"
              ? "bg-blue-600 text-white"
              : "bg-blue-600/10 border border-blue-800 text-blue-300 hover:bg-blue-600/20"
          }`}
        >
          Productos
        </button>
      </div>

      {tab === "enviar" && (
        <EnvioInventarioForm onCreado={() => { load(); setTab("historial"); }} />
      )}

      {tab === "productos" && (
        <div className="space-y-4 text-white">
          <div className="flex gap-2">
            <input
              placeholder="Buscar producto..."
              className="input-neon p-2 rounded w-full"
              value={searchProducto}
              onChange={(e) => setSearchProducto(e.target.value)}
            />
            <button
              onClick={() => { setEditingProducto(null); setShowProductoForm(!showProductoForm); }}
              className="btn-neon px-4 py-2 rounded whitespace-nowrap"
            >
              {showProductoForm ? "Cerrar" : "➕ Producto"}
            </button>
          </div>

          {showProductoForm && (
            <ProductoForm
              onSubmit={async (data: any) => {
                if (editingProducto) {
                  await productoService.update(editingProducto.id, data);
                  setEditingProducto(null);
                } else {
                  await productoService.create(data);
                }
                setShowProductoForm(false);
                const prods = await productoService.getAll();
                setProductos(prods);
              }}
              editingProducto={editingProducto}
            />
          )}

          <ProductoList
            productos={productos.filter(p => p.nombre.toLowerCase().includes(searchProducto.toLowerCase()))}
            onEdit={(p: any) => { setEditingProducto(p); setShowProductoForm(true); }}
            onDelete={async (id: string) => {
              await productoService.delete(id);
              const prods = await productoService.getAll();
              setProductos(prods);
            }}
          />
        </div>
      )}

      {tab === "historial" && (
        <div className="rounded-2xl border border-blue-900/40 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/70 uppercase text-xs tracking-wider">
                <th className="px-4 py-3 text-left">Fecha</th>
                <th className="px-4 py-3 text-left">Punto de venta</th>
                <th className="px-4 py-3 text-left">Productos</th>
                <th className="px-4 py-3 text-center">Estado</th>
                <th className="px-4 py-3 text-left">Recibido por</th>
                <th className="px-4 py-3 text-left">Notas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-900/40">
              {envios.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-blue-400/40 bg-[#060f1e]">
                    Sin envíos registrados
                  </td>
                </tr>
              ) : (
                envios.map((e, i) => (
                  <tr
                    key={e.id}
                    className={`${i % 2 === 0 ? "bg-[#060f1e]" : "bg-[#071222]"} hover:bg-[#0e2040] transition-colors`}
                  >
                    <td className="px-4 py-3 text-blue-300/60 text-xs whitespace-nowrap">
                      {new Date(e.created_at).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>
                    <td className="px-4 py-3 text-white font-medium">
                      {e.puntos_venta?.nombre || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-0.5">
                        {(e.envio_items || []).map((item: any) => (
                          <p key={item.id} className="text-blue-300/80 text-xs">
                            {item.productos?.nombre} <span className="text-amber-400 font-mono">×{item.cantidad}</span>
                          </p>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {e.estado === "confirmado" ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" /> Confirmado
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse inline-block" /> Pendiente
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {e.confirmado_por ? (
                        <span className="text-white text-xs font-medium">
                          {e.confirmado_por.nombre || e.confirmado_por.email}
                        </span>
                      ) : (
                        <span className="text-blue-400/30 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-blue-300/50 text-xs">{e.notas || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
