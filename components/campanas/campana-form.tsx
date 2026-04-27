"use client";

import { useState } from "react";

interface Props {
  onCreate: (data: any) => void;
  clientesSeleccionados: string[];
}

export default function CampanaForm({ onCreate, clientesSeleccionados }: Props) {
  const [nombre, setNombre] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [tipo, setTipo] = useState("cobro");
  const [canal, setCanal] = useState("whatsapp");
  

  return (
    <div className="border border-blue-900 p-4 rounded-xl">
      <h2 className="font-bold mb-2">Nueva campaña</h2>

      <select
        value={canal}
        onChange={(e) => setCanal(e.target.value)}
        className="input-neon w-full mb-2"
        >
        <option value="whatsapp">WhatsApp</option>
        <option value="sms">SMS</option>
        <option value="llamada">Llamada</option>
        </select>

      <input
        placeholder=" Nombre de la campaña (ej: Cobro cartera abril)"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        className="input-neon w-full mb-2 placeholder:text-gray-400 text-white"
      />

      <textarea
        placeholder="Mensaje que recibirá el cliente (ej: Hola, tienes un saldo pendiente...)" 
        value={mensaje}
        onChange={(e) => setMensaje(e.target.value)}
        className="input-neon w-full mb-2 placeholder:text-gray-400 text-white"
      />

      <select
        value={tipo}
        onChange={(e) => setTipo(e.target.value)}
        className="input-neon w-full mb-2"
      >
        <option value="cobro">Cobro</option>
        <option value="promo">Promoción</option>
      </select>

      <button
        onClick={() => onCreate({ nombre, mensaje, tipo, canal,clientes: clientesSeleccionados })}
        className="bg-blue-600 px-4 py-2 rounded"
      >
        Crear
      </button>
    </div>
  );
}