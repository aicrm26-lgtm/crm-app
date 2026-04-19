export interface Pago {
  id: string;
  venta_id: string;
  cuota_id: string; // 🔥 nuevo
  monto: number;
  metodo: string; // 🔥 nuevo
  fecha: string;
  createdAt: string;
}