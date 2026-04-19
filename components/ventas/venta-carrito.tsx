"use client";

interface Item {
  id: string;
  nombre: string;
  precio: number;
  cantidad: number;
}

interface Props {
  items: Item[];
  setItems: (items: Item[]) => void;
  total: number;
  onFinalizar: () => void;
}

export default function VentaCarrito({
  items,
  setItems,
  total,
  onFinalizar,
}: Props) {
  const aumentar = (item: Item) => {
    setItems(
      items.map((it) =>
        it.id === item.id ? { ...it, cantidad: it.cantidad + 1 } : it
      )
    );
  };

  const disminuir = (item: Item) => {
    setItems(
      items.map((it) =>
        it.id === item.id
          ? { ...it, cantidad: Math.max(1, it.cantidad - 1) }
          : it
      )
    );
  };

  const eliminar = (item: Item) => {
    setItems(items.filter((it) => it.id !== item.id));
  };

  return (
    <div className="mt-4">
      <h2 className="text-xl font-bold mb-2">Carrito</h2>

      {items.length === 0 && <p>No hay productos</p>}

      {items.map((item) => (
        <div
          key={item.id}
          className="flex justify-between items-center border-b border-blue-900 py-2"
        >
          <div>
            {item.nombre} - ${item.precio}
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => disminuir(item)}>➖</button>
            <span>{item.cantidad}</span>
            <button onClick={() => aumentar(item)}>➕</button>
            <button
              onClick={() => eliminar(item)}
              className="text-red-400"
            >
              ❌
            </button>
          </div>
        </div>
      ))}

      {items.length > 0 && (
        <>
          <h2 className="mt-4 text-lg font-bold">Total: ${total}</h2>

          <button
            onClick={onFinalizar}
            className="mt-3 bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700"
          >
            Finalizar venta
          </button>
        </>
      )}
    </div>
  );
}