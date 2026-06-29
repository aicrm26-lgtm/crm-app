import { supabase } from "@/lib/supabase";
import { Cliente } from "@/types/cliente";

export const clienteService = {
  getAll: async (): Promise<Cliente[]> => {
    // 🔥 usuario auth
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;

    if (!user) {
      throw new Error("No autenticado");
    }

    // 🔥 perfil interno
    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", user.id)
      .single();

    let query = supabase
      .from("clientes")
      .select(`
        *,
        referencias (
          id,
          nombre,
          telefono
        )
      `)
      .order("created_at", { ascending: false });

    // 🔥 superadmin → ve todo
    if (perfil?.rol === "superadmin") {

    }

    // 🔥 admin → solo su sucursal
    else if (perfil?.rol === "admin") {

      // ⚠️ admin sin sucursal
      if (!perfil?.sucursal_id) {
        throw new Error("Admin sin sucursal asignada");
      }

      query = query.eq("sucursal_id", perfil.sucursal_id);
    }

    // 🔥 cobrador → ve todos los clientes de su sucursal
    else if (perfil?.rol === "cobrador") {
      if (perfil?.sucursal_id) {
        query = query.eq("sucursal_id", perfil.sucursal_id);
      }
    }

    // 🔥 vendedor → solo sus propios clientes
    else {
      query = query.eq("created_by", user.id);
    }

    const { data, error } = await query;

    if (error) {
      console.error("CLIENTES ERROR:", error);
      throw error;
    }

    return data as Cliente[];
  },

  create: async (data: any) => {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;

    if (!user) {
      throw new Error("No autenticado");
    }

    // 🔥 perfil usuario
    const { data: perfil } = await supabase
    .from("usuarios")
    .select("rol, sucursal_id")
    .eq("auth_id", user.id)
    .single();

    const { data: newCliente, error } = await supabase
      .from("clientes")
      .insert([
        {
          nombre: data.nombre,
          telefono: data.telefono,
          cedula: data.cedula,
          email: data.email,
          direccion: data.direccion,
          documento_frontal_url: data.documento_frontal_url,
          documento_trasero_url: data.documento_trasero_url,
          created_by: user.id,
          // 🔥 aislar por sucursal
          sucursal_id: perfil?.sucursal_id,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("SUPABASE ERROR:", error);
      throw error;
    }

    // 🔥 guardar referencias
    if (data.referencias) {
      const referenciasInsert = data.referencias.map((ref: any) => ({
        cliente_id: newCliente.id,
        nombre: ref.nombre,
        telefono: ref.telefono,
      }));

      await supabase.from("referencias").insert(referenciasInsert);
    }

    return newCliente;
  },

  delete: async (id: string) => {
    const { error } = await supabase
      .from("clientes")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(error);
      throw new Error(error.message);
    }
  },

  update: async (id: string, data: any) => {
    const { referencias, ...clienteData } = data;

    const { error } = await supabase
      .from("clientes")
      .update(clienteData)
      .eq("id", id);

    if (error) {
      console.error(error);
      throw new Error(error.message);
    }

    // 🔥 borrar referencias viejas
    await supabase
      .from("referencias")
      .delete()
      .eq("cliente_id", id);

    // 🔥 insertar nuevas
    if (referencias && referencias.length > 0) {
      const refs = referencias.map((r: any) => ({
        cliente_id: id,
        nombre: r.nombre,
        telefono: r.telefono,
      }));

      await supabase.from("referencias").insert(refs);
    }
  },
};