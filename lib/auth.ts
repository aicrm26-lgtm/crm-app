import { supabase } from "@/lib/supabase";

export const getCurrentUser = async () => {
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) return null;

  const auth_id = authData.user.id;

  const { data: perfil, error } = await supabase
    .from("usuarios")
    .select(`
      id,
      auth_id,
      email,
      nombre,
      rol,
      sucursal_id,
      punto_venta_id,
      activo
    `)
    .eq("auth_id", auth_id)
    .single();

  if (error || !perfil) return null;

  return {
    auth_id,        // 🔥 identidad real auth
    user_id: perfil.id, // 🔥 identidad interna CRM
    email: perfil.email,
    perfil,
  };
};