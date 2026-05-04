import { supabase } from "@/lib/supabase";

export const getCurrentUser = async () => {
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) return null;

  const { data: perfil, error } = await supabase
    .from("usuarios")
    .select(`
      id,
      email,
      nombre,
      rol,
      sucursal_id,
      punto_venta_id,
      activo
    `)
    .eq("id", authData.user.id)
    .single();

  if (error) throw error;

  return {
    id: authData.user.id,
    email: authData.user.email,
    perfil: {
      id: perfil.id,
      email: perfil.email,
      nombre: perfil.nombre,
      rol: perfil.rol,
      sucursal_id: perfil.sucursal_id,
      punto_venta_id: perfil.punto_venta_id,
      activo: perfil.activo,
    },
  };
};