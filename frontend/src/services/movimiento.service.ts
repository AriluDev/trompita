import { api } from "./api";
import type {
  InsumoMovimientoApiRow,
  LoteMovimientoApiRow,
  Movimiento,
  MovimientoApiRow,
} from "../types/movimiento";
import type { UnidadMedida } from "../types/unidadMedida";

interface ApiResponse<T> {
  mensaje: string;
  data: T;
}

const convertirCantidad = (valor: number | string): number => {
  const cantidad = Number(valor);
  if (!Number.isFinite(cantidad)) {
    throw new Error("El backend devolvió una cantidad de movimiento inválida.");
  }
  return cantidad;
};

export const obtenerMovimientos = async (): Promise<Movimiento[]> => {
  const [movimientosResponse, lotesResponse, insumosResponse, unidadesResponse] = await Promise.all([
    api.get<ApiResponse<MovimientoApiRow[]>>("/movimientos"),
    api.get<ApiResponse<LoteMovimientoApiRow[]>>("/lote"),
    api.get<ApiResponse<InsumoMovimientoApiRow[]>>("/insumo"),
    api.get<ApiResponse<UnidadMedida[]>>("/unidadMedida"),
  ]);
  const lotesPorId = new Map(
    lotesResponse.data.data.map((lote) => [lote.id, lote]),
  );
  const insumosPorId = new Map(insumosResponse.data.data.map((insumo) => [insumo.id, insumo]));
  const unidadesPorId = new Map(
    unidadesResponse.data.data.map((unidad) => [unidad.id, unidad.simbolo.trim().toLocaleLowerCase("es")]),
  );

  return movimientosResponse.data.data.map((movimiento) => {
    const lote = lotesPorId.get(movimiento.idlote);
    const insumo = lote ? insumosPorId.get(lote.idinsumo) : undefined;
    const simbolo = insumo ? unidadesPorId.get(insumo.idunidadmedida) : undefined;
    return {
      id: movimiento.id,
      idLote: movimiento.idlote,
      codigoLote: lote?.codigo.trim() ?? null,
      nombreInsumo: insumo?.nombre ?? null,
      simboloUnidad: simbolo === "gr" || simbolo === "ml" ? simbolo : null,
      tipo: movimiento.tipo,
      cantidad: convertirCantidad(movimiento.cantidad),
    };
  });
};
