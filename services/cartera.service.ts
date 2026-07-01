import { supabase } from "@/lib/supabase";

export const deudaService = {

    
  async getAll(filtros?: {
    sucursalId?: string;
    puntoVentaId?: string;
    tipo?: "credito" | "contado" | "todos";
  }) {

      // 🔥 usuario actual
    const { data: auth } = await supabase.auth.getUser();

    const user = auth.user;

    if (!user) {
      throw new Error("No autenticado");
    }

    // 🔥 perfil interno
    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", user.id)
      .single();


    let query = supabase
      .from("ventas")
      .select(`
        id,
        tipo,
        numero_factura,
        created_at,
        total,
        saldo,
        sucursal_id,
        punto_venta_id,
        cliente_id,
        foto_entrega_url,
        clientes(nombre, cedula, telefono),
        sucursales(nombre),
        cuotas(*, pagos(monto)),
        venta_items(cantidad, precio, productos(nombre))
      `)
      ;

    const tipoFiltro = filtros?.tipo ?? "credito";
    if (tipoFiltro === "credito") {
      query = query.eq("tipo", "credito");
    } else if (tipoFiltro === "contado") {
      query = query.eq("tipo", "contado");
    }
    // "todos" → sin filtro de tipo

        // 🔥 vendedor → solo sus ventas
      if (perfil?.rol === "superadmin") {
        // ve todo
      }
      else if (perfil?.rol === "admin" || perfil?.rol === "cobrador") {
        query = query.eq("sucursal_id", perfil.sucursal_id);
      }
      else {
        query = query.eq("vendedor_id", user.id);
      }

    if (filtros?.sucursalId && filtros.sucursalId !== "todos") {
      query = query.eq("sucursal_id", filtros.sucursalId);
    }

    if (filtros?.puntoVentaId && filtros.puntoVentaId !== "todos") {
      query = query.eq("punto_venta_id", filtros.puntoVentaId);
    }

    const { data, error } = await query;

    if (error) throw error;

    return data.map((v: any) => {
      const cuotas = v.cuotas || [];

      const pagadas = cuotas.filter((c: any) => c.estado === "pagado");
      const pendientes = cuotas.filter((c: any) => c.estado === "pendiente");

      const totalPagado = cuotas.reduce((acc: number, c: any) => {
        const pagosCuota = c.pagos || [];
        return acc + pagosCuota.reduce((s: number, p: any) => s + p.monto, 0);
      }, 0);

      return {
        id: v.id,
        tipo: v.tipo,
        numero_factura: v.numero_factura,
        fecha: v.created_at,
        cliente_id: v.cliente_id,
        cliente_nombre: v.clientes?.nombre,
        cliente_cedula: v.clientes?.cedula,
        cliente_telefono: v.clientes?.telefono,
        total: v.total,
        saldo: v.saldo,
        sucursal_id: v.sucursal_id,
        sucursal_nombre: v.sucursales?.nombre,
        punto_venta_id: v.punto_venta_id,
        total_pagado: totalPagado,
        cuotas_pagadas: pagadas.length,
        cuotas_pendientes: pendientes.length,
        cuotas,
        foto_entrega_url: v.foto_entrega_url || null,
        items: v.venta_items || [],
      };
    });
  },

  async pagarCuota(
    cuotaId: string,
    ventaId: string,
    monto: number,
    metodo: string,
    comprobanteUrl?: string
  ) {
    const { error } = await supabase.rpc("registrar_pago_cuota", {
      p_cuota_id: cuotaId,
      p_venta_id: ventaId,
      p_monto: monto,
      p_metodo: metodo,
      p_comprobante_url: comprobanteUrl ?? null,
    });
    if (error) throw error;
  }
};