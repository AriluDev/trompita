import { useState } from "react";
import type { FormEvent } from "react";

import Button from "../ui/Button";
import type { LoteInput, LoteInventario, ProductoInventario } from "../../types/inventario";
import { obtenerMensajeError } from "../../utils/errors";

interface Props {
  productos: ProductoInventario[];
  productoInicial?: ProductoInventario;
  lote?: LoteInventario;
  onGuardar: (lote: LoteInput) => Promise<void>;
  onCancelar: () => void;
}

const campo =
  "w-full rounded-lg border border-masa-200 bg-white px-3 py-2.5 text-cacao-900 focus:border-frambuesa-500 focus:outline-none";

const fechaHoy = (): string => {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${hoy.getFullYear()}-${mes}-${dia}`;
};

export default function LoteForm({
  productos,
  productoInicial,
  lote,
  onGuardar,
  onCancelar,
}: Props) {
  const [idInsumo, setIdInsumo] = useState(
    String(productoInicial?.id ?? productos[0]?.id ?? ""),
  );
  const [fechaEntrada, setFechaEntrada] = useState(
    lote?.fechaEntrada.slice(0, 10) ?? fechaHoy(),
  );
  const [fechaVencimiento, setFechaVencimiento] = useState(
    lote?.fechaVencimiento?.slice(0, 10) ?? "",
  );
  const [cantidadInicial, setCantidadInicial] = useState(
    lote ? String(lote.cantidadInicial) : "",
  );
  const [stockActual, setStockActual] = useState(lote ? String(lote.stockActual) : "");
  const [stockMinimo, setStockMinimo] = useState(lote ? String(lote.stockMinimo) : "");
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const enviar = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const productoId = Number(idInsumo);
    const cantidadInicialNumero = Number(cantidadInicial);
    const stockActualNumero = Number(stockActual);
    const stockMinimoNumero = Number(stockMinimo);

    if (!Number.isInteger(productoId) || productoId <= 0) {
      setError("Selecciona un insumo.");
      return;
    }
    if (!fechaEntrada || (!lote && !fechaVencimiento)) {
      setError("La fecha de entrada y, al crear, la fecha de vencimiento son obligatorias.");
      return;
    }
    if (fechaVencimiento && fechaVencimiento < fechaEntrada) {
      setError("La fecha de vencimiento no puede ser anterior a la fecha de entrada.");
      return;
    }
    if (
      !Number.isFinite(cantidadInicialNumero) ||
      !Number.isFinite(stockActualNumero) ||
      !Number.isFinite(stockMinimoNumero) ||
      cantidadInicialNumero <= 0 ||
      stockActualNumero < 0 ||
      stockMinimoNumero < 0 ||
      stockActualNumero > cantidadInicialNumero
    ) {
      setError("Revisa las cantidades: la inicial debe ser positiva y el stock actual no puede superarla.");
      return;
    }

    const datos: LoteInput = {
      idInsumo: productoId,
      fechaEntrada,
      cantidadInicial: cantidadInicialNumero,
      stockActual: stockActualNumero,
      stockMinimo: stockMinimoNumero,
    };
    if (fechaVencimiento) datos.fechaVencimiento = fechaVencimiento;

    setGuardando(true);
    try {
      await onGuardar(datos);
    } catch (e) {
      setError(obtenerMensajeError(e, "No se pudo guardar el lote"));
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="space-y-4">
      {productos.length === 0 && (
        <p role="alert" className="rounded-lg bg-miel-100 px-3 py-2 text-sm text-cacao-700">
          Primero registra un insumo para poder crear un lote.
        </p>
      )}
      <div>
        <label htmlFor="lote-insumo" className="mb-1 block text-sm font-medium">
          Insumo
        </label>
        <select
          id="lote-insumo"
          value={idInsumo}
          onChange={(event) => setIdInsumo(event.target.value)}
          disabled={productos.length === 0}
          className={campo}
        >
          {productos.map((producto) => (
            <option key={producto.id} value={producto.id}>
              {producto.nombre}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lote-fecha-entrada" className="mb-1 block text-sm font-medium">
            Fecha de entrada
          </label>
          <input
            id="lote-fecha-entrada"
            type="date"
            value={fechaEntrada}
            onChange={(event) => setFechaEntrada(event.target.value)}
            required
            className={campo}
          />
        </div>
        <div>
          <label htmlFor="lote-fecha-vencimiento" className="mb-1 block text-sm font-medium">
            Fecha de vencimiento
          </label>
          <input
            id="lote-fecha-vencimiento"
            type="date"
            value={fechaVencimiento}
            onChange={(event) => setFechaVencimiento(event.target.value)}
            required={!lote || lote.fechaVencimiento !== null}
            className={campo}
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="lote-cantidad-inicial" className="mb-1 block text-sm font-medium">
            Cantidad inicial
          </label>
          <input
            id="lote-cantidad-inicial"
            type="number"
            min="0.01"
            step="any"
            value={cantidadInicial}
            onChange={(event) => setCantidadInicial(event.target.value)}
            required
            className={campo}
          />
        </div>
        <div>
          <label htmlFor="lote-stock-actual" className="mb-1 block text-sm font-medium">
            Stock actual
          </label>
          <input
            id="lote-stock-actual"
            type="number"
            min="0"
            step="any"
            value={stockActual}
            onChange={(event) => setStockActual(event.target.value)}
            required
            className={campo}
          />
        </div>
        <div>
          <label htmlFor="lote-stock-minimo" className="mb-1 block text-sm font-medium">
            Stock mínimo
          </label>
          <input
            id="lote-stock-minimo"
            type="number"
            min="0"
            step="any"
            value={stockMinimo}
            onChange={(event) => setStockMinimo(event.target.value)}
            required
            className={campo}
          />
        </div>
      </div>
      {lote && lote.fechaVencimiento === null && (
        <p className="text-xs text-cacao-500">
          Este lote no tiene fecha de vencimiento. Si lo dejas vacío, se conservará sin fecha.
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-lg bg-frambuesa-50 px-3 py-2 text-sm text-frambuesa-700">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" disabled={guardando || productos.length === 0}>
          {guardando ? "Guardando..." : lote ? "Guardar cambios" : "Guardar lote"}
        </Button>
      </div>
    </form>
  );
}
