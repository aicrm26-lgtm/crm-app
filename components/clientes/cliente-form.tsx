"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

interface Props {
  onSubmit: (data: any) => void;
  onClose: () => void;
  editingCliente?: any;
  initialCedula?: string;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold text-blue-300/70 uppercase tracking-wider">{label}</label>
      {children}
    </div>
  );
}

const inputCls = "w-full px-3 py-2.5 rounded-xl bg-[#0a1628] border border-blue-900/60 text-white placeholder-blue-400/30 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all text-sm";

export default function ClienteForm({ onSubmit, onClose, editingCliente, initialCedula }: Props) {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [direccion, setDireccion] = useState("");
  const [cedula, setCedula] = useState(initialCedula || "");
  const [ref1Nombre, setRef1Nombre] = useState("");
  const [ref1Telefono, setRef1Telefono] = useState("");
  const [ref2Nombre, setRef2Nombre] = useState("");
  const [ref2Telefono, setRef2Telefono] = useState("");
  const [docFrontal, setDocFrontal] = useState<File | null>(null);
  const [docTrasero, setDocTrasero] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(Date.now());
  const [docFrontalUrl, setDocFrontalUrl] = useState("");
  const [docTraseroUrl, setDocTraseroUrl] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (editingCliente) {
      setNombre(editingCliente.nombre);
      setTelefono(editingCliente.telefono);
      setEmail(editingCliente.email || "");
      setDireccion(editingCliente.direccion || "");
      setCedula(editingCliente.cedula || "");
      const refs = editingCliente.referencias || [];
      setRef1Nombre(refs[0]?.nombre || "");
      setRef1Telefono(refs[0]?.telefono || "");
      setRef2Nombre(refs[1]?.nombre || "");
      setRef2Telefono(refs[1]?.telefono || "");
      setDocFrontalUrl(editingCliente.documento_frontal_url || "");
      setDocTraseroUrl(editingCliente.documento_trasero_url || "");
    }
  }, [editingCliente]);

  const uploadFile = async (file: File) => {
    const fileName = `${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("documentos").upload(fileName, file);
    if (error) throw error;
    const { data: publicUrl } = supabase.storage.from("documentos").getPublicUrl(fileName);
    return publicUrl.publicUrl;
  };

  const deleteFile = async (url: string) => {
    if (!url) return;
    try {
      const path = url.split("/documentos/")[1];
      if (path) await supabase.storage.from("documentos").remove([path]);
    } catch (err) {
      console.error("Error eliminando archivo:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    try {
      let nuevaFrontalUrl = docFrontalUrl;
      let nuevaTraseroUrl = docTraseroUrl;
      if (docFrontal) { await deleteFile(docFrontalUrl); nuevaFrontalUrl = await uploadFile(docFrontal); }
      if (docTrasero) { await deleteFile(docTraseroUrl); nuevaTraseroUrl = await uploadFile(docTrasero); }
      onSubmit({
        cedula, nombre, telefono, email, direccion,
        documento_frontal_url: nuevaFrontalUrl,
        documento_trasero_url: nuevaTraseroUrl,
        referencias: [
          { nombre: ref1Nombre, telefono: ref1Telefono },
          { nombre: ref2Nombre, telefono: ref2Telefono },
        ].filter(ref => ref.nombre && ref.telefono),
      });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#060f1e] border border-blue-900/60 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl shadow-blue-950/60">

        {/* Header modal */}
        <div className="sticky top-0 bg-[#060f1e] border-b border-blue-900/40 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-white font-bold text-lg">
              {editingCliente ? "Editar cliente" : "Nuevo cliente"}
            </h2>
            <p className="text-blue-300/50 text-xs mt-0.5">
              {editingCliente ? "Modifica los datos del cliente" : "Completa los datos para registrar al cliente"}
            </p>
          </div>
          <button onClick={onClose} className="text-blue-400/60 hover:text-white transition-colors text-xl leading-none">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">

          {/* Datos personales */}
          <div>
            <p className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-3">Datos personales</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Cédula">
                <input className={inputCls} placeholder="Ej: 1234567890" value={cedula} onChange={(e) => setCedula(e.target.value)} required />
              </Field>
              <Field label="Nombre completo">
                <input className={inputCls} placeholder="Ej: Juan Pérez" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
              </Field>
              <Field label="Teléfono">
                <input className={inputCls} placeholder="Ej: 3001234567" value={telefono} onChange={(e) => setTelefono(e.target.value)} required />
              </Field>
              <Field label="Email (opcional)">
                <input className={inputCls} placeholder="Ej: juan@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </Field>
            </div>
          </div>

          {/* Dirección */}
          <div>
            <p className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-3">Dirección</p>
            <Field label="Dirección">
              <input className={inputCls} placeholder="Ej: Calle 10 #5-20, Marinilla" value={direccion} onChange={(e) => setDireccion(e.target.value)} required />
            </Field>
          </div>

          {/* Referencias */}
          <div>
            <p className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-3">Referencias</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nombre referencia 1">
                <input className={inputCls} placeholder="Nombre" value={ref1Nombre} onChange={(e) => setRef1Nombre(e.target.value)} />
              </Field>
              <Field label="Teléfono referencia 1">
                <input className={inputCls} placeholder="Teléfono" value={ref1Telefono} onChange={(e) => setRef1Telefono(e.target.value)} />
              </Field>
              <Field label="Nombre referencia 2">
                <input className={inputCls} placeholder="Nombre" value={ref2Nombre} onChange={(e) => setRef2Nombre(e.target.value)} />
              </Field>
              <Field label="Teléfono referencia 2">
                <input className={inputCls} placeholder="Teléfono" value={ref2Telefono} onChange={(e) => setRef2Telefono(e.target.value)} />
              </Field>
            </div>
          </div>

          {/* Documentos */}
          <div>
            <p className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-3">Documentos de identidad</p>
            <div className="grid grid-cols-2 gap-4">
              {/* Frontal */}
              <div className="space-y-2">
                <p className="text-xs text-blue-300/60">Documento frontal</p>
                <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-blue-900/60 bg-[#0a1628] cursor-pointer hover:border-blue-500 transition-all text-sm text-blue-300">
                  <span>📎</span> {docFrontal ? docFrontal.name : "Subir imagen"}
                  <input key={fileKey} type="file" accept="image/*" className="hidden" onChange={(e) => setDocFrontal(e.target.files?.[0] || null)} />
                </label>
                {(docFrontal || docFrontalUrl) && (
                  <img src={docFrontal ? URL.createObjectURL(docFrontal) : docFrontalUrl} className="w-full h-24 object-cover rounded-xl border border-blue-900/40" />
                )}
              </div>
              {/* Trasero */}
              <div className="space-y-2">
                <p className="text-xs text-blue-300/60">Documento trasero</p>
                <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-blue-900/60 bg-[#0a1628] cursor-pointer hover:border-blue-500 transition-all text-sm text-blue-300">
                  <span>📎</span> {docTrasero ? docTrasero.name : "Subir imagen"}
                  <input key={fileKey + "2"} type="file" accept="image/*" className="hidden" onChange={(e) => setDocTrasero(e.target.files?.[0] || null)} />
                </label>
                {(docTrasero || docTraseroUrl) && (
                  <img src={docTrasero ? URL.createObjectURL(docTrasero) : docTraseroUrl} className="w-full h-24 object-cover rounded-xl border border-blue-900/40" />
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-blue-900/60 text-blue-300 hover:bg-blue-900/20 text-sm font-semibold transition-all">
              Cancelar
            </button>
            <button type="submit" disabled={guardando} className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold transition-colors disabled:opacity-50">
              {guardando ? "Guardando..." : editingCliente ? "Guardar cambios" : "Crear cliente"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
