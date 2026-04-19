export interface Campana {
  id: string;
  nombre: string;
  mensaje: string;
  tipo: "cobro" | "promo";
  estado: "borrador" | "enviada";
  created_at: string;
}

export interface Envio {
  id: string;
  cliente_id: string;
  campana_id: string;
  estado: "pendiente" | "enviado" | "fallido";
  canal: "whatsapp" | "sms";
}