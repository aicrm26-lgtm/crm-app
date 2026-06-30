"use client";

import { useEffect, useState } from "react";
import { clienteService } from "@/services/cliente.service";
import { Cliente } from "@/types/cliente";
import ClienteForm from "@/components/clientes/cliente-form";
import ClienteList from "@/components/clientes/cliente-list";
import CobradorClienteList from "@/components/clientes/cobrador-cliente-list";
import { useUser } from "@/hooks/useUser";

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const { user, perfil, loading } = useUser();

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };
  const esCobrador = perfil?.rol === "cobrador";

  const filteredClientes = clientes.filter((cliente) =>
    cliente.nombre.toLowerCase().includes(search.toLowerCase()) ||
    cliente.telefono.includes(search) ||
    (cliente.cedula || "").includes(search)
  );

  useEffect(() => {
    if (!user) return;
    loadClientes();
  }, [user, loading]);

  const loadClientes = async () => {
    const data = await clienteService.getAll();
    setClientes([...data]);
  };

  const handleSubmit = async (data: any) => {
    try {
      if (editingCliente) {
        await clienteService.update(editingCliente.id, data);
        setEditingCliente(null);
        showToast("Cliente actualizado correctamente");
      } else {
        await clienteService.create(data);
        showToast("Cliente creado correctamente");
      }
      await loadClientes();
      setShowForm(false);
    } catch (err: any) {
      alert(err?.message || "Error guardando cliente");
    }
  };

  const handleDelete = async (id: string) => {
    await clienteService.delete(id);
    loadClientes();
  };

  const abrirNuevo = () => { setEditingCliente(null); setShowForm(true); };
  const cerrar = () => { setShowForm(false); setEditingCliente(null); };

  if (loading) return null;
  if (!user) return null;

  return (
    <div className="p-6 space-y-6">

      {/* Header con vida */}
      <div className="relative rounded-2xl overflow-hidden border border-blue-900/40 bg-gradient-to-br from-[#071222] via-[#0a1a35] to-[#060f1e] p-8">
        {/* Glow decorativo */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-64 h-32 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative text-center">
          <p className="text-blue-400/60 text-xs font-semibold uppercase tracking-widest mb-1">Lion Heart Capital</p>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">Clientes</h1>
          <p className="text-blue-300/50 text-sm mt-2">
            <span className="text-blue-400 font-bold">{clientes.length}</span> clientes registrados
          </p>
        </div>
        {/* Botón nuevo */}
        <button
          onClick={abrirNuevo}
          className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors shadow-lg shadow-blue-900/40"
        >
          + Nuevo cliente
        </button>
      </div>

      {/* Buscador */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400/60 text-sm">🔍</span>
        <input
          type="text"
          placeholder="Buscar por nombre, cédula o teléfono..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#071222] border border-blue-900/60 text-white placeholder-blue-400/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all text-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Lista */}
      {esCobrador ? (
        <CobradorClienteList
          clientes={clientes}
          search={search}
          onEdit={(c) => { setEditingCliente(c); setShowForm(true); }}
        />
      ) : (
        <ClienteList
          clientes={filteredClientes}
          onEdit={(c) => { setEditingCliente(c); setShowForm(true); }}
          onDelete={handleDelete}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl shadow-emerald-900/40 animate-fade-in">
          <span className="text-lg">✓</span>
          <span className="font-medium text-sm">{toast}</span>
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <ClienteForm
          onSubmit={handleSubmit}
          onClose={cerrar}
          editingCliente={editingCliente}
        />
      )}
    </div>
  );
}
