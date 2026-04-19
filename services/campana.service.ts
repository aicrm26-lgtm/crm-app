import { supabase } from "@/lib/supabase";

export const campanaService = {

  async getAll() {
    const { data, error } = await supabase
      .from("campanas")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  },

  async create(campana: {
    nombre: string;
    mensaje: string;
    tipo: string;
    canal: string; // 🔥 importante
  }) {
    const { data, error } = await supabase
      .from("campanas")
      .insert({
        ...campana,
        estado: "borrador",
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async enviar(campanaId: string) {

  const { data: campana } = await supabase
    .from("campanas")
    .select("*")
    .eq("id", campanaId)
    .single();

  // 🔥 DEBUG 1
  const { data: ventas } = await supabase
    .from("ventas")
    .select("cliente_id")
    .gt("saldo", 0);

  console.log("VENTAS:", ventas);

  const ids = ventas?.map(v => v.cliente_id) || [];

  console.log("IDS:", ids);

  // 🔥 traer clientes reales
  const { data: clientes } = await supabase
    .from("clientes")
    .select("id, nombre, telefono")
    .in("id", ids);

  console.log("CLIENTES:", clientes);

  if (!clientes || clientes.length === 0) {
    console.warn("NO HAY CLIENTES CON DEUDA");
    return;
  }

  // envíos
  const envios = clientes.map((c) => ({
    cliente_id: c.id,
    campana_id: campanaId,
    estado: "pendiente",
    canal: campana.canal,
  }));

  await supabase.from("envios").insert(envios);

  // leads
  const leads = clientes.map((c) => ({
    cliente_id: c.id,
    nombre: c.nombre,
    telefono: c.telefono,
    tipo: campana.canal,
    estado: "pendiente",
    campana_id: campanaId,
  }));

  const { error: leadError } = await supabase.from("leads").insert(leads);

  if (leadError) {
    console.error("ERROR CREANDO LEADS:", leadError);
  }

  await supabase
    .from("campanas")
    .update({ estado: "enviada" })
    .eq("id", campanaId);
  },

  async getClientesConDeudaCount() {
    const { data, error } = await supabase
      .from("ventas")
      .select("cliente_id")
      .gt("saldo", 0);

    if (error) throw new Error(error.message);

    const unicos = new Set(data.map((v: any) => v.cliente_id));

    return unicos.size;
  },

  async getClientesConDeudaDetalle() {
  const { data, error } = await supabase
    .from("ventas")
    .select(`
      id,
      saldo,
      cliente:cliente_id (
        nombre,
        telefono
      ),
      cuotas (
        fecha_vencimiento,
        estado
      )
    `)
    .gt("saldo", 0);

  if (error) throw new Error(error.message);

  return data;
  }

  
};