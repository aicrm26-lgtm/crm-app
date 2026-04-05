import { supabase } from "@/lib/supabase";
import { Pago } from "@/types/pago";
import { deudaService } from "./deuda.service";

export const pagoService = {
  getAll: async (): Promise<Pago[]> => {
    const { data, error } = await supabase
      .from("pagos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data as Pago[];
  },

  create: async (data: {
    deudaId: string;
    monto: number;
    fecha: string;
  }) => {
    // 1. guardar pago
    const { error } = await supabase
      .from("pagos")
      .insert([
        {
          deuda_id: data.deudaId,
          monto: data.monto,
          fecha: data.fecha,
        },
      ]);

    if (error) throw error;

    // 2. actualizar deuda
    await deudaService.applyPago(data.deudaId, data.monto);
  },
};