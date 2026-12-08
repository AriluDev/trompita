import { api } from "./api";
import type { UnidadMedida } from "../types/unidadMedida";
import type {
  InsumoInput,
  InsumoApiRow,
  InventarioResultado,
  LoteInput,
  LoteApiRow,
  LoteInventario,
  ProductoInventario,
} from "../types/inventario";

interface ApiResponse<T> {
  mensaje: string;
  data: T;
}

const convertirCantidad = (valor: number | string, campo: string): number => {
  const cantidad = Number(valor);

  if (!Number.isFinite(cantidad)) {
    throw new Error(`El backend devolvió una cantidad inválida para ${campo}`);
  }

  return cantidad;
};

export const obtenerInventario = async (): Promise<InventarioResultado> => {
  const [insumosResponse, lotesResponse, unidadesResponse] = await Promise.all([
    api.get<ApiResponse<InsumoApiRow[]>>("/insumo"),
    api.get<ApiResponse<LoteApiRow[]>>("/lote"),
    api.get<ApiResponse<UnidadMedida[]>>("/unidadMedida"),
  ]);

  const unidadesPorId = new Map<number, UnidadMedida>();
  for (const unidad of unidadesResponse.data.data) {
    unidadesPorId.set(unidad.id, unidad);
  }
  const lotesPorInsumo = new Map<number, LoteInventario[]>();

  for (const lote of lotesResponse.data.data) {
    const lotes = lotesPorInsumo.get(lote.idinsumo) ?? [];
    lotes.push({
      id: lote.id,
      codigo: lote.codigo.trim(),
      fechaEntrada: lote.fechaentrada,
      fechaVencimiento: lote.fechavencimiento,
      cantidadInicial: convertirCantidad(lote.cantidadinicial, "cantidad inicial"),
      stockActual: convertirCantidad(lote.stockactual, "stock actual"),
      stockMinimo: convertirCantidad(lote.stockminimo, "stock mínimo"),
    });
    lotesPorInsumo.set(lote.idinsumo, lotes);
  }

  const productos = insumosResponse.data.data.map((insumo) => ({
    id: insumo.id,
    nombre: insumo.nombre,
    idUnidadMedida: insumo.idunidadmedida,
    simboloUnidad: unidadesPorId.get(insumo.idunidadmedida)?.simbolo ?? null,
    lotes: lotesPorInsumo.get(insumo.id) ?? [],
  }));

  return { productos, unidades: unidadesResponse.data.data };
};

export const crearInsumo = async (insumo: InsumoInput): Promise<void> => {
  await api.post("/insumo", insumo);
};

export const actualizarInsumo = async (id: number, insumo: InsumoInput): Promise<void> => {
  await api.patch(`/insumo/${id}`, insumo);
};

export const eliminarInsumo = async (nombre: string): Promise<void> => {
  await api.delete(`/insumo/${encodeURIComponent(nombre)}`);
};

export const crearLote = async (
  lote: LoteInput & { fechaVencimiento: string },
): Promise<void> => {
  await api.post("/lote", lote);
};

export const actualizarLote = async (id: number, lote: LoteInput): Promise<void> => {
  await api.patch(`/lote/${id}`, lote);
};

export const eliminarLote = async (id: number): Promise<void> => {
  await api.delete(`/lote/${id}`);
};
