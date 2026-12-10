import { pool } from "../config/database.js";

import {
    agregarPedido,
    buscarPedidoId,
    buscarPedidoParaActualizar,
    listarRecetas,
    agregarRecetasPedido,
    listarRecetasPedido,
    actualizarRecetasPedido,
    Estados
} from "../models";

import type { Pedido } from "../models";

import type {
    PedidoRecetaDTO,
    PedidoConRecetasDTO
} from "../dtos/pedidoReceta.dtos.js";

import type { Receta } from "../models";


// VALIDAR RECETAS

const validarRecetas = async (
    recetas: PedidoRecetaDTO["recetas"]
): Promise<void> => {

    if (!Array.isArray(recetas) || recetas.length === 0) {
        throw new Error("El pedido debe tener al menos una receta");
    }

    const recetasDisponibles: Receta[] = await listarRecetas();

    for (const receta of recetas) {

        if (
            !Number.isInteger(receta.idReceta) ||
            receta.idReceta <= 0
        ) {
            throw new Error("El ID de una receta no es válido");
        }

        if (
            !Number.isInteger(receta.cantidad) ||
            receta.cantidad <= 0
        ) {
            throw new Error("La cantidad de recetas debe ser un entero positivo");
        }

        const existe = recetasDisponibles.some(
            item => item.id === receta.idReceta
        );

        if (!existe) {
            throw new Error(
                `La receta con ID ${receta.idReceta} no existe`
            );
        }
    }

    const ids = recetas.map(receta => receta.idReceta);

    if (new Set(ids).size !== ids.length) {
        throw new Error("No se puede repetir una receta en el pedido");
    }
};


// CREAR PEDIDO CON RECETAS

export const crearPedidoConRecetasService = async (
    datos: PedidoRecetaDTO
): Promise<PedidoConRecetasDTO> => {

    const fechaEntrega = datos.fechaEntrega?.trim();

    if (!fechaEntrega) {
        throw new Error("La fecha de entrega es obligatoria");
    }

    const fechaActual = new Date().toLocaleDateString(
        "en-CA",
        { timeZone: "America/Lima" }
    );

    if (fechaEntrega < fechaActual) {
        throw new Error("La fecha de entrega no puede ser menor a la fecha actual");
    }

    await validarRecetas(datos.recetas);

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        const nuevoPedido = await agregarPedido(
            {
                estado: Estados.Pendiente,
                fechaEntrega
            } as Pedido,
            client
        );
			
				const idPedido = nuevoPedido.id;

				if (idPedido === undefined) {
    			throw new Error("No se pudo obtener el ID del pedido creado");
				}

        await agregarRecetasPedido(
            idPedido,
            datos.recetas,
            client
        );

        const recetas = await listarRecetasPedidoConClient(
            idPedido,
            client
        );

        await client.query("COMMIT");

        return {
            ...nuevoPedido,
            id: idPedido,
            recetas
        };

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {

        client.release();
    }
};


// LISTAR RECETAS DEL PEDIDO

export const listarRecetasPedidoService = async (
    idPedido: number
) => {

    const pedido = await buscarPedidoId(idPedido);

    if (!pedido) {
        throw new Error("Pedido no encontrado");
    }

    return await listarRecetasPedido(idPedido);
};


// ACTUALIZAR RECETAS DEL PEDIDO

export const actualizarRecetasPedidoService = async (
    idPedido: number,
    recetas: PedidoRecetaDTO["recetas"]
): Promise<PedidoConRecetasDTO["recetas"]> => {

    await validarRecetas(recetas);

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        const pedido = await buscarPedidoParaActualizar(
            idPedido,
            client
        );

        if (!pedido) {
            throw new Error("Pedido no encontrado");
        }

        if (pedido.estado === Estados.Terminado) {
            throw new Error("No se pueden modificar las recetas de un pedido terminado");
        }

        await actualizarRecetasPedido(
            idPedido,
            recetas,
            client
        );

        const recetasActualizadas = await listarRecetasPedidoConClient(
            idPedido,
            client
        );

        await client.query("COMMIT");

        return recetasActualizadas;

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {

        client.release();
    }
};


// CONSULTA INTERNA CON CLIENT

const listarRecetasPedidoConClient = async (
    idPedido: number,
    client: import("pg").PoolClient
): Promise<PedidoConRecetasDTO["recetas"]> => {

    const resultado = await client.query(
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
