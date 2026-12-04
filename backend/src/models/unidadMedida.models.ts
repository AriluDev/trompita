import { pool } from "../config/database.js";

export const listarUnidadesMedida = async () => {
	const resultado = await pool.query("SELECT * FROM UNIDAD_MEDIDA ORDER BY Id ASC");

	return resultado.rows;
};

export const listarUnidadMedidaId = async (id) => {
	const resultado = await pool.query(
		"SELECT * FROM UNIDAD_MEDIDA WHERE id = $1",
		[id]
	);

	return resultado.rows[0];
};
