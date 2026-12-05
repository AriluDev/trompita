import { Request, Response } from "express";

import { listarPedidos, buscarPedidoId } from "../models";

import type { Pedido } from "../models";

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

export const buscarPedidoIdController = async (
	req: Request,
	res: Response
): Promise<void> => {
	try {
		const id: number = req.params.id;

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
	}	catch (error) {
		console.error(error);

		res.status(500).json({
			mensaje: "Error al encontrar el pedido"
		});
	}
};
