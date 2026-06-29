"use client";

interface Props {
  venta: any;
  onClose: () => void;
  onAbonar: (cuota: any) => void;
}


export default function DeudaDetalleModal({ venta, onClose, onAbonar }: Props) {
  return (
    <div className="fixed inset-0 bg-black/70 flex justify-center items-center">
      <div className="bg-[#020617] border border-blue-900 rounded-xl p-6 w-full max-w-lg">

       <h2 className="text-xl font-bold mb-4">
        {venta.numero_factura} - {venta.cliente_nombre}
      </h2>

       <div className="space-y-2 max-h-[300px] overflow-y-auto">
          {venta.cuotas?.map((c: any) => {

            const pagado = c.pagos?.reduce(
              (acc: number, p: any) => acc + p.monto,
              0
            ) || 0;

            return (
              <div
                key={`${c.id ?? "cuota"}-${c.fecha_vencimiento}`}
                className="flex justify-between items-center border-b border-blue-900 py-2"
              >
                <div>
                  #{c.numero} - {new Date(c.fecha_vencimiento).toLocaleDateString()}
                  <br />
                  <span className="text-sm text-gray-400">
                    ${pagado} / ${c.monto}
                  </span>
                </div>

                {c.estado === "pendiente" ? (
                  <button
                    onClick={() => onAbonar(c)}
                    className="bg-green-600 px-2 py-1 rounded"
                  >
                    Abonar
                  </button>
                ) : (
                  <span className="text-green-400">Pagado</span>
                )}
              </div>
            );
          })}
        </div>

         <h3 className="mt-4 font-bold">Productos</h3>

            <div className="space-y-2 mt-2">
            {(venta.items || venta.venta_items || []).map((item: any, i: number) => (
                <div
                key={`${item.producto_id}-${i}`}
                className="flex justify-between border-b border-blue-900 py-1"
                >
                <span>{item.productos?.nombre}</span>
                <span>
                    {item.cantidad} x ${item.precio}
                </span>
                </div>
            ))}
            </div>

        

        <button
          onClick={onClose}
          className="mt-4 text-red-400"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}