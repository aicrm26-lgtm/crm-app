import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const token = authHeader.replace("Bearer ", "");

    const {
      data: { user },
      error: authUserError,
    } = await supabaseAdmin.auth.getUser(token);

    if (authUserError || !user) {
      return NextResponse.json(
        { error: "Sesión inválida" },
        { status: 401 }
      );
    }

    const { data: perfil } = await supabaseAdmin
      .from("usuarios")
      .select("*")
      .eq("auth_id", user.id)
      .single();

    if (!perfil) {
      return NextResponse.json(
        { error: "Perfil no encontrado" },
        { status: 403 }
      );
    }

    if (
      !["superadmin", "admin"].includes(perfil.rol)
    ) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 403 }
      );
    }

    let query = supabaseAdmin
      .from("usuarios")
      .select(`
        *,
        sucursal:sucursal_id (
          id,
          nombre
        ),
        punto:punto_venta_id (
          id,
          nombre
        )
      `)
      .order("created_at", {
        ascending: false,
      });

    // 🔥 aislamiento por sucursal
    if (perfil.rol === "admin") {
      query = query.eq(
        "sucursal_id",
        perfil.sucursal_id
      );
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(data);

  } catch (err: any) {
    return NextResponse.json(
      {
        error: err.message,
      },
      {
        status: 500,
      }
    );
  }
}