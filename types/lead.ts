export type LeadEstado =
  | "pendiente"
  | "contactado"
  | "no_responde"
  | "promesa_pago"
  | "pagado";

export const LEAD_ESTADOS: { value: LeadEstado; label: string }[] = [
  { value: "pendiente", label: "Pendiente" },
  { value: "contactado", label: "Contactado" },
  { value: "no_responde", label: "No responde" },
  { value: "promesa_pago", label: "Promesa de pago" },
  { value: "pagado", label: "Pagado" },
];