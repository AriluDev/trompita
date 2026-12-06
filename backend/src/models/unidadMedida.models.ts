import { pool } from "../config/database.js";

export interface UnidadMedida {
	id?: number;
	nombre: string;
	simbolo: string;
}

export const listarUnidadesMedida = async (): Promise<UnidadMedida[]> => {
	const resultado = await pool.query("SELECT * FROM UNIDAD_MEDIDA ORDER BY Id ASC");

	return resultado.rows;
};

export const buscarUnidadMedida = async (nombre: string): Promise<UnidadMedida | undefined> => {
	const resultado = await pool.query(
		"SELECT * FROM UNIDAD_MEDIDA WHERE LOWER(Nombre) = LOWER($1)",
		[nombre]
	);

	return resultado.rows[0];
};

export const agregarUnidadMedida = async (unidadMedida: UnidadMedida): Promise<UnidadMedida> => {
	const resultado = await pool.query(
		`INSERT INTO UNIDAD_MEDIDA(Nombre, Simbolo)
		 VALUES ($1, $2)
		 RETURNING *`,
		 [unidadMedida.nombre, unidadMedida.simbolo]
	);

	return resultado.rows[0];
};

export const actualizarUnidadMedida = async (id: number, unidadMedida: Partial<UnidadMedida>): Promise<UnidadMedida> => {
	const campos: string[] = [];
	const valores: any[] = [];

	if (unidadMedida.nombre !== undefined) {
		valores.push(unidadMedida.nombre);
		campos.push(`Nombre = $${valores.length}`);
	}

	if (unidadMedida.simbolo !== undefined) {
		valores.push(unidadMedida.simbolo);
		campos.push(`Simbolo = $${valores.length}`);
	}

	valores.push(id);

	const resultado = await pool.query(
		`UPDATE UNIDAD_MEDIDA
		 SET ${campos.join(", ")}
		 WHERE Id = $${valores.length}
		 RETURNING *`,
		 valores
	);

	return resultado.rows[0];
};


export const quitarUnidadMedida = async (id: number): Promise<UnidadMedida> => {
	const resultado = await pool.query(
		`DELETE FROM UNIDAD_MEDIDA
		 WHERE Id = $1
		 RETURNING *`,
		[id]
	);

	return resultado.rows[0];
};
