import { useMemo, useState } from "react";
import { Boxes, Pencil, Package, Plus, RefreshCw, Search, Trash2, TriangleAlert } from "lucide-react";

import InsumoForm from "../components/inventario/InsumoForm";
import LoteForm from "../components/inventario/LoteForm";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import PageHeader from "../components/ui/PageHeader";
import { useInventario } from "../hooks/useInventario";
import {
  actualizarInsumo,
  actualizarLote,
  crearInsumo,
  crearLote,
  eliminarInsumo,
  eliminarLote,
} from "../services/inventario.service";
import type { InsumoInput, LoteInput, LoteInventario, ProductoInventario } from "../types/inventario";
import { obtenerMensajeError } from "../utils/errors";

interface FilaInventario {
  key: string;
  producto: ProductoInventario;
  lote: LoteInventario | null;
}

type FormularioInsumo =
  | { modo: "crear" }
  | { modo: "editar"; producto: ProductoInventario };

type FormularioLote =
  | { modo: "crear"; productoInicial?: ProductoInventario }
  | { modo: "editar"; producto: ProductoInventario; lote: LoteInventario };

type RegistroEliminar =
  | { tipo: "insumo"; producto: ProductoInventario }
  | { tipo: "lote"; producto: ProductoInventario; lote: LoteInventario };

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

