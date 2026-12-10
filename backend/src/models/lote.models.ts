import { pool } from "../config/database.js";
import type { PoolClient } from "pg";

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

export const agregarLote = async (
    lote: Lote,
    client?: PoolClient
): Promise<Lote> => {

    const conexion = client ?? pool;

    const resultado = await conexion.query(
        `INSERT INTO LOTE
            (IdInsumo, FechaEntrada, FechaVencimiento,
             CantidadInicial, StockActual, StockMinimo)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING
    			Id AS id,
    			IdInsumo AS "idInsumo",
    			Codigo AS codigo,
    			FechaEntrada AS "fechaEntrada",
    			FechaVencimiento AS "fechaVencimiento",
    			CantidadInicial AS "cantidadInicial",
    			StockActual AS "stockActual",
    			StockMinimo AS "stockMinimo"`,
        [
            lote.idInsumo,
            lote.fechaEntrada,
            lote.fechaVencimiento,
            lote.cantidadInicial,
            lote.stockActual,
            lote.stockMinimo
        ]
    );

    return resultado.rows[0];
};

export const listarLotes = async (): Promise<Lote[]> => {

    const resultado = await pool.query(
        `SELECT * FROM LOTE ORDER BY Id ASC`
    );

    return resultado.rows;
};

export const buscarLote = async (
    id: number
): Promise<Lote | undefined> => {

    const resultado = await pool.query(
        `SELECT * FROM LOTE WHERE Id = $1`,
        [id]
    );

    return resultado.rows[0];
};

export const actualizarLote = async (
    id: number,
    lote: Partial<Lote>,
    client?: PoolClient
): Promise<Lote> => {

    const campos: string[] = [];
    const valores: unknown[] = [];

    if (lote.idInsumo !== undefined) {
        valores.push(lote.idInsumo);
        campos.push(`IdInsumo = $${valores.length}`);
    }

    if (lote.fechaEntrada !== undefined) {
        valores.push(lote.fechaEntrada);
        campos.push(`FechaEntrada = $${valores.length}`);
    }

    if (lote.fechaVencimiento !== undefined) {
        valores.push(lote.fechaVencimiento);
        campos.push(`FechaVencimiento = $${valores.length}`);
    }

    if (lote.cantidadInicial !== undefined) {
        valores.push(lote.cantidadInicial);
        campos.push(`CantidadInicial = $${valores.length}`);
    }

    if (lote.stockActual !== undefined) {
        valores.push(lote.stockActual);
        campos.push(`StockActual = $${valores.length}`);
    }

    if (lote.stockMinimo !== undefined) {
        valores.push(lote.stockMinimo);
        campos.push(`StockMinimo = $${valores.length}`);
    }

    if (campos.length === 0) {
        throw new Error("No hay campos para actualizar");
    }

    valores.push(id);

    const conexion = client ?? pool;

    const resultado = await conexion.query(
        `UPDATE LOTE
         SET ${campos.join(", ")}
         WHERE Id = $${valores.length}
         RETURNING *`,
        valores
    );

    return resultado.rows[0];
};

export const quitarLote = async (
    id: number
): Promise<Lote> => {

    const resultado = await pool.query(
        `DELETE FROM LOTE
         WHERE Id = $1
         RETURNING *`,
        [id]
    );

    return resultado.rows[0];
};
