import { pool } from "../config/database.js";
import { PoolClient } from "pg";

export interface Receta {
	id?: number;
	nombre: string;
	rendimiento: number;
}

export const agregarReceta = async (receta: Receta, client: PoolClient): Promise<Receta> => {
	const resultado = await pool.query(
		`INSERT INTO RECETA(Nombre, Rendimiento)
		 VALUES ($1, $2)
		 RETURNING *`,
		[receta.nombre, receta.rendimiento]
	);

	return resultado.rows[0];
};

export const listarRecetas = async (): Promise<Receta[]> => {
	const resultado = await pool.query("SELECT * FROM RECETA ORDER BY Id ASC");

	return resultado.rows;
};

export const buscarReceta = async (nombre: string): Promise<Receta | undefined> => {
	const resutado = await pool.query(
		"SELECT * FROM RECETA WHERE(Nombre) = LOWER($1)",
		[nombre]
	);

	return resultado.rows[0];
};

export const actualizarReceta = async (id: number, receta: Partial<Receta>): Promise<Receta> => {
	const campos: string[] = [];
	const valores: any[] = [];

	if (receta.nombre !== undefined) {
		valores.push(receta.nombre);
		campos.push(`Nombre = $${valores.length}`);
	}

	if (receta.rendimiento !== undefined) {
		valores.push(receta.rendimiento);
		campos.push(`Rendimiento = $${valores.length}`);
	}

	valores.push(id);

	const resultado = await pool.query(
		`UPDATE RECETA
		 SET ${campos.join(", ")}
		 WHERE Id = $${valores.length}
		 RETURNING *`,
		 valores
	);

	return resultado.rows[0];
};

export const quitarReceta = async (id: number): Promise<Receta> => {
	const resultado = await pool.query(
		`DELETE FROM RECETA 
		 WHERE Id = $1
		 RETURNING *`,
		[id]
	);

	return resultado.rows[0];
};
