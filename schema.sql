-- ============================================================
-- LION HEART CAPITAL — Schema completo
-- Pegar en Supabase SQL Editor del proyecto nuevo
-- ============================================================

-- Extensiones
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Secuencia para número de factura
CREATE SEQUENCE IF NOT EXISTS factura_seq START 1;

-- Función número de factura
CREATE OR REPLACE FUNCTION generar_numero_factura()
RETURNS text LANGUAGE plpgsql AS $$
DECLARE
  next_num int;
BEGIN
  next_num := nextval('factura_seq');
  RETURN 'FAC-' || lpad(next_num::text, 6, '0');
END;
$$;

-- ============================================================
-- TABLAS BASE (sin dependencias)
-- ============================================================

CREATE TABLE IF NOT EXISTS sucursales (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS puntos_venta (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre text NOT NULL,
  sucursal_id uuid REFERENCES sucursales(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS usuarios (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_id uuid UNIQUE,
  nombre text,
  email text,
  rol text NOT NULL DEFAULT 'vendedor',
  sucursal_id uuid REFERENCES sucursales(id) ON DELETE SET NULL,
  punto_venta_id uuid REFERENCES puntos_venta(id) ON DELETE SET NULL,
  activo boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS categorias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS clientes (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre text NOT NULL,
  telefono text NOT NULL,
  email text,
  cedula text,
  direccion text,
  documento_frontal_url text,
  documento_trasero_url text,
  created_by uuid REFERENCES usuarios(id) ON DELETE SET NULL,
  sucursal_id uuid REFERENCES sucursales(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS referencias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id uuid NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
  nombre text NOT NULL,
  telefono text NOT NULL
);

CREATE TABLE IF NOT EXISTS productos (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre text NOT NULL,
  precio numeric NOT NULL,
  stock integer NOT NULL DEFAULT 0,
  categoria text,
  imagen_url text,
  sucursal_id uuid REFERENCES sucursales(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ============================================================
-- VENTAS
-- ============================================================

CREATE TABLE IF NOT EXISTS ventas (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  numero_factura text DEFAULT generar_numero_factura(),
  cliente_id uuid REFERENCES clientes(id) ON DELETE SET NULL,
  tipo text NOT NULL CHECK (tipo IN ('contado','credito')),
  total numeric NOT NULL,
  saldo numeric NOT NULL DEFAULT 0,
  estado text DEFAULT 'pendiente',
  estado_caja text DEFAULT 'pendiente',
  foto_entrega_url text,
  sucursal_id uuid REFERENCES sucursales(id) ON DELETE SET NULL,
  punto_venta_id uuid REFERENCES puntos_venta(id) ON DELETE SET NULL,
  vendedor_id uuid,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS venta_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  venta_id uuid NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
  producto_id uuid REFERENCES productos(id) ON DELETE SET NULL,
  cantidad integer NOT NULL,
  precio numeric NOT NULL
);

CREATE TABLE IF NOT EXISTS cuotas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  venta_id uuid REFERENCES ventas(id) ON DELETE CASCADE,
  numero numeric,
  monto numeric,
  fecha_vencimiento date,
  estado text DEFAULT 'pendiente',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pagos (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  venta_id uuid REFERENCES ventas(id) ON DELETE CASCADE,
  cuota_id uuid REFERENCES cuotas(id) ON DELETE SET NULL,
  monto numeric NOT NULL,
  metodo text,
  fecha timestamptz,
  sucursal_id uuid REFERENCES sucursales(id) ON DELETE SET NULL,
  vendedor_id uuid,
  cobrado_por uuid REFERENCES usuarios(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ============================================================
-- INVENTARIO
-- ============================================================

CREATE TABLE IF NOT EXISTS envios_inventario (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  punto_venta_id uuid REFERENCES puntos_venta(id) ON DELETE SET NULL,
  sucursal_id uuid REFERENCES sucursales(id) ON DELETE SET NULL,
  estado text DEFAULT 'pendiente',
  notas text,
  created_by uuid,
  confirmed_by uuid REFERENCES usuarios(id) ON DELETE SET NULL,
  confirmed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS envio_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  envio_id uuid NOT NULL REFERENCES envios_inventario(id) ON DELETE CASCADE,
  producto_id uuid REFERENCES productos(id) ON DELETE SET NULL,
  cantidad integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- ============================================================
-- CAMPAÑAS Y LEADS
-- ============================================================

CREATE TABLE IF NOT EXISTS campanas (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre text,
  mensaje text,
  tipo text,
  estado text,
  canal text DEFAULT 'llamada',
  clientes jsonb DEFAULT '[]',
  sucursal_id uuid REFERENCES sucursales(id) ON DELETE SET NULL,
  vendedor_id uuid,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  cliente_id uuid REFERENCES clientes(id) ON DELETE SET NULL,
  campana_id uuid REFERENCES campanas(id) ON DELETE SET NULL,
  nombre text,
  telefono text,
  tipo text,
  estado text DEFAULT 'pendiente',
  prioridad text DEFAULT 'media',
  nota text,
  created_by uuid,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS envios (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  cliente_id uuid REFERENCES clientes(id) ON DELETE SET NULL,
  campana_id uuid REFERENCES campanas(id) ON DELETE SET NULL,
  estado text,
  canal text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS interacciones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id uuid NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
  cuota_id uuid REFERENCES cuotas(id) ON DELETE SET NULL,
  canal text NOT NULL,
  tipo text NOT NULL,
  mensaje_enviado text,
  respuesta_cliente text,
  resultado text,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS promesas_pago (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id uuid NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
  venta_id uuid REFERENCES ventas(id) ON DELETE CASCADE,
  monto numeric,
  fecha_prometida date,
  estado text DEFAULT 'pendiente',
  nota text,
  created_at timestamptz DEFAULT now()
);

-- ============================================================
-- CAJA COBRADOR
-- ============================================================

CREATE TABLE IF NOT EXISTS liquidaciones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cobrador_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  monto numeric NOT NULL,
  notas text,
  registrado_por uuid REFERENCES usuarios(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ============================================================
-- RLS — Habilitar en todas las tablas
-- ============================================================

ALTER TABLE sucursales        ENABLE ROW LEVEL SECURITY;
ALTER TABLE puntos_venta       ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios           ENABLE ROW LEVEL SECURITY;
ALTER TABLE categorias         ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes           ENABLE ROW LEVEL SECURITY;
ALTER TABLE referencias        ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos          ENABLE ROW LEVEL SECURITY;
ALTER TABLE ventas             ENABLE ROW LEVEL SECURITY;
ALTER TABLE venta_items        ENABLE ROW LEVEL SECURITY;
ALTER TABLE cuotas             ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagos              ENABLE ROW LEVEL SECURITY;
ALTER TABLE envios_inventario  ENABLE ROW LEVEL SECURITY;
ALTER TABLE envio_items        ENABLE ROW LEVEL SECURITY;
ALTER TABLE campanas           ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads              ENABLE ROW LEVEL SECURITY;
ALTER TABLE envios             ENABLE ROW LEVEL SECURITY;
ALTER TABLE interacciones      ENABLE ROW LEVEL SECURITY;
ALTER TABLE promesas_pago      ENABLE ROW LEVEL SECURITY;
ALTER TABLE liquidaciones      ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- FUNCIÓN BASE (necesaria para las políticas)
-- ============================================================

CREATE OR REPLACE FUNCTION get_mi_rol()
RETURNS text LANGUAGE sql SECURITY DEFINER AS $$
  SELECT rol FROM usuarios WHERE auth_id = auth.uid();
$$;

-- ============================================================
-- POLÍTICAS RLS (exactas del proyecto original)
-- ============================================================

-- usuarios
CREATE POLICY "usuarios_select_policy" ON usuarios FOR SELECT TO authenticated
  USING ((auth.uid() = auth_id) OR (get_mi_rol() = ANY (ARRAY['superadmin','admin'])));

-- sucursales
CREATE POLICY "sucursales_select_policy" ON sucursales FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND (u.rol = 'superadmin' OR (u.rol = ANY (ARRAY['admin','cobrador','vendedor'])) AND u.sucursal_id = sucursales.id)));
CREATE POLICY "sucursales_insert_policy" ON sucursales FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND u.rol = 'superadmin'));
CREATE POLICY "sucursales_update_policy" ON sucursales FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND u.rol = 'superadmin'));
CREATE POLICY "sucursales_delete_policy" ON sucursales FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND u.rol = 'superadmin'));

-- puntos_venta
CREATE POLICY "puntos_venta_select_policy" ON puntos_venta FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND (u.rol = 'superadmin' OR (u.rol = ANY (ARRAY['admin','cobrador','vendedor']) AND u.sucursal_id = puntos_venta.sucursal_id))));
CREATE POLICY "puntos_venta_insert_policy" ON puntos_venta FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND (u.rol = 'superadmin' OR (u.rol = 'admin' AND u.sucursal_id = puntos_venta.sucursal_id))));
CREATE POLICY "puntos_venta_update_policy" ON puntos_venta FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND (u.rol = 'superadmin' OR (u.rol = 'admin' AND u.sucursal_id = puntos_venta.sucursal_id))));
CREATE POLICY "puntos_venta_delete_policy" ON puntos_venta FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND (u.rol = 'superadmin' OR (u.rol = 'admin' AND u.sucursal_id = puntos_venta.sucursal_id))));

