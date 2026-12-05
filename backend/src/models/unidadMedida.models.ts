import { pool } from "../config/database.js";

export interface UnidadMedida {
	id?: number;
	nombre: string;
	simbolo: string;
	magnitud: "Masa" | "Volumen";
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
		`INSERT INTO UNIDAD_MEDIDA(Nombre, Simbolo, Magnitud)
		 VALUES ($1, $2, $3)
		 RETURNING *`,
		 [unidadMedida.nombre, unidadMedida.simbolo, unidadMedida.magnitud]
	);

	return resultado.rows[0];
};

// Debo crear un PATCH

export const quitarUnidadMedida = async (id: number): Promise<UnidadMedida> => {
	const resultado = await pool.query(
		`DELETE FROM UNIDAD_MEDIDA
		 WHERE Id = $1
		 RETURNING *`,
		[id]
	);

	return resultado.rows[0];
};
