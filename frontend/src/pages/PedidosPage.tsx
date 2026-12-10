import { useMemo, useState } from "react";
import { CalendarDays, ClipboardList, History, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import PedidoForm from "../components/pedidos/PedidoForm";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import PageHeader from "../components/ui/PageHeader";
import { useInventario } from "../hooks/useInventario";
import { usePedidos } from "../hooks/usePedidos";
import { obtenerInventario } from "../services/inventario.service";
import {
  actualizarEstadoPedido,
  actualizarRecetasPedido,
  crearPedidoConRecetas,
  eliminarPedido,
} from "../services/pedido.service";
import { obtenerRecetas } from "../services/receta.service";
import type { ProductoInventario } from "../types/inventario";
import type { Pedido, PedidoConRecetasInput } from "../types/pedido";
import type { Receta } from "../types/receta";
import { obtenerMensajeError } from "../utils/errors";

interface InsumoNecesario {
  id: number;
  nombre: string;
  unidad: string;
  necesario: number;
  disponible: number;
}

const ESTADOS: Record<string, string> = {
  Pendiente: "bg-miel-100 text-miel-700",
  Empezado: "bg-menta-100 text-menta-700",
  Interrumpido: "bg-frambuesa-50 text-frambuesa-700",
  Terminado: "bg-masa-100 text-cacao-700",
};

const etiquetaEstado = (estado: string): string =>
  estado === "Terminado" ? "Entregado" : estado;

const formatearCantidad = (cantidad: number): string =>
  new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 }).format(cantidad);

const calcularInsumosNecesarios = (
  pedido: Pedido,
  recetas: Receta[],
  productos: ProductoInventario[],
): InsumoNecesario[] => {
  const recetasPorId = new Map<number, Receta>();
  const productosPorId = new Map<number, ProductoInventario>();
  for (const receta of recetas) recetasPorId.set(receta.id, receta);
  for (const producto of productos) productosPorId.set(producto.id, producto);
  const necesidadesPorId = new Map<number, InsumoNecesario>();

  for (const recetaPedido of pedido.recetas) {
    const receta = recetasPorId.get(recetaPedido.idReceta);
    if (!receta) {
      throw new Error(`No se encontró la receta ${recetaPedido.nombre} para revisar sus insumos.`);
    }

    for (const insumo of receta.insumos) {
      const necesidad = necesidadesPorId.get(insumo.id) ?? {
        id: insumo.id,
        nombre: insumo.nombre,
        unidad: insumo.simboloUnidadMedida,
        necesario: 0,
        disponible: 0,
      };
      necesidad.necesario += insumo.cantidad * recetaPedido.cantidad;
      necesidadesPorId.set(insumo.id, necesidad);
    }
  }

  if (necesidadesPorId.size === 0) {
    throw new Error("No se encontraron insumos asociados a las recetas de este pedido.");
  }

  for (const necesidad of necesidadesPorId.values()) {
    const producto = productosPorId.get(necesidad.id);
    necesidad.disponible = producto
      ? producto.lotes.reduce((total, lote) => total + lote.stockActual, 0)
      : 0;
    if (producto?.simboloUnidad) necesidad.unidad = producto.simboloUnidad;
  }

  return Array.from(necesidadesPorId.values()).sort((a, b) =>
    a.nombre.localeCompare(b.nombre, "es"),
  );
};

const mensajeAmigableDeStock = (mensaje: string, productos: ProductoInventario[]): string => {
  const coincidencia = mensaje.match(
    /Stock insuficiente para el insumo ID (\d+)\. Necesario: ([\d.]+), disponible: ([\d.]+)/i,
  );
  if (!coincidencia) return mensaje;

  const producto = productos.find((item) => item.id === Number(coincidencia[1]));
  if (!producto) {
    return "No hay suficiente stock para preparar este pedido. Revisa las existencias de tus insumos.";
  }

  const necesario = Number(coincidencia[2]);
  const disponible = Number(coincidencia[3]);
  if (!Number.isFinite(necesario) || !Number.isFinite(disponible)) {
    return `No hay suficiente stock de ${producto.nombre}. Revisa sus lotes antes de confirmar la entrega.`;
  }

  const formato = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 });
  const unidad = producto.simboloUnidad ? ` ${producto.simboloUnidad}` : "";
  return `No hay suficiente stock de ${producto.nombre}: se necesitan ${formato.format(necesario)}${unidad} y hay ${formato.format(disponible)}${unidad} disponibles. Registra un lote o ajusta la cantidad del pedido.`;
};

