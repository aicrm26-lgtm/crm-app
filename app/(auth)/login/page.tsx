"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    alert(error.message);
    return;
  }

  const user = data.user;
//
  // 🔥 buscar perfil interno
  const { data: perfil, error: perfilError } = await supabase
    .from("usuarios")
    .select("*")
    .eq("auth_id", user.id)
    .maybeSingle();

  if (perfilError || !perfil) {
    await supabase.auth.signOut();
    alert("Tu usuario no está configurado. Contacta al administrador.");
    return;
  }

  // 🔥 usuario inactivo = bloquear acceso
  if (!perfil.activo) {
    await supabase.auth.signOut();
    alert("Tu usuario está inactivo. Contacta al administrador.");
    return;
  }

  // Vendedor: si tiene inventario pendiente, va directo a confirmarlo
  if (perfil.rol === "vendedor" && perfil.punto_venta_id) {
    const { data: pendientes } = await supabase
      .from("envios_inventario")
      .select("id")
      .eq("punto_venta_id", perfil.punto_venta_id)
      .eq("estado", "pendiente")
      .limit(1);

    if (pendientes && pendientes.length > 0) {
      router.push("/inventario");
      return;
    }
  }

  router.push("/clientes");
};

  return (
    <div className="w-full max-w-md bg-[#020617] p-8 rounded-2xl border border-blue-900 neon-glow">
      <h1 className="text-2xl font-bold text-center mb-6 text-blue-400">
        Lion Heart Capital
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium">Correo</label>
          <input
            type="email"
            className="w-full mt-1 p-2 rounded-lg input-neon"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="text-sm font-medium">Contraseña</label>
          <input
            type="password"
            className="w-full mt-1 p-2 rounded-lg input-neon"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="w-full py-2 rounded-lg btn-neon"
        >
          Entrar
        </button>
      </form>
    </div>
  );
}