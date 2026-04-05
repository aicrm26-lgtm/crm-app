export interface Deuda {
  id: string;
  cliente_id: string;

  monto: number;
  saldo: number;

  fecha: string;
  fechaVencimiento?: string;

  estado: "pendiente" | "pagado";

  descripcion?: string;

  createdAt: string;
}