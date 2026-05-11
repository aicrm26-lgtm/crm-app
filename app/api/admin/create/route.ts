import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      email,
      password,
      rol,
      sucursal_id,
      punto_venta_id,
    } = body;

    // =============================
    // 1. crear usuario auth
    // =============================

    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (authError) {
      return NextResponse.json(
        { error: authError.message },
        { status: 400 }
      );
    }

    const authUser = authData.user;
    // =============================
    // 2. crear perfil interno
    // =============================

    const { error: perfilError } = await supabaseAdmin
      .from("usuarios")
      .insert({
        id: authUser.id,
        nombre: email,
        email,
        rol,
        activo: true,
        sucursal_id: sucursal_id || null,
        punto_venta_id: punto_venta_id || null,
      });

    if (perfilError) {
      // rollback
      await supabaseAdmin.auth.admin.deleteUser(authUser.id);

      return NextResponse.json(
        { error: perfilError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      user: authUser,
    });

  } catch (err: any) {
    return NextResponse.json(
      {
        error: err.message || "Error interno",
      },
      { status: 500 }
    );
  }
}