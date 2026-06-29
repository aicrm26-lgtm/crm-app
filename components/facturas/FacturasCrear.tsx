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
  return (
    <div className="p-6 text-white space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={resetear} className="text-blue-400 hover:text-white text-sm transition-colors">
          ← Cambiar cliente
        </button>
        <h1 className="text-2xl font-bold">Nueva Factura</h1>
      </div>

      {/* Tipo de venta */}
      <div>
        <h2 className="font-bold mb-2">Tipo de venta</h2>
        <select
          value={tipo}
          onChange={(e) => setTipo(e.target.value)}
          className="input-neon p-2 rounded w-full"
        >
          <option value="">Seleccione tipo</option>
          <option value="contado">Contado</option>
          <option value="credito">Crédito</option>
        </select>
      </div>

      {/* Sucursal (solo superadmin) */}
      {perfil?.rol === "superadmin" && (
        <div>
          <h2 className="font-bold mb-2">Sucursal</h2>
          <select
            value={sucursalId}
            onChange={(e) => setSucursalId(e.target.value)}
            className="input-neon p-2 rounded w-full"
          >
            <option value="">Selecciona sucursal</option>
            {sucursales.map((s) => (
              <option key={s.id} value={s.id}>{s.nombre}</option>
            ))}
          </select>
        </div>
      )}

      {/* Productos */}
      {tipo && (
        <VentaProductos productos={productos} addProducto={addProducto} />
      )}

      {/* Carrito */}
      {tipo && (
        <VentaCarrito
          items={items}
          setItems={setItems}
          total={total}
          onFinalizar={async () => {
            if (tipo === "credito") {
              setShowCredito(true);
            } else {
              try {
                if (perfil?.rol === "superadmin" && !sucursalId) { alert("Debes seleccionar una sucursal"); return; }
                const venta = await ventaService.create({
                  clienteId,
                  tipo: "contado",
                  total,
                  sucursal_id: perfil?.rol === "superadmin" ? sucursalId : undefined,
                  items: items.map((i) => ({ producto_id: i.id, cantidad: i.cantidad, precio: i.precio })),
                });
                alert(`✅ Venta creada\nFactura: ${venta.numero_factura}`);
                resetear();
              } catch (error) {
                console.error(error);
                alert("Error ❌");
              }
            }
          }}
        />
      )}

      {/* Modal crédito */}
      {showCredito && (
        <VentaCuotas
          total={total}
          onClose={() => setShowCredito(false)}
          onConfirm={async (data) => {
            try {
              if (perfil?.rol === "superadmin" && !sucursalId) { alert("Debes seleccionar una sucursal"); return; }
              const venta = await ventaService.create({
                clienteId,
                tipo: tipo as "contado" | "credito",
                total,
                sucursal_id: perfil?.rol === "superadmin" ? sucursalId : undefined,
                items: items.map((i) => ({ producto_id: i.id, cantidad: i.cantidad, precio: i.precio })),
                ...data,
              });
              alert(`✅ Venta creada\nFactura: ${venta.numero_factura}`);
              resetear();
            } catch (error) {
              console.error(error);
              alert("Error creando venta ❌");
            }
          }}
        />
      )}
    </div>
  );
}
