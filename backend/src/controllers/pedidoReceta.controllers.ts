import { Request, Response } from "express";

import {
    crearPedidoConRecetasService,
    listarRecetasPedidoService,
    actualizarRecetasPedidoService
} from "../services";

import type { PedidoRecetaDTO } from "../dtos/pedidoReceta.dtos.js";


// CREAR PEDIDO CON RECETAS

export const crearPedidoConRecetasController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const datos: PedidoRecetaDTO = req.body;

        const nuevoPedido = await crearPedidoConRecetasService(datos);

        res.status(201).json({
            mensaje: "Pedido con recetas creado correctamente",
            data: nuevoPedido
        });

    } catch (error) {

        console.error(error);

        res.status(400).json({
            mensaje: error instanceof Error
                ? error.message
                : "Error al crear el pedido con recetas"
        });
    }
};


// LISTAR RECETAS DE UN PEDIDO

export const listarRecetasPedidoController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const idPedido = Number(req.params.id);

        if (!Number.isInteger(idPedido) || idPedido <= 0) {
            res.status(400).json({
                mensaje: "ID de pedido inválido"
            });

            return;
        }

        const recetas = await listarRecetasPedidoService(idPedido);

        res.status(200).json({
            mensaje: "Recetas del pedido obtenidas correctamente",
            data: recetas
        });

    } catch (error) {

        console.error(error);

        res.status(400).json({
            mensaje: error instanceof Error
                ? error.message
                : "Error al obtener las recetas del pedido"
        });
    }
};


// ACTUALIZAR RECETAS DE UN PEDIDO

export const actualizarRecetasPedidoController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const idPedido = Number(req.params.id);

        if (!Number.isInteger(idPedido) || idPedido <= 0) {
            res.status(400).json({
                mensaje: "ID de pedido inválido"
            });

            return;
        }

        const { recetas } = req.body;

        const respuesta = await actualizarRecetasPedidoService(
            idPedido,
            recetas
        );

        res.status(200).json({
            mensaje: "Recetas del pedido actualizadas correctamente",
            data: respuesta
        });

    } catch (error) {

        console.error(error);

        res.status(400).json({
            mensaje: error instanceof Error
                ? error.message
                : "Error al actualizar las recetas del pedido"
        });
    }
};
