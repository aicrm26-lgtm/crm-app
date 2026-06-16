"use client";
import { useEffect, useState } from "react";

interface Props {
  data: any[];
  puntosVenta: any[];

  sucursales: any[];
  sucursalId: string;
  setSucursalId: (id: string) => void;

  puntoVentaId: string;
  setPuntoVentaId: (id: string) => void;

  esSuperAdmin: boolean;

  onVerDetalle: (id: string) => void;
  onSeleccionarClientes: (ids: string[]) => void;
  onActualizarImpactados: (count: number) => void;
}

export default function ClientesImpactados({
  data,
  puntosVenta,

  sucursales,
  sucursalId,
  setSucursalId,

  puntoVentaId,
  setPuntoVentaId,

  esSuperAdmin,

  onVerDetalle,
  onSeleccionarClientes,
  onActualizarImpactados
}: Props){
  const [filtro, setFiltro] = useState("todos");
  const [filtroFecha, setFiltroFecha] = useState("todas");
  const [seleccionados, setSeleccionados] = useState<string[]>([]);
  const hoy = new Date();
  
  useEffect(() => {
    onSeleccionarClientes(seleccionados);
  }, [seleccionados, onSeleccionarClientes]);

    const dataFiltrada = data.filter((v) => {
    const cuotasPendientes = v.cuotas?.filter(
      (c: any) => c.estado === "pendiente"
    );

    const cuotaVencida = cuotasPendientes
      ?.filter((c: any) => new Date(c.fecha_vencimiento) < hoy)
      ?.sort(
        (a: any, b: any) =>
          new Date(a.fecha_vencimiento).getTime() -
          new Date(b.fecha_vencimiento).getTime()
      )[0];

    // filtros existentes
    if (filtro === "vencidos" && !cuotaVencida) return false;
    if (filtro === "alDia" && cuotaVencida) return false;

    const fechaCompra = new Date(v.created_at);
    const diffDias =
      (hoy.getTime() - fechaCompra.getTime()) / (1000 * 60 * 60 * 24);

    if (filtroFecha === "7" && diffDias > 7) return false;
    if (filtroFecha === "30" && diffDias > 30) return false;
    if (filtroFecha === "90" && diffDias > 90) return false;
    return true;
  });

  useEffect(() => {
  const idsUnicos = new Set(dataFiltrada.map((v) => v.cliente_id));
  onActualizarImpactados(idsUnicos.size);
  }, [dataFiltrada, onActualizarImpactados]);

  const toggleSelect = (id: string) => {
    setSeleccionados((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  const puntosFiltrados =
  sucursalId === "todos"
    ? puntosVenta
    : puntosVenta.filter(
        (p) => p.sucursal_id === sucursalId
      );

  return (
    <div className="border border-blue-900 p-4 rounded-xl">
      <div className="border border-gray-800 rounded-lg p-3 mb-4">
        <h3 className="font-semibold mb-3">
          Filtros de segmentación
        </h3>

        <div className={`grid gap-3 ${esSuperAdmin
            ? "grid-cols-1 md:grid-cols-4"
            : "grid-cols-1 md:grid-cols-3"
        }`}
>

          <select
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="input-neon"
          >
            <option value="todos">Todos</option>
            <option value="vencidos">Cuotas vencidas</option>
            <option value="alDia">Al día</option>
          </select>

          <select
            value={filtroFecha}
            onChange={(e) => setFiltroFecha(e.target.value)}
            className="input-neon"
          >
            <option value="todas">Todas las fechas</option>
            <option value="7">Últimos 7 días</option>
            <option value="30">Últimos 30 días</option>
            <option value="90">Últimos 90 días</option>
          </select>

            {esSuperAdmin && (
              <select
                value={sucursalId}
                onChange={(e) => {
                  setSucursalId(e.target.value);
                  // resetear punto de venta
                  setPuntoVentaId("todos");
                  setSeleccionados([]);
                }}
                className="input-neon"
              >
                <option value="todos">
                  Todas las sucursales
                </option>

                {sucursales.map((s) => (
                  <option
                    key={s.id}
                    value={s.id}
                  >
                    {s.nombre}
                  </option>
                ))}
              </select>
            )}

          {/* Punto de venta viene aquí */}
          <select
            value={puntoVentaId}
            onChange={(e) => setPuntoVentaId(e.target.value)}
            className="input-neon"
          >
            <option value="todos">
              Todos los puntos
            </option>

            {puntosFiltrados.map((p) => (
              <option
                key={p.id}
                value={p.id}
              >
                {p.nombre}
              </option>
            ))}
          </select>

        </div>
      </div>

      <h2 className="font-bold mb-3">Clientes impactados</h2>

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left border-b border-gray-700">
            <th>Sel</th>
            <th>Factura</th>
            <th>Fecha compra</th>
            <th>Cédula</th>
            <th>Nombre</th>
            <th>Teléfono</th>
            <th>Valor venta</th>
            <th>Saldo</th>
            <th>Fecha vencida</th>
            <th>Valor cuota</th>
          </tr>
        </thead>

        <tbody>
          {dataFiltrada.map((v, i) => {
            const cuotasPendientes = v.cuotas.filter(
              (c: any) => c.estado === "pendiente"
            );

            const cuotaVencida = cuotasPendientes
              .filter((c: any) => new Date(c.fecha_vencimiento) < hoy)
              .sort(
                (a: any, b: any) =>
                  new Date(a.fecha_vencimiento).getTime() -
                  new Date(b.fecha_vencimiento).getTime()
              )[0];

            return (
              <tr key={i} className="border-b border-gray-800">
                <td>
                  <input
                    type="checkbox"
                    checked={seleccionados.includes(v.cliente_id)}
                    onChange={() => v.cliente_id && toggleSelect(v.cliente_id)}
                  />
                </td>

                <td className="text-blue-400 font-semibold">
                  <button
                    onClick={() => onVerDetalle(v.id)}
                    className="text-blue-400 hover:underline"
                  >
                    {v.numero_factura}
                  </button>
                </td>
                <td>{new Date(v.created_at).toLocaleDateString()}</td>
                <td>{v.cliente?.cedula}</td>
                <td>{v.cliente?.nombre}</td>
                <td>{v.cliente?.telefono}</td>
                <td>${v.total}</td>
                <td>${v.saldo}</td>
                <td>
                  {cuotaVencida
                    ? new Date(cuotaVencida.fecha_vencimiento).toLocaleDateString()
                    : "Al día"}
                </td>
                <td>{cuotaVencida ? `$${cuotaVencida.monto}` : "-"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}