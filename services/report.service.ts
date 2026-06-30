import { supabase } from "@/lib/supabase";
import { LeadEstado } from "@/types/lead";

export interface FiltrosReporte {
  fechaInicio?: string;
  fechaFin?: string;
  sucursalId?: string;
  puntoVentaId?: string;
  miembroId?: string; // auth_id del vendedor
}

export const ventasReporteService = {
  async getVentasPorPeriodo(filtros: FiltrosReporte = {}) {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) throw new Error("No autenticado");

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", auth.user.id)
      .single();

    let query = supabase
      .from("ventas")
      .select(`
        id,
        numero_factura,
        created_at,
        total,
        saldo,
        tipo,
        sucursal_id,
        punto_venta_id,
        vendedor_id,
        clientes(nombre, cedula),
        sucursales(nombre),
        puntos_venta(nombre),
        venta_items(cantidad, precio, productos(nombre))
      `)
      .order("created_at", { ascending: false });

    // Scope por rol
    if (perfil?.rol === "admin") {
      query = query.eq("sucursal_id", perfil.sucursal_id);
    }

    // Filtros
    if (filtros.fechaInicio) query = query.gte("created_at", `${filtros.fechaInicio}T00:00:00`);
    if (filtros.fechaFin)    query = query.lte("created_at", `${filtros.fechaFin}T23:59:59`);
    if (filtros.sucursalId)  query = query.eq("sucursal_id", filtros.sucursalId);
    if (filtros.puntoVentaId) query = query.eq("punto_venta_id", filtros.puntoVentaId);
    if (filtros.miembroId)   query = query.eq("vendedor_id", filtros.miembroId); // miembroId = auth_id

    const { data, error } = await query;
    if (error) throw error;

    const ventas = data || [];

    const totalVentas     = ventas.length;
    const totalMonto      = ventas.reduce((s, v: any) => s + (v.total || 0), 0);
    const totalContado    = ventas.filter((v: any) => v.tipo === "contado").reduce((s, v: any) => s + (v.total || 0), 0);
    const totalCredito    = ventas.filter((v: any) => v.tipo === "credito").reduce((s, v: any) => s + (v.total || 0), 0);
    const countContado    = ventas.filter((v: any) => v.tipo === "contado").length;
    const countCredito    = ventas.filter((v: any) => v.tipo === "credito").length;
    const saldoPorCobrar  = ventas.filter((v: any) => v.tipo === "credito").reduce((s, v: any) => s + (v.saldo || 0), 0);

    // Agrupado por sucursal
    const porSucursal: Record<string, { nombre: string; monto: number; count: number }> = {};
    ventas.forEach((v: any) => {
      const key = v.sucursal_id || "sin-sucursal";
      const nombre = v.sucursales?.nombre || "Sin sucursal";
      if (!porSucursal[key]) porSucursal[key] = { nombre, monto: 0, count: 0 };
      porSucursal[key].monto += v.total || 0;
      porSucursal[key].count++;
    });

    return {
      ventas,
      kpis: { totalVentas, totalMonto, totalContado, totalCredito, countContado, countCredito, saldoPorCobrar },
      porSucursal: Object.values(porSucursal).sort((a, b) => b.monto - a.monto),
    };
  },

  async getRecaudos(filtros: FiltrosReporte = {}) {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) throw new Error("No autenticado");

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", auth.user.id)
      .single();

    let query = supabase
      .from("pagos")
      .select(`
        id,
        monto,
        metodo,
        created_at,
        sucursal_id,
        cobrado_por,
        ventas(
          numero_factura,
          tipo,
          sucursal_id,
          punto_venta_id,
          vendedor_id,
          clientes(nombre, cedula),
          sucursales(nombre),
          puntos_venta(nombre)
        ),
        usuarios!cobrado_por(nombre, email)
      `)
      .order("created_at", { ascending: false });

    if (perfil?.rol === "admin") {
      query = query.eq("sucursal_id", perfil.sucursal_id);
    }

    if (filtros.fechaInicio) query = query.gte("created_at", `${filtros.fechaInicio}T00:00:00`);
    if (filtros.fechaFin)    query = query.lte("created_at", `${filtros.fechaFin}T23:59:59`);
    if (filtros.sucursalId)  query = query.eq("sucursal_id", filtros.sucursalId);
    if (filtros.puntoVentaId) query = query.eq("ventas.punto_venta_id", filtros.puntoVentaId);
    if (filtros.miembroId)   query = query.eq("cobrado_por", filtros.miembroId);

    const { data, error } = await query;
    if (error) throw error;

    const pagos = data || [];

    const totalRecaudado  = pagos.reduce((s, p: any) => s + (p.monto || 0), 0);
    const totalEfectivo   = pagos.filter((p: any) => p.metodo === "efectivo").reduce((s, p: any) => s + p.monto, 0);
    const totalTransf     = pagos.filter((p: any) => p.metodo === "transferencia").reduce((s, p: any) => s + p.monto, 0);
    const countPagos      = pagos.length;

    const porMetodo: Record<string, number> = {};
    pagos.forEach((p: any) => {
      porMetodo[p.metodo] = (porMetodo[p.metodo] || 0) + p.monto;
    });

    const porSucursal: Record<string, { nombre: string; monto: number; count: number }> = {};
    pagos.forEach((p: any) => {
      const key = p.sucursal_id || "sin-sucursal";
      const nombre = p.ventas?.sucursales?.nombre || "Sin sucursal";
      if (!porSucursal[key]) porSucursal[key] = { nombre, monto: 0, count: 0 };
      porSucursal[key].monto += p.monto || 0;
      porSucursal[key].count++;
    });

    return {
      pagos,
      kpis: { totalRecaudado, totalEfectivo, totalTransf, countPagos },
      porSucursal: Object.values(porSucursal).sort((a, b) => b.monto - a.monto),
    };
  },

  async getVentasPorProducto(filtros: FiltrosReporte = {}) {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) throw new Error("No autenticado");

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", auth.user.id)
      .single();

    let query = supabase
      .from("venta_items")
      .select(`
        cantidad,
        precio,
        productos(id, nombre, categoria, stock),
        ventas!inner(
          created_at,
          sucursal_id,
          punto_venta_id,
          vendedor_id
        )
      `);

    if (perfil?.rol === "admin") query = query.eq("ventas.sucursal_id", perfil.sucursal_id);
    if (filtros.fechaInicio)    query = query.gte("ventas.created_at", `${filtros.fechaInicio}T00:00:00`);
    if (filtros.fechaFin)       query = query.lte("ventas.created_at", `${filtros.fechaFin}T23:59:59`);
    if (filtros.sucursalId)     query = query.eq("ventas.sucursal_id", filtros.sucursalId);
    if (filtros.puntoVentaId)   query = query.eq("ventas.punto_venta_id", filtros.puntoVentaId);
    if (filtros.miembroId)      query = query.eq("ventas.vendedor_id", filtros.miembroId);

    const { data, error } = await query;
    if (error) throw error;

    const porProducto: Record<string, {
      id: string; nombre: string; categoria: string;
      stockActual: number; unidadesVendidas: number; totalIngreso: number;
    }> = {};

    for (const item of (data || []) as any[]) {
      const p = item.productos;
      if (!p) continue;
      if (!porProducto[p.id]) {
        porProducto[p.id] = {
          id: p.id, nombre: p.nombre,
          categoria: p.categoria || "Sin categoría",
          stockActual: p.stock ?? 0,
          unidadesVendidas: 0, totalIngreso: 0,
        };
      }
      porProducto[p.id].unidadesVendidas += item.cantidad;
      porProducto[p.id].totalIngreso     += item.cantidad * item.precio;
    }

    const productos = Object.values(porProducto).sort((a, b) => b.totalIngreso - a.totalIngreso);

    return {
      productos,
      kpis: {
        totalIngreso:   productos.reduce((s, p) => s + p.totalIngreso, 0),
        totalUnidades:  productos.reduce((s, p) => s + p.unidadesVendidas, 0),
        totalProductos: productos.length,
        stockBajo:      productos.filter(p => p.stockActual <= 3).length,
      },
    };
  },
};

export const reportService = {

  async getResumenLeads() {

    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      throw new Error("No autenticado");
    }

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", auth.user.id)
      .single();

    const { data, error } = await supabase
      .from("leads")
      .select(`
        estado,
        campanas (
          sucursal_id
        )
      `);

    if (error) throw new Error(error.message);

    let filtrados = data || [];

    if (perfil?.rol === "admin") {
      filtrados = filtrados.filter(
        (l: any) =>
          l.campanas?.sucursal_id === perfil.sucursal_id
      );
    }

    const resumen = {
      total: filtrados.length,
      pendiente: 0,
      no_responde: 0,
      contactado: 0,
      promesa_pago: 0,
      pagado: 0,
    };

    filtrados.forEach((l: any) => {
      if (l.estado in resumen) {
        resumen[l.estado as LeadEstado]++;
      }
    });

    return resumen;
  }

};