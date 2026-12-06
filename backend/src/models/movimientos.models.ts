import { pool } from "../config/database.js";

export enum TipoMovimiento {
	Suma = "Suma",
	Resta = "Resta"
}

export interface Movimiento {
	id?: number;
	idLote: number;
	tipo: TipoMovimiento;
	cantidad: number;
}

export const agregarMovimiento = async (movimiento: Movimiento): Promise<Movimiento> => {
	const resultado = await pool.query(
	`INSTERT INTO MOVIMIENTO(IdLote, Tipo, Cantidad)
	 VALUES ($1, $2)
	 RETURNING *`,
	 [movimiento.idLote, movimiento.tipo, movimiento.cantidad]
	);
	
	return resultado.rows[0];
};

export const listarMovimientos = async (): Promise<Movimiento[]> => {
	const resultado = await pool.query("SELECT * FROM MOVIMIENTO ORDER BY Id ASC");

	return resultado.rows;
};

export const listarMovimientosLote = async (codigo: string): Promise<Movimiento[]> => {
	const resultado = await pool.query(
		`SELECT * FROM MOVIMIENTO
		 WHERE Codigo = $1`,
		 [codigo]
	);

	return resultado.rows;
}; 
