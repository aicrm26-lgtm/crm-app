export interface Cliente {
  id: string;
  nombre: string;
  telefono: string;
  email?: string;
  direccion?: string;

  documento_frontal_url?: string;
  documento_trasero_url?: string;

  createdAt: string;
}

export interface Referencia {
  id: string;
  cliente_id: string;
  nombre: string;
  telefono: string;
}