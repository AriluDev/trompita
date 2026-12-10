import { useMemo, useState } from "react";
import { ChefHat, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";

import RecetaForm from "../components/recetas/RecetaForm";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import PageHeader from "../components/ui/PageHeader";
import { useRecetas } from "../hooks/useRecetas";
import {
  actualizarRecetaConInsumos,
  crearRecetaConInsumos,
  eliminarRecetaConInsumos,
} from "../services/receta.service";
import type { Receta, RecetaInput } from "../types/receta";
import { obtenerMensajeError } from "../utils/errors";

const formatearCantidad = (cantidad: number): string =>
  new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 }).format(cantidad);

export default function RecetasPage() {
  const { recetas, cargando, error, recargar } = useRecetas();
  const [busqueda, setBusqueda] = useState("");
  const [formulario, setFormulario] = useState<Receta | "nueva" | null>(null);
  const [porEliminar, setPorEliminar] = useState<Receta | null>(null);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const guardar = async (datos: RecetaInput) => {
    if (formulario && formulario !== "nueva") {
      await actualizarRecetaConInsumos(formulario.id, datos);
    } else {
      await crearRecetaConInsumos(datos);
    }
    setFormulario(null);
    recargar();
  };

  const cerrarEliminar = () => {
    setPorEliminar(null);
    setErrorEliminar(null);
  };

  const confirmarEliminar = async () => {
    if (!porEliminar) return;
    setEliminando(true);
    setErrorEliminar(null);
    try {
      await eliminarRecetaConInsumos(porEliminar.id);
      cerrarEliminar();
      recargar();
    } catch (e) {
      setErrorEliminar(obtenerMensajeError(e, "No se pudo eliminar la receta."));
    } finally {
      setEliminando(false);
    }
  };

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
        descripcion="Administra las recetas, su rendimiento y los insumos por tanda."
        accion={
          <Button onClick={() => setFormulario("nueva")} disabled={cargando}>
            <Plus className="size-4" aria-hidden />
            Nueva receta
          </Button>
        }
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
        <div role="alert" className="rounded-xl border border-frambuesa-100 bg-frambuesa-50 p-4 sm:p-5">
          <p className="font-medium text-frambuesa-700">{error}</p>
          <Button variante="secundario" className="mt-3" onClick={recargar}>
            <RefreshCw className="size-4" aria-hidden />
            Reintentar
          </Button>
        </div>
      )}

      {!cargando && !error && recetasFiltradas.length === 0 && (
        <div className="rounded-xl border border-dashed border-masa-200 bg-white p-6 text-center sm:p-10">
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
            <article key={receta.id} className="rounded-xl border border-masa-200 bg-white p-4 sm:p-5">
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
              <div className="mt-4 flex justify-end gap-1">
                <button
                  type="button"
                  onClick={() => setFormulario(receta)}
                  aria-label={`Editar receta ${receta.nombre}`}
                  title="Editar receta"
                  className="rounded-md p-2 text-cacao-500 hover:bg-masa-100 hover:text-cacao-900"
                >
                  <Pencil className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => setPorEliminar(receta)}
                  aria-label={`Eliminar receta ${receta.nombre}`}
                  title="Eliminar receta"
                  className="rounded-md p-2 text-cacao-500 hover:bg-frambuesa-50 hover:text-frambuesa-700"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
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

      <Modal
        titulo={formulario && formulario !== "nueva" ? "Editar receta" : "Nueva receta"}
        abierto={formulario !== null}
        onCerrar={() => setFormulario(null)}
      >
        {formulario !== null && (
          <RecetaForm
            key={formulario === "nueva" ? "nueva" : `receta-${formulario.id}`}
            receta={formulario === "nueva" ? undefined : formulario}
            onGuardar={guardar}
            onCancelar={() => setFormulario(null)}
          />
        )}
      </Modal>

      <Modal titulo="Eliminar receta" abierto={porEliminar !== null} onCerrar={cerrarEliminar}>
        {porEliminar && (
          <>
            <p>
              ¿Eliminar la receta <strong>{porEliminar.nombre}</strong>? Si está asociada a un
              pedido, el backend puede rechazar la operación.
            </p>
            {errorEliminar && (
              <p role="alert" className="mt-3 rounded-lg bg-frambuesa-50 px-3 py-2 text-sm text-frambuesa-700">
                {errorEliminar}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <Button variante="secundario" onClick={cerrarEliminar}>
                Cancelar
              </Button>
              <Button variante="peligro" onClick={confirmarEliminar} disabled={eliminando}>
                {eliminando ? "Eliminando..." : "Eliminar receta"}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
