import { Cliente } from "@/types/cliente";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";

interface Props {
  clientes: Cliente[];
  onEdit: (cliente: Cliente) => void;
  onDelete: (id: string) => void;
}

export default function ClienteList({
  clientes,
  onEdit,
  onDelete,
}: Props) {
  const router = useRouter();
  const { perfil } = useUser();
  const esCobrador = perfil?.rol === "cobrador";
  const esVendedor = perfil?.rol === "vendedor";
  return (
    <div className="bg-[#020617] border border-blue-900 text-white rounded shadow overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-[#0f172a] text-left">
          <tr>
            <th className="p-3">Nombre</th>
            <th className="p-3">Cédula</th>
            <th className="p-3">Teléfono</th>
            <th className="p-3">Email</th>
            <th className="p-3">Acciones</th>
          </tr>
        </thead>

        <tbody>
          {clientes.length === 0 ? (
            <tr>
              <td colSpan={5} className="p-4 text-center text-gray-500">
                No hay clientes
              </td>
            </tr>
          ) : (
            clientes.map((cliente) => (
              <tr
                key={cliente.id}
                className="border-t hover:bg-gray-50"
              >
                <td className="p-3 font-medium">
                  {cliente.nombre}
                </td>

                <td className="p-3">
                  {cliente.cedula || "-"}
                </td>

                <td className="p-3">
                  {cliente.telefono}
                </td>

                <td className="p-3">
                  {cliente.email || "-"}
                </td>

                <td className="p-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => router.push(`/facturas?clienteId=${cliente.id}&clienteNombre=${encodeURIComponent(cliente.nombre)}`)}
                      className="text-green-500 hover:underline"
                    >
                      Historial
                    </button>

                    <button
                      onClick={() => onEdit(cliente)}
                      className="text-blue-600 hover:underline"
                    >
                      Editar
                    </button>

                    {!esCobrador && !esVendedor && (
                      <button
                        onClick={() => onDelete(cliente.id)}
                        className="text-red-600 hover:underline"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}