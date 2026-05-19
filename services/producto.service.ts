// services/producto.service.ts
import { supabase } from "@/lib/supabase";
import { Producto } from "@/types/producto";

export const productoService = {
  getAll: async (): Promise<Producto[]> => {

    // 🔥 usuario auth
    const { data: auth } = await supabase.auth.getUser();

    const user = auth.user;

    if (!user) {
      throw new Error("No autenticado");
    }

    // 🔥 traer perfil
    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", user.id)
      .single();

    let query = supabase
      .from("productos")
      .select("*")
      .order("created_at", { ascending: false });

    // 🔥 vendedor → solo productos de su sucursal
    if (perfil?.rol !== "admin" && perfil?.rol !== "superadmin") {
      query = query.eq("sucursal_id", perfil?.sucursal_id);
    }

    const { data, error } = await query;

    if (error) throw error;

    return data as Producto[];
  },

  create: async (producto: Omit<Producto, "id" | "created_at">) => {

    // 🔥 usuario auth
    const { data: auth } = await supabase.auth.getUser();

    const user = auth.user;

    if (!user) {
      throw new Error("No autenticado");
    }

    // 🔥 perfil
    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", user.id)
      .single();

    let sucursalId = producto.sucursal_id;

    // 🔥 vendedor → fuerza su propia sucursal
    if (perfil?.rol !== "admin" && perfil?.rol !== "superadmin") {
      sucursalId = perfil?.sucursal_id;
    }

    const { error } = await supabase
      .from("productos")
      .insert([
        {
          ...producto,
          sucursal_id: sucursalId,
        },
      ]);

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