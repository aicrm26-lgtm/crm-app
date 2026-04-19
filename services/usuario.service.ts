import { supabase } from "@/lib/supabase";

export const usuarioService = {
  async getAll() {
    const { data, error } = await supabase
      .from("usuarios")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  },

  async create(data: { email: string; password: string; rol: string }) {
    // 🔥 1. crear usuario en Auth
    const { data: authData, error: authError } =
      await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      });

    if (authError) throw new Error(authError.message);

    const user = authData.user;
    if (!user) throw new Error("No se pudo crear usuario");

    // 🔥 2. guardar en tabla usuarios
    const { error } = await supabase.from("usuarios").insert({
      id: user.id,
      nombre: data.email,
      rol: data.rol,
    });

    if (error) throw new Error(error.message);

    return user;
  },
};