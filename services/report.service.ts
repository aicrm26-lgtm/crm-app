import { supabase } from "@/lib/supabase";
import { LeadEstado } from "@/types/lead";

export const reportService = {

  async getResumenLeads() {
    const { data, error } = await supabase
      .from("leads")
      .select("estado");

    if (error) throw new Error(error.message);

    const resumen = {
      total: data.length,
      pendiente: 0,
      no_responde: 0,
      contactado: 0,
      promesa_pago: 0,
      pagado: 0,
    };

    data.forEach((l: { estado: LeadEstado }) => {
    if (l.estado in resumen) {
        resumen[l.estado]++;
    }
    });

    return resumen;
  }

};