-- categorias
CREATE POLICY "categorias_select" ON categorias FOR SELECT TO authenticated USING (true);
CREATE POLICY "categorias_insert" ON categorias FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND u.rol = ANY (ARRAY['superadmin','admin'])));
CREATE POLICY "categorias_delete" ON categorias FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND u.rol = 'superadmin'));

-- clientes
CREATE POLICY "clientes_select_policy" ON clientes FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND (
    u.rol = 'superadmin' OR
    (u.rol = 'admin' AND u.sucursal_id = clientes.sucursal_id) OR
    (u.rol = ANY (ARRAY['vendedor','cobrador']) AND clientes.created_by = auth.uid())
  )));

-- referencias
CREATE POLICY "referencias_all" ON referencias FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- productos
CREATE POLICY "productos_select_policy" ON productos FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND (
    u.rol = 'superadmin' OR
    (u.rol = ANY (ARRAY['admin','cobrador']) AND u.sucursal_id = productos.sucursal_id) OR
    (u.rol = 'vendedor' AND u.sucursal_id = productos.sucursal_id)
  )));
CREATE POLICY "productos_insert_policy" ON productos FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND (u.rol = 'superadmin' OR (u.rol = 'admin' AND u.sucursal_id = productos.sucursal_id))));
CREATE POLICY "allow_auth_update_productos" ON productos FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "productos_update_policy" ON productos FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND (u.rol = 'superadmin' OR (u.rol = 'admin' AND u.sucursal_id = productos.sucursal_id))));
CREATE POLICY "productos_delete_policy" ON productos FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND (u.rol = 'superadmin' OR (u.rol = 'admin' AND u.sucursal_id = productos.sucursal_id))));

