# Manual de uso — CRM Lion Heart Capital

---

## Primeros pasos (solo Superadmin)

Antes de que cualquier persona pueda usar el sistema, el superadmin debe configurar la estructura base en este orden:

1. **Configuración → Sucursales** → crear la(s) sucursal(es) del negocio
2. **Configuración → Puntos de venta** → crear los puntos de venta dentro de cada sucursal
3. **Miembros** → crear los usuarios (vendedores y cobradores) asignándoles sucursal y punto de venta
4. **Inventario → Productos** → agregar los productos con precio y stock
5. **Inventario → Enviar inventario** → enviar productos al punto de venta del vendedor

---

## Rol: Superadmin

Tiene acceso total al sistema. Ve todo sin restricción de sucursal.

### Miembros
- Crear usuarios con rol **vendedor** o **cobrador**
- Asignar sucursal y punto de venta a cada uno
- Cambiar contraseña cuando sea necesario
- Activar o desactivar usuarios

### Inventario
- **Enviar inventario**: selecciona sucursal → punto de venta → productos con cantidad → Enviar
- Puede crear productos nuevos directamente desde el formulario de envío
- **Historial de envíos**: ve todos los envíos y quién los confirmó

### Clientes
- Ve todos los clientes de todas las sucursales
- Puede crear, editar y eliminar clientes
- Al hacer clic en el ícono 👁 ve el detalle del cliente con fotos de cédula y referencias

### Facturas
- **Nueva factura**: busca al cliente por cédula, teléfono o número de factura → selecciona tipo (contado/crédito) → agrega productos → opcionalmente toma foto de entrega → Finalizar
- Para crédito: configura número de cuotas y frecuencia (quincenal/mensual)
- **Estado/Deudas**: ve todas las facturas activas, puede registrar abonos y ver el detalle de cada una
- Filtros: Crédito / Contado / Todos

### Caja
- **Ventas contado**: ve todas las ventas de contado pendientes de entrega, puede marcarlas como entregadas
- **Caja cobradores**: ve cuánto efectivo tiene acumulado cada cobrador, registra la recepción cuando el cobrador entrega el dinero

### Reportes
- **Ventas por periodo**: total vendido, desglose contado/crédito, detalle por factura
- **Recaudos**: total cobrado, efectivo vs transferencia, detalle por cobro
- **Ventas por producto**: qué productos se venden más, stock actual, ingresos por producto
- Todos los reportes tienen filtros de fecha, sucursal, punto de venta y vendedor

### Campañas
- Crear campañas para contactar clientes con cuotas pendientes
- Canales: llamada, WhatsApp, mensaje de texto
- Ver historial de campañas enviadas

---

## Rol: Vendedor

Accede a su propio inventario, clientes y ventas. No ve otras sucursales.

### Al iniciar sesión
- Si tiene un **inventario pendiente por confirmar**, el sistema lo lleva directamente a confirmarlo antes de poder hacer cualquier otra cosa

### Inventario
- **Recibir inventario**: cuando el superadmin le envía productos, aparecen aquí para confirmar recepción
- **Mis productos**: lista de productos disponibles para vender (solo los que le han enviado)

### Clientes
- Crear clientes nuevos con cédula, teléfono, dirección, referencias y fotos de documento
- Ver y editar sus propios clientes

### Facturas — Nueva venta
1. Ir a **Facturas → Nueva factura**
2. Buscar cliente por cédula o teléfono (si no existe, crearlo desde ahí)
3. Seleccionar tipo: **Contado** o **Crédito**
4. Agregar productos del carrito
5. Opcional: tomar foto del cliente recibiendo el producto
6. Para contado: clic en **Finalizar venta**
7. Para crédito: configurar cuotas → **Confirmar crédito**

### Dashboard
- Ve sus métricas de ventas, gráfica y alertas de deudas

### Caja
- Ve sus ventas de contado pendientes de entregar al superadmin

---

## Rol: Cobrador

Se enfoca en el cobro de cuotas. No puede vender ni acceder a inventario.

### Clientes
- Ve los clientes que le corresponden
- Puede editar información de contacto

### Cobros (menú: Facturas)
- Ve todas las deudas activas de sus clientes
- **Filtros**: Crédito / Contado / Todos
- **KPIs**: Por cobrar / Cobrado / En mora / Al día (visibles solo para cobrador)

#### Para registrar un pago:
1. Buscar al cliente en la tabla
2. Clic en **Abonar** → aparece el modal de pago
3. Ingresar el monto (puede ser exacto o mayor — el excedente se aplica a la siguiente cuota)
4. Seleccionar método: **Efectivo** o **Transferencia**
5. Clic en **Confirmar $X**
6. El sistema redistribuye automáticamente las cuotas restantes si el pago fue mayor

#### Ver detalle de una venta:
- Clic en **Detalle** → muestra todas las cuotas con su estado, lo pagado en cada una y la foto de entrega

### Mi Caja
- Ve cuánto efectivo tiene acumulado que no ha entregado aún
- Historial de todos sus cobros en efectivo
- Historial de liquidaciones (entregas al superadmin)

### Campañas
- Puede ver y gestionar campañas de cobro asignadas

---

## Flujo completo de ejemplo

```
Superadmin crea sucursal → crea punto de venta → crea vendedor y cobrador
       ↓
Superadmin agrega productos → envía inventario al vendedor
       ↓
Vendedor confirma recepción → productos aparecen en "Mis productos"
       ↓
Vendedor busca cliente → crea venta a crédito (12 cuotas) → toma foto de entrega
       ↓
Cobrador visita al cliente → registra abono en efectivo
       ↓
Cobrador entrega el efectivo al superadmin
       ↓
Superadmin lo registra en Caja → Caja cobradores → Recibir efectivo
```

---

## Acceso al sistema

URL: **[URL del sistema]**

| Rol | Qué puede hacer |
|-----|----------------|
| Superadmin | Todo |
| Vendedor | Inventario propio, clientes propios, ventas, dashboard, caja contado |
| Cobrador | Clientes, cobros, campañas, mi caja |

---

*Para soporte o dudas contactar al administrador del sistema.*
