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
      <h1 className="text-2xl font-bold mb-4">
        Deudas
      </h1>

      {/* FORM */}
      <form
        onSubmit={handleCreate}
        className="bg-white p-4 rounded shadow mb-6 space-y-3"
      >
        <select
          className="w-full border p-2 rounded"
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
          className="w-full border p-2 rounded"
          value={monto}
          onChange={(e) => setMonto(e.target.value)}
          required
        />

        <button className="bg-black text-white px-4 py-2 rounded">
          Crear deuda
        </button>
      </form>

      {/* LISTA */}
      <div className="bg-white rounded shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Cliente</th>
              <th className="p-3">Monto</th>
              <th className="p-3">Saldo</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Acciones</th>
            </tr>
          </thead>

          <tbody>
            {deudas.length === 0 ? (
              <tr>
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