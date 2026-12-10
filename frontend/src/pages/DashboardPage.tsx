import { AlertTriangle, CalendarClock, ClipboardList, Package, Ruler } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

import PageHeader from "../components/ui/PageHeader";
import { useInventario } from "../hooks/useInventario";
import { usePedidos } from "../hooks/usePedidos";
import type { LoteInventario, ProductoInventario } from "../types/inventario";

interface Tarjeta {
  titulo: string;
  valor: string | number;
  icono: LucideIcon;
  color: string;
}

interface LoteConProducto {
  producto: ProductoInventario;
  lote: LoteInventario;
}

interface LoteConVencimiento extends LoteConProducto {
  lote: LoteInventario & { fechaVencimiento: string };
}

const fechaCorta = (fecha: string): string => fecha.slice(0, 10);

const hoyComoFecha = (): string => {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${hoy.getFullYear()}-${mes}-${dia}`;
};

const formatearFecha = (fecha: string): string => {
  const fechaLocal = new Date(`${fechaCorta(fecha)}T00:00:00`);
  if (Number.isNaN(fechaLocal.getTime())) return fecha;

  return fechaLocal.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatearCantidad = (cantidad: number): string =>
  new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 }).format(cantidad);

export default function DashboardPage() {
  const inventario = useInventario();
  const pedidosData = usePedidos();
  const hoy = hoyComoFecha();

  const lotes: LoteConProducto[] = inventario.productos.flatMap((producto) =>
    producto.lotes.map((lote) => ({ producto, lote })),
  );
  const lotesBajoStock = lotes.filter(
    ({ lote }) => lote.stockActual <= lote.stockMinimo,
  );
  const lotesVencidos = lotes.filter(
    (item): item is LoteConVencimiento =>
      item.lote.fechaVencimiento !== null && fechaCorta(item.lote.fechaVencimiento) < hoy,
  );
  const lotesConVencimientoFuturo = lotes
    .filter(
      (item): item is LoteConVencimiento =>
        item.lote.fechaVencimiento !== null && fechaCorta(item.lote.fechaVencimiento) >= hoy,
    )
    .sort((a, b) =>
      fechaCorta(a.lote.fechaVencimiento).localeCompare(fechaCorta(b.lote.fechaVencimiento)),
    );
  const proximosVencimientos = lotesConVencimientoFuturo.slice(0, 4);
  const proximasEntregas = pedidosData.pedidos
    .filter((pedido) => fechaCorta(pedido.fechaEntrega) >= hoy && pedido.estado !== "Terminado")
    .sort((a, b) => fechaCorta(a.fechaEntrega).localeCompare(fechaCorta(b.fechaEntrega)))
    .slice(0, 4);

  const tarjetas: Tarjeta[] = [
    {
      titulo: "Unidades de medida",
      valor: inventario.cargando ? "…" : inventario.error ? "—" : inventario.unidades.length,
      icono: Ruler,
      color: "bg-menta-100 text-menta-700",
    },
    {
      titulo: "Insumos registrados",
      valor: inventario.cargando ? "…" : inventario.error ? "—" : inventario.productos.length,
      icono: Package,
      color: "bg-masa-100 text-cacao-700",
    },
    {
      titulo: "Lotes con stock bajo",
      valor: inventario.cargando ? "…" : inventario.error ? "—" : lotesBajoStock.length,
      icono: AlertTriangle,
      color: "bg-miel-100 text-miel-700",
    },
    {
      titulo: "Próximos vencimientos",
      valor: inventario.cargando ? "…" : inventario.error ? "—" : lotesConVencimientoFuturo.length,
      icono: CalendarClock,
      color: "bg-frambuesa-100 text-frambuesa-700",
    },
    {
      titulo: "Pedidos pendientes",
      valor: pedidosData.cargando ? "…" : pedidosData.error ? "—" : pedidosData.pedidos.filter((pedido) => pedido.estado === "Pendiente").length,
      icono: ClipboardList,
      color: "bg-masa-100 text-cacao-700",
    },
  ];

  return (
    <>
      <PageHeader titulo="Buen día" descripcion="Esto es lo más importante de tu pastelería hoy." />

      {inventario.error && (
        <p role="alert" className="mb-4 rounded-lg border border-frambuesa-100 bg-frambuesa-50 p-3 text-sm text-frambuesa-700">
          No se pudo cargar el resumen del inventario: {inventario.error}
        </p>
      )}
      {pedidosData.error && (
        <p role="alert" className="mb-4 rounded-lg border border-frambuesa-100 bg-frambuesa-50 p-3 text-sm text-frambuesa-700">
          No se pudo cargar el resumen de pedidos: {pedidosData.error}
        </p>
      )}

      <section aria-label="Resumen" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {tarjetas.map(({ titulo, valor, icono: Icono, color }) => (
          <div key={titulo} className="rounded-xl border border-masa-200 bg-white p-3 sm:p-4">
            <div className={`mb-3 grid size-9 place-items-center rounded-lg ${color}`}>
              <Icono className="size-[18px]" aria-hidden />
            </div>
            <p className="font-display text-3xl text-cacao-950">{valor}</p>
            <p className="text-sm text-cacao-500">{titulo}</p>
          </div>
        ))}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-masa-200 bg-white p-4 sm:p-5">
          <h2 className="font-display text-xl text-cacao-950">Alertas del almacén</h2>
          <p className="mb-4 text-sm text-cacao-500">Lotes vencidos o con stock igual o menor al mínimo.</p>
          <ul className="space-y-2">
            {inventario.cargando && <li className="text-sm text-cacao-500">Cargando alertas...</li>}
            {!inventario.cargando && !inventario.error && lotesVencidos.length === 0 && lotesBajoStock.length === 0 && (
              <li className="rounded-lg bg-menta-100 px-4 py-3 text-sm text-cacao-700">
                No hay lotes vencidos ni con stock bajo.
              </li>
            )}
            {!inventario.error &&
              lotesVencidos.slice(0, 3).map(({ producto, lote }) => (
                <li key={`vencido-${lote.id}`} className="rounded-lg bg-frambuesa-50 px-4 py-3">
                  <p className="text-sm font-semibold">Lote vencido: {producto.nombre}</p>
                  <p className="text-xs text-cacao-500">
                    {lote.codigo} · venció el {formatearFecha(lote.fechaVencimiento)}
                  </p>
                </li>
              ))}
            {!inventario.error &&
              lotesBajoStock.slice(0, 3).map(({ producto, lote }) => (
                <li key={`stock-${lote.id}`} className="rounded-lg bg-miel-100 px-4 py-3">
                  <p className="text-sm font-semibold">Stock bajo: {producto.nombre}</p>
                  <p className="text-xs text-cacao-500">
                    Lote {lote.codigo} · quedan {formatearCantidad(lote.stockActual)} {producto.simboloUnidad ?? ""}
                    {" "}· mínimo {formatearCantidad(lote.stockMinimo)} {producto.simboloUnidad ?? ""}
                  </p>
                </li>
              ))}
          </ul>
          {inventario.error && <p className="text-sm text-frambuesa-700">No se pudieron calcular las alertas.</p>}
          <Link to="/lotes" className="mt-4 inline-block text-sm font-semibold text-frambuesa-600 hover:underline">
            Ver lotes
          </Link>
        </section>

        <section className="rounded-xl border border-masa-200 bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl text-cacao-950">Próximos vencimientos</h2>
              <p className="text-sm text-cacao-500">Lotes con fecha de vencimiento más cercana.</p>
            </div>
            <Link to="/lotes" className="text-sm font-semibold text-frambuesa-600 hover:underline">
              Ver lotes
            </Link>
          </div>
          <ul className="divide-y divide-masa-100">
            {inventario.cargando && <li className="py-3 text-sm text-cacao-500">Cargando vencimientos...</li>}
            {!inventario.cargando && !inventario.error && proximosVencimientos.length === 0 && (
              <li className="py-3 text-sm text-cacao-500">No hay vencimientos futuros registrados.</li>
            )}
            {!inventario.error && proximosVencimientos.map(({ producto, lote }) => (
              <li key={lote.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-semibold">{producto.nombre}</p>
                  <p className="text-xs text-cacao-500">Lote {lote.codigo}</p>
                </div>
                <span className="rounded-full bg-masa-100 px-2.5 py-1 text-xs font-medium">
                  {formatearFecha(lote.fechaVencimiento)}
                </span>
              </li>
            ))}
          </ul>
          {inventario.error && <p className="text-sm text-frambuesa-700">No se pudieron cargar los vencimientos.</p>}
        </section>
      </div>

      <section className="mt-6 rounded-xl border border-masa-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl text-cacao-950">Próximas entregas</h2>
            <p className="text-sm text-cacao-500">Pedidos ordenados por fecha de entrega.</p>
          </div>
          <Link to="/pedidos" className="text-sm font-semibold text-frambuesa-600 hover:underline">
            Ver pedidos
          </Link>
        </div>
        {pedidosData.advertenciaRecetas && (
          <p role="status" className="mb-3 rounded-lg bg-miel-100 px-3 py-2 text-sm text-cacao-700">
            No se pudieron cargar las recetas asociadas; se mostrarán los pedidos sin ese detalle.
          </p>
        )}
        {pedidosData.cargando && <p className="text-sm text-cacao-500">Cargando entregas...</p>}
        {!pedidosData.cargando && !pedidosData.error && proximasEntregas.length === 0 && (
          <p className="text-sm text-cacao-500">No hay entregas futuras registradas.</p>
        )}
        {!pedidosData.error && (
          <ul className="divide-y divide-masa-100">
            {proximasEntregas.map((pedido) => (
              <li key={pedido.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-semibold">
                    {pedido.recetas.map((receta) => receta.nombre).join(", ") || `Pedido #${pedido.id}`}
                  </p>
                  <p className="text-xs text-cacao-500">Entrega el {formatearFecha(pedido.fechaEntrega)}</p>
                </div>
                <span className="rounded-full bg-masa-100 px-2.5 py-1 text-xs font-medium">
                  {pedido.estado === "Terminado" ? "Entregado" : pedido.estado}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
