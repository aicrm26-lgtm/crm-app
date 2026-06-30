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

  // Cobrador: cuánto efectivo tiene acumulado sin liquidar
  async getMiCajaCobrador() {
    const { data: auth } = await supabase.auth.getSession();
    const user = auth.session?.user;
    if (!user) throw new Error("No autenticado");

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("id, nombre, email")
      .eq("auth_id", user.id)
      .single();

    if (!perfil) throw new Error("Perfil no encontrado");

    const [{ data: pagos }, { data: liquidaciones }] = await Promise.all([
      supabase
        .from("pagos")
        .select("monto, metodo, created_at, ventas(clientes(nombre, cedula))")
        .eq("cobrado_por", perfil.id)
        .eq("metodo", "efectivo")
        .order("created_at", { ascending: false }),
      supabase
        .from("liquidaciones")
        .select("monto, created_at, notas")
        .eq("cobrador_id", perfil.id)
        .order("created_at", { ascending: false }),
    ]);

    const totalCobrado = (pagos || []).reduce((s: number, p: any) => s + p.monto, 0);
    const totalLiquidado = (liquidaciones || []).reduce((s: number, l: any) => s + l.monto, 0);

    return {
      perfil,
      pagos: pagos || [],
      liquidaciones: liquidaciones || [],
      totalCobrado,
      totalLiquidado,
      pendiente: totalCobrado - totalLiquidado,
    };
  },

  // Superadmin/admin: resumen de todos los cobradores
  async getCajasCobradores() {
    const { data, error } = await supabase.rpc("get_caja_cobradores");
    if (error) throw error;
    return data || [];
  },

  // Superadmin/admin: registrar entrega de efectivo de cobrador
  async registrarLiquidacion(cobradorId: string, monto: number, notas?: string) {
    const { error } = await supabase.rpc("registrar_liquidacion", {
      p_cobrador_id: cobradorId,
      p_monto: monto,
      p_notas: notas || null,
    });
    if (error) throw error;
  },

  // Superadmin/admin: historial de liquidaciones
  async getLiquidaciones() {
    const { data, error } = await supabase
      .from("liquidaciones")
      .select("*, cobrador:cobrador_id(nombre, email), registrado:registrado_por(nombre, email)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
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
