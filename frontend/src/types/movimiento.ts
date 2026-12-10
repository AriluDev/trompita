export interface MovimientoApiRow {
  id: number;
  idlote: number;
  tipo: string;
  cantidad: number | string;
}

export interface LoteMovimientoApiRow {
  id: number;
  idinsumo: number;
  codigo: string;
}

export interface InsumoMovimientoApiRow {
  id: number;
  idunidadmedida: number;
  nombre: string;
}

export interface Movimiento {
  id: number;
  idLote: number;
  codigoLote: string | null;
  nombreInsumo: string | null;
  simboloUnidad: "gr" | "ml" | null;
  tipo: string;
  cantidad: number;
}
