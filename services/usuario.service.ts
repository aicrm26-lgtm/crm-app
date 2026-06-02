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
    const response = await fetch("/api/admin/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error);
    }

    return result;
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
    const response = await fetch(
      "/api/admin/update-user",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          ...data,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error);
    }

    return result;
  }
};