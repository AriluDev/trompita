import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import Button from "../ui/Button";
import { obtenerInsumosDisponibles } from "../../services/receta.service";
import type { InsumoDisponible, Receta, RecetaInput } from "../../types/receta";
import { obtenerMensajeError } from "../../utils/errors";

interface Props {
  receta?: Receta;
  onGuardar: (datos: RecetaInput) => Promise<void>;
  onCancelar: () => void;
}

interface FilaInsumo {
  key: number;
  idInsumo: string;
  cantidad: string;
}

const campo =
  "w-full rounded-lg border border-masa-200 bg-white px-3 py-2.5 text-cacao-900 placeholder:text-cacao-300 focus:border-frambuesa-500 focus:outline-none";

export default function RecetaForm({ receta, onGuardar, onCancelar }: Props) {
  const [nombre, setNombre] = useState(receta?.nombre ?? "");
  const [rendimiento, setRendimiento] = useState(
    receta ? String(receta.rendimiento) : "",
  );
  const siguienteClave = useRef(receta?.insumos.length ?? 0);
  const [filas, setFilas] = useState<FilaInsumo[]>(() =>
    (receta?.insumos ?? []).map((insumo, index) => ({
      key: index,
      idInsumo: String(insumo.id),
      cantidad: String(insumo.cantidad),
    })),
  );
  const [insumos, setInsumos] = useState<InsumoDisponible[]>([]);
  const [cargandoInsumos, setCargandoInsumos] = useState(true);
  const [errorInsumos, setErrorInsumos] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let activo = true;
    obtenerInsumosDisponibles()
      .then((datos) => {
        if (activo) {
          setInsumos(datos);
          setErrorInsumos(null);
        }
      })
      .catch((e: unknown) => {
        if (activo) {
          setErrorInsumos(obtenerMensajeError(e, "No se pudieron cargar los insumos."));
        }
      })
      .finally(() => {
        if (activo) setCargandoInsumos(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const idsUsados = new Set(filas.map((fila) => Number(fila.idInsumo)));
  const disponiblesParaAgregar = insumos.filter((insumo) => !idsUsados.has(insumo.id));

  const agregarFila = () => {
    const primerInsumo = disponiblesParaAgregar[0];
    if (!primerInsumo) return;
    setFilas((actuales) => [
      ...actuales,
      {
        key: siguienteClave.current++,
        idInsumo: String(primerInsumo.id),
        cantidad: "",
      },
    ]);
  };

  const cambiarFila = (key: number, cambios: Partial<FilaInsumo>) => {
    setFilas((actuales) =>
      actuales.map((fila) => (fila.key === key ? { ...fila, ...cambios } : fila)),
    );
  };

  const enviar = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const rendimientoNumero = Number(rendimiento);
    const insumosDatos = filas.map((fila) => ({
      idInsumo: Number(fila.idInsumo),
      cantidad: Number(fila.cantidad),
    }));

    if (!nombre.trim() || !Number.isInteger(rendimientoNumero) || rendimientoNumero <= 0) {
      setError("Ingresa un nombre y un rendimiento entero mayor que cero.");
      return;
    }
    if (
      insumosDatos.length === 0 ||
      insumosDatos.some(
        (insumo) =>
          !Number.isInteger(insumo.idInsumo) ||
          insumo.idInsumo <= 0 ||
          !Number.isFinite(insumo.cantidad) ||
          insumo.cantidad <= 0,
      )
    ) {
      setError("Agrega al menos un insumo con una cantidad mayor que cero.");
      return;
    }

    setGuardando(true);
    try {
      await onGuardar({
        nombre: nombre.trim(),
        rendimiento: rendimientoNumero,
        insumos: insumosDatos,
      });
    } catch (e) {
      setError(obtenerMensajeError(e, "No se pudo guardar la receta."));
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="space-y-4">
      {errorInsumos && (
        <p role="alert" className="rounded-lg bg-frambuesa-50 px-3 py-2 text-sm text-frambuesa-700">
          {errorInsumos}
        </p>
      )}
      {!cargandoInsumos && !errorInsumos && insumos.length === 0 && (
        <p role="alert" className="rounded-lg bg-miel-100 px-3 py-2 text-sm text-cacao-700">
          Primero registra insumos para poder crear una receta.
        </p>
      )}
      <div>
        <label htmlFor="receta-nombre" className="mb-1 block text-sm font-medium">
          Nombre
        </label>
        <input
          id="receta-nombre"
          value={nombre}
          onChange={(event) => setNombre(event.target.value)}
          maxLength={25}
          required
          autoFocus
          placeholder="Ej. Torta de chocolate"
          className={campo}
        />
      </div>
      <div>
        <label htmlFor="receta-rendimiento" className="mb-1 block text-sm font-medium">
          Rendimiento por tanda
        </label>
        <input
          id="receta-rendimiento"
          type="number"
          min="1"
          step="1"
          value={rendimiento}
          onChange={(event) => setRendimiento(event.target.value)}
          required
          className={campo}
        />
      </div>
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Insumos por tanda</h3>
          <Button
            type="button"
            variante="secundario"
            onClick={agregarFila}
            disabled={cargandoInsumos || disponiblesParaAgregar.length === 0}
          >
            Agregar insumo
          </Button>
        </div>
        {filas.length === 0 && (
          <p className="rounded-lg bg-masa-100 px-3 py-2 text-sm text-cacao-500">
            Agrega al menos un insumo a la receta.
          </p>
        )}
        <div className="max-h-64 space-y-3 overflow-y-auto">
          {filas.map((fila) => (
            <div
              key={fila.key}
              className="grid grid-cols-1 gap-2 rounded-xl border border-masa-200 p-3 sm:grid-cols-[minmax(0,1fr)_6rem_auto] sm:items-center sm:border-0 sm:p-0"
            >
              <select
                aria-label="Insumo de la receta"
                value={fila.idInsumo}
                onChange={(event) => cambiarFila(fila.key, { idInsumo: event.target.value })}
                required
                className={campo}
              >
                {insumos
                  .filter(
                    (insumo) =>
                      insumo.id === Number(fila.idInsumo) || !idsUsados.has(insumo.id),
                  )
                  .map((insumo) => (
                    <option key={insumo.id} value={insumo.id}>
                      {insumo.nombre}
                      {insumo.simboloUnidadMedida ? ` (${insumo.simboloUnidadMedida})` : ""}
                    </option>
                  ))}
              </select>
              <input
                aria-label="Cantidad del insumo"
                type="number"
                min="0.001"
                step="any"
                value={fila.cantidad}
                onChange={(event) => cambiarFila(fila.key, { cantidad: event.target.value })}
                required
                placeholder="Cant."
                className={campo}
              />
              <button
                type="button"
                aria-label="Quitar insumo"
                onClick={() => setFilas((actuales) => actuales.filter((item) => item.key !== fila.key))}
                className="justify-self-end rounded-lg px-2 text-sm font-semibold text-frambuesa-700 hover:bg-frambuesa-50 sm:justify-self-auto"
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
            cargandoInsumos ||
            Boolean(errorInsumos) ||
            insumos.length === 0
          }
        >
          {guardando ? "Guardando..." : receta ? "Guardar cambios" : "Crear receta"}
        </Button>
      </div>
    </form>
  );
}
