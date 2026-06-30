"use client";

import { useEffect, useState } from "react";
import { usuarioService } from "@/services/usuario.service";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
import { configuracionService } from "@/services/configuracion.service";
import { MiembroForm } from "@/components/miembros/miembro-form";
import { MiembrosList } from "@/components/miembros/miembros-list";

export default function MiembrosPage() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("vendedor");

  const { user, perfil, loading } = useUser();
  const router = useRouter();

  const [sucursales, setSucursales] = useState<any[]>([]);
  const [puntos, setPuntos] = useState<any[]>([]);
  const [sucursalId, setSucursalId] = useState("");
  const [puntoVentaId, setPuntoVentaId] = useState("");

  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const requiereSucursal =
  rol === "admin" ||
  rol === "vendedor" ||
  rol === "cobrador";

  const requierePuntoVenta =
    rol === "vendedor";

  const esAdmin =["admin", "superadmin"].includes(perfil?.rol || ""); 

  //  proteger (solo admin)
  useEffect(() => {
    if (loading) return;

    if (esAdmin) {
      load();
      loadCatalogos();
    }
  }, [esAdmin, loading]);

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
    if (loading) return;

    if (perfil?.rol === "admin") {
      load();
      loadCatalogos();
    }
  }, [perfil, loading]);

  const handleCreate = async () => {
    console.log("🔥 HANDLE CREATE EJECUTADO");

  // 🔥 VALIDACIÓN
  if (!email || !password) {
    alert("Completa todos los campos");
    return;
  }

  if (requiereSucursal && !sucursalId) {
    alert("Selecciona sucursal");
    return;
  }

  if (requierePuntoVenta && !puntoVentaId) {
    alert("Selecciona punto de venta");
    return;
  }

  try {
    await usuarioService.create({
    email,
    password,
    rol,
    sucursal_id: requiereSucursal ? sucursalId : undefined,
    punto_venta_id: requierePuntoVenta ? puntoVentaId : undefined,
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

  const handleEdit = (u: any) => {
  setEditandoId(u.id);
  setEmail(u.email || "");
  setPassword("");
  setRol(u.rol || "vendedor");
  setSucursalId(u.sucursal_id || "");
  setPuntoVentaId(u.punto_venta_id || "");
  };

  const handleUpdate = async () => {
  if (!editandoId) return;

  if (!email) {
    alert("Completa el correo");
    return;
  }

  if (requiereSucursal && !sucursalId) {
    alert("Selecciona sucursal");
    return;
  }

  if (requierePuntoVenta && !puntoVentaId) {
    alert("Selecciona punto de venta");
    return;
  }

  try {
    await usuarioService.update(editandoId, {
      email,
      ...(password ? { password } : {}),
      rol,
      sucursal_id: requiereSucursal ? sucursalId : null,
      punto_venta_id: requierePuntoVenta ? puntoVentaId : null,
    });

    setEditandoId(null);
    setEmail("");
    setPassword("");
    setRol("vendedor");
    setSucursalId("");
    setPuntoVentaId("");

    load();
    alert("Usuario actualizado ✅");
  } catch (err: any) {
    alert(err.message);
  }
};

  if (loading) return null;

  if (!user || !["superadmin", "admin"].includes(perfil?.rol)) {
    return null;
  }

  return (
    <div className="p-6 text-white grid grid-cols-1 md:grid-cols-2 gap-6">
      <MiembroForm
        editandoId={editandoId}
        email={email}
        password={password}
        rol={rol}
        sucursalId={sucursalId}
        puntoVentaId={puntoVentaId}
        sucursales={sucursales}
        puntos={puntos}
        requiereSucursal={requiereSucursal}
        requierePuntoVenta={requierePuntoVenta}
        setEmail={setEmail}
        setPassword={setPassword}
        setRol={setRol}
        setSucursalId={setSucursalId}
        setPuntoVentaId={setPuntoVentaId}
        onSubmit={editandoId ? handleUpdate : handleCreate}
      />

      <MiembrosList
        usuarios={usuarios}
        filtroEstado={filtroEstado}
        setFiltroEstado={setFiltroEstado}
        onToggleActivo={handleToggleActivo}
        onEdit={handleEdit}
      />
    </div>
  );
}