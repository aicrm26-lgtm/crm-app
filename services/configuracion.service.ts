import { supabase } from "@/lib/supabase";

export const configuracionService = {
  // Sucursales
  async getSucursales() {
    const { data, error } = await supabase
      .from("sucursales")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  },

  async createSucursal(data: { nombre: string; ciudad: string }) {
    const { error } = await supabase.from("sucursales").insert({
      nombre: data.nombre,
      ciudad: data.ciudad,
    });

    if (error) throw new Error(error.message);
  },

  // Puntos de venta
  async getPuntosVenta() {
    const { data, error } = await supabase
      .from("puntos_venta")
      .select(`
        *,
        sucursal:sucursal_id (
          id,
          nombre
        )
      `)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  },

  async createPuntoVenta(data: { nombre: string; sucursal_id: string }) {
    const { error } = await supabase.from("puntos_venta").insert({
      nombre: data.nombre,
      sucursal_id: data.sucursal_id,
    });

    if (error) throw new Error(error.message);
  },
};