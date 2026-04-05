import { supabase } from "@/lib/supabase";
import { Deuda } from "@/types/deuda";

export const deudaService = {
  getAll: async (): Promise<Deuda[]> => {
    const { data, error } = await supabase
      .from("deudas")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data as Deuda[];
  },

  create: async (data: {
    clienteId: string;
    monto: number;
    fecha: string;
  }) => {
    const { data: newDeuda, error } = await supabase
      .from("deudas")
      .insert([
        {
          cliente_id: data.clienteId,
          monto: data.monto,
          saldo: data.monto,
          estado: "pendiente",
          fecha: data.fecha,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return newDeuda;
  },

  applyPago: async (deudaId: string, monto: number) => {
    // 1. traer deuda actual
    const { data: deuda, error: errorGet } = await supabase
      .from("deudas")
      .select("*")
      .eq("id", deudaId)
      .single();

    if (errorGet) throw errorGet;

    const nuevoSaldo = deuda.saldo - monto;

    // 2. actualizar
    const { error } = await supabase
      .from("deudas")
      .update({
        saldo: nuevoSaldo,
        estado: nuevoSaldo <= 0 ? "pagado" : "pendiente",
      })
      .eq("id", deudaId);

    if (error) throw error;
  },
};