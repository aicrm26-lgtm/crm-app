import { supabase } from "@/lib/supabase";
import { Cliente } from "@/types/cliente";

export const clienteService = {
  getAll: async (): Promise<Cliente[]> => {
    const { data, error } = await supabase
      .from("clientes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
  console.error(error);
  throw new Error(error.message);
}

    return data as Cliente[];
  },

  create: async (data: any) => {
  const { data: newCliente, error } = await supabase
    .from("clientes")
    .insert([{
      nombre: data.nombre,
      telefono: data.telefono,
      email: data.email,
      direccion: data.direccion,
      documento_frontal_url: data.documento_frontal_url,
      documento_trasero_url: data.documento_trasero_url,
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

  update: async (id: string, data: Partial<Cliente>) => {
    const { error } = await supabase
      .from("clientes")
      .update(data)
      .eq("id", id);

    if (error) {
  console.error(error);
  throw new Error(error.message);
}
  },
};