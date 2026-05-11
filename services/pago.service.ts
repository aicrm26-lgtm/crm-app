import { supabase } from "@/lib/supabase";
import { Pago } from "@/types/pago";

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
  cuotaId: string;
  ventaId: string;
  monto: number;
  metodo: string;
}) => {

  // 🔥 traer info venta
  const { data: venta } = await supabase
    .from("ventas")
    .select("sucursal_id, vendedor_id")
    .eq("id", data.ventaId)
    .single();

  const { error } = await supabase
    .from("pagos")
    .insert([
      {
        cuota_id: data.cuotaId,
        venta_id: data.ventaId,
        monto: data.monto,
        metodo: data.metodo,

        // 🔥 nuevas columnas
        sucursal_id: venta?.sucursal_id,
        vendedor_id: venta?.vendedor_id,
      },
    ]);

  if (error) throw error;
}
};