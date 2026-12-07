import { pool } from "../config/database.js";
import { PoolClient } from "pg";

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

export const agregarPedido = async (pedido: Pedido, client: PoolClient): Promise<Pedido> => {
	const resultado = await client.query(
		`INSERT INTO PEDIDO(Estado, FechaEntrega)
		 VALUES ($1, $2)
		 RETURNING *`,
		 [pedido.estado, pedido.fechaEntrega]
	);

	return resultado.rows[0];
};

export const actualizarPedido = async (id: number, pedido: Partial<Pedido>): Promise<Pedido> => {
	const campos: string[] = [];
	const valores: any[] = [];

	if (pedido.estado !== undefined) {
		valores.push(pedido.estado);
		campos.push(`Estado = $${valores.length}`);
	}

	if (pedido.fechaEntrega !== undefined) {
		valores.push(pedido.fechaEntrega);
		campos.push(`FechaEntrega = $${valores.length}`);
	}

	valores.push(id);

	const resultado = await pool.query(
		`UPDATE PEDIDO 
		 SET ${campos.join(", ")}
		 WHERE Id = $${valores.length}
		 RETURNING *`,
		 valores
	);

	return resultado.rows[0];
};

export const quitarPedido = async (id: number): Promise<Pedido> => {
	const resultado = await pool.query(
		`DELETE FROM PEDIDO
		 WHERE Id = $1
		 RETURNING *`,
		 [id]
	);

	return resultado.rows[0];
};
