import { supabase } from "@/lib/supabase";

export const leadService = {

  async getAll() {

    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      throw new Error("No autenticado");
    }

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", auth.user.id)
      .single();

    let query = supabase
      .from("leads")
      .select(`
        *,
        campanas (
          sucursal_id
        )
      `);

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    let filtrados = data || [];

    if (perfil?.rol === "admin") {
      filtrados = filtrados.filter(
        (l: any) =>
          l.campanas?.sucursal_id === perfil.sucursal_id
      );
    }

    const PRIORIDAD: Record<string, number> = {
      pendiente: 1,
      no_responde: 2,
      contactado: 3,
      promesa_pago: 4,
      pagado: 5,
    };

    return filtrados.sort((a, b) => {
      const pa = PRIORIDAD[a.estado] || 99;
      const pb = PRIORIDAD[b.estado] || 99;

      if (pa !== pb) return pa - pb;

      return (
        new Date(a.updated_at || 0).getTime() -
        new Date(b.updated_at || 0).getTime()
      );
    });
  },

  async create(data: any) {
    const { error } = await supabase
      .from("leads")
      .insert(data);

    if (error) throw error;
  },

  async updateLead(id: string, data: {
  estado?: string;
  nota?: string;
    }) {
  const { error } = await supabase
    .from("leads")
    .update({
      ...data,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
  }

};