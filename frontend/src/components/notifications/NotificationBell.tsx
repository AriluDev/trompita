import { useEffect, useMemo, useState } from "react";
import { Bell, Check, CheckCheck, X } from "lucide-react";
import { Link } from "react-router-dom";

import { useInventario } from "../../hooks/useInventario";

const STORAGE_KEY = "trompita:stock-alerts:read:v1";

const formatearCantidad = (cantidad: number): string =>
  new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 }).format(cantidad);

export default function NotificationBell() {
  const { productos, cargando, error, recargar } = useInventario();
  const [abierto, setAbierto] = useState(false);
  const [idsLeidos, setIdsLeidos] = useState<number[]>([]);
  const [lecturasCargadas, setLecturasCargadas] = useState(false);
  const [errorPersistencia, setErrorPersistencia] = useState<string | null>(null);

  const alertas = useMemo(
    () =>
      productos
        .flatMap((producto) =>
          producto.lotes
            .filter((lote) => lote.stockActual <= lote.stockMinimo)
            .map((lote) => ({
              id: lote.id,
              nombreInsumo: producto.nombre,
              simboloUnidad: producto.simboloUnidad,
              lote,
            })),
        )
        .sort((a, b) => a.nombreInsumo.localeCompare(b.nombreInsumo, "es")),
    [productos],
  );
  const leidos = useMemo(() => new Set(idsLeidos), [idsLeidos]);
  const noLeidos = error ? [] : alertas.filter((alerta) => !leidos.has(alerta.id));

  useEffect(() => {
    try {
      const guardado = window.localStorage.getItem(STORAGE_KEY);
      if (guardado) {
        const datos: unknown = JSON.parse(guardado);
        if (!Array.isArray(datos)) {
          throw new Error("Formato de notificaciones guardadas no válido.");
        }
        setIdsLeidos(
          datos.filter(
            (id): id is number => typeof id === "number" && Number.isInteger(id) && id > 0,
          ),
        );
      }
    } catch {
      setErrorPersistencia("No se pudo recuperar el estado de lectura de las notificaciones.");
    } finally {
      setLecturasCargadas(true);
    }
  }, []);

  useEffect(() => {
    if (!lecturasCargadas || cargando || error) return;
    const alertasActivas = new Set(alertas.map((alerta) => alerta.id));
    setIdsLeidos((actuales) => {
      const vigentes = actuales.filter((id) => alertasActivas.has(id));
      return vigentes.length === actuales.length ? actuales : vigentes;
    });
  }, [alertas, cargando, error, lecturasCargadas]);

  useEffect(() => {
    if (!lecturasCargadas) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(idsLeidos));
    } catch {
      setErrorPersistencia("No se pudo guardar el estado de lectura en este navegador.");
    }
  }, [idsLeidos, lecturasCargadas]);

  const marcarLeida = (id: number) => {
    setIdsLeidos((actuales) =>
      actuales.includes(id) ? actuales : [...actuales, id],
    );
  };

  const marcarTodasLeidas = () => {
    setIdsLeidos((actuales) => [
      ...new Set([...actuales, ...noLeidos.map((alerta) => alerta.id)]),
    ]);
  };

  return (
    <div className="relative z-30">
      <button
        type="button"
        aria-label={
          noLeidos.length > 0
            ? `Notificaciones de stock: ${noLeidos.length} sin leer`
            : "Notificaciones de stock"
        }
        aria-expanded={abierto}
        aria-controls="panel-notificaciones-stock"
        onClick={() => {
          const seAbrira = !abierto;
          setAbierto(seAbrira);
          if (seAbrira) recargar();
        }}
        className="relative grid size-11 place-items-center rounded-full border border-masa-200 bg-white text-cacao-700 shadow-sm transition hover:bg-masa-100 focus-visible:outline-offset-2"
      >
        <Bell className="size-5" aria-hidden />
        {noLeidos.length > 0 && (
          <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-frambuesa-600 px-1 text-[10px] font-bold text-white">
            {noLeidos.length > 99 ? "99+" : noLeidos.length}
          </span>
        )}
      </button>

      {abierto && (
        <section
          id="panel-notificaciones-stock"
          aria-label="Notificaciones de stock"
          className="absolute right-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-masa-200 bg-white shadow-xl"
        >
          <div className="flex items-center justify-between gap-3 border-b border-masa-100 p-4">
            <div className="min-w-0">
              <h2 className="font-display text-lg text-cacao-950">Stock bajo</h2>
              <p className="text-xs text-cacao-500">
                {noLeidos.length} {noLeidos.length === 1 ? "aviso sin leer" : "avisos sin leer"}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {noLeidos.length > 0 && (
                <button
                  type="button"
                  onClick={marcarTodasLeidas}
                  aria-label="Marcar todas como leídas"
                  title="Marcar todas como leídas"
                  className="rounded-md p-2 text-cacao-500 hover:bg-masa-100 hover:text-cacao-900"
                >
                  <CheckCheck className="size-4" aria-hidden />
                </button>
              )}
              <button
                type="button"
                onClick={() => setAbierto(false)}
                aria-label="Cerrar notificaciones"
                className="rounded-md p-2 text-cacao-500 hover:bg-masa-100 hover:text-cacao-900"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          </div>

          {errorPersistencia && (
            <p role="status" className="border-b border-masa-100 px-4 py-2 text-xs text-miel-700">
              {errorPersistencia}
            </p>
          )}

          {cargando && (
            <p role="status" className="p-4 text-sm text-cacao-500">
              Revisando existencias...
            </p>
          )}

          {!cargando && error && (
            <div className="p-4">
              <p role="alert" className="text-sm text-frambuesa-700">
                No se pudieron cargar las alertas: {error}
              </p>
              <button
                type="button"
                onClick={recargar}
                className="mt-3 text-sm font-semibold text-frambuesa-700 hover:underline"
              >
                Reintentar
              </button>
            </div>
          )}

          {!cargando && !error && alertas.length === 0 && (
            <p className="p-4 text-sm text-cacao-500">No hay lotes con stock bajo.</p>
          )}

          {!cargando && !error && alertas.length > 0 && (
            <ul className="max-h-[min(60dvh,24rem)] divide-y divide-masa-100 overflow-y-auto">
              {alertas.map((alerta) => {
                const estaLeida = leidos.has(alerta.id);
                const unidad = alerta.simboloUnidad ? ` ${alerta.simboloUnidad}` : "";
                return (
                  <li
                    key={alerta.id}
                    className={`p-4 ${estaLeida ? "bg-white" : "bg-miel-100/60"}`}
                  >
                    <div className="flex items-start gap-2">
                      {!estaLeida && (
                        <span
                          className="mt-1.5 size-2 shrink-0 rounded-full bg-frambuesa-600"
                          aria-hidden
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold text-cacao-950">
                          {alerta.nombreInsumo}
                        </p>
                        <p className="mt-1 text-xs text-cacao-600">
                          Lote {alerta.lote.codigo}: quedan{" "}
                          {formatearCantidad(alerta.lote.stockActual)}
                          {unidad}; mínimo {formatearCantidad(alerta.lote.stockMinimo)}
                          {unidad}.
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                          <Link
                            to={`/lotes?buscar=${encodeURIComponent(alerta.lote.codigo)}`}
                            onClick={() => setAbierto(false)}
                            className="text-xs font-semibold text-frambuesa-700 hover:underline"
                          >
                            Ver lote
                          </Link>
                          {!estaLeida ? (
                            <button
                              type="button"
                              onClick={() => marcarLeida(alerta.id)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-cacao-600 hover:text-cacao-900"
                            >
                              <Check className="size-3.5" aria-hidden />
                              Marcar leída
                            </button>
                          ) : (
                            <span className="text-xs text-cacao-500">Leída</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
