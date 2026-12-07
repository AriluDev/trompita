import { pool } from "../config/database.js";
import { agregarReceta } from "./receta.models.js";

import type { Receta } from "./receta.models.js";
import type { RecetaInsumoDTO, RecetaConInsumosDTO } from "../dtos/recetaInsumo.dtos.js";

export interface RecetaInsumo {
	id?: number;
	idInsumo: number;
	idReceta: number;
	cantidad: number;
}

export const listarRecetasConInsumos= async (): Promise<RecetaConInsumosDTO[]> => {
	const resultado = await pool.query(
		`SELECT
			r.Id AS "id",
			r.Nombre AS "nombre",
			r.Rendimiento AS "rendimiento",
			JSON_AGG(
				JSON_BUILD_OBJECT(
					'id', i.Id,
					'nombre', i.Nombre,
					'cantidad', ir.Cantidad,
					'idUnidadMedida', um.Id,
					'nombreUnidadMedida', um.Nombre,
					'simboloUnidadMedida', um.Simbolo
				)
			) AS "insumos"
		FROM RECETA r
		INNER JOIN INSUMO_RECETA ir ON r.Id = ir.IdReceta
		INNER JOIN INSUMO i ON ir.IdInsumo = i.Id
		INNER JOIN UNIDAD_MEDIDA um ON i.IdUnidadMedida = um.Id
		GROUP BY r.Id
		ORDER BY r.Id`
	);

	return resultado.rows;
};

export const agregarRecetaConInsumos = async (receta: RecetaInsumoDTO): Promise<RecetaConInsumosDTO> => {
	const client = await pool.connect();

	try {
		await client.query("BEGIN");

		const nuevaReceta = await agregarReceta(receta, client);

		for (const insumo of nuevaReceta.insumos) {
			await client.query(
				`INSERT INTO INSUMO_RECETA(IdInsumo, IdReceta, Cantidad)
				 VALUES ($1, $2, $3)`,
				 [insumo.idInsumo, nuevaReceta.id, insumo.cantidad]	 
			);
		}
		
		const resultado = await client.query(
			`SELECT
       	i.Id AS "idInsumo",
        i.IdUnidadMedida AS "idUnidadMedida",
        i.Nombre AS nombre,
        ir.Cantidad AS cantidad,
       FROM INSUMO_RECETA ir
       INNER JOIN INSUMO i ON i.Id = ir.IdInsumo
       WHERE ir.IdReceta = $1`,
       [nuevaReceta.id]
		);

     await client.query("COMMIT");

     return {
     	...nuevaReceta,
     	insumos: resultado.rows
     };

	} catch (error) {
		await client.query("ROLLBACK");
		throw error;

	} finally {
		client.release();
	}
};
