import { pool } from "../config/database.js";

import {
    agregarMovimiento,
    listarMovimientos,
    listarMovimientosLote,
    TipoMovimiento
} from "../models";

import type { Movimiento } from "../models";


// LISTAR MOVIMIENTOS

export const listarMovimientosService = async (): Promise<Movimiento[]> => {
    return await listarMovimientos();
};


// LISTAR MOVIMIENTOS DE UN LOTE

export const listarMovimientosLoteService = async (
    idLote: number
): Promise<Movimiento[]> => {

    return await listarMovimientosLote(idLote);
};


// REGISTRAR MOVIMIENTO MANUAL

export const crearMovimientoService = async (
    movimiento: Movimiento
): Promise<Movimiento> => {

    if (
        movimiento.idLote == null ||
        !Number.isInteger(movimiento.idLote) ||
        movimiento.idLote <= 0
    ) {
        throw new Error("El ID del lote no es válido");
    }

    if (
        !Object.values(TipoMovimiento).includes(movimiento.tipo)
    ) {
        throw new Error("El tipo de movimiento no es válido");
    }

    if (
        !Number.isFinite(movimiento.cantidad) ||
        movimiento.cantidad <= 0
    ) {
        throw new Error("La cantidad debe ser mayor que cero");
    }

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        // Buscar y bloquear lote
        const resultado = await client.query(
            `SELECT * FROM LOTE
             WHERE Id = $1
             FOR UPDATE`,
            [movimiento.idLote]
        );

        const lote = resultado.rows[0];

        if (!lote) {
            throw new Error("Lote no encontrado");
        }

        const cantidad = movimiento.cantidad;

        let nuevoStock: number;

        if (movimiento.tipo === TipoMovimiento.Suma) {

            nuevoStock = Number(lote.stockactual) + cantidad;

        } else {

            nuevoStock = Number(lote.stockactual) - cantidad;

            if (nuevoStock < 0) {
                throw new Error("No existe suficiente stock en el lote");
            }
        }

        // Actualizar stock
        await client.query(
            `UPDATE LOTE
             SET StockActual = $1
             WHERE Id = $2`,
            [nuevoStock, movimiento.idLote]
        );

        // Registrar movimiento
        const nuevoMovimiento = await agregarMovimiento(
            movimiento,
            client
        );

        await client.query("COMMIT");

        return nuevoMovimiento;

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {

        client.release();
    }
};
