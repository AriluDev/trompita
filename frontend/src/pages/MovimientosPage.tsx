import { useMemo, useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, RefreshCw } from "lucide-react";

import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";
import { useMovimientos } from "../hooks/useMovimientos";

const formatearCantidad = (cantidad: number): string =>
  new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 }).format(cantidad);

export default function MovimientosPage() {
  const { movimientos, cargando, error, recargar } = useMovimientos();
  const [loteSeleccionado, setLoteSeleccionado] = useState("todos");

  const lotes = useMemo(() => {
    const porId = new Map<number, string>();
    for (const movimiento of movimientos) {
      porId.set(
        movimiento.idLote,
        movimiento.codigoLote ?? `Lote #${movimiento.idLote}`,
      );
    }
    return [...porId.entries()].sort((a, b) => a[0] - b[0]);
  }, [movimientos]);

  const movimientosFiltrados = useMemo(
    () =>
      loteSeleccionado === "todos"
        ? movimientos
        : movimientos.filter((movimiento) => movimiento.idLote === Number(loteSeleccionado)),
    [loteSeleccionado, movimientos],
  );

  return (
    <>
      <PageHeader
        titulo="Movimientos de inventario"
        descripcion="Consulta las entradas y descuentos registrados para cada lote."
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="w-full max-w-sm">
          <span className="mb-1 block text-sm font-medium">Filtrar por lote</span>
          <select
            value={loteSeleccionado}
            onChange={(event) => setLoteSeleccionado(event.target.value)}
            className="w-full rounded-lg border border-masa-200 bg-white px-3 py-2.5 text-sm text-cacao-900 focus:border-frambuesa-400 focus:outline-none"
          >
            <option value="todos">Todos los lotes</option>
            {lotes.map(([id, codigo]) => (
              <option key={id} value={id}>
                {codigo}
              </option>
            ))}
          </select>
        </label>
        <Button variante="secundario" onClick={recargar} disabled={cargando}>
          <RefreshCw className={`size-4 ${cargando ? "animate-spin" : ""}`} aria-hidden />
          Actualizar
        </Button>
      </div>

      {cargando && <p className="text-cacao-500">Cargando movimientos...</p>}

      {!cargando && error && (
        <div role="alert" className="rounded-xl border border-frambuesa-100 bg-frambuesa-50 p-4 sm:p-5">
          <p className="font-medium text-frambuesa-700">{error}</p>
          <Button variante="secundario" className="mt-3" onClick={recargar}>
            <RefreshCw className="size-4" aria-hidden />
            Reintentar
          </Button>
        </div>
      )}

      {!cargando && !error && movimientosFiltrados.length === 0 && (
        <div className="rounded-xl border border-dashed border-masa-200 bg-white p-6 text-center sm:p-10">
          <p className="font-medium text-cacao-900">
            {movimientos.length === 0
              ? "Aún no hay movimientos registrados"
              : "Este lote no tiene movimientos"}
          </p>
          <p className="mt-1 text-sm text-cacao-500">
            Los descuentos de inventario aparecerán aquí cuando se complete un pedido.
          </p>
        </div>
      )}

      {!cargando && !error && movimientosFiltrados.length > 0 && (
        <>
          <div className="space-y-3 xl:hidden">
            {movimientosFiltrados.map((movimiento) => {
              const esEntrada = movimiento.tipo === "Suma";
              return (
                <article
                  key={movimiento.id}
                  className="rounded-xl border border-masa-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-words font-semibold text-cacao-950">
                        {movimiento.nombreInsumo ?? "Insumo no disponible"}
                      </p>
                      <p className="mt-1 font-mono text-xs text-cacao-500">
                        {movimiento.codigoLote ?? `Lote #${movimiento.idLote}`}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        esEntrada ? "bg-menta-100 text-menta-700" : "bg-frambuesa-50 text-frambuesa-700"
                      }`}
                    >
                      {esEntrada ? "Entrada" : "Descuento"}
                    </span>
                  </div>
                  <p className="mt-3 border-t border-masa-100 pt-3 text-right text-lg font-semibold text-cacao-900">
                    {formatearCantidad(movimiento.cantidad)}
                    {movimiento.simboloUnidad ? ` ${movimiento.simboloUnidad}` : ""}
                  </p>
                </article>
              );
            })}
          </div>
          <div className="hidden overflow-x-auto overscroll-x-contain rounded-xl border border-masa-200 bg-white xl:block">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-masa-100 text-cacao-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Movimiento</th>
                  <th className="px-4 py-3 font-medium">Insumo</th>
                  <th className="px-4 py-3 font-medium">Lote</th>
                  <th className="px-4 py-3 text-right font-medium">Cantidad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-masa-100">
                {movimientosFiltrados.map((movimiento) => {
                  const esEntrada = movimiento.tipo === "Suma";
                  return (
                    <tr key={movimiento.id}>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            esEntrada
                              ? "bg-menta-100 text-menta-700"
                              : "bg-frambuesa-50 text-frambuesa-700"
                          }`}
                        >
                          {esEntrada ? (
                            <ArrowDownToLine className="size-3.5" aria-hidden />
                          ) : (
                            <ArrowUpFromLine className="size-3.5" aria-hidden />
                          )}
                          {esEntrada ? "Entrada" : "Descuento"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-cacao-900">
                        {movimiento.nombreInsumo ?? "Insumo no disponible"}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-cacao-700">
                        {movimiento.codigoLote ?? `Lote #${movimiento.idLote}`}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-cacao-900">
                        {formatearCantidad(movimiento.cantidad)}
                        {movimiento.simboloUnidad ? ` ${movimiento.simboloUnidad}` : ""}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
      {!cargando && !error && movimientos.length > 0 && (
        <p className="mt-3 text-xs text-cacao-500">
          La API no proporciona la fecha del movimiento; las cantidades se muestran en gramos (gr) o mililitros (ml), según el insumo.
        </p>
      )}
    </>
  );
}
