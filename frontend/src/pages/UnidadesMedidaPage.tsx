import { useState } from "react";
import { Plus, RefreshCw, Ruler, Trash2 } from "lucide-react";

import UnidadMedidaForm from "../components/unidades/UnidadMedidaForm";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import PageHeader from "../components/ui/PageHeader";
import { useUnidadesMedida } from "../hooks/useUnidadesMedida";
import type { UnidadMedida } from "../types/unidadMedida";
import { obtenerMensajeError } from "../utils/errors";

export default function UnidadesMedidaPage() {
  const { unidades, cargando, error, recargar, agregar, quitar } = useUnidadesMedida();

  const [creando, setCreando] = useState(false);
  const [porEliminar, setPorEliminar] = useState<UnidadMedida | null>(null);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const cerrarEliminar = () => {
    setPorEliminar(null);
    setErrorEliminar(null);
  };

  const confirmarEliminar = async () => {
    if (!porEliminar) return;
    setEliminando(true);
    setErrorEliminar(null);
    try {
      await quitar(porEliminar);
      cerrarEliminar();
    } catch (e) {
      setErrorEliminar(obtenerMensajeError(e, "No se pudo eliminar la unidad de medida"));
    } finally {
      setEliminando(false);
    }
  };

  return (
    <>
      <PageHeader
        titulo="Unidades de medida"
        descripcion="Las unidades con las que mides tus insumos: gramos, mililitros, unidades..."
        accion={
          <Button onClick={() => setCreando(true)}>
            <Plus className="size-4" aria-hidden />
            Nueva unidad
          </Button>
        }
      />

      {cargando && <p className="text-cacao-500">Cargando unidades...</p>}

      {!cargando && error && (
        <div role="alert" className="rounded-xl border border-frambuesa-100 bg-frambuesa-50 p-4 sm:p-5">
          <p className="font-medium text-frambuesa-700">{error}</p>
          <Button variante="secundario" className="mt-3" onClick={recargar}>
            <RefreshCw className="size-4" aria-hidden />
            Reintentar
          </Button>
        </div>
      )}

      {!cargando && !error && unidades.length === 0 && (
        <div className="rounded-xl border border-dashed border-masa-200 bg-white p-6 text-center sm:p-10">
          <Ruler className="mx-auto size-8 text-cacao-300" aria-hidden />
          <p className="mt-3 font-medium">Aún no tienes unidades de medida</p>
          <p className="text-sm text-cacao-500">Crea la primera para poder registrar tus insumos.</p>
          <Button className="mt-4" onClick={() => setCreando(true)}>
            <Plus className="size-4" aria-hidden />
            Nueva unidad
          </Button>
        </div>
      )}

      {!cargando && !error && unidades.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-masa-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-masa-100 text-cacao-500">
              <tr>
                <th className="px-4 py-3 font-medium">Nombre</th>
                <th className="px-4 py-3 font-medium">Símbolo</th>
                <th className="px-4 py-3 text-right font-medium">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-masa-100">
              {unidades.map((unidad) => (
                <tr key={unidad.id}>
                  <td className="px-4 py-3 font-medium">{unidad.nombre}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-masa-100 px-2 py-0.5 font-semibold">{unidad.simbolo}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setPorEliminar(unidad)}
                      aria-label={`Eliminar ${unidad.nombre}`}
                      className="rounded-md p-2 text-cacao-500 hover:bg-frambuesa-50 hover:text-frambuesa-700"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal titulo="Nueva unidad de medida" abierto={creando} onCerrar={() => setCreando(false)}>
        <UnidadMedidaForm
          onCancelar={() => setCreando(false)}
          onGuardar={async (nueva) => {
            await agregar(nueva);
            setCreando(false);
          }}
        />
      </Modal>

      <Modal titulo="Eliminar unidad" abierto={porEliminar !== null} onCerrar={cerrarEliminar}>
        <p>
          ¿Eliminar <strong>{porEliminar?.nombre}</strong> ({porEliminar?.simbolo})? Esta acción no se puede deshacer.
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
      </Modal>
    </>
  );
}
