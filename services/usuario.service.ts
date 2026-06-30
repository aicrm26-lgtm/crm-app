import { supabase } from "@/lib/supabase";
export const usuarioService = {
  async getAll() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const response = await fetch(
      "/api/admin/users",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
        },
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error);
    }

    return result;
  },

  async create(data: {
      email: string;
      password: string;
      rol: string;
      sucursal_id?: string;
      punto_venta_id?: string;
    }) {

      const {
        data: { session },
      } = await supabase.auth.getSession();

      const response = await fetch("/api/admin/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token}`,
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
      password?: string;
      rol: string;
      sucursal_id?: string | null;
      punto_venta_id?: string | null;
    }
  ) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const response = await fetch(
      "/api/admin/update-user",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
           Authorization: `Bearer ${session?.access_token}`,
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