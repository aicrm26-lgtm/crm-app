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

  create: async (data: Omit<Cliente, "id" | "createdAt">) => {
    const { data: newCliente, error } = await supabase
      .from("clientes")
      .insert([
        {
          nombre: data.nombre,
          telefono: data.telefono,
          email: data.email,
        },
      ])
      .select()
      .single();

    if (error) {
  console.error(error);
  throw new Error(error.message);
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