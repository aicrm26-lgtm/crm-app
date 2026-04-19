"use client";
import { calcularDiasMora } from "@/lib/helpers/fecha";

interface Props {
  data: any[];
}

export default function ClientesImpactados({ data }: Props) {
  return (
    <div className="border border-blue-900 p-4 rounded-xl">
      <h2 className="font-bold mb-3">Clientes impactados</h2>

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left border-b border-gray-700">
            <th>Nombre</th>
            <th>Teléfono</th>
            <th>Saldo</th>
            <th>Días mora</th>
            <th>Cuotas pendientes</th>
          </tr>
        </thead>

        <tbody>
          {data.map((v, i) => {
            const cuotasPendientes = v.cuotas.filter(
              (c: any) => c.estado === "pendiente"
            );

            const diasMora = calcularDiasMora(v.cuotas);

            return (
              <tr key={i} className="border-b border-gray-800">
                <td>{v.cliente?.nombre}</td>
                <td>{v.cliente?.telefono}</td>
                <td>${v.saldo}</td>
                <td className="text-red-400">{diasMora}</td>
                <td>{cuotasPendientes.length}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}