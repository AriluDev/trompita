import { api } from "./api";
import { obtenerMensajeError } from "../utils/errors";
import type {
  Pedido,
  PedidoApiRow,
  PedidoConRecetasInput,
  RecetaPedidoApi,
  RecetaPedidoInput,
} from "../types/pedido";

interface ApiResponse<T> {
  mensaje: string;
  data: T;
}

export interface PedidosResultado {
  pedidos: Pedido[];
  advertenciaRecetas: string | null;
}

export const obtenerPedidos = async (): Promise<PedidosResultado> => {
  const { data: pedidosResponse } = await api.get<ApiResponse<PedidoApiRow[]>>("/pedido");
  const resultados = await Promise.all(
    pedidosResponse.data.map(async (pedido) => {
      try {
        const { data } = await api.get<ApiResponse<RecetaPedidoApi[]>>(
          `/pedidoReceta/${pedido.id}/recetas`,
        );
        return { pedido, recetas: data.data, error: null };
      } catch (error: unknown) {
        return {
          pedido,
          recetas: [],
          error: obtenerMensajeError(
            error,
            `No se pudieron cargar las recetas del pedido #${pedido.id}.`,
          ),
        };
      }
    }),
  );

  const advertencias = resultados
    .filter((resultado) => resultado.error !== null)
    .map((resultado) => resultado.error);
  const pedidos = resultados.map(({ pedido, recetas }): Pedido => ({
    id: pedido.id,
    estado: pedido.estado,
    fechaEntrega: pedido.fechaentrega,
    recetas,
  }));

  return {
    pedidos,
    advertenciaRecetas: advertencias.length > 0 ? advertencias.join(" ") : null,
  };
};

export const crearPedidoConRecetas = async (
  pedido: PedidoConRecetasInput,
): Promise<void> => {
  await api.post("/pedidoReceta", pedido);
};

export const actualizarRecetasPedido = async (
  idPedido: number,
  recetas: RecetaPedidoInput[],
): Promise<void> => {
  await api.patch(`/pedidoReceta/${idPedido}/recetas`, { recetas });
};

export const actualizarEstadoPedido = async (
  idPedido: number,
  estado: string,
): Promise<void> => {
  await api.patch(`/pedido/${idPedido}`, { estado });
};

export const eliminarPedido = async (idPedido: number): Promise<void> => {
  await api.delete(`/pedido/${idPedido}`);
};
