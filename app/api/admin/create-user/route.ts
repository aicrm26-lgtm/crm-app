import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: Request) {
  try {
    console.log("🔥 HIT CREATE USER ENDPOINT");
    const body = await req.json();

    console.log("📥 BODY:", body);

    const {
      email,
      password,
      rol,
      sucursal_id,
      punto_venta_id,
    } = body;

    if (!email || !password || !rol) {
      return NextResponse.json(
        { error: "Faltan datos obligatorios" },
        { status: 400 }
      );
    }

    // 1. CREAR USUARIO EN AUTH
    const { data: authUser, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    console.log("🔐 AUTH USER:", authUser);
    console.log("❌ AUTH ERROR:", authError);

    if (authError || !authUser?.user) {
      return NextResponse.json(
        { error: authError?.message || "Error creando usuario auth" },
        { status: 400 }
      );
    }

    const auth_id = authUser.user.id;

    console.log("🔥 SUPABASE ADMIN TEST START");

    const test = await supabaseAdmin.auth.admin.listUsers();

    console.log("USUARIOS AUTH:", test);

    // 2. CREAR PERFIL EN TABLA USUARIOS
    const { data: perfil, error: perfilError } = await supabaseAdmin
      .from("usuarios")
      .insert({
        email,
        nombre: email,
        rol,
        sucursal_id: sucursal_id || null,
        punto_venta_id: punto_venta_id || null,
        activo: true,
        auth_id,
      })
      .select()
      .single();

    console.log("🧾 PERFIL:", perfil);
    console.log("❌ PERFIL ERROR:", perfilError);

    if (perfilError) {
      await supabaseAdmin.auth.admin.deleteUser(auth_id);

      return NextResponse.json(
        { error: perfilError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: "Usuario creado correctamente",
      user: perfil,
    });

  } catch (error: any) {
    console.log("💥 CATCH ERROR:", error);

    return NextResponse.json(
      { error: error.message || "Error interno" },
      { status: 500 }
    );
  }
}