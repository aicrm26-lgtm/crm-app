import { supabase } from "@/lib/supabase";

export const dashboardService = {
  async getKPIs(perfil: any, puntoVentaId = "todos", miembroId = "todos") {

    let ventasQuery = supabase
      .from("ventas")
      .select("total, created_at, saldo");

    if (perfil.rol === "superadmin") {
      // todo
    }
    else if (perfil.rol === "admin") {
      ventasQuery = ventasQuery.eq(
        "sucursal_id",
        perfil.sucursal_id
      );
    }
    else {
      ventasQuery = ventasQuery.eq(
        "vendedor_id",
        perfil.id
      );
    }

    if (puntoVentaId !== "todos") {
      ventasQuery = ventasQuery.eq(
        "punto_venta_id",
        puntoVentaId
      );
    }

    if (miembroId !== "todos") {
      ventasQuery = ventasQuery.eq(
        "vendedor_id",
        miembroId
      );
    }

    const { data: ventas } = await ventasQuery;

    const deudaTotal = ventas
    ?.reduce((acc, v) => acc + Number(v.saldo || 0), 0) || 0;

    let deudaClientesQuery = supabase
      .from("ventas")
      .select("cliente_id")
      .gt("saldo", 0);

    if (perfil.rol === "superadmin") {
      // todo
    }
    else if (perfil.rol === "admin") {
      deudaClientesQuery = deudaClientesQuery.eq(
        "sucursal_id",
        perfil.sucursal_id
      );
    }
    else {
      deudaClientesQuery = deudaClientesQuery.eq(
        "vendedor_id",
        perfil.id
      );
    }

     if (puntoVentaId !== "todos") {
      deudaClientesQuery = deudaClientesQuery.eq(
        "punto_venta_id",
        puntoVentaId
      );
    }

    if (miembroId !== "todos") {
      deudaClientesQuery = deudaClientesQuery.eq(
        "vendedor_id",
        miembroId
      );
    }

    const { data: clientesDeuda } = await deudaClientesQuery;

    const clientesConDeuda = new Set(
      (clientesDeuda || []).map(v => v.cliente_id)
    ).size;

    const hoy = new Date().toISOString().split("T")[0];

    const ventasHoy = ventas
      ?.filter(v => v.created_at.startsWith(hoy))
      .reduce((acc, v) => acc + v.total, 0) || 0;

    return {
      ventasHoy,
      totalClientes: clientesConDeuda,
      deudaTotal,
      totalVentas: ventas?.length || 0,
    };
  },

  async getVentasPorDia(perfil: any,puntoVentaId = "todos", miembroId = "todos", cartera ="todas") {

  let query = supabase
      .from("ventas")
      .select(`
          total,
          saldo,
          created_at,
          sucursal_id,
          punto_venta_id,
          vendedor_id,
          cuotas (
            estado,
            fecha_vencimiento
          )
        `)
    if (perfil.rol === "superadmin") {
    // todo
  }
  else if (perfil.rol === "admin") {
    query = query.eq(
      "sucursal_id",
      perfil.sucursal_id
    );
  }
  else {
    query = query.eq(
      "vendedor_id",
      perfil.id
    );
  }

  if (puntoVentaId !== "todos") {
    query = query.eq(
      "punto_venta_id",
      puntoVentaId
    );
  }

  if (miembroId !== "todos") {
    query = query.eq(
      "vendedor_id",
      miembroId
    );
  }

  const { data } = await query;

  let ventas = data || [];

  const hoy = new Date();

  const tieneCuotaVencida = (venta: any) =>
    venta.cuotas?.some(
      (c: any) =>
        c.estado !== "pagado" &&
        new Date(c.fecha_vencimiento) < hoy
    );

    if (cartera === "alDia") {
      ventas = ventas.filter(
        (v) => !tieneCuotaVencida(v)
      );
    }

    if (cartera === "conDeuda") {
      ventas = ventas.filter(
        (v) => Number(v.saldo) > 0
      );
    }

    if (cartera === "vencida") {
      ventas = ventas.filter(
        (v) => tieneCuotaVencida(v)
      );
    }

  const grouped: Record<string, number> = {};

  ventas.forEach((v) => {
    const fecha = v.created_at.split("T")[0];

    grouped[fecha] = (grouped[fecha] || 0) + v.total;
  });

  return Object.entries(grouped).map(([fecha, total]) => ({
    fecha,
    total,
  }));
},

  async getDeudasVencidas(perfil: any,puntoVentaId = "todos", miembroId = "todos") {

  let query = supabase
    .from("cuotas")
    .select(`
      monto,
      fecha_vencimiento,
      estado,
      ventas (
        id,
        vendedor_id,
        sucursal_id,
        punto_venta_id,
        clientes (
          nombre
        )
      )
    `)
    .lt("fecha_vencimiento", new Date().toISOString().split("T")[0])
    .neq("estado", "pagado");

  const { data, error } = await query;

  if (error) {
    console.error(error);
    return [];
  }

  let filtered = data;

  if (perfil.rol === "superadmin") {
    // todo
  }
  else if (perfil.rol === "admin") {
    filtered = data?.filter(
      (d: any) =>
        d.ventas?.sucursal_id === perfil.sucursal_id
    );
  }
  else {
    filtered = data?.filter(
      (d: any) =>
        d.ventas?.vendedor_id === perfil.id
    );
  }

  if (puntoVentaId !== "todos") {
    filtered = filtered?.filter(
      (d: any) =>
        d.ventas?.punto_venta_id === puntoVentaId
    );
  }

  if (miembroId !== "todos") {
  filtered = filtered?.filter(
    (d: any) =>
      d.ventas?.vendedor_id === miembroId
  );
}
  

  return filtered?.map((d: any) => ({
    cliente: d.ventas?.clientes?.nombre || "Sin cliente",
    monto: d.monto
  })) || [];
}
};