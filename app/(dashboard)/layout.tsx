"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Sidebar from "@/components/layout/sidebar";
import { supabase } from "@/lib/supabase";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const check = async () => {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;

      if (!user) {
        router.replace("/login");
        return;
      }

      // Si es vendedor y no está ya en /inventario, verificar si tiene envíos pendientes
      if (pathname !== "/inventario") {
        const { data: perfil } = await supabase
          .from("usuarios")
          .select("rol, punto_venta_id")
          .eq("auth_id", user.id)
          .maybeSingle();

        if (perfil?.rol === "vendedor" && perfil?.punto_venta_id) {
          const { data: pendientes } = await supabase
            .from("envios_inventario")
            .select("id")
            .eq("punto_venta_id", perfil.punto_venta_id)
            .eq("estado", "pendiente")
            .limit(1);

          if (pendientes && pendientes.length > 0) {
            router.replace("/inventario");
          }
        }
      }
    };

    check();
  }, [pathname]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="flex-1 p-6 bg-transparent">
        {children}
      </main>
    </div>
  );
}