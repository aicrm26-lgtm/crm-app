import { supabase } from "@/lib/supabase";

export const categoriaService = {
  getAll: async (): Promise<string[]> => {
    const { data, error } = await supabase
      .from("categorias")
      .select("nombre")
      .order("nombre");
    if (error) throw error;
    return (data || []).map((c: any) => c.nombre);
  },

  create: async (nombre: string): Promise<void> => {
    const { error } = await supabase
      .from("categorias")
      .insert({ nombre: nombre.trim() });
    if (error && error.code !== "23505") throw error; // 23505 = unique violation, ignorar si ya existe
  },
};
