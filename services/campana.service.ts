import { supabase } from "@/lib/supabase";

export const campanaService = {

  async getAll() {

    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;

    if (!user) throw new Error("No autenticado");

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", user.id)
      .single();

    let query = supabase
      .from("campanas")
      .select("*")
      .order("created_at", { ascending: false });

    if (perfil?.rol === "admin") {
      query = query.eq(
        "sucursal_id",
        perfil.sucursal_id
      );
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    return data;
  },

  async create(campana: {
    nombre: string;
    mensaje: string;
    tipo: string;
    canal: string;
    clientes?: string[]
  }) {

    const { data: auth } = await supabase.auth.getUser();

    const user = auth.user;

    if (!user) {
      throw new Error("No autenticado");
    }

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("id,rol, sucursal_id")
      .eq("auth_id", user.id)
      .single();
      
    const { data, error } = await supabase
      .from("campanas")
      .insert({
        ...campana,

        estado: "borrador",

        clientes: Array.isArray(campana.clientes)
          ? campana.clientes
          : [],

        sucursal_id: perfil?.sucursal_id,
        vendedor_id: perfil?.id,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async enviar(campanaId: string, clientesIds?: string[]) {

  const { data: campana } = await supabase
    .from("campanas")
    .select("*")
    .eq("id", campanaId)
    .single();

  if (!campana) return;

  // 1. decidir fuente de IDs
  let ids: string[] = [];

  // 1. priorizar clientes guardados en la campaña
if (campana.clientes?.length > 0) {
  ids = campana.clientes;

  // 2. fallback: usar selección actual del front
  } else if (clientesIds && clientesIds.length > 0) {
  ids = clientesIds;

  // 3. fallback final: campaña masiva
  } else {
    const { data: ventas } = await supabase
      .from("ventas")
      .select("cliente_id")
      .gt("saldo", 0);

    ids = (ventas?.map(v => v.cliente_id) || [])
    .filter((id): id is string => typeof id === "string" && id !== "null");
  }

   if (!ids?.length) {
    console.warn("NO HAY IDS VALIDOS");
    return;
  }

  ids = ids.filter((id): id is string =>
    typeof id === "string" && id !== "null"
  );

  // 2. traer clientes
  const { data: clientes } = await supabase
    .from("clientes")
    .select("id, nombre, telefono")
    .in("id", ids);

  if (!clientes || clientes.length === 0) return;

  // 3. envíos
  const envios = clientes.map((c) => ({
    cliente_id: c.id,
    campana_id: campanaId,
    estado: "pendiente",
    canal: campana.canal,
  }));

  await supabase.from("envios").insert(envios);

  // 4. leads
  const leads = clientes.map((c) => ({
    cliente_id: c.id,
    nombre: c.nombre,
    telefono: c.telefono,
    tipo: campana.canal,
    estado: "pendiente",
    campana_id: campanaId,
  }));

  await supabase.from("leads").insert(leads);

  await supabase
    .from("campanas")
    .update({ estado: "enviada" })
    .eq("id", campanaId);
  },

  async getClientesConDeudaCount(filtros?: {
    sucursalId?: string;
    puntoVentaId?: string;
  }) {
    let query = supabase
      .from("ventas")
      .select("cliente_id")
      .gt("saldo", 0);

    if (filtros?.sucursalId && filtros.sucursalId !== "todos") {
      query = query.eq("sucursal_id", filtros.sucursalId);
    }

    if (filtros?.puntoVentaId && filtros.puntoVentaId !== "todos") {
      query = query.eq("punto_venta_id", filtros.puntoVentaId);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    const unicos = new Set(data.map((v: any) => v.cliente_id));

    return unicos.size;
  },

  async getClientesConDeudaDetalle(filtros?: {
    sucursalId?: string;
    puntoVentaId?: string;
  }) {

    const { data: auth } = await supabase.auth.getUser();

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id")
      .eq("auth_id", auth.user?.id)
      .single();

    let query = supabase
      .from("ventas")
      .select(`
        id,
        cliente_id,
        numero_factura,
        total,
        saldo,
        created_at,
        sucursal_id,
        punto_venta_id,
        cliente:clientes!fk_ventas_clientes  (
          nombre,
          telefono,
          cedula
        ),
        cuotas (
          id,
          numero,
          fecha_vencimiento,
          estado,
          monto
        ),
        venta_items (
          producto_id,
          cantidad,
          precio,
          productos (
            nombre
          )
        )
      `)
      .gt("saldo", 0);

    if (perfil?.rol === "admin") {
      query = query.eq(
        "sucursal_id",
        perfil.sucursal_id
      );
    } 

    if (filtros?.sucursalId && filtros.sucursalId !== "todos") {
      query = query.eq("sucursal_id", filtros.sucursalId);
    }

    if (filtros?.puntoVentaId && filtros.puntoVentaId !== "todos") {
      query = query.eq("punto_venta_id", filtros.puntoVentaId);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    return data;
  }

};