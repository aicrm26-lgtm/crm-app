import { supabase } from "@/lib/supabase";

export const getCurrentUser = async () => {
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) return null;

  const { data: perfil } = await supabase
    .from("usuarios")
    .select("*")
    .eq("id", authData.user.id)
    .single();

  return {
    ...authData.user,
    perfil,
  };
};