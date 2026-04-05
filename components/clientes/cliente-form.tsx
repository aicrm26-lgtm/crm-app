"use client";

import { useState, useEffect } from "react";

interface Props {
  onSubmit: (data: any) => void;
  editingCliente?: any;
}

export default function ClienteForm({ onSubmit, editingCliente }: Props) {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (editingCliente) {
      setNombre(editingCliente.nombre);
      setTelefono(editingCliente.telefono);
      setEmail(editingCliente.email || "");
    }
  }, [editingCliente]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    onSubmit({ nombre, telefono, email });

    setNombre("");
    setTelefono("");
    setEmail("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-4 rounded shadow mb-6 space-y-3"
    >
      <input
        type="text"
        placeholder="Nombre"
        className="w-full border p-2 rounded"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        required
      />

      <input
        type="text"
        placeholder="Teléfono"
        className="w-full border p-2 rounded"
        value={telefono}
        onChange={(e) => setTelefono(e.target.value)}
        required
      />

      <input
        type="email"
        placeholder="Email"
        className="w-full border p-2 rounded"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <button className="bg-black text-white px-4 py-2 rounded">
        {editingCliente ? "Actualizar" : "Crear"}
      </button>
    </form>
  );
}