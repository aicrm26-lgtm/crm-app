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
 const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadClientes();
    }, []);

    useEffect(() => {
  if (editingCliente) {
    setShowForm(true);
  }
}, [editingCliente]);

    const loadClientes = async () => {
    const data = await clienteService.getAll();
    setClientes([...data]); // 🔥 clave
    };

  const handleSubmit = async (data: any) => {
  try {
    if (editingCliente) {
      await clienteService.update(editingCliente.id, data);
      setEditingCliente(null);
    } else {
      await clienteService.create(data);
    }

    await loadClientes();
    setShowForm(false);
  } catch (err: any) {
  console.error("ERROR FRONT FULL:", err);
  console.error("ERROR MESSAGE:", err?.message);
  console.error("ERROR DETAILS:", err?.details);
  console.error("ERROR HINT:", err?.hint);

  alert(err?.message || "Error creando cliente");
}
};

  const handleDelete = async (id: string) => {
    await clienteService.delete(id);
    loadClientes();
  };

  return (
    <div className="p-6">
      <button
        onClick={() => setShowForm(!showForm)}
        className="mb-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
      >
        {showForm ? "Cerrar" : "➕ Añadir cliente"}
      </button>
      <h1 className="text-4xl font-bold mb-4 text-black">
        Gestión de Clientes
        </h1>

      {showForm && (
          <ClienteForm
            onSubmit={handleSubmit}
            editingCliente={editingCliente}
          />
        )}

        <input
        type="text"
        placeholder="Buscar por nombre o teléfono..."
        className="mb-4 w-full p-2 rounded input-neon"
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