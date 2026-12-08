export interface InsumoRecetaApi {
  id: number;
  nombre: string;
  cantidad: number | string;
  idUnidadMedida: number;
  nombreUnidadMedida: string;
  simboloUnidadMedida: string;
}

export interface RecetaApi {
  id: number;
  nombre: string;
  rendimiento: number;
  insumos: InsumoRecetaApi[];
}

export interface RecetaBaseApi {
  id: number;
  nombre: string;
  rendimiento: number;
}

export interface InsumoReceta {
  id: number;
  nombre: string;
  cantidad: number;
  nombreUnidadMedida: string;
  simboloUnidadMedida: string;
}

export interface Receta {
  id: number;
  nombre: string;
  rendimiento: number;
  insumos: InsumoReceta[];
}
