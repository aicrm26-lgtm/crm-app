"use client";

import { useEffect, useState } from "react";
import { configuracionService } from "@/services/configuracion.service";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";

export default function ConfiguracionPage() {
  const { user, perfil, loading } = useUser();
  const router = useRouter();

  const [sucursales, setSucursales] = useState<any[]>([]);
  const [puntos, setPuntos] = useState<any[]>([]);

  const [nombreSucursal, setNombreSucursal] = useState("");
  const [ciudadSucursal, setCiudadSucursal] = useState("");

  const [nombrePunto, setNombrePunto] = useState("");
  const [sucursalId, setSucursalId] = useState("");
  const esAdmin =["admin", "superadmin"].includes(perfil?.rol || "");
  const esSuperAdmin = perfil?.rol === "superadmin";
  const esAdminSucursal = perfil?.rol === "admin";

  const load = async () => {
    try {
      const [s, p] = await Promise.all([
        configuracionService.getSucursales(),
        configuracionService.getPuntosVenta(),
      ]);

      setSucursales(s);
      setPuntos(p);
    } catch (err) {
      console.error("Error cargando config:", err);
    }
  };

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!esAdmin) {
      router.replace("/ventas");
      return;
    }

    load();
  }, [user, perfil, loading]);

  const handleCreateSucursal = async () => {
    if (!nombreSucursal) return;

    try {
      await configuracionService.createSucursal({
        nombre: nombreSucursal,
        ciudad: ciudadSucursal,
      });

      setNombreSucursal("");
      setCiudadSucursal("");

      load();

      alert("Sucursal creada ✅");

    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCreatePunto = async () => {
    if (!nombrePunto) return;

    const sucursalDestino =
    esAdminSucursal
      ? perfil?.sucursal_id
      : sucursalId;

    if (!sucursalDestino) {
      alert("Selecciona una sucursal");
      return;
    } 

    try {
      await configuracionService.createPuntoVenta({
        nombre: nombrePunto,
        sucursal_id: sucursalDestino,
      });

      setNombrePunto("");
      setSucursalId("");

      load();

      alert("Punto de venta creado ✅");

    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div>Cargando...</div>;
  if (!user) return null;
  if (!esAdmin) return null;
  

  return (
    <div className="p-6 text-white grid grid-cols-1 md:grid-cols-2 gap-6">
      {esSuperAdmin && (
      <div className="border border-blue-900 p-4 rounded-xl space-y-3">
        <h2 className="text-xl font-bold">Sucursales</h2>

        <input
          placeholder="Nombre sucursal"
          value={nombreSucursal}
          onChange={(e) => setNombreSucursal(e.target.value)}
          className="input-neon w-full p-2 rounded"
        />

        <input
          placeholder="Ciudad"
          value={ciudadSucursal}
          onChange={(e) => setCiudadSucursal(e.target.value)}
          className="input-neon w-full p-2 rounded"
        />

        <button
          onClick={handleCreateSucursal}
          className="bg-blue-600 px-4 py-2 rounded w-full"
        >
          Crear sucursal
        </button>

        {sucursales.map((s) => (
          <div key={s.id} className="border border-blue-800 p-3 rounded">
            {s.nombre} - {s.ciudad}
          </div>
        ))}
      </div>
      )}

      <div className="border border-blue-900 p-4 rounded-xl space-y-3">
        <h2 className="text-xl font-bold">Puntos de venta</h2>

        <input
          placeholder="Nombre punto"
          value={nombrePunto}
          onChange={(e) => setNombrePunto(e.target.value)}
          className="input-neon w-full p-2 rounded"
        />

        {esSuperAdmin && (
        <select
            value={sucursalId}
            onChange={(e) => setSucursalId(e.target.value)}
            className="input-neon w-full p-2 rounded"
          >
            <option value="">
              Selecciona sucursal
            </option>

            {sucursales.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        )}

        <button
          onClick={handleCreatePunto}
          className="bg-blue-600 px-4 py-2 rounded w-full"
        >
          Crear punto
        </button>

        {puntos.map((p) => (
          <div key={p.id} className="border border-blue-800 p-3 rounded">
            {p.nombre} - {p.sucursal?.nombre}
          </div>
        ))}
      </div>
    </div>
  );
}