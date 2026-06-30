"use client";

import { supabase } from "@/lib/supabase";
import { useRouter, usePathname } from "next/navigation";
import { useUser } from "@/hooks/useUser";

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, perfil, loading } = useUser();

  const linkClass = (path: string) =>
    `block px-4 py-2 rounded-lg cursor-pointer ${
      pathname === path
      ? "bg-blue-600 text-white neon-glow"
      : "text-gray-400 hover:bg-[#0f172a]"
    }`;

  const esAdmin = ["admin", "superadmin"].includes(perfil?.rol || "");
  const esCobrador = perfil?.rol === "cobrador";

  if (loading) {
    return <div className="text-gray-400 p-4">Cargando...</div>;
  }

  return (
    <aside className="w-64 bg-[#020617] text-gray-300 border-r border-blue-900 p-4 flex flex-col justify-between">
      <div>
        <h2 className="text-xl font-bold mb-6">
          Lion Heart
        </h2>
        <p className="text-xs mb-4 text-gray-500">
          Rol: {perfil?.rol || "cargando..."}
        </p>

        <nav className="space-y-2">

          {/* Clientes: todos excepto nadie — pero cobrador no puede eliminar */}
          <div
            onClick={() => router.push("/clientes")}
            className={linkClass("/clientes")}
          >
            Clientes
          </div>

          {/* Inventario: NO cobrador */}
          {!esCobrador && (
            <div
              onClick={() => router.push("/inventario")}
              className={linkClass("/inventario")}
            >
              Inventario
            </div>
          )}


          {/* Caja: vendedor, admin y cobrador */}
          {["admin", "superadmin", "vendedor", "cobrador"].includes(perfil?.rol || "") && (
            <div
              onClick={() => router.push("/caja")}
              className={linkClass("/caja")}
            >
              {esCobrador ? "Mi Caja" : "Caja"}
            </div>
          )}

          {/* Facturas: admin, vendedor, cobrador (cobrador solo ve Estado/Deudas) */}
          {["admin", "superadmin", "vendedor", "cobrador"].includes(perfil?.rol || "") && (
            <div
              onClick={() => router.push("/facturas")}
              className={linkClass("/facturas")}
            >
              {esCobrador ? "Cobros" : "Facturas"}
            </div>
          )}

          {/* Dashboard: no cobrador */}
          {["admin", "superadmin", "vendedor"].includes(perfil?.rol || "") && (
            <div
              onClick={() => router.push("/dashboard")}
              className={linkClass("/dashboard")}
            >
              Dashboard
            </div>
          )}

          {/* Campañas: admin + cobrador */}
          {(esAdmin || esCobrador) && (
            <div
              onClick={() => router.push("/campanas")}
              className={linkClass("/campanas")}
            >
              Campañas
            </div>
          )}

          {/* Solo admin */}
          {esAdmin && (
            <>
              <div
                onClick={() => router.push("/configuracion")}
                className={linkClass("/configuracion")}
              >
                Configuración
              </div>

              <div
                onClick={() => router.push("/miembros")}
                className={linkClass("/miembros")}
              >
                Miembros
              </div>

              <div
                onClick={() => router.push("/leads")}
                className={linkClass("/leads")}
              >
                Atención
              </div>

              <div
                onClick={() => router.push("/reportes")}
                className={linkClass("/reportes")}
              >
                Reportes
              </div>
            </>
          )}

        </nav>
        
      </div>

      <button
        onClick={async () => {
          await supabase.auth.signOut();
          router.push("/login");
        }}
        className="mt-6 bg-red-600 py-2 rounded-lg hover:bg-red-700 hover:shadow-lg"
      >
        Cerrar sesión
      </button>
    </aside>
  );
}