import type { Pedido } from "../models/pedido.models.js";

// DTOs de entrada
export interface PedidoRecetaDTO extends Pedido { recetas: number[] }

// DTOs de salida
export interface PedidoConRecetasDTO extends Pedido {
	receta: {
		idReceta: number;
		nombre: string;
		rendimiento: number;
	}[]:
}
