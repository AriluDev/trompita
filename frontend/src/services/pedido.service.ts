import { api } from "./api";
import { obtenerMensajeError } from "../utils/errors";
import type { Pedido, PedidoApiRow, PedidoConRecetasApi } from "../types/pedido";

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
  let pedidosConRecetas: PedidoConRecetasApi[] = [];
  let advertenciaRecetas: string | null = null;

  try {
    const { data } = await api.get<ApiResponse<PedidoConRecetasApi[]>>("/pedidoReceta");
    pedidosConRecetas = data.data;
  } catch (error: unknown) {
    advertenciaRecetas = obtenerMensajeError(
      error,
      "No se pudieron cargar las recetas asociadas a los pedidos.",
    );
  }

  const recetasPorPedido = new Map<number, PedidoConRecetasApi>();
  for (const pedido of pedidosConRecetas) {
    recetasPorPedido.set(pedido.id, pedido);
  }

  const pedidos = pedidosResponse.data.map((pedido): Pedido => {
    const asociado = recetasPorPedido.get(pedido.id);

    return {
      id: pedido.id,
      estado: pedido.estado,
      fechaEntrega: asociado?.fechaEntrega ?? pedido.fechaentrega,
      recetas: asociado?.recetas ?? [],
    };
  });

  return { pedidos, advertenciaRecetas };
};
