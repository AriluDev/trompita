import { api } from "./api";
import type {
  InsumoDisponible,
  InsumoReceta,
  Receta,
  RecetaApi,
  RecetaBaseApi,
  RecetaInput,
} from "../types/receta";
import type { UnidadMedida } from "../types/unidadMedida";

interface ApiResponse<T> {
  mensaje: string;
  data: T;
}

const convertirCantidad = (valor: number | string, receta: string, insumo: string): number => {
  const cantidad = Number(valor);

  if (!Number.isFinite(cantidad)) {
    throw new Error(`El backend devolvió una cantidad inválida para ${insumo} en ${receta}`);
  }

  return cantidad;
};

export const obtenerRecetas = async (): Promise<Receta[]> => {
  const [recetasResponse, detallesResponse] = await Promise.all([
    api.get<ApiResponse<RecetaBaseApi[]>>("/receta"),
    api.get<ApiResponse<RecetaApi[]>>("/recetaInsumo"),
  ]);
  const detallesPorId = new Map<number, RecetaApi>();

  for (const detalle of detallesResponse.data.data) {
    detallesPorId.set(detalle.id, detalle);
  }

  return recetasResponse.data.data.map((recetaBase) => {
    const receta = detallesPorId.get(recetaBase.id);

    return {
      id: recetaBase.id,
      nombre: recetaBase.nombre,
      rendimiento: recetaBase.rendimiento,
      insumos: (receta?.insumos ?? []).map((insumo): InsumoReceta => ({
        id: insumo.id,
        nombre: insumo.nombre,
        cantidad: convertirCantidad(insumo.cantidad, recetaBase.nombre, insumo.nombre),
        nombreUnidadMedida: insumo.nombreUnidadMedida,
        simboloUnidadMedida: insumo.simboloUnidadMedida,
      })),
    };
  });
};

export const obtenerInsumosDisponibles = async (): Promise<InsumoDisponible[]> => {
  const [insumosResponse, unidadesResponse] = await Promise.all([
    api.get<ApiResponse<{ id: number; idunidadmedida: number; nombre: string }[]>>("/insumo"),
    api.get<ApiResponse<UnidadMedida[]>>("/unidadMedida"),
  ]);
  const simbolosPorUnidad = new Map(
    unidadesResponse.data.data.map((unidad) => [unidad.id, unidad.simbolo]),
  );

  return insumosResponse.data.data.map((insumo) => ({
    id: insumo.id,
    nombre: insumo.nombre,
    simboloUnidadMedida: simbolosPorUnidad.get(insumo.idunidadmedida) ?? null,
  }));
};

export const crearRecetaConInsumos = async (receta: RecetaInput): Promise<void> => {
  await api.post("/recetaInsumo", receta);
};

export const actualizarRecetaConInsumos = async (
  id: number,
  receta: RecetaInput,
): Promise<void> => {
  await api.patch(`/recetaInsumo/${id}`, receta);
};

export const eliminarRecetaConInsumos = async (id: number): Promise<void> => {
  await api.delete(`/recetaInsumo/${id}`);
};
