export interface Cuota {
  id: string;
  venta_id: string;
  numero: number;
  monto: number;
  fecha_vencimiento: string;
  estado: "pendiente" | "pagado";
}

export interface VentaDeuda {
  id: string;
  cliente_nombre: string;
  total: number;
  saldo: number;
  cuotas: Cuota[];
}