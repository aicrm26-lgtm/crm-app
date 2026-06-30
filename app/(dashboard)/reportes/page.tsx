"use client";

import { useEffect, useState } from "react";
import { ventasReporteService, FiltrosReporte } from "@/services/report.service";
import { sucursalService } from "@/services/sucursal.service";
import { puntoVentaService } from "@/services/punto-venta.service";
import { usuarioService } from "@/services/usuario.service";
import { useUser } from "@/hooks/useUser";

function fmt(n: number) {
  return `$${Math.round(n).toLocaleString("es-CO")}`;
}
function fmtFecha(s: string) {
  return new Date(s).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" });
}

// ─── KPI card ─────────────────────────────────────────────────────────────────
function KpiCard({ label, value, sub, color = "blue" }: { label: string; value: string; sub?: string; color?: "blue" | "emerald" | "amber" | "red" }) {
  const cls = {
    blue:    "border-blue-900/40 text-white",
    emerald: "border-emerald-800/30 text-emerald-400",
    amber:   "border-amber-500/30 text-amber-300",
    red:     "border-red-900/20 text-red-400",
  }[color];
  return (
    <div className={`rounded-2xl border bg-[#071222] px-5 py-4 ${cls}`}>
      <p className="text-blue-300/50 text-xs uppercase tracking-wider mb-1">{label}</p>
      <p className="text-2xl font-extrabold font-mono">{value}</p>
      {sub && <p className="text-blue-300/40 text-xs mt-0.5">{sub}</p>}
    </div>
  );
}

