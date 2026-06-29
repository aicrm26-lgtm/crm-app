import { supabase } from "@/lib/supabase";

export const cajaService = {
  // Obtener resumen de ventas contado por vendedor/fecha
  async getResumenContado(filtros?: { vendedorId?: string; fecha?: string }) {
    const { data: auth } = await supabase.auth.getSession();
    const user = auth.session?.user;
    if (!user) throw new Error("No autenticado");

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", user.id)
      .single();

    let query = supabase
      .from("ventas")
      .select(`
        id,
        total,
        created_at,
        tipo,
        estado_caja,
        vendedor_id,
        sucursal_id,
        punto_venta_id,
        clientes(nombre, cedula),
        sucursales(nombre),
        puntos_venta(nombre)
      `)
      .eq("tipo", "contado")
      .order("created_at", { ascending: false });

    if (perfil?.rol === "vendedor") {
      query = query.eq("vendedor_id", user.id);
    } else if (perfil?.rol === "admin") {
      query = query.eq("sucursal_id", perfil.sucursal_id);
    }

    if (filtros?.vendedorId) {
      query = query.eq("vendedor_id", filtros.vendedorId);
    }

    if (filtros?.fecha) {
      const start = `${filtros.fecha}T00:00:00.000Z`;
      const end = `${filtros.fecha}T23:59:59.999Z`;
      query = query.gte("created_at", start).lte("created_at", end);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  // Admin: marcar ventas contado como entregadas (el vendedor entregó el dinero)
  async marcarEntregado(ventaIds: string[]) {
    const { error } = await supabase
      .from("ventas")
      .update({ estado_caja: "entregado" })
      .in("id", ventaIds);

    if (error) throw error;
  },

  // Vendedor: sus ventas contado pendientes de entrega hoy
  async getMisPendientes() {
    const { data: auth } = await supabase.auth.getSession();
    const user = auth.session?.user;
    if (!user) throw new Error("No autenticado");

    const { data, error } = await supabase
      .from("ventas")
      .select(`
        id,
        total,
        created_at,
        estado_caja,
        clientes(nombre, cedula)
      `)
      .eq("tipo", "contado")
      .eq("vendedor_id", user.id)
      .neq("estado_caja", "entregado")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },
};
