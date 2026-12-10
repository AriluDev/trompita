import { pool } from "../config/database.js";
import type { PoolClient } from "pg";

import type {
    PedidoRecetaDTO,
    PedidoConRecetasDTO
} from "../dtos/pedidoReceta.dtos.js";

export const agregarRecetasPedido = async (
    idPedido: number,
    recetas: PedidoRecetaDTO["recetas"],
    client: PoolClient
): Promise<void> => {

    for (const receta of recetas) {

        await client.query(
            `INSERT INTO RECETA_PEDIDO
                (IdReceta, IdPedido, Cantidad)
             VALUES ($1, $2, $3)`,
            [
                receta.idReceta,
                idPedido,
                receta.cantidad
            ]
        );
    }
};

export const listarRecetasPedido = async (
    idPedido: number
): Promise<PedidoConRecetasDTO["recetas"]> => {

    const resultado = await pool.query(
        `SELECT
            r.Id AS "idReceta",
            r.Nombre AS "nombre",
            r.Rendimiento AS "rendimiento",
            rp.Cantidad AS "cantidad"
         FROM RECETA_PEDIDO rp
         INNER JOIN RECETA r
            ON r.Id = rp.IdReceta
         WHERE rp.IdPedido = $1
         ORDER BY rp.Id`,
        [idPedido]
    );

    return resultado.rows;
};

export const actualizarRecetasPedido = async (
    idPedido: number,
    recetas: PedidoRecetaDTO["recetas"],
    client: PoolClient
): Promise<void> => {

    await client.query(
        `DELETE FROM RECETA_PEDIDO
         WHERE IdPedido = $1`,
        [idPedido]
    );

    await agregarRecetasPedido(
        idPedido,
        recetas,
        client
    );
};

export const descontarInventarioPedido = async (
    idPedido: number,
    client: PoolClient
): Promise<void> => {

    await client.query(
        `SELECT DESCONTAR_INVENTARIO_PEDIDO($1)`,
        [idPedido]
    );
};