// ─── Barra por sucursal ───────────────────────────────────────────────────────
function BarrasSucursal({ data, total }: { data: any[]; total: number }) {
  if (data.length <= 1) return null;
  return (
    <div className="bg-[#071222] border border-blue-900/40 rounded-2xl p-5">
      <p className="text-blue-300/60 text-xs uppercase tracking-wider mb-4">Por sucursal</p>
      <div className="space-y-3">
        {data.map((s: any) => {
          const pct = total > 0 ? (s.monto / total) * 100 : 0;
          return (
            <div key={s.nombre}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-white font-medium">{s.nombre}</span>
                <span className="text-blue-300/50 font-mono">{fmt(s.monto)} <span className="text-blue-300/30">· {s.count}</span></span>
              </div>
              <div className="h-1.5 bg-blue-900/30 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Panel de filtros (compartido) ────────────────────────────────────────────
function PanelFiltros({ filtros, setFiltros, sucursales, puntos, miembros, esSuperadmin }: {
  filtros: FiltrosReporte; setFiltros: (f: FiltrosReporte) => void;
  sucursales: any[]; puntos: any[]; miembros: any[]; esSuperadmin: boolean;
}) {
  const inputCls = "bg-[#060f1e] border border-blue-900/50 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 w-full";
  const puntosFiltrados = filtros.sucursalId ? puntos.filter(p => p.sucursal_id === filtros.sucursalId) : puntos;
  const miembrosFiltrados = filtros.sucursalId ? miembros.filter(m => m.sucursal_id === filtros.sucursalId) : miembros;
  const hayFiltros = Object.values(filtros).some(Boolean);

  return (
    <div className="bg-[#071222] border border-blue-900/40 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-blue-300/60 text-xs uppercase tracking-wider">Filtros</p>
        {hayFiltros && <button onClick={() => setFiltros({})} className="text-xs text-blue-400 hover:text-blue-300 border border-blue-800 px-3 py-1 rounded-lg">Limpiar</button>}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <div>
          <label className="text-blue-300/40 text-xs block mb-1">Desde</label>
          <input type="date" value={filtros.fechaInicio || ""} onChange={e => setFiltros({ ...filtros, fechaInicio: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label className="text-blue-300/40 text-xs block mb-1">Hasta</label>
          <input type="date" value={filtros.fechaFin || ""} onChange={e => setFiltros({ ...filtros, fechaFin: e.target.value })} className={inputCls} />
        </div>
        {esSuperadmin && (
          <div>
            <label className="text-blue-300/40 text-xs block mb-1">Sucursal</label>
            <select value={filtros.sucursalId || ""} onChange={e => setFiltros({ ...filtros, sucursalId: e.target.value, puntoVentaId: "", miembroId: "" })} className={inputCls}>
              <option value="">Todas</option>
              {sucursales.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </select>
          </div>
        )}
        <div>
          <label className="text-blue-300/40 text-xs block mb-1">Punto de venta</label>
          <select value={filtros.puntoVentaId || ""} onChange={e => setFiltros({ ...filtros, puntoVentaId: e.target.value })} className={inputCls}>
            <option value="">Todos</option>
            {puntosFiltrados.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </div>
        <div>
          <label className="text-blue-300/40 text-xs block mb-1">Vendedor / Cobrador</label>
          <select value={filtros.miembroId || ""} onChange={e => setFiltros({ ...filtros, miembroId: e.target.value })} className={inputCls}>
            <option value="">Todos</option>
            {miembrosFiltrados.map(m => <option key={m.id} value={m.auth_id || m.id}>{m.nombre || m.email}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

// ─── Reporte 1: Ventas ────────────────────────────────────────────────────────
function ReporteVentas({ filtros }: { filtros: FiltrosReporte }) {
  const [resultado, setResultado] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    ventasReporteService.getVentasPorPeriodo(filtros)
      .then(setResultado).catch(console.error).finally(() => setLoading(false));
  }, [JSON.stringify(filtros)]);

  if (loading) return <p className="text-blue-400/40 text-sm">Cargando...</p>;
  if (!resultado) return null;

  const { ventas, kpis, porSucursal } = resultado;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Total vendido"     value={fmt(kpis.totalMonto)}     sub={`${kpis.totalVentas} ventas`}    color="blue" />
        <KpiCard label="Contado"           value={fmt(kpis.totalContado)}   sub={`${kpis.countContado} ventas`}   color="emerald" />
        <KpiCard label="Crédito"           value={fmt(kpis.totalCredito)}   sub={`${kpis.countCredito} ventas`}   color="amber" />
        <KpiCard label="Saldo por cobrar"  value={fmt(kpis.saldoPorCobrar)} sub="de ventas crédito"               color="red" />
      </div>

      <BarrasSucursal data={porSucursal} total={kpis.totalMonto} />

      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-blue-300/60 text-xs uppercase tracking-wider">Detalle de ventas</p>
          <span className="text-blue-300/30 text-xs">{ventas.length} registros</span>
        </div>
        <div className="rounded-2xl border border-blue-900/40 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/70 uppercase text-xs tracking-wider">
                <th className="px-4 py-3 text-left">Fecha</th>
                <th className="px-4 py-3 text-left">Factura</th>
                <th className="px-4 py-3 text-left">Cliente</th>
                <th className="px-4 py-3 text-left">Sucursal / PV</th>
                <th className="px-4 py-3 text-center">Tipo</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Saldo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-900/40">
              {ventas.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-blue-400/40 bg-[#060f1e]">Sin ventas en el periodo seleccionado</td></tr>
              ) : ventas.map((v: any, i: number) => (
                <tr key={v.id} className={`${i % 2 === 0 ? "bg-[#060f1e]" : "bg-[#071222]"} hover:bg-[#0e2040] transition-colors`}>
                  <td className="px-4 py-3 text-blue-300/50 text-xs whitespace-nowrap">{fmtFecha(v.created_at)}</td>
                  <td className="px-4 py-3 text-blue-400 font-bold text-xs">{v.numero_factura}</td>
                  <td className="px-4 py-3">
                    <p className="text-white font-medium text-sm">{v.clientes?.nombre || "—"}</p>
                    <p className="text-blue-300/40 text-xs font-mono">{v.clientes?.cedula || ""}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-blue-300/70 text-xs">{v.sucursales?.nombre || "—"}</p>
                    <p className="text-blue-300/40 text-xs">{v.puntos_venta?.nombre || ""}</p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {v.tipo === "contado"
                      ? <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-2 py-0.5 rounded-full">Contado</span>
                      : <span className="bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs px-2 py-0.5 rounded-full">Crédito</span>}
                  </td>
                  <td className="px-4 py-3 text-right text-white font-bold font-mono">{fmt(v.total)}</td>
                  <td className="px-4 py-3 text-right">
                    {v.tipo === "credito"
                      ? <span className={`font-mono text-sm font-semibold ${v.saldo > 0 ? "text-red-400" : "text-emerald-400"}`}>{fmt(v.saldo)}</span>
                      : <span className="text-blue-300/20 text-xs">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Reporte 2: Recaudos ──────────────────────────────────────────────────────
function ReporteRecaudos({ filtros }: { filtros: FiltrosReporte }) {
  const [resultado, setResultado] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    ventasReporteService.getRecaudos(filtros)
      .then(setResultado).catch(console.error).finally(() => setLoading(false));
  }, [JSON.stringify(filtros)]);

  if (loading) return <p className="text-blue-400/40 text-sm">Cargando...</p>;
  if (!resultado) return null;

  const { pagos, kpis, porSucursal } = resultado;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Total recaudado"   value={fmt(kpis.totalRecaudado)} sub={`${kpis.countPagos} cobros`}  color="blue" />
        <KpiCard label="Efectivo"          value={fmt(kpis.totalEfectivo)}  sub="en efectivo"                  color="amber" />
        <KpiCard label="Transferencia"     value={fmt(kpis.totalTransf)}    sub="por transferencia"            color="emerald" />
        <KpiCard label="Promedio por cobro" value={fmt(kpis.countPagos > 0 ? kpis.totalRecaudado / kpis.countPagos : 0)} color="blue" />
      </div>

      <BarrasSucursal data={porSucursal} total={kpis.totalRecaudado} />

      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-blue-300/60 text-xs uppercase tracking-wider">Detalle de cobros</p>
          <span className="text-blue-300/30 text-xs">{pagos.length} registros</span>
        </div>
        <div className="rounded-2xl border border-blue-900/40 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/70 uppercase text-xs tracking-wider">
                <th className="px-4 py-3 text-left">Fecha</th>
                <th className="px-4 py-3 text-left">Factura</th>
                <th className="px-4 py-3 text-left">Cliente</th>
                <th className="px-4 py-3 text-left">Cobrado por</th>
                <th className="px-4 py-3 text-left">Sucursal / PV</th>
                <th className="px-4 py-3 text-center">Método</th>
                <th className="px-4 py-3 text-right">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-900/40">
              {pagos.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-blue-400/40 bg-[#060f1e]">Sin cobros en el periodo seleccionado</td></tr>
              ) : pagos.map((p: any, i: number) => (
                <tr key={p.id} className={`${i % 2 === 0 ? "bg-[#060f1e]" : "bg-[#071222]"} hover:bg-[#0e2040] transition-colors`}>
                  <td className="px-4 py-3 text-blue-300/50 text-xs whitespace-nowrap">{fmtFecha(p.created_at)}</td>
                  <td className="px-4 py-3 text-blue-400 font-bold text-xs">{p.ventas?.numero_factura || "—"}</td>
                  <td className="px-4 py-3">
                    <p className="text-white font-medium text-sm">{p.ventas?.clientes?.nombre || "—"}</p>
                    <p className="text-blue-300/40 text-xs font-mono">{p.ventas?.clientes?.cedula || ""}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-blue-300/70 text-sm">{p.usuarios?.nombre || p.usuarios?.email || "—"}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-blue-300/70 text-xs">{p.ventas?.sucursales?.nombre || "—"}</p>
                    <p className="text-blue-300/40 text-xs">{p.ventas?.puntos_venta?.nombre || ""}</p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {p.metodo === "efectivo"
                      ? <span className="bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs px-2 py-0.5 rounded-full">Efectivo</span>
                      : <span className="bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs px-2 py-0.5 rounded-full">Transferencia</span>}
                  </td>
                  <td className="px-4 py-3 text-right text-emerald-400 font-bold font-mono">{fmt(p.monto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Reporte 3: Ventas por producto ──────────────────────────────────────────
function ReporteProductos({ filtros }: { filtros: FiltrosReporte }) {
  const [resultado, setResultado] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    ventasReporteService.getVentasPorProducto(filtros)
      .then(setResultado).catch(console.error).finally(() => setLoading(false));
  }, [JSON.stringify(filtros)]);

  if (loading) return <p className="text-blue-400/40 text-sm">Cargando...</p>;
  if (!resultado) return null;

  const { productos, kpis } = resultado;
  const maxIngreso = productos[0]?.totalIngreso || 1;

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Ingresos por productos" value={fmt(kpis.totalIngreso)}   sub={`${kpis.totalProductos} productos`} color="blue" />
        <KpiCard label="Unidades vendidas"       value={`${kpis.totalUnidades}`} sub="unidades en total"                  color="emerald" />
        <KpiCard label="Productos distintos"     value={`${kpis.totalProductos}`} sub="en el periodo"                    color="amber" />
        <KpiCard label="Stock bajo (≤3)"         value={`${kpis.stockBajo}`}     sub="requieren reposición"              color={kpis.stockBajo > 0 ? "red" : "blue"} />
      </div>

      {/* Tabla */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-blue-300/60 text-xs uppercase tracking-wider">Productos vendidos</p>
          <span className="text-blue-300/30 text-xs">{productos.length} productos</span>
        </div>
        <div className="rounded-2xl border border-blue-900/40 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-[#0a1628] to-[#0d1f3c] text-blue-300/70 uppercase text-xs tracking-wider">
                <th className="px-4 py-3 text-left">#</th>
                <th className="px-4 py-3 text-left">Producto</th>
                <th className="px-4 py-3 text-left">Categoría</th>
                <th className="px-4 py-3 text-center">Unidades vendidas</th>
                <th className="px-4 py-3 text-center">Stock actual</th>
                <th className="px-4 py-3 text-right">Ingresos</th>
                <th className="px-4 py-3 text-left w-40">Participación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-900/40">
              {productos.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-blue-400/40 bg-[#060f1e]">Sin ventas de productos en el periodo</td></tr>
              ) : productos.map((p: any, i: number) => {
                const pct = (p.totalIngreso / maxIngreso) * 100;
                const stockBajo = p.stockActual <= 3;
                return (
                  <tr key={p.id} className={`${i % 2 === 0 ? "bg-[#060f1e]" : "bg-[#071222]"} hover:bg-[#0e2040] transition-colors`}>
                    <td className="px-4 py-3 text-blue-300/30 text-xs font-mono">{i + 1}</td>
                    <td className="px-4 py-3">
                      <p className="text-white font-medium">{p.nombre}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="bg-blue-900/30 border border-blue-800/40 text-blue-300 text-xs px-2 py-0.5 rounded-md">
                        {p.categoria}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-white font-bold">{p.unidadesVendidas}</span>
                      <span className="text-blue-300/40 text-xs ml-1">uds</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`font-bold ${stockBajo ? "text-red-400" : "text-emerald-400"}`}>
                        {p.stockActual}
                      </span>
                      {stockBajo && (
                        <span className="ml-1.5 text-xs bg-red-500/10 border border-red-500/30 text-red-400 px-1.5 py-0.5 rounded-full">bajo</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-white font-bold font-mono">{fmt(p.totalIngreso)}</td>
                    <td className="px-4 py-3">
                      <div className="h-1.5 bg-blue-900/30 rounded-full overflow-hidden w-full">
                        <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-blue-300/30 text-xs mt-0.5">{pct.toFixed(1)}%</p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Página principal ─────────────────────────────────────────────────────────
export default function ReportesPage() {
  const { perfil } = useUser();
  const esSuperadmin = perfil?.rol === "superadmin";

  const [tab, setTab] = useState<"ventas" | "recaudos" | "productos">("ventas");
  const [filtros, setFiltros] = useState<FiltrosReporte>({});

  const [sucursales, setSucursales] = useState<any[]>([]);
  const [puntos, setPuntos] = useState<any[]>([]);
  const [miembros, setMiembros] = useState<any[]>([]);

  useEffect(() => {
    if (!perfil) return;
    Promise.all([
      esSuperadmin ? sucursalService.getAll() : Promise.resolve([]),
      puntoVentaService.getAll(),
      usuarioService.getAll(),
    ]).then(([s, p, m]) => {
      setSucursales(s);
      setPuntos(p);
      setMiembros((m as any[]).filter(u => ["vendedor", "cobrador"].includes(u.rol)));
    }).catch(console.error);
  }, [perfil]);

  const tabs = [
    { key: "ventas",    label: "Ventas por periodo" },
    { key: "recaudos",  label: "Recaudos" },
    { key: "productos", label: "Ventas por producto" },
  ] as const;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Reportes</h1>
        <p className="text-blue-300/50 text-sm mt-1">Visualización general del funcionamiento</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              tab === t.key ? "bg-blue-600 text-white" : "bg-blue-600/10 border border-blue-800 text-blue-300 hover:bg-blue-600/20"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Filtros compartidos */}
      <PanelFiltros
        filtros={filtros} setFiltros={setFiltros}
        sucursales={sucursales} puntos={puntos} miembros={miembros}
        esSuperadmin={esSuperadmin}
      />

      {/* Contenido por tab */}
      {tab === "ventas"    && <ReporteVentas    filtros={filtros} />}
      {tab === "recaudos"  && <ReporteRecaudos  filtros={filtros} />}
      {tab === "productos" && <ReporteProductos filtros={filtros} />}
    </div>
  );
}
