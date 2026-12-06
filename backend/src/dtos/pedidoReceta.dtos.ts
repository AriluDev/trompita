import type { Pedido } from "../models/pedido.models.js";

export interface EntradaPedidoRecetaDTO extends Pedido { recetas: number[] }