-- ventas
CREATE POLICY "ventas_select_policy" ON ventas FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND (
    u.rol = 'superadmin' OR
    (u.rol = ANY (ARRAY['admin','cobrador']) AND u.sucursal_id = ventas.sucursal_id) OR
    (u.rol = 'vendedor' AND u.sucursal_id = ventas.sucursal_id)
  )));
CREATE POLICY "ventas_insert_policy" ON ventas FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND (
    u.rol = 'superadmin' OR
    (u.rol = 'admin' AND ventas.sucursal_id = u.sucursal_id) OR
    (u.rol = 'vendedor' AND ventas.vendedor_id = auth.uid())
  )));
CREATE POLICY "allow_auth_update_ventas" ON ventas FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- venta_items
CREATE POLICY "venta_items_select_policy" ON venta_items FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM ventas v JOIN usuarios u ON u.auth_id = auth.uid() WHERE v.id = venta_items.venta_id AND (
    u.rol = 'superadmin' OR
    (u.rol = ANY (ARRAY['admin','cobrador']) AND u.sucursal_id = v.sucursal_id) OR
    (u.rol = 'vendedor' AND v.vendedor_id = auth.uid())
  )));
CREATE POLICY "venta_items_insert_policy" ON venta_items FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM ventas v JOIN usuarios u ON u.auth_id = auth.uid() WHERE v.id = venta_items.venta_id AND u.rol = ANY (ARRAY['superadmin','admin','vendedor'])));

