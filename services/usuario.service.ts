import { supabase } from "@/lib/supabase";

export const usuarioService = {
  async getAll() {
    const { data, error } = await supabase
      .from("usuarios")
      .select(`
        *,
        sucursal:sucursal_id (
          id,
          nombre
        ),
        punto:punto_venta_id (
          id,
          nombre
        )
      `)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  },

  async create(data: {
    email: string;
    password: string;
    rol: string;
    sucursal_id?: string;
    punto_venta_id?: string;
  }) {
    const { data: created, error } = await supabase
      .from("usuarios")
      .insert({
        nombre: data.email, // luego esto será nombre real
        email: data.email,
        rol: data.rol,
        sucursal_id: data.sucursal_id || null,
        punto_venta_id: data.punto_venta_id || null,
        activo: true,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return created;
  },

  async toggleActivo(id: string, activo: boolean) {
    const { error } = await supabase
      .from("usuarios")
      .update({ activo: !activo })
      .eq("id", id);

    if (error) throw new Error(error.message);
  },

  async update(
    id: string,
    data: {
      email: string;
      rol: string;
      sucursal_id?: string | null;
      punto_venta_id?: string | null;
    }
  ) {
    const { error } = await supabase
      .from("usuarios")
      .update({
        email: data.email,
        nombre: data.email,
        rol: data.rol,
        sucursal_id: data.sucursal_id || null,
        punto_venta_id: data.punto_venta_id || null,
      })
      .eq("id", id);

    if (error) throw new Error(error.message);
  },
};