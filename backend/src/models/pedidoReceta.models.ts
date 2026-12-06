import { pool } from "../config/database.js";
import { agregarPedido } from "./pedido.models.js";

import type { Pedido } from "./pedido.models.js";
import type { PedidoRecetaDTO } from "../dtos/pedidoReceta.dtos.js";

export const agregarPedidoConRecetas = async (pedido: EntradaPedidoRecetaDTO): Promise<Pedido> => {
	const client = await pool.connect();

	try {
		await client.query("BEGIN");

		const nuevoPedido = await agregarPedido(pedido, client);

		for (const receta of nuevoPedido.recetas) {
			await client.query(
				`INSERT INTO RECETA_PEDIDO(IdReceta, IdPedido)
				 VALUES ($1, $2)`,
				 [receta, nuevoPedido.id]
			);
		}

		await client.query("COMMIT");

		return nuevoPedido;
	} catch (error) {
		await client.query("ROLLBACK");
		throw error;
	} finally {
		client.release();
	}
}; 
