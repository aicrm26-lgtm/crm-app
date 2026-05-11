import { supabase } from "@/lib/supabase";
import { Cliente } from "@/types/cliente";

export const clienteService = {
  getAll: async (user: any): Promise<Cliente[]> => {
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

    // 🔥 AISLAMIENTO
    if (user?.perfil?.rol === "vendedor") {
      query = query.eq("created_by", user.id);
    }

    const { data, error } = await query;

    if (error) throw error;

    return data as Cliente[];
  },

  create: async (data: any, user_id: string) => {
  const { data: newCliente, error } = await supabase
    .from("clientes")
    .insert([{
      nombre: data.nombre,
      telefono: data.telefono,
      cedula: data.cedula,
      email: data.email,
      direccion: data.direccion,
      documento_frontal_url: data.documento_frontal_url,
      documento_trasero_url: data.documento_trasero_url,

      created_by: user_id,
    }])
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

  // actualizar cliente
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