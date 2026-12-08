import type { UnidadMedida } from "./unidadMedida";

export interface InsumoApiRow {
  id: number;
  idunidadmedida: number;
  nombre: string;
}

export interface LoteApiRow {
  id: number;
  idinsumo: number;
  codigo: string;
  fechaentrada: string;
  fechavencimiento: string | null;
  cantidadinicial: number | string;
  stockactual: number | string;
  stockminimo: number | string;
}

export interface LoteInventario {
  id: number;
  codigo: string;
  fechaEntrada: string;
  fechaVencimiento: string | null;
  cantidadInicial: number;
  stockActual: number;
  stockMinimo: number;
}

export interface ProductoInventario {
  id: number;
  nombre: string;
  idUnidadMedida: number;
  simboloUnidad: string | null;
  lotes: LoteInventario[];
}

export interface InventarioResultado {
  productos: ProductoInventario[];
  unidades: UnidadMedida[];
}

export interface InsumoInput {
  nombre: string;
  idUnidadMedida: number;
}

export interface LoteInput {
  idInsumo: number;
  fechaEntrada: string;
  fechaVencimiento?: string;
  cantidadInicial: number;
  stockActual: number;
  stockMinimo: number;
}
