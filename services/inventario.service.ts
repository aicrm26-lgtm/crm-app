import { supabase } from "@/lib/supabase";

export const inventarioService = {
  // Admin: crear envío de inventario a un punto de venta
  async crearEnvio(data: {
    punto_venta_id: string;
    sucursal_id: string;
    notas?: string;
    items: { producto_id: string; cantidad: number }[];
  }) {
    const { data: auth } = await supabase.auth.getSession();
    const user = auth.session?.user;
    if (!user) throw new Error("No autenticado");

    const { data: envio, error } = await supabase
      .from("envios_inventario")
      .insert([{
        punto_venta_id: data.punto_venta_id,
        sucursal_id: data.sucursal_id,
        notas: data.notas,
        estado: "pendiente",
        created_by: user.id,
      }])
      .select()
      .single();

    if (error) throw error;

    const items = data.items.map((item) => ({
      envio_id: envio.id,
      producto_id: item.producto_id,
      cantidad: item.cantidad,
    }));

    const { error: itemsError } = await supabase
      .from("envio_items")
      .insert(items);

    if (itemsError) throw itemsError;

    return envio;
  },

  // Vendedor: obtener envíos pendientes de su punto de venta
  async getEnviosPendientes() {
    const { data: auth } = await supabase.auth.getSession();
    const user = auth.session?.user;
    if (!user) throw new Error("No autenticado");

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("punto_venta_id")
      .eq("auth_id", user.id)
      .single();

    if (!perfil?.punto_venta_id) return [];

    const { data, error } = await supabase
      .from("envios_inventario")
      .select(`
        *,
        envio_items(
          id,
          cantidad,
          productos(id, nombre, precio, imagen_url)
        )
      `)
      .eq("punto_venta_id", perfil.punto_venta_id)
      .eq("estado", "pendiente")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Admin: obtener todos los envíos (con filtros)
  async getEnvios(filtros?: { sucursalId?: string; puntoVentaId?: string }) {
    const { data: auth } = await supabase.auth.getSession();
    const user = auth.session?.user;
    if (!user) throw new Error("No autenticado");

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", user.id)
      .single();

    let query = supabase
      .from("envios_inventario")
      .select(`
        *,
        puntos_venta(nombre),
        sucursales(nombre),
        envio_items(
          id,
          cantidad,
          productos(id, nombre, precio)
        )
      `)
      .order("created_at", { ascending: false });

    if (perfil?.rol !== "superadmin") {
      query = query.eq("sucursal_id", perfil?.sucursal_id);
    }

    if (filtros?.sucursalId && filtros.sucursalId !== "todos") {
      query = query.eq("sucursal_id", filtros.sucursalId);
    }

    if (filtros?.puntoVentaId && filtros.puntoVentaId !== "todos") {
      query = query.eq("punto_venta_id", filtros.puntoVentaId);
    }

    const { data, error } = await query;
    if (error) throw error;

    // Lookup nombres de quién confirmó
    const envios = data || [];
    const confirmedIds = [...new Set(envios.map((e: any) => e.confirmed_by).filter(Boolean))];
    if (confirmedIds.length > 0) {
      const { data: usuarios } = await supabase
        .from("usuarios")
        .select("id, nombre, email")
        .in("id", confirmedIds);
      const usuariosMap = Object.fromEntries((usuarios || []).map((u: any) => [u.id, u]));
      return envios.map((e: any) => ({
        ...e,
        confirmado_por: usuariosMap[e.confirmed_by] || null,
      }));
    }

    return envios;
  },

  // Vendedor: confirmar recepción de envío
  async confirmarEnvio(envioId: string) {
    const { error } = await supabase.rpc("confirmar_envio_inventario", {
      p_envio_id: envioId,
    });
    if (error) throw error;
  },
};
