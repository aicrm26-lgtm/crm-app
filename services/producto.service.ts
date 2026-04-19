// services/producto.service.ts
import { supabase } from "@/lib/supabase";
import { Producto } from "@/types/producto";

export const productoService = {
  getAll: async (): Promise<Producto[]> => {
    const { data, error } = await supabase
      .from("productos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as Producto[];
  },

  create: async (producto: Omit<Producto, "id" | "created_at">) => {
    const { error } = await supabase
      .from("productos")
      .insert([producto]);

    if (error) throw error;
  },

  update: async (id: string, data: Partial<Producto>) => {
    const { error } = await supabase
      .from("productos")
      .update(data)
      .eq("id", id);

    if (error) throw error;
  },

  delete: async (id: string) => {
    const { error } = await supabase
      .from("productos")
      .delete()
      .eq("id", id);

    if (error) throw error;
  },

  uploadImage: async (file: File) => {
  const fileName = `${Date.now()}-${file.name}`;

  const { error } = await supabase.storage
    .from("productos")
    .upload(fileName, file);

  if (error) throw error;

  const { data } = supabase.storage
    .from("productos")
    .getPublicUrl(fileName);

  return data.publicUrl;
},
};