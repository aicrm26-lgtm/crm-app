"use client";

type Props = {
  editandoId: string | null;
  email: string;
  password: string;
  rol: string;
  sucursalId: string;
  puntoVentaId: string;
  sucursales: any[];
  puntos: any[];

  requiereSucursal: boolean;
  requierePuntoVenta: boolean;

  setEmail: (v: string) => void;
  setPassword: (v: string) => void;
  setRol: (v: string) => void;
  setSucursalId: (v: string) => void;
  setPuntoVentaId: (v: string) => void;
  onSubmit: () => void;
};

export function MiembroForm({
  editandoId,
  email,
  password,
  rol,
  sucursalId,
  puntoVentaId,
  sucursales,
  puntos,

  requiereSucursal,
  requierePuntoVenta,

  setEmail,
  setPassword,
  setRol,
  setSucursalId,
  setPuntoVentaId,
  onSubmit,
}: Props) {
  return (
    <div className="border border-blue-900 p-4 rounded-xl space-y-3">
      <h2 className="text-xl font-bold">
        {editandoId ? "Editar miembro" : "Crear miembro"}
      </h2>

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
        <option value="superadmin">Super Admin</option>
        <option value="admin">Admin</option>
        <option value="vendedor">Vendedor</option>
        <option value="cobrador">Cobrador</option>
      </select>

      {requiereSucursal && (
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

          {requierePuntoVenta && (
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
          )}
        </>
      )}

      <button
        onClick={() => {
          console.log("🔥 BOTÓN CLICK EJECUTADO");
          onSubmit();
        }}
        className="bg-blue-600 px-4 py-2 rounded w-full"
      >
        {editandoId ? "Guardar cambios" : "Crear usuario"}
      </button>
    </div>
  );
}