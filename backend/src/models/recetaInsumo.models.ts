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

		for (const insumo of receta.insumos) {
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
        ir.Cantidad AS cantidad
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

export const buscarRecetaConInsumos = async(id: number): Promise<RecetaConInsumosDTO> => {
	const resultado = await pool.query(
		`SELECT
			r.Id AS "id",
			r.Nombre AS "nombre",
			r.Rendimiento AS "rendimiento",
			JSON_AGG(
				JSON_BUILD_OBJECT(
					'idInsumo', i.Id,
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
		WHERE r.Id = $1
		GROUP BY r.Id`,
		[id]
	);

	return resultado.rows[0];	
};

// ACTUALIZAR RECETA CON INSUMOS
export const actualizarRecetaConInsumos = async (
	id: number,
	receta: Partial<RecetaInsumoDTO>
): Promise<RecetaConInsumosDTO> => {

	const client = await pool.connect();

	try {
		await client.query("BEGIN");

		// Actualizar datos principales de la receta
		const cambios: Partial<Receta> = {};

		if (receta.nombre !== undefined) {
			cambios.nombre = receta.nombre;
		}

		if (receta.rendimiento !== undefined) {
			cambios.rendimiento = receta.rendimiento;
		}

		if (Object.keys(cambios).length > 0) {
			await client.query(
				`UPDATE RECETA
				 SET
					Nombre = COALESCE($1, Nombre),
					Rendimiento = COALESCE($2, Rendimiento)
				 WHERE Id = $3`,
				[
					cambios.nombre ?? null,
					cambios.rendimiento ?? null,
					id
				]
			);
		}

		// Actualizar los insumos si fueron enviados
		if (receta.insumos !== undefined) {

			await client.query(
				`DELETE FROM INSUMO_RECETA
				 WHERE IdReceta = $1`,
				[id]
			);

			for (const insumo of receta.insumos) {
				await client.query(
					`INSERT INTO INSUMO_RECETA
					 (IdInsumo, IdReceta, Cantidad)
					 VALUES ($1, $2, $3)`,
					[
						insumo.idInsumo,
						id,
						insumo.cantidad
					]
				);
			}
		}

		// Obtener receta actualizada con sus insumos
		const resultado = await client.query(
			`SELECT
				r.Id AS "id",
				r.Nombre AS "nombre",
				r.Rendimiento AS "rendimiento",
				COALESCE(
					JSON_AGG(
						JSON_BUILD_OBJECT(
							'idInsumo', i.Id,
							'nombre', i.Nombre,
							'cantidad', ir.Cantidad,
							'idUnidadMedida', um.Id,
							'nombreUnidadMedida', um.Nombre,
							'simboloUnidadMedida', um.Simbolo
						)
					) FILTER (WHERE i.Id IS NOT NULL),
					'[]'::json
				) AS "insumos"
			FROM RECETA r
			LEFT JOIN INSUMO_RECETA ir ON r.Id = ir.IdReceta
			LEFT JOIN INSUMO i ON ir.IdInsumo = i.Id
			LEFT JOIN UNIDAD_MEDIDA um ON i.IdUnidadMedida = um.Id
			WHERE r.Id = $1
			GROUP BY r.Id`,
			[id]
		);

		if (resultado.rows.length === 0) {
			throw new Error("Receta no encontrada");
		}

		await client.query("COMMIT");

		return resultado.rows[0];

	} catch (error) {
		await client.query("ROLLBACK");
		throw error;

	} finally {
		client.release();
	}
};


// ELIMINAR RECETA CON INSUMOS
export const eliminarRecetaConInsumos = async (
	id: number
): Promise<Receta> => {

	const client = await pool.connect();

	try {
		await client.query("BEGIN");

		// Verificar que exista la receta
		const receta = await client.query(
			`SELECT * FROM RECETA
			 WHERE Id = $1
			 FOR UPDATE`,
			[id]
		);

		if (receta.rows.length === 0) {
			throw new Error("Receta no encontrada");
		}

		// Eliminar relaciones con los insumos
		await client.query(
			`DELETE FROM INSUMO_RECETA
			 WHERE IdReceta = $1`,
			[id]
		);

		// Eliminar receta
		const resultado = await client.query(
			`DELETE FROM RECETA
			 WHERE Id = $1
			 RETURNING
				Id AS "id",
				Nombre AS "nombre",
				Rendimiento AS "rendimiento"`,
			[id]
		);

		await client.query("COMMIT");

		return resultado.rows[0];

	} catch (error) {
		await client.query("ROLLBACK");
		throw error;

	} finally {
		client.release();
	}
};

