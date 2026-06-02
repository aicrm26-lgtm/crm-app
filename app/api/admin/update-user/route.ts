import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      id,
      email,
      rol,
      sucursal_id,
      punto_venta_id,
    } = body;

    // buscar usuario interno
    const { data: usuario, error: usuarioError } =
      await supabaseAdmin
        .from("usuarios")
        .select("auth_id")
        .eq("id", id)
        .single();

    if (usuarioError || !usuario) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    // actualizar auth.users
    const { error: authError } =
      await supabaseAdmin.auth.admin.updateUserById(
        usuario.auth_id,
        {
          email,
        }
      );

    if (authError) {
      return NextResponse.json(
        { error: authError.message },
        { status: 400 }
      );
    }

    // actualizar tabla usuarios
    const { error: perfilError } =
      await supabaseAdmin
        .from("usuarios")
        .update({
          email,
          nombre: email,
          rol,
          sucursal_id: sucursal_id || null,
          punto_venta_id: punto_venta_id || null,
        })
        .eq("id", id);

    if (perfilError) {
      return NextResponse.json(
        { error: perfilError.message },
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