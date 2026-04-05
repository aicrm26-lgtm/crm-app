"use client";

import { useEffect, useState } from "react";
import { clienteService } from "@/services/cliente.service";
import { Cliente } from "@/types/cliente";
import ClienteForm from "@/components/clientes/cliente-form";
import ClienteList from "@/components/clientes/cliente-list";

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null);
  const [search,setSearch] = useState("");
  const filteredClientes = clientes.filter((cliente) =>
  cliente.nombre.toLowerCase().includes(search.toLowerCase()) ||
  cliente.telefono.includes(search)
 );

  useEffect(() => {
    loadClientes();
    }, []);

    const loadClientes = async () => {
    const data = await clienteService.getAll();
    setClientes([...data]); // 🔥 clave
    };

  const handleSubmit = async (data: any) => {
    if (editingCliente) {
      await clienteService.update(editingCliente.id, data);
      setEditingCliente(null);
    } else {
      await clienteService.create(data);
    }

    await loadClientes();
  };

  const handleDelete = async (id: string) => {
    await clienteService.delete(id);
    loadClientes();
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">
        Gestión de Clientes
        </h1>

      <ClienteForm
        onSubmit={handleSubmit}
        editingCliente={editingCliente}
      />

        <input
        type="text"
        placeholder="Buscar por nombre o teléfono..."
        className="mb-4 w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-black"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        />
      <ClienteList
        clientes={filteredClientes}
        onEdit={setEditingCliente}
        onDelete={handleDelete}
      />
    </div>
  );
}