-- cuotas
CREATE POLICY "cuotas_select_policy" ON cuotas FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM ventas v JOIN usuarios u ON u.auth_id = auth.uid() WHERE v.id = cuotas.venta_id AND (
    u.rol = 'superadmin' OR
    (u.rol = ANY (ARRAY['admin','cobrador']) AND v.sucursal_id = u.sucursal_id) OR
    (u.rol = 'vendedor' AND v.vendedor_id = auth.uid())
  )));
CREATE POLICY "cuotas_insert_policy" ON cuotas FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM ventas v JOIN usuarios u ON u.auth_id = auth.uid() WHERE v.id = cuotas.venta_id AND u.rol = ANY (ARRAY['superadmin','admin','cobrador','vendedor'])));
CREATE POLICY "cuotas_update_policy" ON cuotas FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM ventas v JOIN usuarios u ON u.auth_id = auth.uid() WHERE v.id = cuotas.venta_id AND (u.rol = 'superadmin' OR u.rol = ANY (ARRAY['admin','cobrador']))));

-- pagos
CREATE POLICY "pagos_select_policy" ON pagos FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND (
    u.rol = 'superadmin' OR
    (u.rol = ANY (ARRAY['admin','cobrador']) AND u.sucursal_id = pagos.sucursal_id) OR
    (u.rol = 'vendedor' AND pagos.vendedor_id = auth.uid())
  )));
CREATE POLICY "pagos_insert_policy" ON pagos FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND u.rol = ANY (ARRAY['superadmin','admin','cobrador','vendedor'])));
CREATE POLICY "pagos_update_policy" ON pagos FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM usuarios u WHERE u.auth_id = auth.uid() AND (u.rol = 'superadmin' OR u.rol = ANY (ARRAY['admin','cobrador']))));

-- envios_inventario
CREATE POLICY "allow_auth_envios" ON envios_inventario FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- envio_items
CREATE POLICY "allow_auth_envio_items" ON envio_items FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- campanas, leads, envios, interacciones, promesas_pago
CREATE POLICY "campanas_all"      ON campanas      FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "leads_all"         ON leads         FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "envios_all"        ON envios        FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "interacciones_all" ON interacciones FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "promesas_pago_all" ON promesas_pago FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- liquidaciones
CREATE POLICY "liquidaciones_select" ON liquidaciones FOR SELECT TO authenticated USING (true);
CREATE POLICY "liquidaciones_insert" ON liquidaciones FOR INSERT TO authenticated
  WITH CHECK (get_mi_rol() = ANY (ARRAY['superadmin','admin']));

-- ============================================================
-- FUNCIONES RPC (SECURITY DEFINER)
-- ============================================================

