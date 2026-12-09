import { pool } from "../config/database.js";
import type { PoolClient } from "pg";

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

// AGREGAR MOVIMIENTO
export const agregarMovimiento = async (
    movimiento: Movimiento,
    client?: PoolClient
): Promise<Movimiento> => {

    const conexion = client ?? pool;

    const resultado = await conexion.query(
        `INSERT INTO MOVIMIENTOS
            (IdLote, Tipo, Cantidad)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [
            movimiento.idLote,
            movimiento.tipo,
            movimiento.cantidad
        ]
    );

    return resultado.rows[0];
};

// LISTAR MOVIMIENTOS
export const listarMovimientos = async (): Promise<Movimiento[]> => {

    const resultado = await pool.query(
        `SELECT * FROM MOVIMIENTOS
         ORDER BY Id ASC`
    );

    return resultado.rows;
};

// LISTAR MOVIMIENTOS DE UN LOTE
export const listarMovimientosLote = async (
    idLote: number
): Promise<Movimiento[]> => {

    const resultado = await pool.query(
        `SELECT * FROM MOVIMIENTOS
         WHERE IdLote = $1
         ORDER BY Id ASC`,
        [idLote]
    );

    return resultado.rows;
};
