export interface PedidoApiRow {
  id: number;
  estado: string;
  fechaentrega: string;
}

export interface RecetaPedidoApi {
  id: number;
  nombre: string;
  rendimiento: number;
}

export interface PedidoConRecetasApi {
  id: number;
  estado: string;
  fechaEntrega: string;
  recetas: RecetaPedidoApi[];
}

export interface Pedido {
  id: number;
  estado: string;
  fechaEntrega: string;
  recetas: RecetaPedidoApi[];
}
