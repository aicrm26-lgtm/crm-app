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

    // 🔥 SOLO SUPERADMIN
    if (perfil.rol !== "superadmin") {
      return NextResponse.json(
        {
          error:
            "Solo los superadministradores pueden crear sucursales",
        },
        { status: 403 }
      );
    }

    const body = await req.json();

    const { nombre, ciudad } = body;

    const { error } = await supabaseAdmin
      .from("sucursales")
      .insert({
        nombre,
        ciudad,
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