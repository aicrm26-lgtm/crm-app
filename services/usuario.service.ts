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
  console.log("🚀 CREANDO USUARIO - FRONTEND:", data);

  const res = await fetch("/api/admin/create-user", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  console.log("📡 STATUS RESPONSE:", res.status);
  console.log("📡 OK RESPONSE:", res.ok);

  const result = await res.json();
  console.log("📦 RESPONSE BODY:", result);

  if (!res.ok) {
    throw new Error(result.error || "Error creando usuario");
  }

  return result.user;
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