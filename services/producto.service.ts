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
      .select("rol, sucursal_id, punto_venta_id")
      .eq("auth_id", user.id)
      .single();

    // Vendedor → solo los productos que han sido enviados y confirmados a su punto de venta
    if (perfil?.rol === "vendedor" && perfil?.punto_venta_id) {
      const { data: envioItems, error: envioError } = await supabase
        .from("envio_items")
        .select("producto_id, cantidad, envios_inventario!inner(estado, punto_venta_id)")
        .eq("envios_inventario.estado", "confirmado")
        .eq("envios_inventario.punto_venta_id", perfil.punto_venta_id);

      if (envioError) throw envioError;

      const productIds = [...new Set((envioItems || []).map((e: any) => e.producto_id))];
      if (productIds.length === 0) return [];

      const { data, error } = await supabase
        .from("productos")
        .select("*")
        .in("id", productIds)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Calcular stock total enviado por producto
      const stockPorProducto: Record<string, number> = {};
      for (const item of envioItems || []) {
        stockPorProducto[item.producto_id] = (stockPorProducto[item.producto_id] || 0) + item.cantidad;
      }

      return (data as Producto[]).map((p) => ({
        ...p,
        stock: stockPorProducto[p.id] ?? p.stock,
      }));
    }

    let query = supabase
      .from("productos")
      .select("*")
      .order("created_at", { ascending: false });

    if (perfil?.rol !== "superadmin") {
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
    if (perfil?.rol !== "superadmin") {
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