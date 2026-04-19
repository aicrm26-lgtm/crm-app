import { supabase } from "@/lib/supabase";

export const leadService = {

  async getAll() {
  const { data, error } = await supabase
    .from("leads")
    .select("*");

  if (error) throw new Error(error.message);

  const PRIORIDAD: Record<string, number> = {
    pendiente: 1,
    no_responde: 2,
    contactado: 3,
    promesa_pago: 4,
    pagado: 5,
  };

  const ordenados = (data || []).sort((a, b) => {
    const pa = PRIORIDAD[a.estado] || 99;
    const pb = PRIORIDAD[b.estado] || 99;

    if (pa !== pb) return pa - pb;

    // desempate: más antiguos primero
    return new Date(a.updated_at || 0).getTime() - new Date(b.updated_at || 0).getTime();
  });

  return ordenados;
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