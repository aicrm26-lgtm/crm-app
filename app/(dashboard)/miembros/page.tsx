"use client";

import { useEffect, useState } from "react";
import { usuarioService } from "@/services/usuario.service";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
import { configuracionService } from "@/services/configuracion.service";

export default function MiembrosPage() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("vendedor");

  const user = useUser();
  const router = useRouter();

  const [sucursales, setSucursales] = useState<any[]>([]);
  const [puntos, setPuntos] = useState<any[]>([]);
  const [sucursalId, setSucursalId] = useState("");
  const [puntoVentaId, setPuntoVentaId] = useState("");

  // 🔒 proteger (solo admin)
  useEffect(() => {
    if (!user) return;

    if (user.perfil?.rol !== "admin") {
      router.replace("/ventas");
    }
  }, [user]);

  const load = async () => {
    const data = await usuarioService.getAll();
    setUsuarios(data);
  };

  const loadCatalogos = async () => {
  const s = await configuracionService.getSucursales();
  const p = await configuracionService.getPuntosVenta();
  setSucursales(s);
  setPuntos(p);
  };

  useEffect(() => {
    if (user?.perfil?.rol === "admin") {
      load();
      loadCatalogos();
    }
  }, [user]);

  const handleCreate = async () => {

  // 🔥 VALIDACIÓN
  if (!email || !password) {
    alert("Completa todos los campos");
    return;
  }

  try {
    await usuarioService.create({email,password,rol,
    sucursal_id: rol === "vendedor" ? sucursalId : undefined,
    punto_venta_id: rol === "vendedor" ? puntoVentaId : undefined,
  });

    // 🔥 LIMPIAR CAMPOS (DESPUÉS DE CREAR)
    setEmail("");
    setPassword("");
    setRol("vendedor");
    setSucursalId("");
    setPuntoVentaId("");

    load();
    alert("Usuario creado ✅");

  } catch (err: any) {
    alert(err.message);
  }
  };

  const handleToggleActivo = async (id: string, activo: boolean) => {
  try {
    await usuarioService.toggleActivo(id, activo);
    load();
  } catch (err: any) {
    alert(err.message);
  }
  };

  if (!user) return null;

  return (
  <div className="p-6 text-white grid grid-cols-1 md:grid-cols-2 gap-6">
    
    {/* 🔥 CREAR USUARIO */}
    <div className="border border-blue-900 p-4 rounded-xl space-y-3">
      <h2 className="text-xl font-bold">Crear miembro</h2>

      <input
        placeholder="Correo"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="input-neon w-full p-2 rounded"
      />

      <input
        type="password"
        placeholder="Contraseña"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="input-neon w-full p-2 rounded"
      />

      <select
        value={rol}
        onChange={(e) => setRol(e.target.value)}
        className="input-neon w-full p-2 rounded"
      >
        <option value="admin">Admin</option>
        <option value="vendedor">Vendedor</option>
      </select>
          {rol === "vendedor" && (
      <>
        <select
          value={sucursalId}
          onChange={(e) => setSucursalId(e.target.value)}
          className="input-neon w-full p-2 rounded"
        >
          <option value="">Selecciona sucursal</option>
          {sucursales.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nombre}
            </option>
          ))}
        </select>

        <select
          value={puntoVentaId}
          onChange={(e) => setPuntoVentaId(e.target.value)}
          className="input-neon w-full p-2 rounded"
        >
          <option value="">Selecciona punto de venta</option>
          {puntos
            .filter((p) => p.sucursal_id === sucursalId)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
        </select>
      </>
    )}

      <button
        onClick={handleCreate}
        className="bg-blue-600 px-4 py-2 rounded w-full"
      >
        Crear usuario
      </button>
    </div>

    {/* 🔥 LISTA DE MIEMBROS */}
    <div className="border border-blue-900 p-4 rounded-xl space-y-3">
      <h2 className="text-xl font-bold">Miembros</h2>

      {usuarios.length === 0 && (
        <p className="text-gray-400">No hay usuarios aún</p>
      )}

      {usuarios.map((u) => (
        <div
          key={u.id}
          className="border border-blue-800 p-3 rounded flex justify-between items-start"
        >
          <div>
            <p className="font-semibold">{u.nombre}</p>
            <p className="text-sm text-gray-400">{u.email}</p>

            <div className="mt-2 text-xs text-gray-400 space-y-1">
              <p>Rol: {u.rol}</p>
              <p>Sucursal: {u.sucursal?.nombre || "—"}</p>
              <p>Punto: {u.punto?.nombre || "—"}</p>
            </div>
          </div>

          <button
            onClick={() => handleToggleActivo(u.id, u.activo)}
            className={`text-xs px-2 py-1 rounded-full transition ${
              u.activo
                ? "bg-green-900/40 text-green-400 hover:bg-green-900/60"
                : "bg-red-900/40 text-red-400 hover:bg-red-900/60"
            }`}
          >
            {u.activo ? "activo" : "inactivo"}
          </button>
        </div>
      ))}
    </div>
  </div>
  );
}