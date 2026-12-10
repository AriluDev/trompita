import { Request, Response } from "express";

import {
    listarPedidos,
    buscarPedidoId
} from "../models";

import {
    crearPedidoService,
    actualizarPedidoService,
    eliminarPedidoService
} from "../services";

import type { Pedido } from "../models";


// CREAR PEDIDO

export const crearPedidoController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const { fechaEntrega } = req.body;

        const pedido = {
            fechaEntrega
        } as Pedido;

        const nuevoPedido = await crearPedidoService(pedido);

        res.status(201).json({
            mensaje: "Pedido creado correctamente",
            data: nuevoPedido
        });

    } catch (error) {

        console.error(error);

        res.status(400).json({
            mensaje: error instanceof Error
                ? error.message
                : "Error al crear el pedido"
        });
    }
};


// LISTAR PEDIDOS

export const listarPedidosController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const pedidos = await listarPedidos();

        res.status(200).json({
            mensaje: "Pedidos obtenidos correctamente",
            data: pedidos
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener los pedidos"
        });
    }
};


// BUSCAR PEDIDO

export const buscarPedidoIdController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                mensaje: "ID de pedido inválido"
            });

            return;
        }

        const pedido = await buscarPedidoId(id);

        if (!pedido) {
            res.status(404).json({
                mensaje: "Pedido no encontrado"
            });

            return;
        }

        res.status(200).json({
            mensaje: "Pedido encontrado",
            data: pedido
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al buscar el pedido"
        });
    }
};


// ACTUALIZAR PEDIDO

export const actualizarPedidoController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                mensaje: "ID de pedido inválido"
            });

            return;
        }

        const pedido: Partial<Pedido> = req.body;

        const respuesta = await actualizarPedidoService(id, pedido);

        res.status(200).json({
            mensaje: "Pedido actualizado correctamente",
            data: respuesta
        });

    } catch (error) {

        console.error(error);

        res.status(400).json({
            mensaje: error instanceof Error
                ? error.message
                : "Error al actualizar el pedido"
        });
    }
};


// ELIMINAR PEDIDO

export const eliminarPedidoController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                mensaje: "ID de pedido inválido"
            });

            return;
        }

        const respuesta = await eliminarPedidoService(id);

        res.status(200).json({
            mensaje: "Pedido eliminado correctamente",
            data: respuesta
        });

    } catch (error) {

        console.error(error);

        res.status(400).json({
            mensaje: error instanceof Error
                ? error.message
                : "Error al eliminar el pedido"
        });
    }
};
