import { supabase } from "@/lib/supabase";

export const sucursalService = {
  async getAll() {
    const { data, error } = await supabase
      .from("sucursales")
      .select("*");

    if (error) throw error;
    return data;
  },
};