CREATE OR REPLACE FUNCTION confirmar_envio_inventario(p_envio_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_item RECORD;
  v_perfil RECORD;
  v_stock_actual integer;
BEGIN
  SELECT id, sucursal_id INTO v_perfil
  FROM usuarios WHERE auth_id = auth.uid();

  FOR v_item IN
    SELECT producto_id, cantidad FROM envio_items WHERE envio_id = p_envio_id
  LOOP
    SELECT stock INTO v_stock_actual FROM productos WHERE id = v_item.producto_id;
    UPDATE productos SET
      stock = COALESCE(v_stock_actual, 0) + v_item.cantidad,
      sucursal_id = v_perfil.sucursal_id
    WHERE id = v_item.producto_id;
  END LOOP;

  UPDATE envios_inventario SET
    estado = 'confirmado',
    confirmed_by = v_perfil.id,
    confirmed_at = now()
  WHERE id = p_envio_id;
END;
$$;

CREATE OR REPLACE FUNCTION registrar_pago_cuota(
  p_cuota_id uuid,
  p_venta_id uuid,
  p_monto numeric,
  p_metodo text,
  p_comprobante_url text DEFAULT NULL
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_sucursal_id uuid;
  v_vendedor_id uuid;
  v_cobrador_id uuid;
  v_cuota_monto numeric;
  v_total_pagado_cuota numeric;
  v_faltante numeric;
  v_nuevo_saldo numeric;
  v_cuotas_pendientes int;
  v_nuevo_valor_cuota numeric;
BEGIN
  SELECT sucursal_id, vendedor_id INTO v_sucursal_id, v_vendedor_id
  FROM ventas WHERE id = p_venta_id;

  SELECT id INTO v_cobrador_id FROM usuarios WHERE auth_id = auth.uid();

  SELECT monto INTO v_cuota_monto FROM cuotas WHERE id = p_cuota_id;

  SELECT COALESCE(SUM(monto), 0) INTO v_total_pagado_cuota
  FROM pagos WHERE cuota_id = p_cuota_id;

  v_faltante := v_cuota_monto - v_total_pagado_cuota;

  INSERT INTO pagos(cuota_id, venta_id, monto, metodo, sucursal_id, vendedor_id, cobrado_por, comprobante_url)
  VALUES (p_cuota_id, p_venta_id, p_monto, p_metodo, v_sucursal_id, v_vendedor_id, v_cobrador_id, p_comprobante_url);

  IF p_monto >= v_faltante THEN
    UPDATE cuotas SET estado = 'pagado' WHERE id = p_cuota_id;
  END IF;

  UPDATE ventas SET saldo = GREATEST(0, saldo - p_monto)
  WHERE id = p_venta_id RETURNING saldo INTO v_nuevo_saldo;

  SELECT COUNT(*) INTO v_cuotas_pendientes
  FROM cuotas WHERE venta_id = p_venta_id AND estado = 'pendiente';

  IF v_cuotas_pendientes > 0 AND v_nuevo_saldo > 0 THEN
    v_nuevo_valor_cuota := ROUND(v_nuevo_saldo / v_cuotas_pendientes);
    UPDATE cuotas SET monto = v_nuevo_valor_cuota
    WHERE venta_id = p_venta_id AND estado = 'pendiente';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION registrar_liquidacion(
  p_cobrador_id uuid,
  p_monto numeric,
  p_notas text DEFAULT NULL
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_registrado_por uuid;
BEGIN
  SELECT id INTO v_registrado_por FROM usuarios WHERE auth_id = auth.uid();
  INSERT INTO liquidaciones(cobrador_id, monto, notas, registrado_por)
  VALUES (p_cobrador_id, p_monto, p_notas, v_registrado_por);
END;
$$;

CREATE OR REPLACE FUNCTION get_caja_cobradores()
RETURNS TABLE(
  cobrador_id uuid,
  cobrador_nombre text,
  cobrador_email text,
  sucursal_id uuid,
  total_cobrado numeric,
  total_liquidado numeric,
  pendiente numeric
) LANGUAGE sql SECURITY DEFINER AS $$
  SELECT
    u.id,
    u.nombre,
    u.email,
    u.sucursal_id,
    COALESCE(SUM(p.monto) FILTER (WHERE p.metodo = 'efectivo'), 0) AS total_cobrado,
    COALESCE((SELECT SUM(l.monto) FROM liquidaciones l WHERE l.cobrador_id = u.id), 0) AS total_liquidado,
    COALESCE(SUM(p.monto) FILTER (WHERE p.metodo = 'efectivo'), 0) -
    COALESCE((SELECT SUM(l.monto) FROM liquidaciones l WHERE l.cobrador_id = u.id), 0) AS pendiente
  FROM usuarios u
  LEFT JOIN pagos p ON p.cobrado_por = u.id
  WHERE u.rol IN ('cobrador', 'vendedor')
  GROUP BY u.id, u.nombre, u.email, u.sucursal_id
  HAVING COALESCE(SUM(p.monto) FILTER (WHERE p.metodo = 'efectivo'), 0) > 0
      OR COALESCE((SELECT SUM(l.monto) FROM liquidaciones l WHERE l.cobrador_id = u.id), 0) > 0;
$$;

-- ============================================================
-- USUARIO SUPERADMIN INICIAL
-- Reemplaza 'TU-AUTH-UUID' con el auth.uid() del usuario
-- que crees en Authentication > Users del nuevo proyecto
-- ============================================================

-- PASO MANUAL:
-- 1. En el nuevo Supabase → Authentication → Users → Add user
--    Email: superadmin@tuempresa.com / Password: el que quieras
-- 2. Copia el UUID que aparece en la columna "User UID"
-- 3. Ejecuta esto con ese UUID:
--
-- INSERT INTO usuarios (auth_id, nombre, email, rol, activo)
-- VALUES ('PEGA-AQUI-EL-UUID', 'Superadmin', 'superadmin@tuempresa.com', 'superadmin', true);
