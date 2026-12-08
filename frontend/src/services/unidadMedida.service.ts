import { api } from "./api";
import type { NuevaUnidadMedida, UnidadMedida } from "../types/unidadMedida";

// El backend responde siempre con { mensaje, data }
interface ApiResponse<T> {
  mensaje: string;
  data: T;
}

// Ajusta esta ruta a como esté montada en routes/index.ts del backend
const BASE = "/unidades-medida";

export const obtenerUnidadesMedida = async (): Promise<UnidadMedida[]> => {
  const { data } = await api.get<ApiResponse<UnidadMedida[]>>(BASE);
  return data.data;
};

export const crearUnidadMedida = async (unidad: NuevaUnidadMedida): Promise<UnidadMedida> => {
  const { data } = await api.post<ApiResponse<UnidadMedida>>(BASE, unidad);
  return data.data;
};

// El backend elimina por nombre, no por id
export const eliminarUnidadMedida = async (nombre: string): Promise<void> => {
  await api.delete(`${BASE}/${encodeURIComponent(nombre)}`);
};
