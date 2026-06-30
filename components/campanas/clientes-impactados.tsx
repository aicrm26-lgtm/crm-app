"use client";
import { useEffect, useState } from "react";

interface Props {
  data: any[];
  puntosVenta: any[];
  sucursales: any[];
  sucursalId: string;
  setSucursalId: (id: string) => void;
  puntoVentaId: string;
  setPuntoVentaId: (id: string) => void;
  rol: string;
  sucursalPerfil?: string;
  onVerDetalle: (id: string) => void;
  onSeleccionarClientes: (ids: string[]) => void;
  onActualizarImpactados: (count: number) => void;
}

function fmt(n: number) {
  return Math.round(n).toLocaleString("es-CO");
}

export default function ClientesImpactados({
  data, puntosVenta, sucursales,
  sucursalId, setSucursalId,
  puntoVentaId, setPuntoVentaId,
  rol, sucursalPerfil,
  onVerDetalle, onSeleccionarClientes, onActualizarImpactados,
}: Props) {
  const [filtro, setFiltro] = useState("todos");
  const [filtroFecha, setFiltroFecha] = useState("todas");
  const [search, setSearch] = useState("");
  const [seleccionados, setSeleccionados] = useState<string[]>([]);
  const hoy = new Date();

  const esSuperAdmin = rol === "superadmin";
  const esAdmin = rol === "admin";
  const esCobrador = rol === "cobrador";

  useEffect(() => {
    onSeleccionarClientes(seleccionados);
  }, [seleccionados, onSeleccionarClientes]);

  const dataFiltrada = data.filter((v) => {
    const cuotasPendientes = v.cuotas?.filter((c: any) => c.estado === "pendiente") || [];
    const cuotaVencida = cuotasPendientes
      .filter((c: any) => new Date(c.fecha_vencimiento) < hoy)
      .sort((a: any, b: any) => new Date(a.fecha_vencimiento).getTime() - new Date(b.fecha_vencimiento).getTime())[0];

    if (filtro === "vencidos" && !cuotaVencida) return false;
    if (filtro === "alDia" && cuotaVencida) return false;

    const diffDias = (hoy.getTime() - new Date(v.created_at).getTime()) / (1000 * 60 * 60 * 24);
    if (filtroFecha === "7" && diffDias > 7) return false;
    if (filtroFecha === "30" && diffDias > 30) return false;
    if (filtroFecha === "90" && diffDias > 90) return false;

    if (search) {
      const q = search.toLowerCase();
      const coincide =
        (v.numero_factura && String(v.numero_factura).toLowerCase().includes(q)) ||
        (v.cliente?.nombre && v.cliente.nombre.toLowerCase().includes(q)) ||
        (v.cliente?.cedula && String(v.cliente.cedula).includes(q)) ||
        (v.cliente?.telefono && String(v.cliente.telefono).includes(q));
      if (!coincide) return false;
    }

    return true;
  });

  useEffect(() => {
    const idsUnicos = new Set(dataFiltrada.map((v) => v.cliente_id));
    onActualizarImpactados(idsUnicos.size);
  }, [dataFiltrada, onActualizarImpactados]);

  const toggleSelect = (id: string) => {
    setSeleccionados((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const toggleTodos = () => {
    const todos = dataFiltrada.map((v) => v.cliente_id).filter(Boolean);
    setSeleccionados(seleccionados.length === todos.length ? [] : todos);
  };

  // Puntos filtrados según rol
  const puntosFiltrados = esSuperAdmin
    ? (sucursalId === "todos" ? puntosVenta : puntosVenta.filter((p) => p.sucursal_id === sucursalId))
    : esAdmin
    ? puntosVenta.filter((p) => p.sucursal_id === sucursalPerfil)
    : [];

  return (
    <div className="space-y-4">

      {/* Filtros */}
      <div className="rounded-2xl border border-blue-900/40 bg-[#071222] p-5">
        <p className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-3">Segmentación</p>
        <div className="relative mb-3">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400/60 text-sm">🔍</span>
          <input
            placeholder="Buscar por factura, nombre, cédula o teléfono..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#0a1628] border border-blue-900/60 text-white placeholder-blue-400/40 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-3">

          {/* Estado deuda */}
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#0a1628] border border-blue-900/60 text-white text-sm focus:outline-none focus:border-blue-500">
            <option value="todos">Todos</option>
            <option value="vencidos">Cuotas vencidas</option>
            <option value="alDia">Al día</option>
          </select>

          {/* Fecha */}
          <select value={filtroFecha} onChange={(e) => setFiltroFecha(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#0a1628] border border-blue-900/60 text-white text-sm focus:outline-none focus:border-blue-500">
            <option value="todas">Todas las fechas</option>
            <option value="7">Últimos 7 días</option>
            <option value="30">Últimos 30 días</option>
            <option value="90">Últimos 90 días</option>
          </select>

          {/* Sucursal — solo superadmin */}
          {esSuperAdmin && (
            <select value={sucursalId} onChange={(e) => { setSucursalId(e.target.value); setPuntoVentaId("todos"); setSeleccionados([]); }}
              className="px-3 py-2 rounded-xl bg-[#0a1628] border border-blue-900/60 text-white text-sm focus:outline-none focus:border-blue-500">
              <option value="todos">Todas las sucursales</option>
              {sucursales.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </select>
          )}

          {/* Punto de venta — superadmin y admin, NO cobrador */}
          {(esSuperAdmin || esAdmin) && puntosFiltrados.length > 0 && (
            <select value={puntoVentaId} onChange={(e) => setPuntoVentaId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#0a1628] border border-blue-900/60 text-white text-sm focus:outline-none focus:border-blue-500">
              <option value="todos">Todos los puntos</option>
              {puntosFiltrados.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          )}

        </div>
      </div>

      {/* Tabla */}
      <div className="rounded-2xl border border-blue-900/60 overflow-x-auto">
        <table className="w-full text-sm" style={{ minWidth: "860px" }}>
          <thead>
            <tr className="bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/70 uppercase text-xs tracking-wider">
              <th className="px-4 py-3 text-left">
                <input type="checkbox"
                  checked={seleccionados.length === dataFiltrada.length && dataFiltrada.length > 0}
                  onChange={toggleTodos}
                  className="rounded" />
              </th>
              <th className="px-4 py-3 text-left">Factura</th>
              <th className="px-4 py-3 text-left">Fecha compra</th>
              <th className="px-4 py-3 text-left">Cédula</th>
              <th className="px-4 py-3 text-left">Nombre</th>
              <th className="px-4 py-3 text-left">Teléfono</th>
              <th className="px-4 py-3 text-right">Valor venta</th>
              <th className="px-4 py-3 text-right">Saldo</th>
              <th className="px-4 py-3 text-center">Fecha vencida</th>
              <th className="px-4 py-3 text-right">Valor cuota</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-blue-900/40">
            {dataFiltrada.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-10 text-center text-blue-400/40 bg-[#060f1e]">
                  Sin clientes para los filtros seleccionados
                </td>
              </tr>
            ) : dataFiltrada.map((v, i) => {
              const cuotaVencida = (v.cuotas || [])
                .filter((c: any) => c.estado === "pendiente" && new Date(c.fecha_vencimiento) < hoy)
                .sort((a: any, b: any) => new Date(a.fecha_vencimiento).getTime() - new Date(b.fecha_vencimiento).getTime())[0];

              return (
                <tr key={i} className={`transition-colors ${i % 2 === 0 ? "bg-[#060f1e]" : "bg-[#071222]"} hover:bg-[#0e2040]`}>
                  <td className="px-4 py-3">
                    <input type="checkbox"
                      checked={seleccionados.includes(v.cliente_id)}
                      onChange={() => v.cliente_id && toggleSelect(v.cliente_id)}
                      className="rounded" />
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => onVerDetalle(v.id)} className="text-blue-400 hover:text-blue-300 font-semibold hover:underline">
                      {v.numero_factura}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-blue-300/60 text-xs">
                    {new Date(v.created_at).toLocaleDateString("es-CO")}
                  </td>
                  <td className="px-4 py-3 font-mono text-blue-300/70 text-xs">{v.cliente?.cedula || "—"}</td>
                  <td className="px-4 py-3 text-white font-medium">{v.cliente?.nombre || "—"}</td>
                  <td className="px-4 py-3 text-blue-300/70">{v.cliente?.telefono || "—"}</td>
                  <td className="px-4 py-3 text-right text-white">${fmt(v.total)}</td>
                  <td className="px-4 py-3 text-right text-red-400 font-semibold">${fmt(v.saldo)}</td>
                  <td className="px-4 py-3 text-center">
                    {cuotaVencida ? (
                      <span className="text-red-400 text-xs font-semibold">
                        {new Date(cuotaVencida.fecha_vencimiento).toLocaleDateString("es-CO")}
                      </span>
                    ) : (
                      <span className="text-emerald-400/60 text-xs">Al día</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-amber-400">
                    {cuotaVencida ? `$${fmt(cuotaVencida.monto)}` : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
