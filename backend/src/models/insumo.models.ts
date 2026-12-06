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
	const resultado = await pool.query("SELECT * FROM INSUMO ORDER BY ASC");

	return resultado.rows;
};

export const buscarInsumo = async (nombre: string): Promise<Insumo | undefined> => {
	const reulstado = await pool.query(
		"SELECT * FROM PEDIDO WHERE(Nombre) = LOWER($1)",
		[nombre]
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
