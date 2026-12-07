import { pool } from "../config/database.js";

export interface Insumo {
	id?: number;
	idUnidadMedida: number;
	nombre: string;
}

export const agregarInsumo = async (insumo: Insumo): Promise<Insumo> => {
	const resultado = await pool.query(
		`INSERT INTO INSUMO(IdUnidadMedida, Nombre)
		 VALUES ($1, $2)
		 RETURNING *`,
		[insumo.idUnidadMedida, insumo.nombre]
	);

	return resultado.rows[0];
};

export const listarInsumos = async (): Promise<Insumo[]> => {
	const resultado = await pool.query("SELECT * FROM INSUMO ORDER BY Id ASC");

	return resultado.rows;
};

export const buscarInsumo = async (nombre: string): Promise<Insumo | undefined> => {
	const resultado = await pool.query(
		"SELECT * FROM INSUMO WHERE LOWER(Nombre) = LOWER($1)",
		[nombre]
	);

	return resultado.rows[0];
};

export const actualizarInsumo = async (id: number, insumo: Partial<Insumo>): Promise<Insumo> => {
	const campos: string[] = [];
	const valores: any[] = [];

	if (insumo.idUnidadMedida !== undefined) {
		valores.push(insumo.idUnidadMedida);
		campos.push(`IdUnidadMedida = $${valores.length}`);
	}

	if (insumo.nombre !== undefined) {
		valores.push(insumo.nombre);
		campos.push(`Nombre = $${valores.length}`);
	}

	valores.push(id);

	const resultado = await pool.query(
		`UPDATE INSUMO
		 SET ${campos.join(", ")}
		 WHERE Id = $${valores.length}
		 RETURNING *`,
		 valores
	);

	return resultado.rows[0];
};

export const quitarInsumo= async (id: number): Promise<Insumo> => {
	const resultado = await pool.query(
		`DELETE FROM INSUMO 
		 WHERE Id = $1
		 RETURNING *`,
		[id]
	);

	return resultado.rows[0];
};
