export interface VentaItem {
  producto_id: string;
  cantidad: number;
  precio: number;
}

export interface VentaPayload {
  clienteId: string;
  tipo: "contado" | "credito";
  total: number;
  items: VentaItem[];

  // crédito (opcional)
  cuotas?: number;
  frecuencia?: string;
  valorCuota?: number;
}