import { useEffect, useMemo, useState } from "react";
import { Boxes, Pencil, Plus, RefreshCw, Search, Trash2, TriangleAlert } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";

import LoteForm from "../components/inventario/LoteForm";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import PageHeader from "../components/ui/PageHeader";
import { useInventario } from "../hooks/useInventario";
import {
  actualizarLote,
  crearLote,
  eliminarLote,
} from "../services/inventario.service";
import type { LoteInput, LoteInventario, ProductoInventario } from "../types/inventario";
import { obtenerMensajeError } from "../utils/errors";

interface FilaLote {
  key: string;
  producto: ProductoInventario;
  lote: LoteInventario;
}

type FormularioLote =
  | { modo: "crear"; productoInicial?: ProductoInventario }
  | { modo: "editar"; producto: ProductoInventario; lote: LoteInventario };

const formatearCantidad = (cantidad: number): string =>
  new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 }).format(cantidad);

const formatearFecha = (fecha: string | null): string => {
  if (!fecha) return "Sin fecha";
  const fechaLocal = new Date(`${fecha.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(fechaLocal.getTime())) return fecha;
  return fechaLocal.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function LotesPage() {
  const { productos, cargando, error, recargar } = useInventario();
  const [searchParams] = useSearchParams();
  const [busqueda, setBusqueda] = useState(() => searchParams.get("buscar") ?? "");
  const [formulario, setFormulario] = useState<FormularioLote | null>(null);
  const [porEliminar, setPorEliminar] = useState<FilaLote | null>(null);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);
  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    setBusqueda(searchParams.get("buscar") ?? "");
  }, [searchParams]);

  const filas = useMemo<FilaLote[]>(
    () =>
      productos.flatMap((producto) =>
        producto.lotes.map((lote): FilaLote => ({
          key: `lote-${lote.id}`,
          producto,
          lote,
        })),
      ),
    [productos],
  );

  const totalLotes = filas.length;
  const lotesBajoStock = filas.filter(
    ({ lote }) => lote.stockActual <= lote.stockMinimo,
  ).length;
  const filasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es");
    if (!termino) return filas;
    return filas.filter(({ producto, lote }) =>
      `${producto.nombre} ${lote.codigo}`.toLocaleLowerCase("es").includes(termino),
    );
  }, [busqueda, filas]);

  const guardar = async (datos: LoteInput) => {
    if (formulario?.modo === "editar") {
      await actualizarLote(formulario.lote.id, datos);
    } else {
      if (!datos.fechaVencimiento) {
        throw new Error("La fecha de vencimiento es obligatoria para crear un lote.");
      }
      await crearLote({ ...datos, fechaVencimiento: datos.fechaVencimiento });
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
      await eliminarLote(porEliminar.lote.id);
      cerrarEliminar();
      recargar();
    } catch (e) {
      setErrorEliminar(obtenerMensajeError(e, "No se pudo eliminar el lote."));
    } finally {
      setEliminando(false);
    }
  };

  return (
    <>
      <PageHeader
        titulo="Lotes"
        descripcion="Administra las existencias, niveles mínimos y vencimientos por lote."
        accion={
          <Button
            onClick={() => setFormulario({ modo: "crear" })}
            disabled={cargando || !!error || productos.length === 0}
          >
            <Plus className="size-4" aria-hidden />
            Nuevo lote
          </Button>
        }
      />

      <section aria-label="Resumen de lotes" className="mb-6 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-xl border border-masa-200 bg-white p-4">
          <span className="grid size-10 place-items-center rounded-lg bg-masa-100 text-cacao-700">
            <Boxes className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-2xl font-semibold text-cacao-950">{totalLotes}</p>
            <p className="text-sm text-cacao-500">Lotes registrados</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-masa-200 bg-white p-4">
          <span className="grid size-10 place-items-center rounded-lg bg-miel-100 text-miel-700">
            <TriangleAlert className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-2xl font-semibold text-cacao-950">{lotesBajoStock}</p>
            <p className="text-sm text-cacao-500">Lotes con stock bajo</p>
          </div>
        </div>
      </section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="relative block w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cacao-300"
            aria-hidden
          />
          <span className="sr-only">Buscar insumo o código de lote</span>
          <input
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar insumo o código de lote"
            className="w-full rounded-lg border border-masa-200 bg-white py-2.5 pl-9 pr-3 text-sm text-cacao-900 outline-none placeholder:text-cacao-300 focus:border-frambuesa-400"
          />
        </label>
        <Button variante="secundario" onClick={recargar} disabled={cargando}>
          <RefreshCw className={`size-4 ${cargando ? "animate-spin" : ""}`} aria-hidden />
          Actualizar
        </Button>
      </div>

      {cargando && <p className="text-cacao-500">Cargando lotes...</p>}

      {!cargando && error && (
        <div role="alert" className="rounded-xl border border-frambuesa-100 bg-frambuesa-50 p-4 sm:p-5">
          <p className="font-medium text-frambuesa-700">{error}</p>
          <Button variante="secundario" className="mt-3" onClick={recargar}>
            <RefreshCw className="size-4" aria-hidden />
            Reintentar
          </Button>
        </div>
      )}

      {!cargando && !error && filasFiltradas.length === 0 && (
        <div className="rounded-xl border border-dashed border-masa-200 bg-white p-6 text-center sm:p-10">
          <Boxes className="mx-auto size-8 text-cacao-300" aria-hidden />
          <p className="mt-3 font-medium text-cacao-900">
            {totalLotes === 0 ? "Aún no hay lotes registrados" : "No se encontraron lotes"}
          </p>
          <p className="mt-1 text-sm text-cacao-500">
            {totalLotes === 0
              ? productos.length === 0
                ? "Primero registra un insumo para poder crear su lote."
                : "Registra un lote para agregar stock, fecha de entrada y vencimiento."
              : "Prueba con otro nombre de insumo o código de lote."}
          </p>
          {totalLotes === 0 && productos.length === 0 ? (
            <Link to="/insumos" className="mt-4 inline-flex text-sm font-semibold text-frambuesa-600 hover:underline">
              Ir a Insumos
            </Link>
          ) : totalLotes === 0 ? (
            <Button className="mt-4" onClick={() => setFormulario({ modo: "crear" })}>
              <Plus className="size-4" aria-hidden />
              Nuevo lote
            </Button>
          ) : null}
        </div>
      )}

      {!cargando && !error && filasFiltradas.length > 0 && (
        <>
          <div className="space-y-3 xl:hidden">
            {filasFiltradas.map(({ key, producto, lote }) => {
              const stockBajo = lote.stockActual <= lote.stockMinimo;
              return (
                <article
                  key={key}
                  className="rounded-xl border border-masa-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="break-words font-semibold text-cacao-950">{producto.nombre}</h2>
                      <p className="mt-1 break-all font-mono text-xs text-cacao-500">{lote.codigo}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                        stockBajo ? "bg-miel-100 text-miel-700" : "bg-menta-100 text-menta-700"
                      }`}
                    >
                      {stockBajo ? "Stock bajo" : "Disponible"}
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-masa-100 pt-3 text-sm">
                    <div>
                      <p className="text-xs text-cacao-500">Stock actual / mínimo</p>
                      <p className="mt-1 font-medium text-cacao-900">
                        {formatearCantidad(lote.stockActual)} / {formatearCantidad(lote.stockMinimo)}{" "}
                        {producto.simboloUnidad ?? ""}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-cacao-500">Vencimiento</p>
                      <p className="mt-1 font-medium text-cacao-900">
                        {formatearFecha(lote.fechaVencimiento)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setFormulario({ modo: "editar", producto, lote })}
                      aria-label={`Editar lote ${lote.codigo}`}
                      className="rounded-md p-2 text-cacao-500 hover:bg-masa-100 hover:text-cacao-900"
                    >
                      <Pencil className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPorEliminar({ key, producto, lote })}
                      aria-label={`Eliminar lote ${lote.codigo}`}
                      className="rounded-md p-2 text-cacao-500 hover:bg-frambuesa-50 hover:text-frambuesa-700"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="hidden overflow-x-auto overscroll-x-contain rounded-xl border border-masa-200 bg-white xl:block">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-masa-100 text-cacao-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Insumo</th>
                  <th className="px-4 py-3 font-medium">Código de lote</th>
                  <th className="px-4 py-3 font-medium">Stock actual / mínimo</th>
                  <th className="px-4 py-3 font-medium">Vencimiento</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 text-right font-medium">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-masa-100">
                {filasFiltradas.map(({ key, producto, lote }) => {
                  const stockBajo = lote.stockActual <= lote.stockMinimo;
                  return (
                    <tr key={key}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-cacao-900">{producto.nombre}</p>
                        <p className="text-xs text-cacao-500">{producto.simboloUnidad ?? ""}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-cacao-700">{lote.codigo}</td>
                      <td className="px-4 py-3 text-cacao-700">
                        {formatearCantidad(lote.stockActual)} / {formatearCantidad(lote.stockMinimo)}{" "}
                        {producto.simboloUnidad ?? ""}
                      </td>
                      <td className="px-4 py-3 text-cacao-700">
                        {formatearFecha(lote.fechaVencimiento)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            stockBajo ? "bg-miel-100 text-miel-700" : "bg-menta-100 text-menta-700"
                          }`}
                        >
                          {stockBajo ? "Stock bajo" : "Disponible"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setFormulario({ modo: "editar", producto, lote })}
                            aria-label={`Editar lote ${lote.codigo}`}
                            title="Editar lote"
                            className="rounded-md p-2 text-cacao-500 hover:bg-masa-100 hover:text-cacao-900"
                          >
                            <Pencil className="size-4" aria-hidden />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPorEliminar({ key, producto, lote })}
                            aria-label={`Eliminar lote ${lote.codigo}`}
                            title="Eliminar lote"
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
        titulo={formulario?.modo === "editar" ? "Editar lote" : "Nuevo lote"}
        abierto={formulario !== null}
        onCerrar={() => setFormulario(null)}
      >
        {formulario && (
          <LoteForm
            key={formulario.modo === "editar" ? `lote-${formulario.lote.id}` : "nuevo-lote"}
            productos={productos}
            productoInicial={
              formulario.modo === "editar" ? formulario.producto : formulario.productoInicial
            }
            lote={formulario.modo === "editar" ? formulario.lote : undefined}
            onGuardar={guardar}
            onCancelar={() => setFormulario(null)}
          />
        )}
      </Modal>

      <Modal titulo="Eliminar lote" abierto={porEliminar !== null} onCerrar={cerrarEliminar}>
        {porEliminar && (
          <>
            <p>
              ¿Eliminar el lote <strong>{porEliminar.lote.codigo}</strong> de{" "}
              <strong>{porEliminar.producto.nombre}</strong>? Esta acción no se puede deshacer y
              también puede eliminar el historial de movimientos de ese lote.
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
                {eliminando ? "Eliminando..." : "Eliminar lote"}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
