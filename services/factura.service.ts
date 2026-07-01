import { supabase } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/auth";
import { VentaPayload } from "@/types/venta";

export const ventaService = {
  async create(data: VentaPayload) {
    // 🔥 usuario actual
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;

    if (!user) {
      throw new Error("Usuario no autenticado");
    }

    const { data: perfil } = await supabase
      .from("usuarios")
      .select("rol, sucursal_id, punto_venta_id")
      .eq("auth_id", user.id)
      .single();

    let sucursalFinal;

    if (perfil?.rol === "superadmin") {
      if (!data.sucursal_id) {
        throw new Error("Selecciona una sucursal");
      }
      sucursalFinal = data.sucursal_id;
    }

    else {
      sucursalFinal = perfil?.sucursal_id;
    }

    if (!sucursalFinal) {
      throw new Error("Usuario sin sucursal asignada");
    }
    try {
      // 🟣 1. Crear venta
      const { data: venta, error: ventaError } = await supabase
        .from("ventas")
        .insert([
          {
            cliente_id: data.clienteId,
            tipo: data.tipo,
            total: data.total,
            saldo: data.tipo === "credito" ? data.total : 0,
            estado: "pendiente",

            sucursal_id: sucursalFinal,
            punto_venta_id: perfil?.punto_venta_id,

            vendedor_id: user.id,
            foto_entrega_url: data.foto_entrega_url || null,
          },
        ])
        .select()
        .single();

      if (ventaError) throw ventaError;

      // 🔵 2. Insertar items
      const items = data.items.map((item) => ({
        venta_id: venta.id,
        producto_id: item.producto_id,
        cantidad: item.cantidad,
        precio: item.precio,
      }));

      const { error: itemsError } = await supabase
        .from("venta_items")
        .insert(items);

      if (itemsError) throw itemsError;

      // 🔥 2.5 Descontar stock
      for (const item of data.items) {

        // producto actual
        const { data: producto } = await supabase
          .from("productos")
          .select("stock")
          .eq("id", item.producto_id)
          .single();

        if (!producto) {
          throw new Error("Producto no encontrado");
        }

        const nuevoStock = producto.stock - item.cantidad;

        // 🔥 validar stock
        if (nuevoStock < 0) {
          throw new Error("Stock insuficiente");
        }

        // actualizar stock
        const { error: stockError } = await supabase
          .from("productos")
          .update({
            stock: nuevoStock,
          })
          .eq("id", item.producto_id);

        if (stockError) {
          throw stockError;
        }
      }

      // 🟢 3. Si es crédito → crear cuotas
            if (data.tipo === "credito" && data.cuotas) {
            const cuotas = [];
            const base = data.fechaInicio ? new Date(data.fechaInicio + "T12:00:00") : new Date();

            for (let i = 0; i < data.cuotas; i++) {
                const fecha = new Date(base);

                if (data.frecuencia === "quincenal") {
                    fecha.setDate(fecha.getDate() + (i + 1) * 15);
                } else {
                    fecha.setMonth(fecha.getMonth() + (i + 1));
                }

                cuotas.push({
                    venta_id: venta.id,
                    numero: i + 1,
                    monto: data.valorCuota,
                    fecha_vencimiento: fecha.toISOString(),
                    estado: "pendiente",
                });
                }

            const { error: cuotasError } = await supabase
                .from("cuotas")
                .insert(cuotas);

            if (cuotasError) throw cuotasError;
            }

      return venta;
    } catch (error) {
      console.error("Error creando venta:", error);
      throw error;
    }
  },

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
      .from("ventas")
      .select("*")
      .order("created_at", { ascending: false });

    if (perfil?.rol === "superadmin") {
      const { data, error } = await query;
      if (error) throw error;
      return data;
    }

    if (perfil?.rol === "admin" && perfil?.sucursal_id) {
      query = query.eq("sucursal_id", perfil.sucursal_id);
    }

    if (perfil?.rol === "vendedor") {
      query = query.eq("vendedor_id", user.id);
    }

    const { data, error } = await query;

    if (error) throw error;

    return data;
  }

};

