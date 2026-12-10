import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import Button from "../ui/Button";
import { obtenerRecetas } from "../../services/receta.service";
import type { Pedido, PedidoConRecetasInput, RecetaPedidoInput } from "../../types/pedido";
import type { Receta } from "../../types/receta";
import { obtenerMensajeError } from "../../utils/errors";

interface Props {
  pedido?: Pedido;
  onGuardar: (datos: PedidoConRecetasInput) => Promise<void>;
  onCancelar: () => void;
}

interface FilaReceta {
  key: number;
  idReceta: string;
  cantidad: string;
}

const campo =
  "w-full rounded-lg border border-masa-200 bg-white px-3 py-2.5 text-cacao-900 placeholder:text-cacao-300 focus:border-frambuesa-500 focus:outline-none";

const fechaHoy = (): string => {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${hoy.getFullYear()}-${mes}-${dia}`;
};

export default function PedidoForm({ pedido, onGuardar, onCancelar }: Props) {
  const [recetas, setRecetas] = useState<Receta[]>([]);
  const [cargandoRecetas, setCargandoRecetas] = useState(true);
  const [errorRecetas, setErrorRecetas] = useState<string | null>(null);
  const [fechaEntrega, setFechaEntrega] = useState(
    pedido?.fechaEntrega.slice(0, 10) ?? fechaHoy(),
  );
  const siguienteClave = useRef(pedido?.recetas.length ?? 0);
  const [filas, setFilas] = useState<FilaReceta[]>(() =>
    (pedido?.recetas ?? []).map((receta, index) => ({
      key: index,
      idReceta: String(receta.idReceta),
      cantidad: String(receta.cantidad),
    })),
  );
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let activo = true;
    obtenerRecetas()
      .then((datos) => {
        if (activo) {
          setRecetas(datos.filter((receta) => receta.insumos.length > 0));
          setErrorRecetas(null);
        }
      })
      .catch((e: unknown) => {
        if (activo) {
          setErrorRecetas(obtenerMensajeError(e, "No se pudieron cargar las recetas."));
        }
      })
      .finally(() => {
        if (activo) setCargandoRecetas(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const idsUsados = new Set(filas.map((fila) => Number(fila.idReceta)));
  const disponiblesParaAgregar = recetas.filter((receta) => !idsUsados.has(receta.id));

  const agregarFila = () => {
    const primeraReceta = disponiblesParaAgregar[0];
    if (!primeraReceta) return;
    setFilas((actuales) => [
      ...actuales,
      {
        key: siguienteClave.current++,
        idReceta: String(primeraReceta.id),
        cantidad: "1",
      },
    ]);
  };

  const enviar = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const recetasDatos: RecetaPedidoInput[] = filas.map((fila) => ({
      idReceta: Number(fila.idReceta),
      cantidad: Number(fila.cantidad),
    }));

    if (!pedido && !fechaEntrega) {
      setError("Selecciona la fecha de entrega.");
      return;
    }
    if (
      recetasDatos.length === 0 ||
      recetasDatos.some(
        (receta) =>
          !Number.isInteger(receta.idReceta) ||
          receta.idReceta <= 0 ||
          !Number.isInteger(receta.cantidad) ||
          receta.cantidad <= 0,
      )
    ) {
      setError("Agrega al menos una receta y una cantidad entera positiva de tandas.");
      return;
    }

    setGuardando(true);
    try {
      await onGuardar({
        fechaEntrega,
        recetas: recetasDatos,
      });
    } catch (e) {
      setError(obtenerMensajeError(e, "No se pudo guardar el pedido."));
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="space-y-4">
      {errorRecetas && (
        <p role="alert" className="rounded-lg bg-frambuesa-50 px-3 py-2 text-sm text-frambuesa-700">
          {errorRecetas}
        </p>
      )}
      {!cargandoRecetas && !errorRecetas && recetas.length === 0 && (
        <p role="alert" className="rounded-lg bg-miel-100 px-3 py-2 text-sm text-cacao-700">
          Primero registra recetas con sus insumos para poder crear un pedido.
        </p>
      )}
      {pedido ? (
        <p className="text-sm text-cacao-500">
          Fecha de entrega: <strong>{pedido.fechaEntrega.slice(0, 10)}</strong>
        </p>
      ) : (
        <div>
          <label htmlFor="pedido-fecha" className="mb-1 block text-sm font-medium">
            Fecha de entrega
          </label>
          <input
            id="pedido-fecha"
            type="date"
            min={fechaHoy()}
            value={fechaEntrega}
            onChange={(event) => setFechaEntrega(event.target.value)}
            required
            className={campo}
          />
        </div>
      )}
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Recetas del pedido</h3>
          <Button
            type="button"
            variante="secundario"
            onClick={agregarFila}
            disabled={cargandoRecetas || disponiblesParaAgregar.length === 0}
          >
            Agregar receta
          </Button>
        </div>
        <p className="mb-3 text-xs text-cacao-500">
          La cantidad indica tandas completas; el inventario se descuenta al marcar el pedido como entregado.
        </p>
        {filas.length === 0 && (
          <p className="rounded-lg bg-masa-100 px-3 py-2 text-sm text-cacao-500">
            Agrega al menos una receta al pedido.
          </p>
        )}
        <div className="max-h-64 space-y-3 overflow-y-auto">
          {filas.map((fila) => (
            <div
              key={fila.key}
              className="grid grid-cols-1 gap-2 rounded-xl border border-masa-200 p-3 sm:grid-cols-[minmax(0,1fr)_6rem_auto] sm:items-center sm:border-0 sm:p-0"
            >
              <select
                aria-label="Receta del pedido"
                value={fila.idReceta}
                onChange={(event) =>
                  setFilas((actuales) =>
                    actuales.map((item) =>
                      item.key === fila.key ? { ...item, idReceta: event.target.value } : item,
                    ),
                  )
                }
                required
                className={campo}
              >
                {recetas
                  .filter(
                    (receta) =>
                      receta.id === Number(fila.idReceta) || !idsUsados.has(receta.id),
                  )
                  .map((receta) => (
                    <option key={receta.id} value={receta.id}>
                      {receta.nombre}
                    </option>
                  ))}
              </select>
              <input
                aria-label="Cantidad de tandas"
                type="number"
                min="1"
                step="1"
                value={fila.cantidad}
                onChange={(event) =>
                  setFilas((actuales) =>
                    actuales.map((item) =>
                      item.key === fila.key ? { ...item, cantidad: event.target.value } : item,
                    ),
                  )
                }
                required
                className={campo}
              />
              <button
                type="button"
                aria-label="Quitar receta"
                onClick={() =>
                  setFilas((actuales) => actuales.filter((item) => item.key !== fila.key))
                }
                className="rounded-lg px-2 text-sm font-semibold text-frambuesa-700 hover:bg-frambuesa-50"
              >
                Quitar
              </button>
            </div>
          ))}
        </div>
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-frambuesa-50 px-3 py-2 text-sm text-frambuesa-700">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={
            guardando ||
            cargandoRecetas ||
            Boolean(errorRecetas) ||
            recetas.length === 0
          }
        >
          {guardando ? "Guardando..." : pedido ? "Guardar recetas" : "Crear pedido"}
        </Button>
      </div>
    </form>
  );
}
