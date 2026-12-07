import { pool } from "../config/database.js";
import { agregarPedido } from "./pedido.models.js";

import type { Pedido } from "./pedido.models.js";
import type { PedidoRecetaDTO, PedidoConRecetasDTO } from "../dtos/pedidoReceta.dtos.js";

export const listarPedidosConRecetas = async (): Promise<PedidoConRecetasDTO[]> => {
	const resultado = await pool.query(
		`SELECT
			p.Id AS "id",
			p.Estado AS "estado",
			p.FechaEntrega AS "fechaEntrega",
			JSON_AGG(
				JSON_BUILD_OBJECT(
					'id', r.Id,
					'nombre', r.Nombre,
					'rendimiento', r.Rendimiento
				)
			) AS "recetas"
		FROM PEDIDO p
		INNER JOIN RECETA_PEDIDO rp ON p.Id = rp.IdPedido
		INNER JOIN RECETA r ON rp.IdReceta = r.Id
		GROUP BY p.Id
		ORDER BY p.Id`
	);

	return resultado.rows;
};

export const agregarPedidoConRecetas = async (pedido: EntradaPedidoRecetaDTO): Promise<PedidoConRecetasDTO> => {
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

		const resultado = await client.query(
			`SELECT
				r.Id AS "id",
				r.Nombre AS "nombre",
				r.Rendimiento AS "rendimiento"
			 FROM RECETA r
			 INNER JOIN RECETA_PEDIDO rp ON r.Id = rp.IdReceta
			 WHERE rp.IdPedido = $1`,
			 [nuevoPedido.id]
		);

		await client.query("COMMIT");

		return {
			...nuevoPedido,
			recetas: resultado.rows
		};

	} catch (error) {
		await client.query("ROLLBACK");
		throw error;

	} finally {
		client.release();
	}
};
