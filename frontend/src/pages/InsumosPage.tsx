import { useMemo, useState } from "react";
import { Package, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";

import InsumoForm from "../components/inventario/InsumoForm";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import PageHeader from "../components/ui/PageHeader";
import { useInventario } from "../hooks/useInventario";
import {
  actualizarInsumo,
  crearInsumo,
  eliminarInsumo,
} from "../services/inventario.service";
import type { InsumoInput, ProductoInventario } from "../types/inventario";
import { obtenerMensajeError } from "../utils/errors";

type FormularioInsumo =
  | { modo: "crear" }
  | { modo: "editar"; producto: ProductoInventario };

const formatearCantidad = (cantidad: number): string =>
  new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 }).format(cantidad);

export default function InsumosPage() {
  const { productos, unidades, cargando, error, recargar } = useInventario();
  const [busqueda, setBusqueda] = useState("");
  const [formulario, setFormulario] = useState<FormularioInsumo | null>(null);
  const [porEliminar, setPorEliminar] = useState<ProductoInventario | null>(null);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const insumosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es");
    if (!termino) return productos;
    return productos.filter((producto) =>
      producto.nombre.toLocaleLowerCase("es").includes(termino),
    );
  }, [busqueda, productos]);

  const guardar = async (datos: InsumoInput) => {
    if (formulario?.modo === "editar") {
      await actualizarInsumo(formulario.producto.id, datos);
    } else {
      await crearInsumo(datos);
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
      await eliminarInsumo(porEliminar.nombre);
      cerrarEliminar();
      recargar();
    } catch (e) {
      setErrorEliminar(obtenerMensajeError(e, "No se pudo eliminar el insumo."));
    } finally {
      setEliminando(false);
    }
  };

  return (
    <>
      <PageHeader
        titulo="Insumos"
        descripcion="Administra los ingredientes y la unidad en la que se miden."
        accion={
          <Button onClick={() => setFormulario({ modo: "crear" })} disabled={cargando || !!error}>
            <Plus className="size-4" aria-hidden />
            Nuevo insumo
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="relative block w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cacao-300"
            aria-hidden
          />
          <span className="sr-only">Buscar insumo</span>
          <input
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar insumo"
            className="w-full rounded-lg border border-masa-200 bg-white py-2.5 pl-9 pr-3 text-sm text-cacao-900 outline-none placeholder:text-cacao-300 focus:border-frambuesa-400"
          />
        </label>
        <Button variante="secundario" onClick={recargar} disabled={cargando}>
          <RefreshCw className={`size-4 ${cargando ? "animate-spin" : ""}`} aria-hidden />
          Actualizar
        </Button>
      </div>

      {cargando && <p className="text-cacao-500">Cargando insumos...</p>}

      {!cargando && error && (
        <div role="alert" className="rounded-xl border border-frambuesa-100 bg-frambuesa-50 p-4 sm:p-5">
          <p className="font-medium text-frambuesa-700">{error}</p>
          <Button variante="secundario" className="mt-3" onClick={recargar}>
            <RefreshCw className="size-4" aria-hidden />
            Reintentar
          </Button>
        </div>
      )}

      {!cargando && !error && insumosFiltrados.length === 0 && (
        <div className="rounded-xl border border-dashed border-masa-200 bg-white p-6 text-center sm:p-10">
          <Package className="mx-auto size-8 text-cacao-300" aria-hidden />
          <p className="mt-3 font-medium text-cacao-900">
            {productos.length === 0 ? "Aún no hay insumos registrados" : "No se encontraron insumos"}
          </p>
          <p className="mt-1 text-sm text-cacao-500">
            {productos.length === 0
              ? "Registra un insumo aquí. Luego, desde Lotes, podrás agregar stock y fechas."
              : "Prueba con otro nombre de insumo."}
          </p>
          {productos.length === 0 && (
            <Button className="mt-4" onClick={() => setFormulario({ modo: "crear" })}>
              <Plus className="size-4" aria-hidden />
              Nuevo insumo
            </Button>
          )}
        </div>
      )}

      {!cargando && !error && insumosFiltrados.length > 0 && (
        <>
          <div className="space-y-3 xl:hidden">
            {insumosFiltrados.map((producto) => {
              const stockTotal = producto.lotes.reduce(
                (total, lote) => total + lote.stockActual,
                0,
              );
              return (
                <article
                  key={producto.id}
                  className="rounded-xl border border-masa-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="break-words font-semibold text-cacao-950">{producto.nombre}</h2>
                      <span className="mt-1 inline-flex rounded-md bg-masa-100 px-2 py-1 text-xs font-semibold text-cacao-700">
                        {producto.simboloUnidad ?? "Unidad no encontrada"}
                      </span>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => setFormulario({ modo: "editar", producto })}
                        aria-label={`Editar insumo ${producto.nombre}`}
                        className="rounded-md p-2 text-cacao-500 hover:bg-masa-100 hover:text-cacao-900"
                      >
                        <Pencil className="size-4" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPorEliminar(producto)}
                        aria-label={`Eliminar insumo ${producto.nombre}`}
                        className="rounded-md p-2 text-cacao-500 hover:bg-frambuesa-50 hover:text-frambuesa-700"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-masa-100 pt-3 text-sm">
                    <div>
                      <p className="text-xs text-cacao-500">Lotes registrados</p>
                      <p className="mt-1 font-medium text-cacao-900">{producto.lotes.length}</p>
                    </div>
                    <div>
                      <p className="text-xs text-cacao-500">Existencia total</p>
                      <p className="mt-1 font-medium text-cacao-900">
                        {formatearCantidad(stockTotal)} {producto.simboloUnidad ?? ""}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="hidden overflow-x-auto overscroll-x-contain rounded-xl border border-masa-200 bg-white xl:block">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-masa-100 text-cacao-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Insumo</th>
                  <th className="px-4 py-3 font-medium">Unidad</th>
                  <th className="px-4 py-3 font-medium">Lotes registrados</th>
                  <th className="px-4 py-3 font-medium">Existencia total</th>
                  <th className="px-4 py-3 text-right font-medium">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-masa-100">
                {insumosFiltrados.map((producto) => {
                  const stockTotal = producto.lotes.reduce(
                    (total, lote) => total + lote.stockActual,
                    0,
                  );
                  return (
                    <tr key={producto.id}>
                      <td className="px-4 py-3 font-medium text-cacao-900">{producto.nombre}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-masa-100 px-2 py-1 text-xs font-semibold text-cacao-700">
                          {producto.simboloUnidad ?? "Unidad no encontrada"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-cacao-700">
                        {producto.lotes.length === 0 ? (
                          <span className="rounded-full bg-masa-100 px-2.5 py-1 text-xs font-medium text-cacao-600">
                            Sin lotes
                          </span>
                        ) : (
                          producto.lotes.length
                        )}
                      </td>
                      <td className="px-4 py-3 text-cacao-700">
                        {formatearCantidad(stockTotal)} {producto.simboloUnidad ?? ""}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setFormulario({ modo: "editar", producto })}
                            aria-label={`Editar insumo ${producto.nombre}`}
                            title="Editar insumo"
                            className="rounded-md p-2 text-cacao-500 hover:bg-masa-100 hover:text-cacao-900"
                          >
                            <Pencil className="size-4" aria-hidden />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPorEliminar(producto)}
                            aria-label={`Eliminar insumo ${producto.nombre}`}
                            title="Eliminar insumo"
                            className="rounded-md p-2 text-cacao-500 hover:bg-frambuesa-50 hover:text-frambuesa-700"
                          >
                            <Trash2 className="size-4" aria-hidden />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Modal
        titulo={formulario?.modo === "editar" ? "Editar insumo" : "Nuevo insumo"}
        abierto={formulario !== null}
        onCerrar={() => setFormulario(null)}
      >
        {formulario && (
          <InsumoForm
            key={formulario.modo === "editar" ? `insumo-${formulario.producto.id}` : "nuevo-insumo"}
            unidades={unidades}
            producto={formulario.modo === "editar" ? formulario.producto : undefined}
            onGuardar={guardar}
            onCancelar={() => setFormulario(null)}
          />
        )}
      </Modal>

      <Modal titulo="Eliminar insumo" abierto={porEliminar !== null} onCerrar={cerrarEliminar}>
        {porEliminar && (
          <>
            <p>
              ¿Eliminar el insumo <strong>{porEliminar.nombre}</strong>? Si tiene lotes asociados,
              el backend puede impedir la eliminación.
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
                {eliminando ? "Eliminando..." : "Eliminar insumo"}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
