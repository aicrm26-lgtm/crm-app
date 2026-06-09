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

  const { data: perfil, error: perfilErrorAuth } =
    await supabaseAdmin
      .from("usuarios")
      .select("*")
      .eq("auth_id", user.id)
      .single();

  if (perfilErrorAuth || !perfil) {
    return NextResponse.json(
      { error: "Perfil no encontrado" },
      { status: 403 }
    );
  }

  if (
    !["superadmin", "admin"].includes(perfil.rol)
  ) {
    return NextResponse.json(
      {
        error: "No autorizado",
      },
      { status: 403 }
    );
  }

    const body = await req.json();

    const {
      email,
      password,
      rol,
      sucursal_id,
      punto_venta_id,
    } = body;
    // ADMIN NO PUEDE CREAR ADMINS NI SUPERADMINS

  if (
    perfil.rol === "admin" &&
    ["admin", "superadmin"].includes(rol)
  ) {
    return NextResponse.json(
      {
        error:
          "No tienes permisos para crear administradores, solo superAdmin",
      },
      { status: 403 }
    );
  }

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
        email,
        nombre: email,
        rol,
        activo: true,
        sucursal_id: sucursal_id || null,
        punto_venta_id: punto_venta_id || null,
        auth_id: authUser.id, // 🔥 ESTE ES EL QUE FALTABA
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