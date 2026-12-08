import { useMemo, useState } from "react";
import { ChefHat, RefreshCw, Search } from "lucide-react";

import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";
import { useRecetas } from "../hooks/useRecetas";

const formatearCantidad = (cantidad: number): string =>
  new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 }).format(cantidad);

export default function RecetasPage() {
  const { recetas, cargando, error, recargar } = useRecetas();
  const [busqueda, setBusqueda] = useState("");

  const recetasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es");
    if (!termino) return recetas;

    return recetas.filter((receta) =>
      `${receta.nombre} ${receta.insumos.map((insumo) => insumo.nombre).join(" ")}`
        .toLocaleLowerCase("es")
        .includes(termino),
    );
  }, [busqueda, recetas]);

  return (
    <>
      <PageHeader
        titulo="Mis recetas"
        descripcion="Consulta el rendimiento de cada receta y los insumos que necesita."
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="relative block w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cacao-300"
            aria-hidden
          />
          <span className="sr-only">Buscar receta o insumo</span>
          <input
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar receta o insumo"
            className="w-full rounded-lg border border-masa-200 bg-white py-2.5 pl-9 pr-3 text-sm text-cacao-900 outline-none placeholder:text-cacao-300 focus:border-frambuesa-400"
          />
        </label>
        <Button variante="secundario" onClick={recargar} disabled={cargando}>
          <RefreshCw className={`size-4 ${cargando ? "animate-spin" : ""}`} aria-hidden />
          Actualizar
        </Button>
      </div>

      {cargando && <p className="text-cacao-500">Cargando recetas...</p>}

      {!cargando && error && (
        <div role="alert" className="rounded-xl border border-frambuesa-100 bg-frambuesa-50 p-5">
          <p className="font-medium text-frambuesa-700">{error}</p>
          <Button variante="secundario" className="mt-3" onClick={recargar}>
            <RefreshCw className="size-4" aria-hidden />
            Reintentar
          </Button>
        </div>
      )}

      {!cargando && !error && recetasFiltradas.length === 0 && (
        <div className="rounded-xl border border-dashed border-masa-200 bg-white p-10 text-center">
          <ChefHat className="mx-auto size-8 text-cacao-300" aria-hidden />
          <p className="mt-3 font-medium text-cacao-900">
            {recetas.length === 0 ? "Aún no hay recetas registradas" : "No se encontraron resultados"}
          </p>
          <p className="mt-1 text-sm text-cacao-500">
            {recetas.length === 0
              ? "Cuando el backend tenga recetas con sus insumos, aparecerán aquí."
              : "Prueba con otro nombre de receta o de insumo."}
          </p>
        </div>
      )}

      {!cargando && !error && recetasFiltradas.length > 0 && (
        <section aria-label="Recetas" className="grid gap-4 xl:grid-cols-2">
          {recetasFiltradas.map((receta) => (
            <article key={receta.id} className="rounded-xl border border-masa-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl text-cacao-950">{receta.nombre}</h2>
                  <p className="mt-1 text-sm text-cacao-500">
                    Rendimiento: <span className="font-semibold text-cacao-800">{receta.rendimiento}</span>
                  </p>
                </div>
                <span className="grid size-10 place-items-center rounded-lg bg-frambuesa-50 text-frambuesa-600">
                  <ChefHat className="size-5" aria-hidden />
                </span>
              </div>

              <h3 className="mb-2 mt-5 text-sm font-semibold text-cacao-800">Insumos</h3>
              {receta.insumos.length === 0 ? (
                <p className="text-sm text-cacao-500">Esta receta todavía no tiene insumos asociados.</p>
              ) : (
                <ul className="divide-y divide-masa-100">
                  {receta.insumos.map((insumo) => (
                    <li key={insumo.id} className="flex items-center justify-between gap-3 py-2.5">
                      <span className="text-sm text-cacao-800">{insumo.nombre}</span>
                      <span className="shrink-0 rounded-md bg-masa-100 px-2.5 py-1 text-sm font-semibold text-cacao-700">
                        {formatearCantidad(insumo.cantidad)} {insumo.simboloUnidadMedida}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </section>
      )}
    </>
  );
}
