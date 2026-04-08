"use client";

import { useEffect, useState } from "react";
import { clienteService } from "@/services/cliente.service";
import { deudaService } from "@/services/deuda.service";
import { Cliente } from "@/types/cliente";
import { Deuda } from "@/types/deuda";
import { pagoService } from "@/services/pago.service";

export default function DeudasPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [deudas, setDeudas] = useState<Deuda[]>([]);

  const [clienteId, setClienteId] = useState("");
  const [monto, setMonto] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const clientesData = await clienteService.getAll();
    const deudasData = await deudaService.getAll();

    setClientes([...clientesData]);
    setDeudas([...deudasData]);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    await deudaService.create({
      clienteId,
      monto: Number(monto),
      fecha: new Date().toISOString(),
    });

    setClienteId("");
    setMonto("");

    await loadData();
  };

  const handleAbono = async (deudaId: string) => {
  const monto = prompt("¿Cuánto desea abonar?");

  if (!monto) return;

  await pagoService.create({
    deudaId,
    monto: Number(monto),
    fecha: new Date().toISOString(),
  });

 await loadData();
};

  const getClienteNombre = (id: string) => {
    return clientes.find((c) => c.id === id)?.nombre || "Cliente";
  };

  return (
    <div className="p-6">
      <h1 className="text-4xl font-bold mb-4 text-black">
        Ventas
      </h1>

      {/* FORM */}
      <form
        onSubmit={handleCreate}
        className="bg-[#020617] border border-blue-900 p-4 rounded-xl mb-6 space-y-3 text-white"
      >
        <select
          className="w-full p-2 rounded input-neon"
          value={clienteId}
          onChange={(e) => setClienteId(e.target.value)}
          required
        >
          <option value="">Seleccionar cliente</option>
          {clientes.map((cliente) => (
            <option key={cliente.id} value={cliente.id}>
              {cliente.nombre}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Monto"
          className="w-full p-2 rounded input-neon"
          value={monto}
          onChange={(e) => setMonto(e.target.value)}
          required
        />

        <button className="btn-neon px-4 py-2 rounded">
          Crear venta
        </button>
      </form>

      {/* LISTA */}
      <div className="bg-[#020617] border border-blue-900 rounded-xl shadow overflow-hidden">
        <h1 className="text-4xl font-bold mb-4 text-white">
        Deudas
      </h1>
        <table className="w-full text-sm">
          <thead className="bg-[#0f172a] text-gray-300">
            <tr className="border-t border-blue-900 hover:bg-[#0f172a]">
              <th className="p-3">Cliente</th>
              <th className="p-3">Monto</th>
              <th className="p-3">Saldo</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Acciones</th>
            </tr>
          </thead>

          <tbody>
            {deudas.length === 0 ? (
              <tr className="border-t border-blue-900 hover:bg-[#0f172a]">
                <td colSpan={4} className="p-4 text-center text-gray-500">
                  No hay deudas
                </td>
              </tr>
            ) : (
              deudas.map((deuda) => (
                <tr key={deuda.id} className="border-t">
                  <td className="p-3">
                    {getClienteNombre(deuda.cliente_id)}
                  </td>

                  <td className="p-3">
                    ${deuda.monto}
                  </td>

                  <td className="p-3">
                    ${deuda.saldo}
                  </td>

                  <td className="p-3">
                    {deuda.estado}
                  </td>

                  <td className="p-3">
                    <button
                        onClick={() => handleAbono(deuda.id)}
                        className="text-green-600"
                    >
                        Abonar
                    </button>
                    </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}