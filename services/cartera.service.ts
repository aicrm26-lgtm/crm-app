import { supabase } from "@/lib/supabase";

export const deudaService = {

    
  async getAll(filtros?: {
    sucursalId?: string;
    puntoVentaId?: string;
  }) {
    let query = supabase
      .from("ventas")
      .select(`
        id,
        numero_factura,
        total,
        saldo,
        sucursal_id,
        punto_venta_id,
        clientes(nombre),
        cuotas(*, pagos(monto)),
        venta_items(cantidad, precio, productos(nombre))
      `)
      .eq("tipo", "credito")
      .gt("saldo", 0);

    if (filtros?.sucursalId && filtros.sucursalId !== "todos") {
      query = query.eq("sucursal_id", filtros.sucursalId);
    }

    if (filtros?.puntoVentaId && filtros.puntoVentaId !== "todos") {
      query = query.eq("punto_venta_id", filtros.puntoVentaId);
    }

    const { data, error } = await query;

    if (error) throw error;

    return data.map((v: any) => {
      const cuotas = v.cuotas || [];

      const pagadas = cuotas.filter((c: any) => c.estado === "pagado");
      const pendientes = cuotas.filter((c: any) => c.estado === "pendiente");

      const totalPagado = cuotas.reduce((acc: number, c: any) => {
        const pagosCuota = c.pagos || [];
        return acc + pagosCuota.reduce((s: number, p: any) => s + p.monto, 0);
      }, 0);

      return {
        id: v.id,
        numero_factura: v.numero_factura,
        cliente_nombre: v.clientes?.nombre,
        total: v.total,
        saldo: v.saldo,
        sucursal_id: v.sucursal_id,
        punto_venta_id: v.punto_venta_id,
        total_pagado: totalPagado,
        cuotas_pagadas: pagadas.length,
        cuotas_pendientes: pendientes.length,
        cuotas,
        items: v.venta_items || [],
      };
    });
  },

  async pagarCuota(
  cuotaId: string,
  ventaId: string,
  monto: number,
  metodo: string
) {
  let restante = monto;
  let cuotaActualId = cuotaId;

  while (restante > 0) {
    const { data: cuota } = await supabase
      .from("cuotas")
      .select("*")
      .eq("id", cuotaActualId)
      .single();

    const { data: pagos } = await supabase
      .from("pagos")
      .select("monto")
      .eq("cuota_id", cuotaActualId);

    const totalPagado = (pagos || []).reduce(
      (acc: number, p: any) => acc + p.monto,
      0
    );

    const faltante = cuota.monto - totalPagado;

    if (restante >= faltante) {
      // paga completa
      await supabase.from("pagos").insert({
        cuota_id: cuotaActualId,
        venta_id: ventaId,
        monto: faltante,
        metodo,
      });

      await supabase
        .from("cuotas")
        .update({ estado: "pagado" })
        .eq("id", cuotaActualId);

      restante -= faltante;

      const { data: siguiente } = await supabase
        .from("cuotas")
        .select("id")
        .eq("venta_id", ventaId)
        .eq("estado", "pendiente")
        .order("numero", { ascending: true })
        .limit(1)
        .single();

      if (!siguiente) break;

      cuotaActualId = siguiente.id;

    } else {
      // abono parcial
      await supabase.from("pagos").insert({
        cuota_id: cuotaActualId,
        venta_id: ventaId,
        monto: restante,
        metodo,
      });

      restante = 0;
    }
  }

  // 🔥 actualizar saldo venta
  const { data: venta } = await supabase
    .from("ventas")
    .select("saldo")
    .eq("id", ventaId)
    .single();
    
  if (!venta) throw new Error("Venta no encontrada");
  const nuevoSaldo = Math.max(0, venta.saldo - monto);

  await supabase
    .from("ventas")
    .update({ saldo: nuevoSaldo })
    .eq("id", ventaId);
}
};