import { Cliente } from "@/types/cliente";

let clientes: Cliente[] = [];

export const clienteService = {
  getAll: async (): Promise<Cliente[]> => {
    return clientes;
  },

  create: async (data: Omit<Cliente, "id" | "createdAt">) => {
    const newCliente: Cliente = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...data,
    };

    clientes.push(newCliente);

    return newCliente;
  },

  delete: async (id: string) => {
    clientes = clientes.filter((c) => c.id !== id);
 },

    update: async (id: string, data: Partial<Cliente>) => {
    clientes = clientes.map((c) =>
        c.id === id ? { ...c, ...data } : c
    );
},
};