import { AlertTriangle, CalendarClock, ClipboardList, Package, Ruler } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

import PageHeader from "../components/ui/PageHeader";
import { useUnidadesMedida } from "../hooks/useUnidadesMedida";

interface Tarjeta {
  titulo: string;
  valor: string | number;
  icono: LucideIcon;
  color: string;
  ejemplo?: boolean;
}

// TODO: reemplazar por datos reales cuando existan los endpoints de insumos, lotes y pedidos.
const ALERTAS_EJEMPLO = [
  { id: 1, tipo: "vencimiento", texto: "Naranja de Mesa vence en 3 días", detalle: "Lote LOT000004 · usar primero" },
  { id: 2, tipo: "stock", texto: "Stock bajo: Chocolate Bitter", detalle: "Quedan 150 gr, el mínimo es 150 gr" },
];

const ENTREGAS_EJEMPLO = [
  { id: 1, receta: "Mendigos de Frutos Secos", fecha: "11 dic", estado: "Pendiente" },
];

export default function DashboardPage() {
  const { unidades, cargando } = useUnidadesMedida();

  const tarjetas: Tarjeta[] = [
    { titulo: "Unidades de medida", valor: cargando ? "…" : unidades.length, icono: Ruler, color: "bg-menta-100 text-menta-700" },
    { titulo: "Insumos registrados", valor: 6, icono: Package, color: "bg-masa-100 text-cacao-700", ejemplo: true },
    { titulo: "Con stock bajo", valor: 1, icono: AlertTriangle, color: "bg-miel-100 text-miel-700", ejemplo: true },
    { titulo: "Próximos a vencer", valor: 1, icono: CalendarClock, color: "bg-frambuesa-100 text-frambuesa-700", ejemplo: true },
    { titulo: "Pedidos pendientes", valor: 1, icono: ClipboardList, color: "bg-masa-100 text-cacao-700", ejemplo: true },
  ];

  return (
    <>
      <PageHeader titulo="Buen día" descripcion="Esto es lo más importante de tu pastelería hoy." />

      <section aria-label="Resumen" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {tarjetas.map(({ titulo, valor, icono: Icono, color, ejemplo }) => (
          <div key={titulo} className="rounded-xl border border-masa-200 bg-white p-4">
            <div className={`mb-3 grid size-9 place-items-center rounded-lg ${color}`}>
              <Icono className="size-[18px]" aria-hidden />
            </div>
            <p className="font-display text-3xl text-cacao-950">{valor}</p>
            <p className="text-sm text-cacao-500">{titulo}</p>
            {ejemplo && <p className="mt-1 text-xs text-cacao-300">Dato de ejemplo</p>}
          </div>
        ))}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-masa-200 bg-white p-5">
          <h2 className="font-display text-xl text-cacao-950">Alertas del almacén</h2>
          <p className="mb-4 text-sm text-cacao-500">Lo que necesita tu atención. Datos de ejemplo.</p>
          <ul className="space-y-2">
            {ALERTAS_EJEMPLO.map((a) => (
              <li
                key={a.id}
                className={`rounded-lg px-4 py-3 ${a.tipo === "vencimiento" ? "bg-frambuesa-50" : "bg-miel-100"}`}
              >
                <p className="text-sm font-semibold">{a.texto}</p>
                <p className="text-xs text-cacao-500">{a.detalle}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-masa-200 bg-white p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl text-cacao-950">Próximas entregas</h2>
              <p className="text-sm text-cacao-500">Ordenadas por fecha. Datos de ejemplo.</p>
            </div>
            <Link to="/pedidos" className="text-sm font-semibold text-frambuesa-600 hover:underline">
              Ver pedidos
            </Link>
          </div>
          <ul className="divide-y divide-masa-100">
            {ENTREGAS_EJEMPLO.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-semibold">{e.receta}</p>
                  <p className="text-xs text-cacao-500">Entrega el {e.fecha}</p>
                </div>
                <span className="rounded-full bg-masa-100 px-2.5 py-0.5 text-xs font-medium">{e.estado}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
