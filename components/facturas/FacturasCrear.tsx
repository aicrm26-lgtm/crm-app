"use client";
import { supabase } from "@/lib/supabase";
import { useState, useEffect } from "react";
import { clienteService } from "@/services/cliente.service";
import { productoService } from "@/services/producto.service";
import { Cliente } from "@/types/cliente";
import { Producto } from "@/types/producto";
import ClienteForm from "@/components/clientes/cliente-form";
import VentaProductos from "@/components/ventas/venta-productos";
import VentaCarrito from "@/components/ventas/venta-carrito";
import VentaCuotas from "@/components/ventas/venta-cuotas";
import { ventaService } from "@/services/factura.service";
import { sucursalService } from "@/services/sucursal.service";

export default function VentasPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);

  const [clienteId, setClienteId] = useState("");
  const [tipo, setTipo] = useState("");

  const [items, setItems] = useState<any[]>([]);

  const [clienteSearch, setClienteSearch] = useState("");
  const [showClienteForm, setShowClienteForm] = useState(false);
  const [showCredito, setShowCredito] = useState(false);

  const filteredClientes = clienteSearch
  ? clientes.filter((c: Cliente) =>
      c.nombre.toLowerCase().includes(clienteSearch.toLowerCase()) ||
      c.telefono.includes(clienteSearch) ||
      (c.cedula || "").includes(clienteSearch)
    )
  : [];
  const [perfil, setPerfil] = useState<any>(null);
  const [sucursalId, setSucursalId] = useState("");
  const [sucursales, setSucursales] = useState<any[]>([]);

  useEffect(() => {
    load();
    loadPerfil();
    loadSucursales();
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
  

  const load = async () => {
    setClientes(await clienteService.getAll());
    setProductos(await productoService.getAll());
  };

  

  const addProducto = (producto: any) => {
     // 🔥 validar sin stock
    if (producto.stock <= 0) {
      alert("Sin stock disponible");
      return;
    }

  const existe = items.find((i) => i.id === producto.id);

  // 🔥 validar máximo stock
  if (existe && existe.cantidad >= producto.stock) {
    alert("Stock máximo alcanzado");
    return;
  }

  if (existe) {
    setItems(
      items.map((i) =>
        i.id === producto.id
          ? { ...i, cantidad: i.cantidad + 1 }
          : i
      )
    );
  } else {
    setItems([...items, { ...producto, cantidad: 1 }]);
  }
};

  const total = items.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  return (
    <div className="p-6 text-white space-y-4">
      <h1 className="text-3xl font-bold">Nueva Factura</h1>

      <div>
    <h2 className="font-bold mb-2">Cliente</h2>

    <input
      placeholder="Buscar cliente por nombre, cédula o teléfono..."
      className="input-neon w-full p-2 rounded mb-2"
      value={clienteSearch}
      onChange={(e) => setClienteSearch(e.target.value)}
    />

    <div className="max-h-40 overflow-y-auto border border-blue-900 rounded">
      {filteredClientes.map((c: any) => (
      <div
      key={c.id}
      onClick={() => {
        setClienteId(c.id);
        setClienteSearch(c.nombre);
        setTipo("");
        setItems([]);
        setClienteSearch("");
      }}
      className={`p-2 cursor-pointer ${
        clienteId === c.id ? "bg-blue-600" : "hover:bg-[#0f172a]"
      }`}
    >
      {c.nombre}
    </div>
      ))}
    </div>

    {clienteSearch && filteredClientes.length === 0 && (
    <button
        onClick={() => setShowClienteForm(true)}
        className="mt-2 text-blue-400"
      >
        ➕ Crear cliente
    </button>
    )}

    {showClienteForm && (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 overflow-y-auto">    
    <div className="bg-[#020617] border border-blue-900 p-6 rounded-xl w-full max-w-xl relative max-h-[90vh] overflow-y-auto">      
      {/* cerrar */}
      <button
        onClick={() => setShowClienteForm(false)}
        className="absolute top-2 right-2 text-red-400"
      >
        ✖
      </button>

      <h2 className="text-lg font-bold mb-4">Nuevo Cliente</h2>

      <ClienteForm
        onSubmit={async (data: any) => {
          const newCliente = await clienteService.create(data);
          setClienteId(newCliente.id);
          setShowClienteForm(false);
          load();
        }}
      />
    </div>
  </div>
)}
</div>

    {clienteId && (
      <div className="mt-4">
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
    )}
    {perfil?.rol === "superadmin" && (
      <div className="mt-4">
        <h2 className="font-bold mb-2">Sucursal</h2>

        <select
          value={sucursalId}
          onChange={(e) => setSucursalId(e.target.value)}
          className="input-neon p-2 rounded w-full"
        >
          <option value="">Selecciona sucursal</option>
          {sucursales.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nombre}
            </option>
          ))}
        </select>
      </div>
    )}

      {/* PRODUCTOS */}
            {clienteId && tipo && (
            <VentaProductos
              productos={productos}
              addProducto={addProducto}
            />
          )}
  

      {/* CARRITO */}
       {clienteId && tipo && (
  <VentaCarrito
    items={items}
    setItems={setItems}
    total={total}
    onFinalizar={async () => {
      if (tipo === "credito") {
        setShowCredito(true);
      } else {
        try {

          if (perfil?.rol === "superadmin" && !sucursalId) {
            alert("Debes seleccionar una sucursal");
            return;
          }

          const venta = await ventaService.create({
            clienteId,
            tipo: "contado",
            total,
            sucursal_id: perfil?.rol === "superadmin" ? sucursalId : undefined,
            items: items.map((i) => ({
              producto_id: i.id,
              cantidad: i.cantidad,
              precio: i.precio,
            })),
          });
          
          alert(`✅ Venta creada\nFactura: ${venta.numero_factura}`);

          setClienteId("");
          setTipo("");
          setItems([]);

          alert("Venta de contado creada ✅");
        } catch (error) {
          console.error(error);
          alert("Error ❌");
        }
      }
    }}
      />
    )}

    {showCredito && (
  <VentaCuotas
    total={total}
    onClose={() => setShowCredito(false)}
    onConfirm={async (data) => {
    try {

      if (perfil?.rol === "superadmin" && !sucursalId) {
        alert("Debes seleccionar una sucursal");
        return;
      }
      
      const venta = await ventaService.create({
      clienteId,
      tipo: tipo as "contado" | "credito",
      total,
      sucursal_id: perfil?.rol === "superadmin" ? sucursalId : undefined,
      items: items.map((i) => ({
        producto_id: i.id,
        cantidad: i.cantidad,
        precio: i.precio,
      })),
      ...data,
    });
    alert(`✅ Venta creada\nFactura: ${venta.numero_factura}`);

    // limpiar estado
    setClienteId("");
    setTipo("");
    setItems([]);
    setClienteSearch("");
    setShowCredito(false);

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

