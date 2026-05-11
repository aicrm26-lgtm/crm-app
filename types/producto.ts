// types/producto.ts
export interface Producto {
  id: string;
  nombre: string;
  precio: number;
  stock: number;
  categoria?: string;
  imagen_url?: string;
  created_at: string;
  sucursal_id?: string;
}