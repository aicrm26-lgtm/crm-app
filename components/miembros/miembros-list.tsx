"use client";

type Props = {
  usuarios: any[];
  filtroEstado: string;
  setFiltroEstado: (v: string) => void;
  onToggleActivo: (id: string, activo: boolean) => void;
  onEdit: (u: any) => void;
};

export function MiembrosList({
  usuarios,
  filtroEstado,
  setFiltroEstado,
  onToggleActivo,
  onEdit,
}: Props) {
  const usuariosFiltrados = usuarios.filter((u) => {
    if (filtroEstado === "activos") return u.activo;
    if (filtroEstado === "inactivos") return !u.activo;
    return true;
  });

  return (
    <div className="border border-blue-900 p-4 rounded-xl space-y-3">
      <select
        value={filtroEstado}
        onChange={(e) => setFiltroEstado(e.target.value)}
        className="input-neon w-full p-2 rounded"
      >
        <option value="todos">Todos</option>
        <option value="activos">Activos</option>
        <option value="inactivos">Inactivos</option>
      </select>

      <h2 className="text-xl font-bold">Miembros</h2>

      {usuariosFiltrados.length === 0 && (
        <p className="text-gray-400">No hay usuarios aún</p>
      )}

      {usuariosFiltrados.map((u) => (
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

          <div className="flex flex-col gap-2">
            <button
              onClick={() => onToggleActivo(u.id, u.activo)}
              className={`text-xs px-2 py-1 rounded-full transition ${
                u.activo
                  ? "bg-green-900/40 text-green-400 hover:bg-green-900/60"
                  : "bg-red-900/40 text-red-400 hover:bg-red-900/60"
              }`}
            >
              {u.activo ? "activo" : "inactivo"}
            </button>

            <button
              onClick={() => onEdit(u)}
              className="text-xs px-2 py-1 rounded bg-blue-900/40 text-blue-400 hover:bg-blue-900/60"
            >
              editar
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}