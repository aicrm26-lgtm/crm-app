"use client";
import { useState } from "react";

interface Props {
  data: any[];
  onVerDetalle: (id: string) => void;
  onSeleccionarClientes: (ids: string[]) => void;
}

export default function ClientesImpactados({ data, onVerDetalle,onSeleccionarClientes }: Props) {
  const [filtro, setFiltro] = useState("todos");
  const hoy = new Date();
  const [seleccionados, setSeleccionados] = useState<string[]>([]);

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

  if (filtro === "todos") return true;

  if (filtro === "vencidos") return !!cuotaVencida;

  if (filtro === "alDia") return !cuotaVencida;

  return true;
});
//Funcion para seleccionar clientes
const toggleSelect = (id: string) => {
  setSeleccionados((prev) =>
    prev.includes(id)
      ? prev.filter((x) => x !== id)
      : [...prev, id]
  );
};

  return (
    <div className="border border-blue-900 p-4 rounded-xl">
      <div className="mb-3">
        <select
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          className="input-neon w-full"
        >
          <option value="todos">Todos</option>
          <option value="vencidos">Cuotas vencidas</option>
          <option value="alDia">Al día</option>
        </select>
      </div>

      <h2 className="font-bold mb-3">Clientes impactados</h2>

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left border-b border-gray-700">
            <th>Sel</th>
            <th>Factura</th>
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

            // 🔥 encontrar la más vencida
            const hoy = new Date();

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
                    checked={seleccionados.includes(v.id)}
                    onChange={() => v.id && toggleSelect(v.id)}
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
                <td>
                  {cuotaVencida ? `$${cuotaVencida.monto}` : "-"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}