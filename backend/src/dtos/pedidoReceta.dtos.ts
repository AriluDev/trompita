import type { Pedido } from "../models/pedido.models.js";

export interface PedidoRecetaDTO {
    fechaEntrega: string;
    recetas: {
        idReceta: number;
        cantidad: number;
    }[];
}

export interface PedidoConRecetasDTO extends Pedido {
    id: number;
    recetas: {
        idReceta: number;
        nombre: string;
        rendimiento: number;
        cantidad: number;
    }[];
}
