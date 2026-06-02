import { supabase } from "@/lib/supabase";
import { LeadEstado } from "@/types/lead";

export const reportService = {

  async getResumenLeads() {

    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      throw new Error("No autenticado");
    }

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", auth.user.id)
      .single();

    const { data, error } = await supabase
      .from("leads")
      .select(`
        estado,
        campanas (
          sucursal_id
        )
      `);

    if (error) throw new Error(error.message);

    let filtrados = data || [];

    if (perfil?.rol === "admin") {
      filtrados = filtrados.filter(
        (l: any) =>
          l.campanas?.sucursal_id === perfil.sucursal_id
      );
    }

    const resumen = {
      total: filtrados.length,
      pendiente: 0,
      no_responde: 0,
      contactado: 0,
      promesa_pago: 0,
      pagado: 0,
    };

    filtrados.forEach((l: any) => {
      if (l.estado in resumen) {
        resumen[l.estado as LeadEstado]++;
      }
    });

    return resumen;
  }

};