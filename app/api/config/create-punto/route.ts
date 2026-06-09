import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: Request) {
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

    // 🔥 SOLO ADMIN O SUPERADMIN
    if (
      !["admin", "superadmin"].includes(
        perfil.rol
      )
    ) {
      return NextResponse.json(
        {
          error:
            "No tienes permisos para crear puntos de venta",
        },
        { status: 403 }
      );
    }

    const body = await req.json();

    const {
      nombre,
      sucursal_id,
    } = body;

    // 🔥 ADMIN SOLO EN SU SUCURSAL
    if (
      perfil.rol === "admin" &&
      perfil.sucursal_id !== sucursal_id
    ) {
      return NextResponse.json(
        {
          error:
            "Solo puedes crear puntos de venta en tu sucursal",
        },
        { status: 403 }
      );
    }

    const { error } = await supabaseAdmin
      .from("puntos_venta")
      .insert({
        nombre,
        sucursal_id,
      });

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
    });

  } catch (err: any) {
    return NextResponse.json(
      {
        error: err.message,
      },
      { status: 500 }
    );
  }
}