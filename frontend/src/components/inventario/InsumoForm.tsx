import { useState } from "react";
import type { FormEvent } from "react";

import Button from "../ui/Button";
import type { InsumoInput, ProductoInventario } from "../../types/inventario";
import type { UnidadMedida } from "../../types/unidadMedida";
import { obtenerMensajeError } from "../../utils/errors";

interface Props {
  unidades: UnidadMedida[];
  producto?: ProductoInventario;
  onGuardar: (insumo: InsumoInput) => Promise<void>;
  onCancelar: () => void;
}

const campo =
  "w-full rounded-lg border border-masa-200 bg-white px-3 py-2.5 text-cacao-900 placeholder:text-cacao-300 focus:border-frambuesa-500 focus:outline-none";

export default function InsumoForm({ unidades, producto, onGuardar, onCancelar }: Props) {
  const [nombre, setNombre] = useState(producto?.nombre ?? "");
  const [idUnidadMedida, setIdUnidadMedida] = useState(
    String(producto?.idUnidadMedida ?? unidades[0]?.id ?? ""),
  );
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const enviar = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const unidadId = Number(idUnidadMedida);

    if (!nombre.trim() || !Number.isInteger(unidadId) || unidadId <= 0) {
      setError("Ingresa el nombre y selecciona una unidad de medida.");
      return;
    }

    setGuardando(true);
    try {
      await onGuardar({ nombre: nombre.trim(), idUnidadMedida: unidadId });
    } catch (e) {
      setError(obtenerMensajeError(e, "No se pudo guardar el insumo"));
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="space-y-4">
      {unidades.length === 0 && (
        <p role="alert" className="rounded-lg bg-miel-100 px-3 py-2 text-sm text-cacao-700">
          Primero registra una unidad de medida para poder guardar un insumo.
        </p>
      )}
      <div>
        <label htmlFor="insumo-nombre" className="mb-1 block text-sm font-medium">
          Nombre
        </label>
        <input
          id="insumo-nombre"
          value={nombre}
          onChange={(event) => setNombre(event.target.value)}
          maxLength={25}
          placeholder="Ej. Harina"
          autoFocus
          className={campo}
        />
      </div>
      <div>
        <label htmlFor="insumo-unidad" className="mb-1 block text-sm font-medium">
          Unidad de medida
        </label>
        <select
          id="insumo-unidad"
          value={idUnidadMedida}
          onChange={(event) => setIdUnidadMedida(event.target.value)}
          disabled={unidades.length === 0}
          className={campo}
        >
          {unidades.map((unidad) => (
            <option key={unidad.id} value={unidad.id}>
              {unidad.nombre} ({unidad.simbolo})
            </option>
          ))}
        </select>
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
        <Button type="submit" disabled={guardando || unidades.length === 0}>
          {guardando ? "Guardando..." : producto ? "Guardar cambios" : "Guardar insumo"}
        </Button>
      </div>
    </form>
  );
}
