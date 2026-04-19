import { supabase } from "@/lib/supabase";

export const dashboardService = {
  async getKPIs() {
    const { data: ventas } = await supabase
      .from("ventas")
      .select("total, created_at");

    const { data: clientes } = await supabase
      .from("clientes")
      .select("id");

    const { data: deudas } = await supabase
      .from("cuotas")
      .select("monto, estado");

    const hoy = new Date().toISOString().split("T")[0];

    const ventasHoy = ventas
      ?.filter(v => v.created_at.startsWith(hoy))
      .reduce((acc, v) => acc + v.total, 0) || 0;

    const deudaTotal = deudas
      ?.filter(d => d.estado !== "pagado")
      .reduce((acc, d) => acc + d.monto, 0) || 0;

    return {
      ventasHoy,
      totalClientes: clientes?.length || 0,
      deudaTotal,
      totalVentas: ventas?.length || 0,
    };
  },

  async getVentasPorDia() {
  const { data } = await supabase
    .from("ventas")
    .select("total, created_at");

  const grouped: Record<string, number> = {};

  data?.forEach((v) => {
    const fecha = v.created_at.split("T")[0];

    grouped[fecha] = (grouped[fecha] || 0) + v.total;
  });

  return Object.entries(grouped).map(([fecha, total]) => ({
    fecha,
    total,
  }));
},

async getDeudasVencidas() {
  const hoy = new Date().toISOString().split("T")[0];

  const { data } = await supabase
    .from("cuotas")
    .select("monto, fecha_pago, cliente_nombre")
    .lt("fecha_pago", hoy)
    .neq("estado", "pagado");

  return data?.map(d => ({
    cliente: d.cliente_nombre,
    monto: d.monto
  })) || [];
}
};