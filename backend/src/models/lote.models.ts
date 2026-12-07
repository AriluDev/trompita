import { pool } from "../config/database.js";

export interface Lote {
	id?: number;
	idInsumo: number;
	codigo?: string;
	fechaEntrada: string;
	fechaVencimiento: string;
	cantidadInicial: number;
	stockActual: number;
	stockMinimo: number;
}

export const agregarLote = async (lote: Lote): Promise<Lote> => {
	const resultado = await pool.query(
		`INSERT INTO LOTE(IdInsumo, FechaEntrada, FechaVencimiento, CantidadInicial, StockActual, StockMinimo)
		 VALUES ($1, $2, $3, $4, $5, $6)
		 RETURNING *`,
		[lote.idInsumo, lote.fechaEntrada, lote.fechaVencimiento, lote.cantidadInicial, lote.stockActual, lote.stockMinimo]
	);

	return resultado.rows[0];
};

export const listarLotes = async (): Promise<Lote[]> => {
	const resultado = await pool.query("SELECT * FROM LOTE ORDER BY Id ASC");

	return resultado.rows;
};

export const buscarLote = async (codigo: string): Promise<Lote| undefined> => {
	const resultado = await pool.query(
		"SELECT * FROM LOTE WHERE(Codigo) = LOWER($1)",
		[codigo]
	);

	return resultado.rows[0];
};

export const actualizarLote = async (id: number, lote: Partial<Lote>): Promise<Lote> => {
	const campos: string[] = [];
	const valores: any[] = [];

	if (lote.idInsumo!== undefined) {
		valores.push(lote.idInsumo);
		campos.push(`IdInsumo = $${valores.length}`);
	}	

	if (lote.fechaEntrada!== undefined) {
		valores.push(lote.fechaEntrada);
		campos.push(`FechaEntrada = $${valores.length}`);
	}

	if (lote.fechaVencimiento !== undefined) {
		valores.push(lote.fechaVencimiento);
		campos.push(`FechaVencimiento = $${valores.length}`);
	}

	if (lote.cantidadInicial !== undefined) {
		valores.push(lote.cantidadInicial);
		campos.push(`CantidadInicial= $${valores.length}`);
	}

	if (lote.stockActual !== undefined) {
		valores.push(lote.stockActual);
		campos.push(`StockActual = $${valores.length}`);
	}

	if (lote.stockMinimo !== undefined) {
		valores.push(lote.stockMinimo);
		campos.push(`StockMinimo= $${valores.length}`);
	}

	valores.push(id);

	const resultado = await pool.query(
		`UPDATE LOTE 
		 SET ${campos.join(", ")}
		 WHERE Id = $${valores.length}
		 RETURNING *`,
		 valores
	);

	return resultado.rows[0];
};

export const quitarLote= async (id: number): Promise<Lote> => {
	const resultado = await pool.query(
		`DELETE FROM LOTE 
		 WHERE Id = $1
		 RETURNING *`,
		[id]
	);

	return resultado.rows[0];
};
