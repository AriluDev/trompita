import { useState } from "react";
import type { FormEvent } from "react";

import Button from "../ui/Button";
import type { NuevaUnidadMedida } from "../../types/unidadMedida";
import { obtenerMensajeError } from "../../utils/errors";

interface Props {
  onGuardar: (unidad: NuevaUnidadMedida) => Promise<void>;
  onCancelar: () => void;
}

const campo =
  "w-full rounded-lg border border-masa-200 bg-white px-3 py-2.5 text-cacao-900 placeholder:text-cacao-300 focus:border-frambuesa-500 focus:outline-none";

export default function UnidadMedidaForm({ onGuardar, onCancelar }: Props) {
  const [nombre, setNombre] = useState("");
  const [simbolo, setSimbolo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!nombre.trim() || !simbolo.trim()) {
      setError("Completa el nombre y el símbolo.");
      return;
    }

    setGuardando(true);
    try {
      await onGuardar({ nombre: nombre.trim(), simbolo: simbolo.trim() });
    } catch (err) {
      setError(obtenerMensajeError(err, "No se pudo guardar la unidad de medida"));
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="space-y-4">
      <div>
        <label htmlFor="nombre" className="mb-1 block text-sm font-medium">
          Nombre
        </label>
        {/* La tabla permite hasta 10 caracteres */}
        <input
          id="nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          maxLength={10}
          placeholder="Ej. Gramo"
          autoFocus
          className={campo}
        />
      </div>

      <div>
        <label htmlFor="simbolo" className="mb-1 block text-sm font-medium">
          Símbolo
        </label>
        {/* La tabla permite hasta 2 caracteres */}
        <input
          id="simbolo"
          value={simbolo}
          onChange={(e) => setSimbolo(e.target.value)}
          maxLength={2}
          placeholder="Ej. gr"
          className={campo}
        />
        <p className="mt-1 text-xs text-cacao-500">Máximo 2 letras.</p>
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
        <Button type="submit" disabled={guardando}>
          {guardando ? "Guardando..." : "Guardar unidad"}
        </Button>
      </div>
    </form>
  );
}
