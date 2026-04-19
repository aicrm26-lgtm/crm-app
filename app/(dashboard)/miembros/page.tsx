"use client";

import { useEffect, useState } from "react";
import { usuarioService } from "@/services/usuario.service";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";

export default function MiembrosPage() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("vendedor");

  const user = useUser();
  const router = useRouter();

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

  useEffect(() => {
    if (user?.perfil?.rol === "admin") {
      load();
    }
  }, [user]);

  const handleCreate = async () => {

  // 🔥 VALIDACIÓN
  if (!email || !password) {
    alert("Completa todos los campos");
    return;
  }

  try {
    await usuarioService.create({ email, password, rol });

    // 🔥 LIMPIAR CAMPOS (DESPUÉS DE CREAR)
    setEmail("");
    setPassword("");
    setRol("vendedor");

    load();
    alert("Usuario creado ✅");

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
          className="border border-blue-800 p-3 rounded flex justify-between items-center"
        >
          <div>
            <p className="font-semibold">{u.nombre}</p>
            <p className="text-sm text-gray-400">{u.rol}</p>
          </div>

          {/* 🔥 futuro botón editar */}
          <span className="text-xs text-gray-500">
            activo
          </span>
        </div>
      ))}
    </div>
  </div>
  );
}