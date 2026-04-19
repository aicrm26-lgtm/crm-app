"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

interface Props {
  onSubmit: (data: any) => void;
  editingCliente?: any;
}

export default function ClienteForm({ onSubmit, editingCliente }: Props) {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [direccion, setDireccion] = useState("");
  const [cedula, setCedula] = useState("");

  const [ref1Nombre, setRef1Nombre] = useState("");
  const [ref1Telefono, setRef1Telefono] = useState("");

  const [ref2Nombre, setRef2Nombre] = useState("");
  const [ref2Telefono, setRef2Telefono] = useState("");

  const [docFrontal, setDocFrontal] = useState<File | null>(null);
  const [docTrasero, setDocTrasero] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(Date.now());

  useEffect(() => {
    if (editingCliente) {
      setNombre(editingCliente.nombre);
      setTelefono(editingCliente.telefono);
      setEmail(editingCliente.email || "");
      setDireccion(editingCliente.direccion || "");
      setCedula(editingCliente.cedula || "");
    }
  }, [editingCliente]);

  const uploadFile = async (file: File) => {
    const fileName = `${Date.now()}-${file.name}`;

    const { data, error } = await supabase.storage
      .from("documentos")
      .upload(fileName, file);

    if (error) throw error;

    const { data: publicUrl } = supabase.storage
      .from("documentos")
      .getPublicUrl(fileName);

    return publicUrl.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let docFrontalUrl = "";
    let docTraseroUrl = "";

    if (docFrontal) {
      docFrontalUrl = await uploadFile(docFrontal);
    }

    if (docTrasero) {
      docTraseroUrl = await uploadFile(docTrasero);
    }

    onSubmit({
      cedula,
      nombre,
      telefono,
      email,
      direccion,
      documento_frontal_url: docFrontalUrl,
      documento_trasero_url: docTraseroUrl,

      referencias: [
        { nombre: ref1Nombre, telefono: ref1Telefono },
        { nombre: ref2Nombre, telefono: ref2Telefono },
      ],
    });

    // reset
    setNombre("");
    setTelefono("");
    setEmail("");
    setDireccion("");

    setRef1Nombre("");
    setRef1Telefono("");
    setRef2Nombre("");
    setRef2Telefono("");

    setDocFrontal(null);
    setDocTrasero(null);

    setFileKey(Date.now());
  };

  return (
    <form className="bg-[#020617] border border-blue-900 text-white p-4 rounded shadow mb-6 space-y-3" onSubmit={handleSubmit}>
      {/* 👤 DATOS PERSONALES */}
    <h3 className="font-bold text-lg">👤 Datos personales</h3>

  
       
        <input className="w-full border p-2 rounded" placeholder="Cedula" value={cedula}
          onChange={(e) => setCedula(e.target.value)} required/>
     
      <input placeholder="Nombre" className="w-full border p-2 rounded"
        value={nombre} onChange={(e) => setNombre(e.target.value)} required />

      <input placeholder="Teléfono" className="w-full border p-2 rounded"
        value={telefono} onChange={(e) => setTelefono(e.target.value)} required />

      <input placeholder="Email" className="w-full border p-2 rounded"
        value={email} onChange={(e) => setEmail(e.target.value)} />

      {/* 📍 DIRECCIÓN */}
      <h3 className="font-bold text-lg mt-4">📍 Dirección</h3>

      <input placeholder="Dirección" className="w-full border p-2 rounded"
        value={direccion} onChange={(e) => setDireccion(e.target.value)} required />

      {/* REFERENCIAS */}
      <h3 className="font-bold">Referencias</h3>

      <input placeholder="Nombre referencia 1" className="w-full border p-2 rounded"
        value={ref1Nombre} onChange={(e) => setRef1Nombre(e.target.value)} required />

      <input placeholder="Teléfono referencia 1" className="w-full border p-2 rounded"
        value={ref1Telefono} onChange={(e) => setRef1Telefono(e.target.value)} required />

      <input placeholder="Nombre referencia 2" className="w-full border p-2 rounded"
        value={ref2Nombre} onChange={(e) => setRef2Nombre(e.target.value)} required />

      <input placeholder="Teléfono referencia 2" className="w-full border p-2 rounded"
        value={ref2Telefono} onChange={(e) => setRef2Telefono(e.target.value)} required />

      {/* DOCUMENTOS */}
      <h3 className="font-bold text-lg">🪪 Documentos</h3>

      {/* DOCUMENTO FRONTAL */}
      <label className="block">
        <span className="text-sm font-medium">Documento frontal</span>

    <div className="mt-2 flex items-center gap-3">
      <label className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-700">
      Subir imagen
      <input
        key={fileKey}
        type="file"
        className="hidden"
        onChange={(e) => setDocFrontal(e.target.files?.[0] || null)}
      />
    </label>

    {docFrontal && (
      <span className="text-sm text-gray-600">
        {docFrontal.name}
      </span>
    )}
  </div>

  {/* 👇 PREVIEW */}
  {docFrontal && (
    <img
      src={URL.createObjectURL(docFrontal)}
      className="w-32 mt-2 rounded"
    />
  )}
</label>

{/* DOCUMENTO TRASERO */}
<label className="block">
  <span className="text-sm font-medium">Documento trasero</span>

  <div className="mt-2 flex items-center gap-3">
    <label className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-700">
      Subir imagen
      <input
        key={fileKey + "2"}
        type="file"
        className="hidden"
        onChange={(e) => setDocTrasero(e.target.files?.[0] || null)}
      />
    </label>

    {docTrasero && (
      <span className="text-sm text-gray-600">
        {docTrasero.name}
      </span>
      )}
    </div>

    {/* 👇 PREVIEW */}
    {docTrasero && (
      <img
        src={URL.createObjectURL(docTrasero)}
        className="w-32 mt-2 rounded"
      />
    )}
  </label>

      <button className="bg-black text-white px-4 py-2 rounded">
        Guardar cliente
      </button>
    </form>
  );
}