export default function InventarioPage() {
  const { productos, unidades, cargando, error, recargar } = useInventario();
  const [busqueda, setBusqueda] = useState("");
  const [formularioInsumo, setFormularioInsumo] = useState<FormularioInsumo | null>(null);
  const [formularioLote, setFormularioLote] = useState<FormularioLote | null>(null);
  const [porEliminar, setPorEliminar] = useState<RegistroEliminar | null>(null);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const guardarInsumo = async (datos: InsumoInput) => {
    if (formularioInsumo?.modo === "editar") {
      await actualizarInsumo(formularioInsumo.producto.id, datos);
    } else {
      await crearInsumo(datos);
    }
    setFormularioInsumo(null);
    recargar();
  };

  const guardarLote = async (datos: LoteInput) => {
    if (formularioLote?.modo === "editar") {
      await actualizarLote(formularioLote.lote.id, datos);
    } else {
      if (!datos.fechaVencimiento) {
        throw new Error("La fecha de vencimiento es obligatoria para crear un lote.");
      }
      await crearLote({ ...datos, fechaVencimiento: datos.fechaVencimiento });
    }
    setFormularioLote(null);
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
      if (porEliminar.tipo === "insumo") {
        await eliminarInsumo(porEliminar.producto.nombre);
      } else {
        await eliminarLote(porEliminar.lote.id);
      }
      cerrarEliminar();
      recargar();
    } catch (e) {
      setErrorEliminar(obtenerMensajeError(e, "No se pudo eliminar el registro"));
    } finally {
      setEliminando(false);
    }
  };

  const totalLotes = useMemo(
    () => productos.reduce((total, producto) => total + producto.lotes.length, 0),
    [productos],
  );

  const lotesBajoStock = useMemo(
    () =>
      productos.reduce(
        (total, producto) =>
          total +
          producto.lotes.filter((lote) => lote.stockActual <= lote.stockMinimo).length,
        0,
      ),
    [productos],
  );

  const filas = useMemo<FilaInventario[]>(
    () =>
      productos.flatMap((producto): FilaInventario[] => {
        if (producto.lotes.length === 0) {
          return [{ key: `sin-lotes-${producto.id}`, producto, lote: null }];
        }

        return producto.lotes.map((lote): FilaInventario => ({
          key: `lote-${lote.id}`,
          producto,
          lote,
        }));
      }),
    [productos],
  );

  const filasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es");
    if (!termino) return filas;

    return filas.filter(({ producto, lote }) =>
      `${producto.nombre} ${lote?.codigo ?? ""}`.toLocaleLowerCase("es").includes(termino),
    );
  }, [busqueda, filas]);

  return (
    <>
      <PageHeader
        titulo="Mi inventario"
        descripcion="Administra tus insumos, lotes y niveles de stock."
        accion={
          <div className="flex flex-wrap gap-2">
            <Button variante="secundario" onClick={() => setFormularioLote({ modo: "crear" })} disabled={cargando || !!error || productos.length === 0}>
              <Plus className="size-4" aria-hidden />
              Nuevo lote
            </Button>
            <Button onClick={() => setFormularioInsumo({ modo: "crear" })} disabled={cargando || !!error}>
              <Plus className="size-4" aria-hidden />
              Nuevo insumo
            </Button>
          </div>
        }
      />

      <section aria-label="Resumen del inventario" className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-masa-200 bg-white p-4">
          <span className="grid size-10 place-items-center rounded-lg bg-menta-100 text-menta-700">
            <Package className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-2xl font-semibold text-cacao-950">{productos.length}</p>
            <p className="text-sm text-cacao-500">Insumos registrados</p>
          </div>
        </div>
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

      {cargando && <p className="text-cacao-500">Cargando inventario...</p>}

      {!cargando && error && (
        <div role="alert" className="rounded-xl border border-frambuesa-100 bg-frambuesa-50 p-5">
          <p className="font-medium text-frambuesa-700">{error}</p>
          <Button variante="secundario" className="mt-3" onClick={recargar}>
            <RefreshCw className="size-4" aria-hidden />
            Reintentar
          </Button>
        </div>
      )}

      {!cargando && !error && filasFiltradas.length === 0 && (
        <div className="rounded-xl border border-dashed border-masa-200 bg-white p-10 text-center">
          <Package className="mx-auto size-8 text-cacao-300" aria-hidden />
          <p className="mt-3 font-medium text-cacao-900">
            {productos.length === 0
              ? "Aún no hay insumos registrados"
              : "No se encontraron resultados"}
          </p>
          <p className="mt-1 text-sm text-cacao-500">
            {productos.length === 0
              ? "Registra un insumo para comenzar a organizar tu inventario."
              : "Prueba con otro nombre de insumo o código de lote."}
          </p>
        </div>
      )}

      {!cargando && !error && filasFiltradas.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-masa-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-masa-100 text-cacao-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Insumo</th>
                  <th className="px-4 py-3 font-medium">Lote</th>
                  <th className="px-4 py-3 font-medium">Stock actual / mínimo</th>
                  <th className="px-4 py-3 font-medium">Vencimiento</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 text-right font-medium">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-masa-100">
                {filasFiltradas.map(({ key, producto, lote }, index) => {
                  const stockBajo = lote !== null && lote.stockActual <= lote.stockMinimo;
                  const esPrimeraFilaProducto =
                    index === 0 || filasFiltradas[index - 1].producto.id !== producto.id;

                  return (
                    <tr key={key}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-cacao-900">{producto.nombre}</p>
                        <p className="text-xs text-cacao-500">
                          {producto.simboloUnidad ?? `Unidad ${producto.idUnidadMedida} no encontrada`}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-cacao-700">
                        {lote?.codigo ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-cacao-700">
                        {lote
                          ? `${formatearCantidad(lote.stockActual)} / ${formatearCantidad(lote.stockMinimo)} ${producto.simboloUnidad ?? ""}`
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-cacao-700">
                        {formatearFecha(lote?.fechaVencimiento ?? null)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            !lote
                              ? "bg-masa-100 text-cacao-600"
                              : stockBajo
                                ? "bg-miel-100 text-miel-700"
                                : "bg-menta-100 text-menta-700"
                          }`}
                        >
                          {!lote ? "Sin lotes" : stockBajo ? "Stock bajo" : "Disponible"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          {esPrimeraFilaProducto && (
                            <>
                              <button
                                type="button"
                                onClick={() => setFormularioInsumo({ modo: "editar", producto })}
                                aria-label={`Editar insumo ${producto.nombre}`}
                                title="Editar insumo"
                                className="rounded-md p-2 text-cacao-500 hover:bg-masa-100 hover:text-cacao-900"
                              >
                                <Pencil className="size-4" aria-hidden />
                              </button>
                              <button
                                type="button"
                                onClick={() => setPorEliminar({ tipo: "insumo", producto })}
                                aria-label={`Eliminar insumo ${producto.nombre}`}
                                title="Eliminar insumo"
                                className="rounded-md p-2 text-cacao-500 hover:bg-frambuesa-50 hover:text-frambuesa-700"
                              >
                                <Trash2 className="size-4" aria-hidden />
                              </button>
                            </>
                          )}
                          {lote ? (
                            <>
                              <button
                                type="button"
                                onClick={() => setFormularioLote({ modo: "editar", producto, lote })}
                                aria-label={`Editar lote ${lote.codigo}`}
                                title="Editar lote"
                                className="rounded-md p-2 text-cacao-500 hover:bg-masa-100 hover:text-cacao-900"
                              >
                                <Pencil className="size-4" aria-hidden />
                              </button>
                              <button
                                type="button"
                                onClick={() => setPorEliminar({ tipo: "lote", producto, lote })}
                                aria-label={`Eliminar lote ${lote.codigo}`}
                                title="Eliminar lote"
                                className="rounded-md p-2 text-cacao-500 hover:bg-frambuesa-50 hover:text-frambuesa-700"
                              >
                                <Trash2 className="size-4" aria-hidden />
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setFormularioLote({ modo: "crear", productoInicial: producto })}
                              aria-label={`Agregar lote para ${producto.nombre}`}
                              title="Agregar lote"
                              className="rounded-md p-2 text-cacao-500 hover:bg-menta-100 hover:text-menta-700"
                            >
                              <Plus className="size-4" aria-hidden />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        titulo={formularioInsumo?.modo === "editar" ? "Editar insumo" : "Nuevo insumo"}
        abierto={formularioInsumo !== null}
        onCerrar={() => setFormularioInsumo(null)}
      >
        {formularioInsumo && (
          <InsumoForm
            key={formularioInsumo.modo === "editar" ? `editar-${formularioInsumo.producto.id}` : "crear"}
            unidades={unidades}
            producto={formularioInsumo.modo === "editar" ? formularioInsumo.producto : undefined}
            onGuardar={guardarInsumo}
            onCancelar={() => setFormularioInsumo(null)}
          />
        )}
      </Modal>

      <Modal
        titulo={formularioLote?.modo === "editar" ? "Editar lote" : "Nuevo lote"}
        abierto={formularioLote !== null}
        onCerrar={() => setFormularioLote(null)}
      >
        {formularioLote && (
          <LoteForm
            key={formularioLote.modo === "editar" ? `editar-${formularioLote.lote.id}` : "crear"}
            productos={productos}
            productoInicial={
              formularioLote.modo === "editar"
                ? formularioLote.producto
                : formularioLote.productoInicial
            }
            lote={formularioLote.modo === "editar" ? formularioLote.lote : undefined}
            onGuardar={guardarLote}
            onCancelar={() => setFormularioLote(null)}
          />
        )}
      </Modal>

      <Modal
        titulo={porEliminar?.tipo === "lote" ? "Eliminar lote" : "Eliminar insumo"}
        abierto={porEliminar !== null}
        onCerrar={cerrarEliminar}
      >
        {porEliminar && (
          <>
            <p>
              {porEliminar.tipo === "lote" ? (
                <>
                  ¿Eliminar el lote <strong>{porEliminar.lote.codigo}</strong> de{" "}
                  <strong>{porEliminar.producto.nombre}</strong>? Esta acción no se puede deshacer.
                </>
              ) : (
                <>
                  ¿Eliminar el insumo <strong>{porEliminar.producto.nombre}</strong>? Si tiene lotes
                  asociados, el backend puede impedir la eliminación.
                </>
              )}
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
                {eliminando ? "Eliminando..." : "Eliminar"}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
