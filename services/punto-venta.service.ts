// services/punto-venta.service.ts

import { supabase } from "@/lib/supabase";

export const puntoVentaService = {
  async getAll() {
    const { data: auth } = await supabase.auth.getUser();

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", auth.user?.id)
      .single();

    let query = supabase
      .from("puntos_venta")
      .select("*")
      .eq("activa", true)
      .order("nombre");

    if (perfil?.rol === "admin") {
      query = query.eq(
        "sucursal_id",
        perfil.sucursal_id
      );
    }

    const { data, error } = await query;

    if (error) throw error;

    return data;
  },
};