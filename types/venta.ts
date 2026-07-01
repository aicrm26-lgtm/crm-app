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
  fechaInicio?: string;

  sucursal_id?: string;
  punto_venta_id?: string;
  foto_entrega_url?: string;
}