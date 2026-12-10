export interface PedidoApiRow {
  id: number;
  estado: string;
  fechaentrega: string;
}

export interface RecetaPedidoApi {
  idReceta: number;
  nombre: string;
  rendimiento: number;
  cantidad: number;
}

export interface Pedido {
  id: number;
  estado: string;
  fechaEntrega: string;
  recetas: RecetaPedidoApi[];
}

export interface RecetaPedidoInput {
  idReceta: number;
  cantidad: number;
}

export interface PedidoConRecetasInput {
  fechaEntrega: string;
  recetas: RecetaPedidoInput[];
}
