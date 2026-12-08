import { api } from "./api";
import type { InsumoReceta, Receta, RecetaApi, RecetaBaseApi } from "../types/receta";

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
