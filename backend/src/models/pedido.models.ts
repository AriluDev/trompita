import { pool } from "../config/database.js";

export interface Pedido {
	id?: number;
	estado: Estados;
	fechaEntrega: string;
}

export enum Estados {
	Pendiente = "Pendiente",
	Empezado = "Empezado",
	Interrumpido = "Interrumpido",
	Terminado = "Terminado"
}

export const listarPedidos = async (): Promise<Pedido[]> => {
	const resultado = await pool.query("SELECT * FROM PEDIDO ORDER BY Id ASC");

	return resultado.rows;
};

export const buscarPedidoId = async (id: number): Promise<Pedido | undefined> => {
	const resultado = await pool.query(
		"SELECT * FROM PEDIDO WHERE (Id) = $1",
		[id]
	);
	
	return resultado.rows[0];
};

