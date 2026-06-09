import { supabase } from "@/lib/supabase";

export const configuracionService = {
  // Sucursales
  async getSucursales() {

    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      throw new Error("No autenticado");
    }

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", auth.user.id)
      .single();

    let query = supabase
      .from("sucursales")
      .select("*")
      .order("created_at", { ascending: false });

    // 🔥 admin solo recibe su sucursal
    if (perfil?.rol === "admin") {
      query = query.eq(
        "id",
        perfil.sucursal_id
      );
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },

  async createSucursal(data: {
    nombre: string;
    ciudad: string;
  }) {

    const {
      data: { session },
    } = await supabase.auth.getSession();

    const response = await fetch(
      "/api/config/create-sucursal",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify(data),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error);
    }

    return result;
  },

  // Puntos de venta
  async getPuntosVenta() {

    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      throw new Error("No autenticado");
    }

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", auth.user.id)
      .single();

    let query = supabase
      .from("puntos_venta")
      .select(`
        *,
        sucursal:sucursal_id (
          id,
          nombre
        )
      `)
      .order("created_at", { ascending: false });

    // 🔥 admin solo ve puntos de su sucursal
    if (perfil?.rol === "admin") {
      query = query.eq(
        "sucursal_id",
        perfil.sucursal_id
      );
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    return data;
  },

  async createPuntoVenta(data: {
    nombre: string;
    sucursal_id: string;
  }) {

    const {
      data: { session },
    } = await supabase.auth.getSession();

    const response = await fetch(
      "/api/config/create-punto",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify(data),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error);
    }

    return result;
  }
};