"use client";
import { supabase } from "@/lib/supabase";
import { useState, useEffect, useRef } from "react";
import { clienteService } from "@/services/cliente.service";
import { productoService } from "@/services/producto.service";
import { Cliente } from "@/types/cliente";
import ClienteForm from "@/components/clientes/cliente-form";
import VentaProductos from "@/components/ventas/venta-productos";
import VentaCarrito from "@/components/ventas/venta-carrito";
import VentaCuotas from "@/components/ventas/venta-cuotas";
import { ventaService } from "@/services/factura.service";
import { sucursalService } from "@/services/sucursal.service";

// ─── Tarjeta resultado búsqueda por cédula ───────────────────────────────────
function ClienteCard({
  cliente,
  historial,
  onConfirmar,
  onVerFacturas,
}: {
  cliente: any;
  historial: { cuotas_pagadas: number; cuotas_pendientes: number; facturas: number } | null;
  onConfirmar: () => void;
  onVerFacturas: () => void;
}) {
  const pagadas = historial?.cuotas_pagadas ?? 0;
  const pendientes = historial?.cuotas_pendientes ?? 0;
  const total = pagadas + pendientes;
  const ratio = total > 0 ? pagadas / total : 1;

  const badge =
    total === 0
      ? { label: "Sin historial", color: "text-blue-300 border-blue-500/30 bg-blue-500/10", dot: "bg-blue-400" }
      : ratio >= 0.6
      ? { label: "Buena paga", color: "text-emerald-300 border-emerald-500/30 bg-emerald-500/10", dot: "bg-emerald-400" }
      : ratio >= 0.3
      ? { label: "Regular", color: "text-amber-300 border-amber-500/30 bg-amber-500/10", dot: "bg-amber-400" }
      : { label: "En mora", color: "text-red-300 border-red-500/30 bg-red-500/10", dot: "bg-red-400 animate-pulse" };

  const enMora = ratio < 0.3 && total > 0;

  return (
    <div className={`mt-3 rounded-xl border p-4 space-y-3 ${enMora ? "border-red-600/50 bg-red-950/20" : "border-blue-800/60 bg-[#071222]"}`}>
      {enMora && (
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2 text-red-300 text-sm">
          <span className="text-lg">⚠️</span>
          <span>Este cliente tiene cuotas en mora — verifica antes de continuar.</span>
        </div>
      )}

      <div className="flex items-start justify-between">
        <div>
          <p className="text-white font-bold text-base">{cliente.nombre}</p>
          <p className="text-blue-300/60 text-xs font-mono mt-0.5">CC {cliente.cedula}</p>
          {cliente.telefono && <p className="text-blue-300/50 text-xs mt-0.5">📞 {cliente.telefono}</p>}
        </div>
        <span className={`inline-flex items-center gap-1.5 border text-xs font-medium px-2.5 py-1 rounded-full ${badge.color}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
          {badge.label}
        </span>
      </div>

      {historial && total > 0 && (
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-[#0a1628] rounded-lg py-2">
            <p className="text-white font-bold text-sm">{historial.facturas}</p>
            <p className="text-blue-300/50 text-xs">Facturas</p>
          </div>
          <div className="bg-[#0a1628] rounded-lg py-2">
            <p className="text-emerald-400 font-bold text-sm">{pagadas}</p>
            <p className="text-blue-300/50 text-xs">Cuotas pagas</p>
          </div>
          <div className="bg-[#0a1628] rounded-lg py-2">
            <p className="text-red-400 font-bold text-sm">{pendientes}</p>
            <p className="text-blue-300/50 text-xs">Pendientes</p>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={onConfirmar}
          className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors"
        >
          Continuar con este cliente →
        </button>
        <button
          onClick={onVerFacturas}
          className="px-4 py-2 rounded-xl bg-purple-600/20 border border-purple-500/40 text-purple-300 hover:bg-purple-600/40 hover:text-white text-sm font-semibold transition-all"
        >
          Ver facturas
        </button>
      </div>
    </div>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────
export default function VentasPage({ onVerFacturasCliente }: { onVerFacturasCliente?: (clienteId: string, clienteNombre: string) => void } = {}) {
  // paso: "cedula" | "venta"
  const [paso, setPaso] = useState<"cedula" | "venta">("cedula");

  const [cedula, setCedula] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [clienteEncontrado, setClienteEncontrado] = useState<any>(null);
  const [historial, setHistorial] = useState<any>(null);
  const [noEncontrado, setNoEncontrado] = useState(false);
  const [showClienteForm, setShowClienteForm] = useState(false);

  const [clienteId, setClienteId] = useState("");
  const [tipo, setTipo] = useState("");
  const [items, setItems] = useState<any[]>([]);
  const [showCredito, setShowCredito] = useState(false);
  const [perfil, setPerfil] = useState<any>(null);
  const [sucursalId, setSucursalId] = useState("");
  const [sucursales, setSucursales] = useState<any[]>([]);
  const [productos, setProductos] = useState<any[]>([]);
  const [todosClientes, setTodosClientes] = useState<any[]>([]);

  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const fotoRef = useRef<HTMLInputElement>(null);

  const [fotoEntrega, setFotoEntrega] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    loadPerfil();
    loadSucursales();
    productoService.getAll().then(setProductos);
    clienteService.getAll().then(setTodosClientes);
  }, []);

  const loadPerfil = async () => {
    const { data: auth } = await supabase.auth.getUser();
    const { data } = await supabase
      .from("usuarios")
      .select("rol")
      .eq("auth_id", auth.user?.id)
      .single();
    setPerfil(data);
  };

  const loadSucursales = async () => {
    const data = await sucursalService.getAll();
    setSucursales(data || []);
  };

  // Búsqueda con debounce al escribir cédula o número de factura
  useEffect(() => {
    const soloNumeros = /^\d+$/.test(cedula);
    const minLen = soloNumeros ? 3 : 6;
    if (!cedula || cedula.length < minLen) {
      setClienteEncontrado(null);
      setHistorial(null);
      setNoEncontrado(false);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setBuscando(true);
      try {
        // 1. Buscar por cédula o teléfono en la lista local
        let encontrado = todosClientes.find(
          (c) =>
            (c.cedula || "").trim() === cedula.trim() ||
            (c.telefono || "").trim() === cedula.trim()
        );

        // 2. Si no hay cédula, buscar por número de factura en Supabase
        if (!encontrado) {
          const { data: ventaMatch, error: ventaError } = await supabase
            .from("ventas")
            .select("cliente_id")
            .ilike("numero_factura", `%${cedula.trim()}%`)
            .limit(1)
            .maybeSingle();

          console.log("Búsqueda factura:", cedula.trim(), "resultado:", ventaMatch, "error:", ventaError);

          if (ventaMatch?.cliente_id) {
            // Buscar cliente en lista local primero, si no, consultar directo
            encontrado = todosClientes.find((c) => c.id === ventaMatch.cliente_id) || null;
            if (!encontrado) {
              const { data: clienteData } = await supabase
                .from("clientes")
                .select("id, nombre, cedula, telefono, email")
                .eq("id", ventaMatch.cliente_id)
                .maybeSingle();
              console.log("Cliente directo:", clienteData);
              encontrado = clienteData;
            }
          }
        }

        if (!encontrado) {
          setClienteEncontrado(null);
          setHistorial(null);
          setNoEncontrado(true);
        } else {
          setClienteEncontrado(encontrado);
          setNoEncontrado(false);
          const { data: ventas } = await supabase
            .from("ventas")
            .select("id, cuotas(estado)")
            .eq("cliente_id", encontrado.id)
            .eq("tipo", "credito");

          if (ventas && ventas.length > 0) {
            let pagadas = 0, pendientes = 0;
            ventas.forEach((v: any) => {
              (v.cuotas || []).forEach((c: any) => {
                if (c.estado === "pagado") pagadas++;
                else pendientes++;
              });
            });
            setHistorial({ facturas: ventas.length, cuotas_pagadas: pagadas, cuotas_pendientes: pendientes });
          } else {
            setHistorial({ facturas: 0, cuotas_pagadas: 0, cuotas_pendientes: 0 });
          }
        }
      } finally {
        setBuscando(false);
      }
    }, 600);
  }, [cedula, todosClientes]);

  const confirmarCliente = (id: string) => {
    setClienteId(id);
    setPaso("venta");
  };

  const resetear = () => {
    setPaso("cedula");
    setCedula("");
    setClienteEncontrado(null);
    setHistorial(null);
    setNoEncontrado(false);
    setClienteId("");
    setTipo("");
    setItems([]);
    setShowCredito(false);
    setFotoEntrega(null);
    setFotoPreview(null);
  };

  const addProducto = (producto: any) => {
    if (producto.stock <= 0) { alert("Sin stock disponible"); return; }
    const existe = items.find((i) => i.id === producto.id);
    if (existe && existe.cantidad >= producto.stock) { alert("Stock máximo alcanzado"); return; }
    if (existe) {
      setItems(items.map((i) => i.id === producto.id ? { ...i, cantidad: i.cantidad + 1 } : i));
    } else {
      setItems([...items, { ...producto, cantidad: 1 }]);
    }
  };

  const total = items.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  // ── PASO 1: Ingresar cédula ────────────────────────────────────────────────
  if (paso === "cedula") {
    return (
      <div className="max-w-lg mx-auto space-y-4 pt-2">
        <div className="bg-[#071222] border border-blue-900/60 rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="text-white font-bold text-lg">Ingresa el número de documento o factura</h2>
            <p className="text-blue-300/50 text-sm mt-1">Cédula, teléfono o número de factura del cliente</p>
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Cédula, teléfono o # factura..."
              value={cedula}
              onChange={(e) => setCedula(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#0a1628] border border-blue-900/60 text-white placeholder-blue-400/30 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-lg font-mono tracking-widest transition-all"
              autoFocus
            />
            {buscando && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-400 text-xs animate-pulse">
                Buscando...
              </span>
            )}
          </div>

          {/* Cliente encontrado */}
          {clienteEncontrado && historial !== null && (
            <ClienteCard
              cliente={clienteEncontrado}
              historial={historial}
              onConfirmar={() => confirmarCliente(clienteEncontrado.id)}
              onVerFacturas={() => onVerFacturasCliente?.(clienteEncontrado.id, clienteEncontrado.nombre)}
            />
          )}

          {/* No encontrado */}
          {noEncontrado && !buscando && (
            <div className="mt-3 rounded-xl border border-blue-800/40 bg-[#071222] p-4 space-y-3">
              <div className="flex items-center gap-2 text-blue-300 text-sm">
                <span className="text-xl">🆕</span>
                <span>No hay ningún cliente con cédula <span className="font-mono font-bold text-white">{cedula}</span></span>
              </div>
              <button
                onClick={() => setShowClienteForm(true)}
                className="w-full py-2 rounded-xl border border-blue-500/40 bg-blue-600/20 text-blue-300 hover:bg-blue-600/40 hover:text-white text-sm font-semibold transition-all"
              >
                ➕ Crear cliente nuevo
              </button>
            </div>
          )}
        </div>

        {/* Modal crear cliente */}
        {showClienteForm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 overflow-y-auto">
            <div className="bg-[#020617] border border-blue-900 p-6 rounded-xl w-full max-w-xl relative max-h-[90vh] overflow-y-auto">
              <button onClick={() => setShowClienteForm(false)} className="absolute top-2 right-2 text-red-400">✖</button>
              <h2 className="text-lg font-bold mb-4">Nuevo Cliente</h2>
              <ClienteForm
                initialCedula={cedula}
                onClose={() => setShowClienteForm(false)}
                onSubmit={async (data: any) => {
                  const newCliente = await clienteService.create(data);
                  setShowClienteForm(false);
                  confirmarCliente(newCliente.id);
                }}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── PASO 2: Crear venta ────────────────────────────────────────────────────
  const handleFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFotoEntrega(file);
    setFotoPreview(URL.createObjectURL(file));
  };

  const uploadFoto = async (file: File): Promise<string> => {
    const nombre = `entrega_${Date.now()}_${file.name}`;
    const { error } = await supabase.storage.from("entregas").upload(nombre, file);
    if (error) throw error;
    const { data } = supabase.storage.from("entregas").getPublicUrl(nombre);
    return data.publicUrl;
  };

  const finalizarVenta = async (datosCredito?: any) => {
    if (perfil?.rol === "superadmin" && !sucursalId) { alert("Selecciona una sucursal"); return; }
    setGuardando(true);
    try {
      let foto_entrega_url: string | undefined;
      if (fotoEntrega) foto_entrega_url = await uploadFoto(fotoEntrega);

      const venta = await ventaService.create({
        clienteId,
        tipo: tipo as "contado" | "credito",
        total,
        sucursal_id: perfil?.rol === "superadmin" ? sucursalId : undefined,
        items: items.map((i) => ({ producto_id: i.id, cantidad: i.cantidad, precio: i.precio })),
        foto_entrega_url,
        ...datosCredito,
      });
      alert(`✅ Venta creada\nFactura: ${venta.numero_factura}`);
      resetear();
    } catch (err: any) {
      alert(err?.message || "Error ❌");
    } finally {
      setGuardando(false);
    }
  };

  const clienteActual = todosClientes.find(c => c.id === clienteId);
  const selectCls = "w-full bg-[#060f1e] border border-blue-900/50 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all";

  return (
    <div className="max-w-3xl mx-auto space-y-5">

      {/* Breadcrumb cliente */}
      <div className="flex items-center gap-3">
        <button
          onClick={resetear}
          className="flex items-center gap-1.5 text-blue-400/60 hover:text-blue-300 text-sm transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Cambiar cliente
        </button>
        <span className="text-blue-900/60">·</span>
        <span className="text-white font-semibold text-sm">{clienteActual?.nombre || "Cliente"}</span>
        {clienteActual?.cedula && (
          <span className="text-blue-300/40 text-xs font-mono">CC {clienteActual.cedula}</span>
        )}
      </div>

      {/* Sección 1 — Configuración */}
      <div className="bg-[#071222] border border-blue-900/40 rounded-2xl p-5 space-y-4">
        <p className="text-blue-300/50 text-xs uppercase tracking-wider">Configuración de la venta</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Tipo */}
          <div>
            <label className="text-blue-300/60 text-xs block mb-1.5">Tipo de venta</label>
            <div className="grid grid-cols-2 gap-2">
              {["contado", "credito"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTipo(t)}
                  className={`py-3 rounded-xl text-sm font-semibold border transition-all capitalize ${
                    tipo === t
                      ? t === "contado"
                        ? "bg-emerald-600 border-emerald-500 text-white"
                        : "bg-amber-600 border-amber-500 text-white"
                      : "bg-blue-600/10 border-blue-800/60 text-blue-300/60 hover:text-blue-200"
                  }`}
                >
                  {t === "contado" ? "💵 Contado" : "📅 Crédito"}
                </button>
              ))}
            </div>
          </div>

          {/* Sucursal — solo superadmin */}
          {perfil?.rol === "superadmin" && (
            <div>
              <label className="text-blue-300/60 text-xs block mb-1.5">Sucursal</label>
              <select value={sucursalId} onChange={e => setSucursalId(e.target.value)} className={selectCls}>
                <option value="">Selecciona sucursal</option>
                {sucursales.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Sección 2 — Productos (solo si hay tipo) */}
      {tipo && (
        <div className="bg-[#071222] border border-blue-900/40 rounded-2xl p-5 space-y-3">
          <p className="text-blue-300/50 text-xs uppercase tracking-wider">Productos</p>
          <VentaProductos productos={productos} addProducto={addProducto} />
        </div>
      )}

      {/* Sección 3 — Carrito */}
      {tipo && items.length > 0 && (
        <div className="bg-[#071222] border border-blue-900/40 rounded-2xl p-5 space-y-3">
          <p className="text-blue-300/50 text-xs uppercase tracking-wider">Resumen</p>
          <VentaCarrito items={items} setItems={setItems} total={total} onFinalizar={() => {}} />
        </div>
      )}

      {/* Sección 4 — Foto de entrega (opcional) */}
      {tipo && items.length > 0 && (
        <div className="bg-[#071222] border border-blue-900/40 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-300/50 text-xs uppercase tracking-wider">Foto de entrega</p>
              <p className="text-blue-300/30 text-xs mt-0.5">Opcional — evidencia del cliente recibiendo el producto</p>
            </div>
            {fotoPreview && (
              <button
                onClick={() => { setFotoEntrega(null); setFotoPreview(null); }}
                className="text-red-400/60 hover:text-red-400 text-xs transition-colors"
              >
                Quitar foto
              </button>
            )}
          </div>

          {fotoPreview ? (
            <div className="relative">
              <img
                src={fotoPreview}
                alt="Foto de entrega"
                className="w-full max-h-64 object-cover rounded-xl border border-blue-900/40"
              />
              <button
                onClick={() => fotoRef.current?.click()}
                className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-black/60 border border-white/20 text-white text-xs backdrop-blur-sm hover:bg-black/80 transition-all"
              >
                Cambiar foto
              </button>
            </div>
          ) : (
            <button
              onClick={() => fotoRef.current?.click()}
              className="w-full py-8 rounded-xl border-2 border-dashed border-blue-800/40 hover:border-blue-600/60 hover:bg-blue-600/5 transition-all flex flex-col items-center gap-2 text-blue-300/40 hover:text-blue-300/70"
            >
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
              </svg>
              <span className="text-sm font-medium">Tomar foto o seleccionar archivo</span>
              <span className="text-xs">Se guarda como evidencia de entrega</span>
            </button>
          )}

          <input
            ref={fotoRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFoto}
          />
        </div>
      )}

      {/* Footer — total + finalizar */}
      {tipo && items.length > 0 && (
        <div className="bg-[#071222] border border-blue-900/40 rounded-2xl p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-blue-300/40 text-xs uppercase tracking-wider">Total</p>
            <p className="text-white text-3xl font-extrabold font-mono">
              ${Math.round(total).toLocaleString("es-CO")}
            </p>
            <p className="text-blue-300/30 text-xs mt-0.5 capitalize">{tipo} · {items.length} producto{items.length !== 1 ? "s" : ""}</p>
          </div>
          <button
            disabled={guardando || !tipo || items.length === 0}
            onClick={() => tipo === "credito" ? setShowCredito(true) : finalizarVenta()}
            className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors text-sm shadow-lg shadow-blue-900/40"
          >
            {guardando ? "Guardando..." : tipo === "credito" ? "Configurar crédito →" : "Finalizar venta"}
          </button>
        </div>
      )}

      {/* Modal crédito */}
      {showCredito && (
        <VentaCuotas
          total={total}
          onClose={() => setShowCredito(false)}
          onConfirm={(datosCredito) => finalizarVenta(datosCredito)}
        />
      )}
    </div>
  );
}
