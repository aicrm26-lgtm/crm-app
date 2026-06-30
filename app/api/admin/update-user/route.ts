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

    if (
      !["superadmin", "admin"].includes(perfil.rol)
    ) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 403 }
      );
    }

    const body = await req.json();

    const {
      id,
      email,
      password,
      rol,
      sucursal_id,
      punto_venta_id,
    } = body;

    if (
      perfil.rol === "admin" &&
      ["admin", "superadmin"].includes(rol)
    ) {
      return NextResponse.json(
        {
          error:
            "No tienes permisos para asignar administradores",
        },
        { status: 403 }
      );
    }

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
    const authUpdate: any = { email };
    if (password) authUpdate.password = password;

    const { error: authError } =
      await supabaseAdmin.auth.admin.updateUserById(
        usuario.auth_id,
        authUpdate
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