const formatearFecha = (fecha: string): string => {
  const fechaLocal = new Date(`${fecha.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(fechaLocal.getTime())) return fecha;

  return fechaLocal.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function PedidosPage() {
  const { pedidos, advertenciaRecetas, cargando, error, recargar } = usePedidos();
  const { productos: productosInventario } = useInventario();
  const [busqueda, setBusqueda] = useState("");
  const [creando, setCreando] = useState(false);
  const [pedidoEditando, setPedidoEditando] = useState<Pedido | null>(null);
  const [pedidoPorEmpezar, setPedidoPorEmpezar] = useState<Pedido | null>(null);
  const [pedidoPorEntregar, setPedidoPorEntregar] = useState<Pedido | null>(null);
  const [insumosNecesarios, setInsumosNecesarios] = useState<InsumoNecesario[] | null>(null);
  const [comprobandoStock, setComprobandoStock] = useState(false);
  const [errorComprobacionStock, setErrorComprobacionStock] = useState<string | null>(null);
  const [pedidoPorEliminar, setPedidoPorEliminar] = useState<Pedido | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);
  const [procesandoPedidoId, setProcesandoPedidoId] = useState<number | null>(null);

  const pedidosActivos = useMemo(
    () => pedidos.filter((pedido) => pedido.estado !== "Terminado"),
    [pedidos],
  );
  const enPreparacion = useMemo(
    () =>
      pedidosActivos.filter(
        (pedido) => pedido.estado === "Empezado" || pedido.estado === "Interrumpido",
      ).length,
    [pedidosActivos],
  );

  const guardarPedido = async (datos: PedidoConRecetasInput) => {
    if (pedidoEditando) {
      await actualizarRecetasPedido(pedidoEditando.id, datos.recetas);
    } else {
      await crearPedidoConRecetas(datos);
    }
    setCreando(false);
    setPedidoEditando(null);
    recargar();
  };

  const cambiarEstado = async (pedido: Pedido, estado: string): Promise<boolean> => {
    setErrorAccion(null);
    setProcesandoPedidoId(pedido.id);
    try {
      await actualizarEstadoPedido(pedido.id, estado);
      recargar();
      return true;
    } catch (e) {
      const mensaje = obtenerMensajeError(e, `No se pudo actualizar el pedido #${pedido.id}.`);
      setErrorAccion(mensajeAmigableDeStock(mensaje, productosInventario));
      return false;
    } finally {
      setProcesandoPedidoId(null);
    }
  };

  const confirmarEntrega = async () => {
    if (!pedidoPorEntregar) return;
    const actualizado = await cambiarEstado(pedidoPorEntregar, "Terminado");
    if (actualizado) setPedidoPorEntregar(null);
  };

  const revisarStockParaEmpezar = async (pedido: Pedido) => {
    setErrorAccion(null);
    setErrorComprobacionStock(null);
    setInsumosNecesarios(null);
    setPedidoPorEmpezar(pedido);
    setComprobandoStock(true);
    try {
      const [recetas, inventario] = await Promise.all([
        obtenerRecetas(),
        obtenerInventario(),
      ]);
      setInsumosNecesarios(calcularInsumosNecesarios(pedido, recetas, inventario.productos));
    } catch (e) {
      setErrorComprobacionStock(
        obtenerMensajeError(e, "No se pudieron revisar las existencias para este pedido."),
      );
    } finally {
      setComprobandoStock(false);
    }
  };

  const confirmarInicio = async () => {
    if (!pedidoPorEmpezar) return;
    const actualizado = await cambiarEstado(pedidoPorEmpezar, "Empezado");
    if (actualizado) {
      setPedidoPorEmpezar(null);
      setInsumosNecesarios(null);
      setErrorComprobacionStock(null);
    }
  };

  const cerrarEliminar = () => {
    setPedidoPorEliminar(null);
    setErrorEliminar(null);
  };

  const confirmarEliminar = async () => {
    if (!pedidoPorEliminar) return;
    setProcesandoPedidoId(pedidoPorEliminar.id);
    setErrorEliminar(null);
    try {
      await eliminarPedido(pedidoPorEliminar.id);
      cerrarEliminar();
      recargar();
    } catch (e) {
      setErrorEliminar(obtenerMensajeError(e, "No se pudo eliminar el pedido."));
    } finally {
      setProcesandoPedidoId(null);
    }
  };

  const pendientes = useMemo(
    () => pedidos.filter((pedido) => pedido.estado === "Pendiente").length,
    [pedidos],
  );

  const pedidosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es");
    if (!termino) return pedidosActivos;

    return pedidosActivos.filter((pedido) =>
      `#${pedido.id} ${etiquetaEstado(pedido.estado)} ${pedido.recetas.map((receta) => receta.nombre).join(" ")}`
        .toLocaleLowerCase("es")
        .includes(termino),
    );
  }, [busqueda, pedidosActivos]);

  return (
    <>
      <PageHeader
        titulo="Pedidos"
        descripcion="Administra las entregas y las recetas solicitadas."
        accion={
          <div className="flex flex-wrap gap-2">
            <Link
              to="/historial-pedidos"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-masa-200 bg-white px-4 py-2.5 text-sm font-semibold text-cacao-900 transition-colors hover:bg-masa-100"
            >
              <History className="size-4" aria-hidden />
              Historial
            </Link>
            <Button onClick={() => setCreando(true)} disabled={cargando}>
              <Plus className="size-4" aria-hidden />
              Nuevo pedido
            </Button>
          </div>
        }
      />

      <section aria-label="Resumen de pedidos" className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-masa-200 bg-white p-4">
          <span className="grid size-10 place-items-center rounded-lg bg-masa-100 text-cacao-700">
            <ClipboardList className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-2xl font-semibold text-cacao-950">{pedidosActivos.length}</p>
            <p className="text-sm text-cacao-500">Pedidos activos</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-masa-200 bg-white p-4">
          <span className="grid size-10 place-items-center rounded-lg bg-miel-100 text-miel-700">
            <CalendarDays className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-2xl font-semibold text-cacao-950">{pendientes}</p>
            <p className="text-sm text-cacao-500">Pendientes</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-masa-200 bg-white p-4">
          <span className="grid size-10 place-items-center rounded-lg bg-menta-100 text-menta-700">
            <CalendarDays className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-2xl font-semibold text-cacao-950">{enPreparacion}</p>
            <p className="text-sm text-cacao-500">En preparación</p>
          </div>
        </div>
      </section>

      {errorAccion && (
        <p role="alert" className="mb-4 rounded-lg border border-frambuesa-100 bg-frambuesa-50 p-3 text-sm text-frambuesa-700">
          {errorAccion}
        </p>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="relative block w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cacao-300"
            aria-hidden
          />
          <span className="sr-only">Buscar pedido, estado o receta</span>
          <input
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar pedido, estado o receta"
            className="w-full rounded-lg border border-masa-200 bg-white py-2.5 pl-9 pr-3 text-sm text-cacao-900 outline-none placeholder:text-cacao-300 focus:border-frambuesa-400"
          />
        </label>
        <Button variante="secundario" onClick={recargar} disabled={cargando}>
          <RefreshCw className={`size-4 ${cargando ? "animate-spin" : ""}`} aria-hidden />
          Actualizar
        </Button>
      </div>

      {!cargando && !error && advertenciaRecetas && (
        <div role="status" className="mb-4 rounded-xl border border-miel-100 bg-miel-100 p-4 text-sm text-cacao-800">
          No se pudieron mostrar las recetas asociadas: {advertenciaRecetas}
        </div>
      )}

      {cargando && <p className="text-cacao-500">Cargando pedidos...</p>}

      {!cargando && error && (
        <div role="alert" className="rounded-xl border border-frambuesa-100 bg-frambuesa-50 p-4 sm:p-5">
          <p className="font-medium text-frambuesa-700">{error}</p>
          <Button variante="secundario" className="mt-3" onClick={recargar}>
            <RefreshCw className="size-4" aria-hidden />
            Reintentar
          </Button>
        </div>
      )}

      {!cargando && !error && pedidosFiltrados.length === 0 && (
        <div className="rounded-xl border border-dashed border-masa-200 bg-white p-6 text-center sm:p-10">
          <ClipboardList className="mx-auto size-8 text-cacao-300" aria-hidden />
          <p className="mt-3 font-medium text-cacao-900">
            {pedidosActivos.length === 0 ? "No hay pedidos activos" : "No se encontraron resultados"}
          </p>
          <p className="mt-1 text-sm text-cacao-500">
            {pedidosActivos.length === 0
              ? "Crea un pedido nuevo o consulta los pedidos entregados en el historial."
              : "Prueba con otro número, estado o nombre de receta."}
          </p>
        </div>
      )}

      {!cargando && !error && pedidosFiltrados.length > 0 && (
        <section aria-label="Lista de pedidos" className="grid gap-4 xl:grid-cols-2">
          {pedidosFiltrados.map((pedido) => (
            <article key={pedido.id} className="rounded-xl border border-masa-200 bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl text-cacao-950">Pedido #{pedido.id}</h2>
                  <p className="mt-1 text-sm text-cacao-500">
                    Entrega: {formatearFecha(pedido.fechaEntrega)}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    ESTADOS[pedido.estado] ?? "bg-masa-100 text-cacao-700"
                  }`}
                >
                  {etiquetaEstado(pedido.estado)}
                </span>
              </div>

              <h3 className="mb-2 mt-5 text-sm font-semibold text-cacao-800">Recetas</h3>
              {pedido.recetas.length === 0 ? (
                <p className="text-sm text-cacao-500">No hay recetas asociadas a este pedido.</p>
              ) : (
                <ul className="divide-y divide-masa-100">
                  {pedido.recetas.map((receta) => (
                    <li key={receta.idReceta} className="flex items-center justify-between gap-3 py-2.5">
                      <span className="text-sm text-cacao-800">{receta.nombre}</span>
                      <span className="rounded-md bg-masa-100 px-2.5 py-1 text-xs font-medium text-cacao-700">
                        {receta.cantidad} {receta.cantidad === 1 ? "tanda" : "tandas"} · rendimiento {receta.rendimiento}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-masa-100 pt-4">
                {pedido.estado !== "Terminado" && (
                  <>
                    <Button
                      variante="secundario"
                      onClick={() => {
                        setErrorAccion(null);
                        setPedidoEditando(pedido);
                      }}
                      disabled={procesandoPedidoId === pedido.id}
                    >
                      <Pencil className="size-4" aria-hidden />
                      Editar recetas
                    </Button>
                    {pedido.estado === "Pendiente" && (
                      <Button
                        variante="secundario"
                        onClick={() => void revisarStockParaEmpezar(pedido)}
                        disabled={procesandoPedidoId === pedido.id}
                      >
                        Empezar
                      </Button>
                    )}
                    {pedido.estado === "Empezado" && (
                      <>
                        <Button
                          variante="secundario"
                          onClick={() => void cambiarEstado(pedido, "Interrumpido")}
                          disabled={procesandoPedidoId === pedido.id}
                        >
                          Pausar
                        </Button>
                        <Button
                          onClick={() => setPedidoPorEntregar(pedido)}
                          disabled={procesandoPedidoId === pedido.id || pedido.recetas.length === 0}
                        >
                          Marcar entregado
                        </Button>
                      </>
                    )}
                    {pedido.estado === "Interrumpido" && (
                      <Button
                        variante="secundario"
                        onClick={() => void cambiarEstado(pedido, "Empezado")}
                        disabled={procesandoPedidoId === pedido.id}
                      >
                        Reanudar
                      </Button>
                    )}
                    <Button
                      variante="peligro"
                      onClick={() => {
                        setErrorEliminar(null);
                        setPedidoPorEliminar(pedido);
                      }}
                      disabled={procesandoPedidoId === pedido.id}
                    >
                      <Trash2 className="size-4" aria-hidden />
                      Eliminar
                    </Button>
                  </>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      <Modal
        titulo={pedidoEditando ? "Editar recetas del pedido" : "Nuevo pedido"}
        abierto={creando || pedidoEditando !== null}
        onCerrar={() => {
          setCreando(false);
          setPedidoEditando(null);
        }}
      >
        {(creando || pedidoEditando) && (
          <PedidoForm
            key={pedidoEditando ? `pedido-${pedidoEditando.id}` : "pedido-nuevo"}
            pedido={pedidoEditando ?? undefined}
            onGuardar={guardarPedido}
            onCancelar={() => {
              setCreando(false);
              setPedidoEditando(null);
            }}
          />
        )}
      </Modal>

      <Modal
        titulo="Revisar insumos para empezar"
        abierto={pedidoPorEmpezar !== null}
        onCerrar={() => {
          setPedidoPorEmpezar(null);
          setInsumosNecesarios(null);
          setErrorComprobacionStock(null);
        }}
      >
        {pedidoPorEmpezar && (
          <>
            <p>
              Antes de empezar el pedido <strong>#{pedidoPorEmpezar.id}</strong>, revisa los
              insumos necesarios. El stock se descontará al marcarlo como entregado.
            </p>
            {comprobandoStock && (
              <p role="status" className="mt-3 text-sm text-cacao-500">
                Revisando las existencias actuales...
              </p>
            )}
            {errorComprobacionStock && (
              <p role="alert" className="mt-3 rounded-lg bg-miel-100 px-3 py-2 text-sm text-cacao-800">
                {errorComprobacionStock} Puedes empezar; el backend volverá a validar el stock al
                entregar el pedido.
              </p>
            )}
            {insumosNecesarios && (
              <>
                <ul className="mt-4 max-h-56 divide-y divide-masa-100 overflow-y-auto rounded-lg border border-masa-200 px-3">
                  {insumosNecesarios.map((insumo) => {
                    const faltaStock = insumo.disponible < insumo.necesario;
                    return (
                      <li key={insumo.id} className="flex items-center justify-between gap-3 py-2.5">
                        <span className="text-sm font-medium text-cacao-900">{insumo.nombre}</span>
                        <span className={`text-right text-xs ${faltaStock ? "text-frambuesa-700" : "text-cacao-600"}`}>
                          Necesario: {formatearCantidad(insumo.necesario)} {insumo.unidad}
                          <br />
                          Disponible: {formatearCantidad(insumo.disponible)} {insumo.unidad}
                          {faltaStock && (
                            <>
                              <br />
                              Falta: {formatearCantidad(insumo.necesario - insumo.disponible)}{" "}
                              {insumo.unidad}
                            </>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {insumosNecesarios.some((insumo) => insumo.disponible < insumo.necesario) ? (
                  <p role="alert" className="mt-3 rounded-lg bg-frambuesa-50 px-3 py-2 text-sm text-frambuesa-700">
                    Hay insumos con stock insuficiente. Puedes empezar el pedido, pero registra stock
                    antes de marcarlo como entregado.
                  </p>
                ) : (
                  <p role="status" className="mt-3 rounded-lg bg-menta-100 px-3 py-2 text-sm text-menta-700">
                    El stock actual alcanza para preparar este pedido.
                  </p>
                )}
              </>
            )}
            {errorAccion && (
              <p role="alert" className="mt-3 rounded-lg bg-frambuesa-50 px-3 py-2 text-sm text-frambuesa-700">
                {errorAccion}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <Button
                variante="secundario"
                onClick={() => {
                  setPedidoPorEmpezar(null);
                  setInsumosNecesarios(null);
                  setErrorComprobacionStock(null);
                }}
              >
                Cancelar
              </Button>
              <Button
                onClick={() => void confirmarInicio()}
                disabled={comprobandoStock || procesandoPedidoId === pedidoPorEmpezar.id}
              >
                {procesandoPedidoId === pedidoPorEmpezar.id ? "Iniciando..." : "Empezar pedido"}
              </Button>
            </div>
          </>
        )}
      </Modal>

      <Modal
        titulo="Confirmar entrega"
        abierto={pedidoPorEntregar !== null}
        onCerrar={() => setPedidoPorEntregar(null)}
      >
        {pedidoPorEntregar && (
          <>
            <p>
              ¿Confirmas que el pedido <strong>#{pedidoPorEntregar.id}</strong> fue entregado? Al
              confirmar, se descontarán del inventario los insumos utilizados. Si el stock no
              alcanza, el pedido no se marcará como entregado.
            </p>
            {errorAccion && (
              <p role="alert" className="mt-3 rounded-lg bg-frambuesa-50 px-3 py-2 text-sm text-frambuesa-700">
                {errorAccion}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <Button variante="secundario" onClick={() => setPedidoPorEntregar(null)}>
                Cancelar
              </Button>
              <Button
                onClick={() => void confirmarEntrega()}
                disabled={procesandoPedidoId === pedidoPorEntregar.id}
              >
                {procesandoPedidoId === pedidoPorEntregar.id ? "Procesando..." : "Confirmar entrega"}
              </Button>
            </div>
          </>
        )}
      </Modal>

      <Modal titulo="Eliminar pedido" abierto={pedidoPorEliminar !== null} onCerrar={cerrarEliminar}>
        {pedidoPorEliminar && (
          <>
            <p>
              ¿Eliminar el pedido <strong>#{pedidoPorEliminar.id}</strong>? Esta acción no se puede
              deshacer.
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
              <Button
                variante="peligro"
                onClick={() => void confirmarEliminar()}
                disabled={procesandoPedidoId === pedidoPorEliminar.id}
              >
                {procesandoPedidoId === pedidoPorEliminar.id ? "Eliminando..." : "Eliminar pedido"}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
